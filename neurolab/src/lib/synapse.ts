// Modelo educativo de una sinapsis colinérgica neuromuscular y de la sumación en una neurona central.
export interface SynapseConfig {
  botulinum: boolean; // bloquea liberación
  curare: boolean; // antagonista nicotínico competitivo
  neostigmine: boolean; // inhibe acetilcolinesterasa
  lowCa: boolean; // Ca²⁺ extracelular bajo
}

export const SYNAPSE_STEPS = [
  { id: 'pa', label: 'Llega el potencial de acción', detail: 'Despolariza el botón presináptico.' },
  { id: 'ca', label: 'Entrada de Ca²⁺', detail: 'Por canales de Ca²⁺ dependientes de voltaje.' },
  { id: 'exo', label: 'Exocitosis', detail: 'Fusión de vesículas mediada por proteínas SNARE.' },
  { id: 'dif', label: 'Difusión en la hendidura', detail: 'El neurotransmisor cruza ~20–50 nm.' },
  { id: 'rec', label: 'Unión al receptor', detail: 'Receptor nicotínico (ionotrópico): entrada de Na⁺.' },
  { id: 'ppse', label: 'Potencial postsináptico', detail: 'Potencial de placa / PPSE.' },
  { id: 'fin', label: 'Terminación', detail: 'Acetilcolinesterasa hidroliza la ACh; la colina se recapta.' },
] as const;

export interface SynapseResult {
  release: number; // 0..1
  receptorAvailability: number; // 0..1
  durationFactor: number; // ≥1
  epspPeak: number; // mV (relativo)
  reachesThreshold: boolean;
  notes: string[];
}

export const THRESHOLD_MV = 15; // despolarización necesaria (modelo didáctico)

export function evaluateSynapse(c: SynapseConfig): SynapseResult {
  const notes: string[] = [];
  let release = 1;
  if (c.lowCa) { release *= 0.35; notes.push('Ca²⁺ extracelular bajo: menor entrada de Ca²⁺ y menos vesículas liberadas.'); }
  if (c.botulinum) { release *= 0.02; notes.push('Toxina botulínica: escinde proteínas SNARE, casi no hay exocitosis (parálisis flácida).'); }
  let receptorAvailability = 1;
  if (c.curare) { receptorAvailability = 0.25; notes.push('Curare: bloquea de forma competitiva el receptor nicotínico.'); }
  let durationFactor = 1;
  if (c.neostigmine) { durationFactor = 2.5; notes.push('Neostigmina: inhibe la acetilcolinesterasa; la ACh permanece más tiempo y se suma más.'); }
  // Pico: liberación × receptores, con mayor sumación si dura más (saturable).
  const base = 30;
  const epspPeak = base * release * receptorAvailability * Math.min(1.6, 1 + (durationFactor - 1) * 0.4);
  if (c.curare && c.neostigmine) notes.push('La neostigmina puede revertir parcialmente el bloqueo competitivo por curare.');
  if (!notes.length) notes.push('Transmisión normal: el potencial de placa supera ampliamente el umbral (factor de seguridad).');
  return { release, receptorAvailability, durationFactor, epspPeak: +epspPeak.toFixed(1), reachesThreshold: epspPeak >= THRESHOLD_MV, notes };
}

/** Curva de potencial postsináptico (función alfa) para dibujar. */
export function psp(t: number, peak: number, tau: number): number {
  if (t <= 0) return 0;
  return peak * (t / tau) * Math.exp(1 - t / tau);
}

/** Sumación espacial/temporal en neurona central: n entradas excitadoras, k inhibidoras, intervalo (ms). */
export function summation(nExc: number, nInh: number, intervalMs: number, epsp = 4, ipsp = 3, tau = 5) {
  const ts: number[] = [];
  const vs: number[] = [];
  for (let t = 0; t <= 60; t += 0.25) {
    let v = 0;
    for (let i = 0; i < nExc; i++) v += psp(t - i * intervalMs, epsp, tau);
    for (let i = 0; i < nInh; i++) v -= psp(t - i * intervalMs, ipsp, tau);
    ts.push(t);
    vs.push(v);
  }
  const max = Math.max(...vs);
  return { t: ts, v: vs, max, fires: max >= THRESHOLD_MV };
}
