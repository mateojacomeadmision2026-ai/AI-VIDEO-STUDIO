import type { EcgLead, EcgSpec } from '@/engine/types';
import { seeded } from '@/lib/random';

export const LEADS: EcgLead[] = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

const R_AMP: Record<EcgLead, number> = { I: 0.8, II: 1.2, III: 0.6, aVR: -0.8, aVL: 0.4, aVF: 0.8, V1: 0.3, V2: 0.6, V3: 0.9, V4: 1.4, V5: 1.3, V6: 1.0 };
const S_AMP: Record<EcgLead, number> = { I: 0.15, II: 0.2, III: 0.15, aVR: 0.1, aVL: 0.2, aVF: 0.2, V1: 1.2, V2: 1.4, V3: 0.8, V4: 0.4, V5: 0.2, V6: 0.1 };

const gauss = (t: number, mu: number, sigma: number) => Math.exp(-((t - mu) ** 2) / (2 * sigma ** 2));

/** Tiempos de inicio de cada latido en una tira de `seconds`. */
export function beatTimes(spec: EcgSpec, seconds: number, seed = 7): number[] {
  const rnd = seeded(seed);
  const rr = 60 / spec.rate;
  const out: number[] = [];
  let t = 0.15;
  while (t < seconds) {
    out.push(t);
    t += spec.rhythm === 'fa' ? rr * (0.6 + rnd() * 0.8) : rr;
  }
  return out;
}

/** Voltaje (mV) en una derivación en el instante t (s). Modelo didáctico, no fisiológicamente exacto. */
export function voltageAt(spec: EcgSpec, lead: EcgLead, t: number, beats: number[]): number {
  const sign = lead === 'aVR' ? -1 : 1;
  const pr = (spec.prMs ?? 160) / 1000;
  const qrs = (spec.qrsMs ?? 90) / 1000;
  const qt = (spec.qtMs ?? 380) / 1000;
  const st = (spec.st?.[lead] ?? 0) * 0.1;
  let v = 0;
  if (spec.rhythm === 'fa') v += 0.04 * Math.sin(t * 2 * Math.PI * 6.3) + 0.03 * Math.sin(t * 2 * Math.PI * 8.9 + 1);
  for (const b of beats) {
    const x = t - b;
    if (x < -0.05 || x > pr + qt + 0.25) continue;
    if (spec.rhythm !== 'fa') v += sign * 0.15 * gauss(x, 0.07, 0.022);
    if (spec.prDepression && x > 0.12 && x < pr) v += (lead === 'aVR' ? 0.08 : -0.08);
    const q0 = pr;
    const w = qrs / 0.09;
    v += -0.08 * Math.abs(R_AMP[lead]) * gauss(x, q0 + 0.012 * w, 0.006 * w);
    v += R_AMP[lead] * gauss(x, q0 + 0.04 * w, 0.011 * w);
    v += -S_AMP[lead] * gauss(x, q0 + 0.068 * w, 0.01 * w);
    const stStart = q0 + qrs;
    const tPeak = q0 + qt * 0.72;
    if (x >= stStart && x <= q0 + qt) v += st * (x < tPeak ? 1 : Math.max(0, 1 - (x - tPeak) / (q0 + qt - tPeak)));
    const tAmp = (spec.peakedT ? 0.75 : 0.28) * Math.sign(R_AMP[lead] || 1) * (lead === 'V1' ? 0.3 : 1);
    v += tAmp * gauss(x, tPeak, spec.peakedT ? 0.03 : 0.05);
  }
  return v;
}

/** Trazado SVG en milímetros: 25 mm/s y 10 mm/mV. */
export function tracePath(spec: EcgSpec, lead: EcgLead, start: number, seconds: number, beats: number[], x0 = 0, y0 = 0): string {
  const step = 0.004;
  let d = '';
  for (let t = 0; t <= seconds; t += step) {
    const x = x0 + t * 25;
    const y = y0 - voltageAt(spec, lead, start + t, beats) * 10;
    d += `${d ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
  }
  return d;
}
