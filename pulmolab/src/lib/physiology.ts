/**
 * Modelos fisiológicos DIDÁCTICOS de PulmoLab.
 * Todos los supuestos están declarados junto a cada función y se muestran en la interfaz.
 * No son modelos clínicos ni sirven para diagnóstico.
 */

// ---------------------------------------------------------------------------
// Volúmenes y capacidades (mL, BTPS). Valores de referencia didácticos de un
// adulto joven (tradición de textos clásicos de fisiología).
// ---------------------------------------------------------------------------
export interface Volumes { VC: number; VRI: number; VRE: number; VR: number }
export interface Capacities { CI: number; CRF: number; CV: number; CPT: number }

export const REFERENCE_VOLUMES: Volumes = { VC: 500, VRI: 3000, VRE: 1100, VR: 1200 };

export function capacities(v: Volumes): Capacities {
  return {
    CI: v.VC + v.VRI,
    CRF: v.VRE + v.VR,
    CV: v.VRI + v.VC + v.VRE,
    CPT: v.VRI + v.VC + v.VRE + v.VR,
  };
}

/** Qué magnitudes puede medir un espirómetro simple. */
export const SPIROMETRY_MEASURABLE: Record<keyof Volumes | keyof Capacities, boolean> = {
  VC: true, VRI: true, VRE: true, VR: false, CI: true, CV: true, CRF: false, CPT: false,
};

// ---------------------------------------------------------------------------
// Espirometría forzada didáctica
// ---------------------------------------------------------------------------
export type SpiroPattern = 'normal' | 'obstructivo' | 'restrictivo';

export interface ForcedSpirometry {
  pattern: SpiroPattern;
  FVC: number; // mL
  FEV1: number; // mL
  ratio: number;
  PEF: number; // L/s
  /** curva volumen–tiempo: t en s, v en mL espirados */
  vt: { t: number; v: number }[];
  /** curva flujo–volumen: v en mL espirados, f en L/s */
  fv: { v: number; f: number }[];
}

/**
 * Supuestos: el vaciado forzado se modela como exponencial V(t) = FVC·(1 − e^(−t/τ))
 * con un breve ascenso inicial hasta el flujo pico. τ se elige para obtener el FEV1/FVC
 * típico de cada patrón didáctico. La curva flujo–volumen se obtiene derivando; en el
 * patrón obstructivo se añade concavidad (exponente > 1) para ilustrar la "excavación".
 */
export function forcedSpirometry(pattern: SpiroPattern, cv = 4600): ForcedSpirometry {
  const cfg = {
    normal: { fvcFactor: 1.0, ratio: 0.8, shape: 1.0, pef: 9.5 },
    obstructivo: { fvcFactor: 0.85, ratio: 0.55, shape: 1.9, pef: 4.5 },
    restrictivo: { fvcFactor: 0.6, ratio: 0.88, shape: 0.9, pef: 7.0 },
  }[pattern];
  const FVC = Math.round(cv * cfg.fvcFactor);
  const rise = 0.08;
  // τ tal que el volumen a t = 1 s sea ratio·FVC: 0,02 + 0,98·(1 − e^(−(1 − rise)/τ)) = ratio
  const tau = -(1 - rise) / Math.log(1 - (cfg.ratio - 0.02) / 0.98);
  const vt: { t: number; v: number }[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = i * 0.05;
    const te = Math.max(0, t - rise);
    const ramp = t < rise ? (t / rise) ** 2 * 0.02 : 0.02;
    const v = FVC * Math.min(1, ramp + 0.98 * (1 - Math.exp(-te / tau)));
    vt.push({ t: +t.toFixed(2), v: Math.round(v) });
  }
  const FEV1 = vt.find((p) => p.t === 1)?.v ?? Math.round(FVC * cfg.ratio);
  const fv: { v: number; f: number }[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60; // fracción de FVC espirada
    const peakAt = 0.08;
    const f = x < peakAt
      ? cfg.pef * Math.sin((x / peakAt) * (Math.PI / 2))
      : cfg.pef * Math.pow(1 - (x - peakAt) / (1 - peakAt), cfg.shape);
    fv.push({ v: Math.round(x * FVC), f: +Math.max(0, f).toFixed(2) });
  }
  return { pattern, FVC, FEV1, ratio: +(FEV1 / FVC).toFixed(2), PEF: cfg.pef, vt, fv };
}

/** Curva de volumen pulmonar absoluto para el espirograma (incluye VR solo para ilustrar). */
export function spirogram(v: Volumes, breaths = 3): { t: number; vol: number }[] {
  const c = capacities(v);
  const pts: { t: number; vol: number }[] = [];
  let t = 0;
  const push = (vol: number, dt: number) => { t += dt; pts.push({ t: +t.toFixed(2), vol: Math.round(vol) }); };
  pts.push({ t: 0, vol: c.CRF });
  for (let b = 0; b < breaths; b++) {
    for (let k = 1; k <= 10; k++) push(c.CRF + v.VC * Math.sin((k / 10) * (Math.PI / 2)), 0.2);
    for (let k = 1; k <= 10; k++) push(c.CRF + v.VC * Math.cos((k / 10) * (Math.PI / 2)), 0.25);
  }
  // inspiración máxima hasta CPT
  for (let k = 1; k <= 12; k++) push(c.CRF + (c.CPT - c.CRF) * Math.sin((k / 12) * (Math.PI / 2)), 0.25);
  // espiración máxima hasta VR
  for (let k = 1; k <= 16; k++) push(c.CPT - c.CV * Math.sin((k / 16) * (Math.PI / 2)), 0.3);
  // vuelta a CRF
  for (let k = 1; k <= 8; k++) push(v.VR + v.VRE * Math.sin((k / 8) * (Math.PI / 2)), 0.3);
  return pts;
}

// ---------------------------------------------------------------------------
// Mecánica ventilatoria: modelo de un compartimento (R–C)
// ---------------------------------------------------------------------------
export interface VentParams {
  rate: number; // respiraciones/min
  musclePressure: number; // cmH2O, presión muscular máxima generada (inspiración)
  compliance: number; // L/cmH2O del sistema respiratorio
  resistance: number; // cmH2O·s/L
  ieRatio: number; // fracción del ciclo dedicada a la inspiración (0–1)
}

export interface VentSample { t: number; vol: number; flow: number; palv: number; ppl: number; pmus: number }

export const DEFAULT_VENT: VentParams = { rate: 12, musclePressure: 5.5, compliance: 0.1, resistance: 2, ieRatio: 0.4 };

/**
 * Supuestos: P_mus(t) crece de forma suave (1 − cos) durante la inspiración y se relaja
 * exponencialmente (τ = 0,15 s) al comenzar la espiración, que es pasiva. Ecuación de movimiento: P_mus = V/C + R·dV/dt, con V el volumen por
 * encima de la CRF. La presión pleural se estima como Ppl = Ppl_CRF − V/C_pared con
 * Ppl_CRF = −5 cmH2O y una distensibilidad pulmonar 2× la del sistema (C_pulmón ≈ 0,2 L/cmH2O),
 * de forma que Ptp = Palv − Ppl = V/C_pulmón. Palv = −R·flujo (respecto a la atmósfera).
 */
export function simulateVentilation(p: VentParams, cycles = 2, dt = 0.01): VentSample[] {
  const period = 60 / p.rate;
  const ti = period * p.ieRatio;
  const cLung = p.compliance * 2;
  const out: VentSample[] = [];
  let V = 0;
  const total = period * cycles;
  for (let t = 0; t <= total + 1e-9; t += dt) {
    const phase = t % period;
    // Contracción progresiva durante la inspiración y relajación rápida (τ = 0,15 s) al iniciar la espiración
    const pmus = phase < ti
      ? (p.musclePressure * (1 - Math.cos((Math.PI * phase) / ti))) / 2
      : p.musclePressure * Math.exp(-(phase - ti) / 0.15);
    const flow = (pmus - V / p.compliance) / p.resistance; // L/s
    const palv = -p.resistance * flow;
    const ppl = palv - V / cLung - 5;
    out.push({ t: +t.toFixed(3), vol: V * 1000, flow, palv, ppl, pmus });
    V += flow * dt;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Difusión (ley de Fick) y equilibrio en el capilar
// ---------------------------------------------------------------------------
/** Flujo relativo de Fick: A·D·ΔP/T. Unidades arbitrarias normalizadas a 1 en condiciones de referencia. */
export function fickRelative(area: number, thickness: number, deltaP: number, diffCoef: number): number {
  const ref = (70 * 1 * 60) / 0.5;
  return (area * diffCoef * deltaP) / thickness / ref;
}

/** Coeficiente de difusión relativo (solubilidad/√PM). CO2 ≈ 20 × O2. */
export const DIFF_COEF = { O2: 1, CO2: 20 } as const;

/**
 * Equilibrio de la PO2 capilar a lo largo del tránsito: PcO2(t) = PA − (PA − Pv)·e^(−t/τ).
 * Supuesto: τ ∝ espesor/área (normal ≈ 0,05–0,06 s, equilibrio práctico ~0,25 s).
 * La no linealidad real por la curva de la Hb se omite.
 */
export function capillaryEquilibration(PA: number, Pv: number, thicknessRel: number, areaRel: number, transit = 0.75): { t: number; p: number }[] {
  const tau = 0.055 * thicknessRel / Math.max(0.05, areaRel);
  const pts: { t: number; p: number }[] = [];
  for (let i = 0; i <= 75; i++) {
    const t = (transit * i) / 75;
    pts.push({ t: +t.toFixed(3), p: PA - (PA - Pv) * Math.exp(-t / tau) });
  }
  return pts;
}

// ---------------------------------------------------------------------------
// Curva de disociación de la hemoglobina (ecuación de Hill)
// ---------------------------------------------------------------------------
export const HILL_N = 2.7;
export const P50_STD = 26.8;

export interface ShiftParams { pH: number; temp: number; pco2: number; dpg: number }
export const STD_SHIFT: ShiftParams = { pH: 7.4, temp: 37, pco2: 40, dpg: 5 };

/**
 * P50 ajustada. Supuestos aproximados: coeficiente de Bohr Δlog P50/ΔpH ≈ −0,48;
 * temperatura Δlog P50/°C ≈ +0,024; efecto CO2 independiente del pH Δlog P50/Δlog PCO2 ≈ +0,06;
 * 2,3-BPG: +0,8 mmHg de P50 por mmol/L sobre 5 (lineal, solo ilustrativo).
 */
export function adjustedP50(s: ShiftParams): number {
  const logShift = -0.48 * (s.pH - 7.4) + 0.024 * (s.temp - 37) + 0.06 * Math.log10(Math.max(1, s.pco2) / 40);
  return P50_STD * Math.pow(10, logShift) + 0.8 * (s.dpg - 5);
}

export function saturation(po2: number, p50 = P50_STD, n = HILL_N): number {
  if (po2 <= 0) return 0;
  const r = Math.pow(po2 / p50, n);
  return r / (1 + r);
}

/** PO2 a partir de la saturación (inversa de Hill). */
export function po2FromSat(s: number, p50 = P50_STD, n = HILL_N): number {
  const sc = Math.min(0.99999, Math.max(1e-6, s));
  return p50 * Math.pow(sc / (1 - sc), 1 / n);
}

/** Contenido de O2 (mL O2/dL): 1,34·Hb·S + 0,003·PO2. */
export function o2Content(hb: number, po2: number, p50 = P50_STD): number {
  return 1.34 * hb * saturation(po2, p50) + 0.003 * po2;
}

export const CO2_TRANSPORT = [
  { forma: 'Bicarbonato (HCO3−)', fraccion: 0.7 },
  { forma: 'Carbaminohemoglobina', fraccion: 0.23 },
  { forma: 'Disuelto', fraccion: 0.07 },
] as const;

// ---------------------------------------------------------------------------
// Gas alveolar y modelo V/Q
// ---------------------------------------------------------------------------
export const PH2O = 47; // mmHg a 37 °C

export function inspiredPO2(fio2: number, patm = 760): number {
  return fio2 * (patm - PH2O);
}

/** Ecuación simplificada del gas alveolar: PAO2 = PIO2 − PaCO2/R. */
export function alveolarPO2(fio2: number, paco2: number, R = 0.8, patm = 760): number {
  return inspiredPO2(fio2, patm) - paco2 / R;
}

export interface VQUnitResult { va: number; q: number; vq: number; PAO2: number; PACO2: number; CcO2: number; ScO2: number }
export interface VQParams { fio2: number; patm: number; hb: number; pvo2: number; pvco2: number }
export const DEFAULT_VQ: VQParams = { fio2: 0.21, patm: 760, hb: 15, pvo2: 40, pvco2: 46 };

/** Pendiente de la curva de CO2 linealizada (mL CO2/dL por mmHg). */
const CO2_SLOPE = 0.67;
/** Factor de conversión ventilación BTPS (L/min) → mL STPD de gas por mmHg de presión parcial. */
function gasFactor(patm: number): number {
  const btpsToStpd = (273 / 310) * ((patm - PH2O) / 760);
  return (1000 * btpsToStpd) / (patm - PH2O);
}

/**
 * Resuelve una unidad alveolar en estado estacionario.
 * Supuestos: equilibrio completo entre alvéolo y sangre capilar final; sangre venosa mixta fija;
 * curva de O2 de Hill (estándar); curva de CO2 linealizada (pendiente 0,67 mL/dL/mmHg);
 * se ignoran el efecto Haldane, la diferencia entre volúmenes inspirado y espirado y el gas inspirado con CO2.
 * va: ventilación alveolar (L/min BTPS); q: flujo sanguíneo (L/min).
 */
export function solveVQUnit(va: number, q: number, p: VQParams = DEFAULT_VQ): VQUnitResult {
  const PIO2 = inspiredPO2(p.fio2, p.patm);
  const k = gasFactor(p.patm);
  const CvO2 = o2Content(p.hb, p.pvo2);
  if (q <= 1e-6) {
    // espacio muerto: gas alveolar = gas inspirado
    return { va, q, vq: Infinity, PAO2: PIO2, PACO2: 0, CcO2: o2Content(p.hb, PIO2), ScO2: saturation(PIO2) };
  }
  if (va <= 1e-6) {
    // shunt: la sangre sale con composición venosa mixta
    return { va, q, vq: 0, PAO2: p.pvo2, PACO2: p.pvco2, CcO2: CvO2, ScO2: saturation(p.pvo2) };
  }
  // CO2 (forma cerrada con curva lineal)
  const PACO2 = (q * 10 * CO2_SLOPE * p.pvco2) / (va * k + q * 10 * CO2_SLOPE);
  // O2 por bisección: va·k·(PIO2 − P) = q·10·(Cc(P) − Cv)
  let lo = p.pvo2, hi = PIO2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const f = va * k * (PIO2 - mid) - q * 10 * (o2Content(p.hb, mid) - CvO2);
    if (f > 0) lo = mid; else hi = mid;
  }
  const PAO2 = (lo + hi) / 2;
  return { va, q, vq: va / q, PAO2, PACO2, CcO2: o2Content(p.hb, PAO2), ScO2: saturation(PAO2) };
}

export interface VQMixResult { units: VQUnitResult[]; CaO2: number; SaO2: number; PaO2: number; PaCO2: number; shuntFraction: number; deadSpaceFraction: number }

/**
 * Mezcla de sangre arterial a partir de varias unidades + fracción de shunt anatómico.
 * PaO2 se obtiene invirtiendo el contenido de O2 mezclado (se desprecia la parte disuelta en la inversión
 * mediante iteración). PaCO2 se aproxima por mezcla lineal de presiones ponderada por flujo.
 */
export function mixUnits(units: { va: number; q: number }[], p: VQParams = DEFAULT_VQ): VQMixResult {
  const res = units.map((u) => solveVQUnit(u.va, u.q, p));
  const qTot = res.reduce((s, r) => s + r.q, 0);
  const vaTot = res.reduce((s, r) => s + r.va, 0);
  const CaO2 = qTot > 0 ? res.reduce((s, r) => s + r.CcO2 * r.q, 0) / qTot : 0;
  const PaCO2 = qTot > 0 ? res.reduce((s, r) => s + r.PACO2 * r.q, 0) / qTot : 0;
  // invertir contenido → PO2
  let lo = 1, hi = 700;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (o2Content(p.hb, mid) < CaO2) lo = mid; else hi = mid;
  }
  const PaO2 = (lo + hi) / 2;
  const shuntQ = res.filter((r) => r.va <= 1e-6).reduce((s, r) => s + r.q, 0);
  const deadVA = res.filter((r) => r.q <= 1e-6).reduce((s, r) => s + r.va, 0);
  return { units: res, CaO2, SaO2: saturation(PaO2), PaO2, PaCO2, shuntFraction: qTot ? shuntQ / qTot : 0, deadSpaceFraction: vaTot ? deadVA / vaTot : 0 };
}

// ---------------------------------------------------------------------------
// Ácido–base
// ---------------------------------------------------------------------------
export function henderson(hco3: number, paco2: number): number {
  return 6.1 + Math.log10(hco3 / (0.03 * paco2));
}

export interface AcidBaseReading {
  pH: number;
  estado: 'acidemia' | 'alcalemia' | 'normal';
  primario: string;
  compensacion: string;
  notas: string[];
}

/**
 * Intérprete didáctico de reglas aproximadas (no clínico). Rangos: pH 7,35–7,45; PaCO2 35–45; HCO3 22–26.
 */
export function interpretAcidBase(hco3: number, paco2: number): AcidBaseReading {
  const pH = henderson(hco3, paco2);
  const notas: string[] = [];
  let estado: AcidBaseReading['estado'] = 'normal';
  if (pH < 7.35) estado = 'acidemia';
  else if (pH > 7.45) estado = 'alcalemia';
  let primario = 'Sin alteración primaria evidente';
  let compensacion = '—';
  const dCO2 = paco2 - 40;
  if (estado === 'acidemia') {
    if (paco2 > 45 && hco3 >= 22) {
      primario = 'Acidosis respiratoria';
      const aguda = 24 + dCO2 / 10;
      const cronica = 24 + 3.5 * (dCO2 / 10);
      compensacion = `HCO3− esperado ≈ ${aguda.toFixed(1)} (aguda) a ${cronica.toFixed(1)} (crónica) mmol/L`;
      if (hco3 > cronica + 2) notas.push('HCO3− mayor de lo esperado: posible alcalosis metabólica asociada.');
      if (hco3 < aguda - 2) notas.push('HCO3− menor de lo esperado: posible acidosis metabólica asociada.');
    } else if (hco3 < 22) {
      primario = 'Acidosis metabólica';
      const esperado = 1.5 * hco3 + 8;
      compensacion = `PaCO2 esperada (Winter) ≈ ${esperado.toFixed(0)} ± 2 mmHg`;
      if (paco2 > esperado + 2) notas.push('PaCO2 mayor de lo esperado: posible acidosis respiratoria asociada.');
      if (paco2 < esperado - 2) notas.push('PaCO2 menor de lo esperado: posible alcalosis respiratoria asociada.');
      if (paco2 > 45) notas.push('Alteración mixta: acidosis metabólica y respiratoria.');
    }
  } else if (estado === 'alcalemia') {
    if (paco2 < 35 && hco3 <= 26) {
      primario = 'Alcalosis respiratoria';
      const aguda = 24 + 2 * (dCO2 / 10);
      const cronica = 24 + 4.5 * (dCO2 / 10);
      compensacion = `HCO3− esperado ≈ ${aguda.toFixed(1)} (aguda) a ${cronica.toFixed(1)} (crónica) mmol/L`;
    } else if (hco3 > 26) {
      primario = 'Alcalosis metabólica';
      const esperado = 40 + 0.7 * (hco3 - 24);
      compensacion = `PaCO2 esperada ≈ ${esperado.toFixed(0)} ± 5 mmHg`;
      if (paco2 < 35) notas.push('Alteración mixta: alcalosis metabólica y respiratoria.');
    }
  } else if (paco2 > 45 && hco3 > 26) {
    primario = 'pH normal con PaCO2 y HCO3− altos';
    notas.push('Puede reflejar una acidosis respiratoria crónica compensada o una alteración mixta.');
  } else if (paco2 < 35 && hco3 < 22) {
    primario = 'pH normal con PaCO2 y HCO3− bajos';
    notas.push('Puede reflejar una alcalosis respiratoria crónica compensada o una alteración mixta.');
  }
  notas.push('Interpretación didáctica basada en reglas aproximadas; no sustituye la valoración clínica.');
  return { pH, estado, primario, compensacion, notas };
}

export const MMHG_TO_CMH2O = 1.36;
