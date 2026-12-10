/**
 * Hilo de sutura virtual como cadena de partículas con integración de Verlet y
 * restricciones de distancia (Position-Based Dynamics simplificado).
 * Representación visual: no modela propiedades reales del material de sutura.
 */
export interface RopeOptions {
  segments: number;
  segmentLength: number;
  gravity: number;
  damping: number;
  iterations: number;
  floorY: (x: number, z: number) => number;
  radius: number;
}

export class Rope {
  readonly n: number;
  readonly pos: Float32Array;
  readonly prev: Float32Array;
  readonly pinned: Map<number, [number, number, number]> = new Map();
  opts: RopeOptions;

  constructor(start: [number, number, number], opts: RopeOptions) {
    this.opts = opts;
    this.n = opts.segments + 1;
    this.pos = new Float32Array(this.n * 3);
    this.prev = new Float32Array(this.n * 3);
    for (let i = 0; i < this.n; i++) {
      this.pos[i * 3] = start[0] + i * opts.segmentLength;
      this.pos[i * 3 + 1] = start[1];
      this.pos[i * 3 + 2] = start[2];
    }
    this.prev.set(this.pos);
  }

  pin(i: number, p: [number, number, number]): void {
    this.pinned.set(i, p);
  }

  unpin(i: number): void {
    this.pinned.delete(i);
  }

  point(i: number): [number, number, number] {
    return [this.pos[i * 3] as number, this.pos[i * 3 + 1] as number, this.pos[i * 3 + 2] as number];
  }

  step(dt: number): void {
    const { gravity, damping, iterations, segmentLength, floorY, radius } = this.opts;
    const h = Math.min(dt, 1 / 30);
    const p = this.pos;
    const q = this.prev;
    for (let i = 0; i < this.n; i++) {
      const k = i * 3;
      const x = p[k] as number, y = p[k + 1] as number, z = p[k + 2] as number;
      const vx = (x - (q[k] as number)) * damping;
      const vy = (y - (q[k + 1] as number)) * damping;
      const vz = (z - (q[k + 2] as number)) * damping;
      q[k] = x; q[k + 1] = y; q[k + 2] = z;
      p[k] = x + vx;
      p[k + 1] = y + vy - gravity * h * h;
      p[k + 2] = z + vz;
    }
    for (let it = 0; it < iterations; it++) {
      for (let i = 0; i < this.n - 1; i++) {
        const a = i * 3, b = (i + 1) * 3;
        const dx = (p[b] as number) - (p[a] as number);
        const dy = (p[b + 1] as number) - (p[a + 1] as number);
        const dz = (p[b + 2] as number) - (p[a + 2] as number);
        const d = Math.hypot(dx, dy, dz) || 1e-9;
        const diff = (d - segmentLength) / d;
        const wa = this.pinned.has(i) ? 0 : 1;
        const wb = this.pinned.has(i + 1) ? 0 : 1;
        const w = wa + wb;
        if (w === 0) continue;
        const ca = (wa / w) * diff, cb = (wb / w) * diff;
        p[a] = (p[a] as number) + dx * ca; p[a + 1] = (p[a + 1] as number) + dy * ca; p[a + 2] = (p[a + 2] as number) + dz * ca;
        p[b] = (p[b] as number) - dx * cb; p[b + 1] = (p[b + 1] as number) - dy * cb; p[b + 2] = (p[b + 2] as number) - dz * cb;
      }
      for (const [i, pp] of this.pinned) {
        p[i * 3] = pp[0]; p[i * 3 + 1] = pp[1]; p[i * 3 + 2] = pp[2];
      }
      // Colisión con la superficie de la almohadilla.
      for (let i = 0; i < this.n; i++) {
        if (this.pinned.has(i)) continue;
        const k = i * 3;
        const fy = floorY(p[k] as number, p[k + 2] as number) + radius;
        if ((p[k + 1] as number) < fy) {
          p[k + 1] = fy;
          // fricción simple
          q[k] = (q[k] as number) * 0.5 + (p[k] as number) * 0.5;
          q[k + 2] = (q[k + 2] as number) * 0.5 + (p[k + 2] as number) * 0.5;
        }
      }
    }
  }

  length(): number {
    let acc = 0;
    for (let i = 0; i < this.n - 1; i++) {
      const a = this.point(i), b = this.point(i + 1);
      acc += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    }
    return acc;
  }
}
