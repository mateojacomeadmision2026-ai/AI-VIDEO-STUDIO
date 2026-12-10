import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Euler, Matrix4, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createSweep } from '@/graphics/geometry/sweep';
import type { V3 } from '@/simulation-engine/rig';

/** Lado de autoría: todo se escribe para el lado izquierdo (+X) y se refleja para el derecho. */
export type Side = 'l' | 'r';

export interface Ctx {
  side: Side;
  /** Refleja una coordenada de reposo según el lado. */
  P: (x: number, y: number, z: number) => V3;
  /** Identificador de segmento con sufijo de lado. */
  S: (base: string) => string;
  /** Escala de resolución (perfil gráfico). */
  q: number;
}

export function ctxFor(side: Side, q: number): Ctx {
  return {
    side,
    q,
    P: (x, y, z) => (side === 'l' ? [x, y, z] : [-x, y, z]),
    S: (b) => (['pelvis', 'lumbar', 'thorax', 'neck', 'head', 'jaw'].includes(b) ? b : `${b}_${side}`),
  };
}

export const v = (p: V3) => new Vector3(p[0], p[1], p[2]);

export function rings(n: number, q: number) {
  return Math.max(4, Math.round(n * q));
}

/** Elipsoide (con rotación opcional en grados). Se usa como parte de huesos compuestos. */
export function ellipsoid(c: V3, r: V3, q: number, rot?: V3): BufferGeometry {
  const g = new SphereGeometry(1, rings(18, q), rings(12, q));
  g.scale(r[0], r[1], r[2]);
  if (rot) g.applyMatrix4(new Matrix4().makeRotationFromEuler(new Euler((rot[0] * Math.PI) / 180, (rot[1] * Math.PI) / 180, (rot[2] * Math.PI) / 180)));
  g.translate(c[0], c[1], c[2]);
  return g;
}

/** Hueso o estructura tubular estática a lo largo de una trayectoria con perfil de radio. */
export function tube(points: V3[], radius: (t: number) => number, q: number, opts: { rings?: number; radial?: number; flatten?: number; flattenDir?: V3; caps?: boolean } = {}): BufferGeometry {
  return createSweep(points.map(v), {
    rings: rings(opts.rings ?? 18, q),
    radial: rings(opts.radial ?? 12, q),
    radius,
    flatten: opts.flatten,
    flattenDir: opts.flattenDir ? v(opts.flattenDir).normalize() : undefined,
    caps: opts.caps ?? true,
  });
}

/**
 * Parche curvo entre dos curvas (p. ej., ala ilíaca, escápula). Superficie de doble cara
 * con un abombamiento opcional a lo largo de la normal.
 */
export function patch(curveA: V3[], curveB: V3[], q: number, bulge = 0, bulgeDir: V3 = [0, 0, 0]): BufferGeometry {
  const nu = rings(16, q);
  const nv = rings(10, q);
  const ca = new CatmullRomCurve3(curveA.map(v));
  const cb = new CatmullRomCurve3(curveB.map(v));
  const bd = v(bulgeDir);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const pa = new Vector3();
  const pb = new Vector3();
  for (let i = 0; i <= nu; i++) {
    ca.getPointAt(i / nu, pa);
    cb.getPointAt(i / nu, pb);
    for (let j = 0; j <= nv; j++) {
      const t = j / nv;
      const p = pa.clone().lerp(pb, t);
      const s = Math.sin(t * Math.PI) * Math.sin((i / nu) * Math.PI);
      p.addScaledVector(bd, bulge * s);
      pos.push(p.x, p.y, p.z);
      uv.push(i / nu, t);
    }
  }
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Fusiona geometrías asegurando atributos compatibles (posición, normal, uv). */
export function merge(parts: BufferGeometry[]): BufferGeometry {
  const clean = parts.map((g) => {
    const n = g.index ? g : g;
    if (!n.getAttribute('normal')) n.computeVertexNormals();
    if (!n.getAttribute('uv')) {
      const c = n.getAttribute('position').count;
      n.setAttribute('uv', new BufferAttribute(new Float32Array(c * 2), 2));
    }
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    return n.index ? n : n.toNonIndexed();
  });
  const allIndexed = clean.every((g) => g.index);
  const list = allIndexed ? clean : clean.map((g) => (g.index ? g.toNonIndexed() : g));
  const m = mergeGeometries(list, false);
  if (!m) throw new Error('No se pudieron fusionar las geometrías');
  return m;
}

function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf), t = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dx = 0; dx <= 1; dx++)
    for (let dy = 0; dy <= 1; dy++)
      for (let dz = 0; dz <= 1; dz++) {
        const wgt = (dx ? u : 1 - u) * (dy ? w : 1 - w) * (dz ? t : 1 - t);
        r += wgt * hash3(xi + dx, yi + dy, zi + dz);
      }
  return r;
}

/** Relieve orgánico: desplaza vértices a lo largo de la normal con ruido suave. */
export function organic(g: BufferGeometry, amp: number, freq = 140): BufferGeometry {
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  const p = g.getAttribute('position') as BufferAttribute;
  const n = g.getAttribute('normal') as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = (noise3(x * freq, y * freq, z * freq) - 0.5) * 2 * amp + (noise3(x * freq * 3, y * freq * 3, z * freq * 3) - 0.5) * amp * 0.5;
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

/** Perfil de radio constante con extremos redondeados. */
export const rounded = (r: number, end = 0.85) => (t: number) => r * (end + (1 - end) * Math.sin(Math.min(1, Math.min(t, 1 - t) / 0.12) * (Math.PI / 2)));
/** Perfil de radio lineal de r0 a r1. */
export const taper = (r0: number, r1: number) => (t: number) => r0 + (r1 - r0) * t;
/** Perfil por puntos [t, r] interpolados linealmente. */
export function profile(pts: [number, number][]) {
  return (t: number) => {
    for (let i = 1; i < pts.length; i++) {
      const [t1, r1] = pts[i]!;
      const [t0, r0] = pts[i - 1]!;
      if (t <= t1) return r0 + ((r1 - r0) * (t - t0)) / Math.max(1e-6, t1 - t0);
    }
    return pts[pts.length - 1]![1];
  };
}
