import type { ReplaySample } from '@/types/progress';

/** Grabador de muestras de puntero con limitación de frecuencia (por defecto 30 Hz). */
export class ReplayRecorder {
  private samples: ReplaySample[] = [];
  private t0: number | null = null;
  private lastT = -Infinity;
  constructor(private readonly minIntervalMs = 33, private readonly maxSamples = 9000) {}

  record(now: number, x: number, z: number, down: boolean, force = false): void {
    if (this.t0 === null) this.t0 = now;
    const t = now - this.t0;
    if (!force && t - this.lastT < this.minIntervalMs) return;
    if (this.samples.length >= this.maxSamples) return;
    this.lastT = t;
    this.samples.push({ t: Math.round(t), x: Math.round(x * 1000) / 1000, z: Math.round(z * 1000) / 1000, down });
  }

  get data(): ReplaySample[] {
    return this.samples.slice();
  }

  clear(): void {
    this.samples = [];
    this.t0 = null;
    this.lastT = -Infinity;
  }
}

/** Interpolación lineal de la posición en un instante t (ms desde el inicio). */
export function sampleAt(samples: readonly ReplaySample[], t: number): ReplaySample | null {
  if (samples.length === 0) return null;
  const first = samples[0] as ReplaySample;
  if (t <= first.t) return first;
  const last = samples[samples.length - 1] as ReplaySample;
  if (t >= last.t) return last;
  let lo = 0, hi = samples.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((samples[mid] as ReplaySample).t <= t) lo = mid;
    else hi = mid;
  }
  const a = samples[lo] as ReplaySample, b = samples[hi] as ReplaySample;
  const u = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
  return { t, x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, down: a.down };
}
