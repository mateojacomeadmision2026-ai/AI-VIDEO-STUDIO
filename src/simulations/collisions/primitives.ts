import { clamp, dot2, len2, sub2, type Vec2 } from '../geometry/vec';

export interface SegmentProjection {
  /** Parámetro 0..1 sobre el segmento. */
  t: number;
  /** Distancia del punto al segmento. */
  distance: number;
  point: Vec2;
}

export function projectOnSegment(p: Vec2, a: Vec2, b: Vec2): SegmentProjection {
  const ab = sub2(b, a);
  const lenSq = dot2(ab, ab);
  const t = lenSq === 0 ? 0 : clamp(dot2(sub2(p, a), ab) / lenSq, 0, 1);
  const point = { x: a.x + ab.x * t, z: a.z + ab.z * t };
  return { t, distance: len2(sub2(p, point)), point };
}

export interface PolylineProjection {
  distance: number;
  /** Longitud de arco acumulada hasta el punto proyectado. */
  arcLength: number;
  point: Vec2;
}

export function projectOnPolyline(p: Vec2, pts: readonly Vec2[]): PolylineProjection {
  if (pts.length === 0) throw new Error('Polilínea vacía');
  const first = pts[0] as Vec2;
  if (pts.length === 1) return { distance: len2(sub2(p, first)), arcLength: 0, point: first };
  let best: PolylineProjection = { distance: Infinity, arcLength: 0, point: first };
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i] as Vec2;
    const b = pts[i + 1] as Vec2;
    const segLen = len2(sub2(b, a));
    const pr = projectOnSegment(p, a, b);
    if (pr.distance < best.distance) best = { distance: pr.distance, arcLength: acc + pr.t * segLen, point: pr.point };
    acc += segLen;
  }
  return best;
}

export function polylineLength(pts: readonly Vec2[]): number {
  let acc = 0;
  for (let i = 0; i < pts.length - 1; i++) acc += len2(sub2(pts[i + 1] as Vec2, pts[i] as Vec2));
  return acc;
}

/** ¿El segmento AB cruza la recta z = zLine dentro del rango |x| <= halfLength? */
export function crossesLineZ(a: Vec2, b: Vec2, zLine: number, halfLength: number): boolean {
  if ((a.z - zLine) * (b.z - zLine) > 0) return false;
  if (a.z === b.z) return a.z === zLine && Math.min(Math.abs(a.x), Math.abs(b.x)) <= halfLength;
  const t = (zLine - a.z) / (b.z - a.z);
  const x = a.x + (b.x - a.x) * t;
  return Math.abs(x) <= halfLength;
}

export function insideRect(p: Vec2, halfW: number, halfD: number): boolean {
  return Math.abs(p.x) <= halfW && Math.abs(p.z) <= halfD;
}

export function circleHit(p: Vec2, center: Vec2, radius: number): boolean {
  return len2(sub2(p, center)) <= radius;
}
