// Modelo de Hodgkin-Huxley (1952), axón gigante de calamar, convención moderna (reposo ≈ −65 mV).
// Integración RK4. Unidades: mV, ms, µA/cm², mS/cm², µF/cm².

export interface HHParams {
  gNa: number; // 120
  gK: number; // 36
  gL: number; // 0.3
  ENa: number; // 50
  EK: number; // -77
  EL: number; // -54.387
  Cm: number; // 1
  tempC: number; // 6.3 °C (temperatura de referencia)
}

export const DEFAULT_HH: HHParams = { gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.387, Cm: 1, tempC: 6.3 };

export interface Stimulus {
  start: number; // ms
  duration: number; // ms
  amplitude: number; // µA/cm²
}

export interface HHTrace {
  t: number[];
  V: number[];
  m: number[];
  h: number[];
  n: number[];
  INa: number[];
  IK: number[];
  spikes: number[]; // tiempos de pico
}

const safeDiv = (x: number, f: (x: number) => number, limit: number) => (Math.abs(x) < 1e-7 ? limit : f(x));

export const rates = {
  am: (V: number) => safeDiv(V + 40, (x) => (0.1 * x) / (1 - Math.exp(-x / 10)), 1),
  bm: (V: number) => 4 * Math.exp(-(V + 65) / 18),
  ah: (V: number) => 0.07 * Math.exp(-(V + 65) / 20),
  bh: (V: number) => 1 / (1 + Math.exp(-(V + 35) / 10)),
  an: (V: number) => safeDiv(V + 55, (x) => (0.01 * x) / (1 - Math.exp(-x / 10)), 0.1),
  bn: (V: number) => 0.125 * Math.exp(-(V + 65) / 80),
};

export function steadyState(V: number) {
  const m = rates.am(V) / (rates.am(V) + rates.bm(V));
  const h = rates.ah(V) / (rates.ah(V) + rates.bh(V));
  const n = rates.an(V) / (rates.an(V) + rates.bn(V));
  return { m, h, n };
}

export function simulate(
  p: HHParams = DEFAULT_HH,
  stimuli: Stimulus[] = [{ start: 5, duration: 1, amplitude: 10 }],
  tMax = 50,
  dt = 0.01,
  sampleEvery = 5,
): HHTrace {
  const phi = Math.pow(3, (p.tempC - 6.3) / 10);
  let V = -65;
  let { m, h, n } = steadyState(V);
  const out: HHTrace = { t: [], V: [], m: [], h: [], n: [], INa: [], IK: [], spikes: [] };
  const Iext = (t: number) => stimuli.reduce((acc, s) => (t >= s.start && t < s.start + s.duration ? acc + s.amplitude : acc), 0);

  const deriv = (t: number, y: [number, number, number, number]) => {
    const [v, mm, hh, nn] = y;
    const INa = p.gNa * mm ** 3 * hh * (v - p.ENa);
    const IK = p.gK * nn ** 4 * (v - p.EK);
    const IL = p.gL * (v - p.EL);
    return [
      (Iext(t) - INa - IK - IL) / p.Cm,
      phi * (rates.am(v) * (1 - mm) - rates.bm(v) * mm),
      phi * (rates.ah(v) * (1 - hh) - rates.bh(v) * hh),
      phi * (rates.an(v) * (1 - nn) - rates.bn(v) * nn),
    ] as [number, number, number, number];
  };

  const steps = Math.round(tMax / dt);
  let prevV = V;
  let rising = false;
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    if (i % sampleEvery === 0) {
      out.t.push(+t.toFixed(3));
      out.V.push(V);
      out.m.push(m);
      out.h.push(h);
      out.n.push(n);
      out.INa.push(p.gNa * m ** 3 * h * (V - p.ENa));
      out.IK.push(p.gK * n ** 4 * (V - p.EK));
    }
    const y: [number, number, number, number] = [V, m, h, n];
    const k1 = deriv(t, y);
    const k2 = deriv(t + dt / 2, y.map((v, j) => v + (dt / 2) * k1[j]) as typeof y);
    const k3 = deriv(t + dt / 2, y.map((v, j) => v + (dt / 2) * k2[j]) as typeof y);
    const k4 = deriv(t + dt, y.map((v, j) => v + dt * k3[j]) as typeof y);
    V += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    m += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    h += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    n += (dt / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    // Detección de picos: máximo local por encima de 0 mV.
    if (V > prevV) rising = true;
    else if (rising && V < prevV) {
      if (prevV > 0) out.spikes.push(+t.toFixed(2));
      rising = false;
    }
    prevV = V;
  }
  return out;
}

export function withDrugs(p: HHParams, drugs: { ttx?: boolean; tea?: boolean }): HHParams {
  return { ...p, gNa: drugs.ttx ? 0 : p.gNa, gK: drugs.tea ? p.gK * 0.1 : p.gK };
}

// ——— Nernst y Goldman-Hodgkin-Katz ———
const R = 8.314;
const F = 96485;

export function nernst(z: number, cOut: number, cIn: number, tempC = 37): number {
  return ((R * (tempC + 273.15)) / (z * F)) * Math.log(cOut / cIn) * 1000;
}

export interface Ions {
  Ko: number; Ki: number; Nao: number; Nai: number; Clo: number; Cli: number;
}
export const DEFAULT_IONS: Ions = { Ko: 5, Ki: 140, Nao: 145, Nai: 15, Clo: 110, Cli: 10 };

export function goldman(ions: Ions, pK = 1, pNa = 0.04, pCl = 0.45, tempC = 37): number {
  const num = pK * ions.Ko + pNa * ions.Nao + pCl * ions.Cli;
  const den = pK * ions.Ki + pNa * ions.Nai + pCl * ions.Clo;
  return ((R * (tempC + 273.15)) / F) * Math.log(num / den) * 1000;
}
