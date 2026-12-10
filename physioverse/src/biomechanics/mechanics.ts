import { Vector3 } from 'three';
import { forwardKinematics, attachPoint, SEGMENT_BY_ID, type Pose, type WorldMatrices } from '@/simulation-engine/rig';

/**
 * Parámetros antropométricos segmentarios (Winter, 2009, a partir de Dempster):
 * fracción de la masa corporal y posición del centro de masa como fracción de la longitud
 * del segmento desde el extremo proximal. Longitudes segmentarias como fracción de la
 * estatura H (Drillis y Contini, recogidas por Winter). Son promedios poblacionales.
 */
export const WINTER = {
  hand: { mass: 0.006, com: 0.506 },
  forearm: { mass: 0.016, com: 0.43 },
  upperArm: { mass: 0.028, com: 0.436 },
  forearmHand: { mass: 0.022, com: 0.682 },
  foot: { mass: 0.0145, com: 0.5 },
  leg: { mass: 0.0465, com: 0.433 },
  thigh: { mass: 0.1, com: 0.433 },
  legFoot: { mass: 0.061, com: 0.606 },
  headNeck: { mass: 0.081 },
  trunk: { mass: 0.497, com: 0.5 },
} as const;

export const LENGTH_FRACTION = { upperArm: 0.186, forearm: 0.146, hand: 0.108, thigh: 0.245, leg: 0.246, footLength: 0.152 } as const;

export const G = 9.81;

export interface ElbowInput { bodyMass: number; height: number; loadKg: number; forearmAngleDeg: number; momentArmM: number }
export interface StaticResult {
  segmentWeightN: number; loadWeightN: number; segmentLeverM: number; loadLeverM: number;
  segmentMomentNm: number; loadMomentNm: number; totalMomentNm: number; muscleForceN: number; ratioToLoad: number | null;
}

/**
 * Modelo estático plano del codo: antebrazo y mano como un solo segmento rígido; un flexor equivalente
 * con brazo de momento constante; ángulo medido desde la horizontal (0° = antebrazo horizontal).
 * ΣM_codo = 0 → F_m · r = (m_s·g·d_s + m_c·g·d_c) · cos θ
 */
export function elbowStatics(i: ElbowInput): StaticResult {
  const Lf = LENGTH_FRACTION.forearm * i.height;
  const Lh = LENGTH_FRACTION.hand * i.height;
  const ws = WINTER.forearmHand.mass * i.bodyMass * G;
  const wl = i.loadKg * G;
  const ds = WINTER.forearmHand.com * Lf;
  const dl = Lf + 0.4 * Lh; // carga sujeta en la palma (supuesto)
  const c = Math.cos((i.forearmAngleDeg * Math.PI) / 180);
  const sm = ws * ds * c;
  const lm = wl * dl * c;
  const tot = sm + lm;
  const f = Math.abs(tot) / Math.max(1e-4, i.momentArmM);
  return { segmentWeightN: ws, loadWeightN: wl, segmentLeverM: ds * Math.abs(c), loadLeverM: dl * Math.abs(c), segmentMomentNm: sm, loadMomentNm: lm, totalMomentNm: tot, muscleForceN: f, ratioToLoad: wl > 0 ? f / wl : null };
}

export interface KneeInput { bodyMass: number; height: number; ankleLoadKg: number; kneeFlexionDeg: number; momentArmM: number }

/**
 * Extensión de rodilla sentado (muslo horizontal): pierna y pie como un segmento; carga en el tobillo;
 * flexión de rodilla 0° = pierna horizontal (momento máximo), 90° = pierna vertical (momento ≈ 0).
 * F_cuádriceps · r = (m_s·g·d_s + m_c·g·L) · cos φ
 */
export function kneeStatics(i: KneeInput): StaticResult {
  const L = LENGTH_FRACTION.leg * i.height;
  const ws = WINTER.legFoot.mass * i.bodyMass * G;
  const wl = i.ankleLoadKg * G;
  const ds = WINTER.legFoot.com * L;
  const c = Math.cos((i.kneeFlexionDeg * Math.PI) / 180);
  const sm = ws * ds * c;
  const lm = wl * L * c;
  const tot = sm + lm;
  const f = Math.abs(tot) / Math.max(1e-4, i.momentArmM);
  return { segmentWeightN: ws, loadWeightN: wl, segmentLeverM: ds * c, loadLeverM: L * c, segmentMomentNm: sm, loadMomentNm: lm, totalMomentNm: tot, muscleForceN: f, ratioToLoad: wl > 0 ? f / wl : null };
}

/** Centro de masa del cuerpo completo del rig (modelo de 14 segmentos de Winter). */
export function wholeBodyCOM(pose: Pose, world: WorldMatrices = {}) {
  forwardKinematics(pose, world);
  const J = (seg: string) => new Vector3().setFromMatrixPosition(world[seg]!);
  const P = (seg: string, p: readonly [number, number, number]) => attachPoint(world, seg, p, new Vector3());
  const parts: { m: number; p: Vector3; name: string }[] = [];
  for (const s of ['l', 'r'] as const) {
    const sg = s === 'l' ? 1 : -1;
    const hip = J(`thigh_${s}`), knee = J(`shank_${s}`), ankle = J(`foot_${s}`);
    const shoulder = J(`humerus_${s}`), elbow = J(`forearm_${s}`), wrist = J(`hand_${s}`);
    const toe = P(`toes_${s}`, [0.1 * sg, 0.02, 0.19]);
    const heel = P(`foot_${s}`, [0.098 * sg, 0.006, -0.062]);
    parts.push({ name: `muslo_${s}`, m: WINTER.thigh.mass, p: hip.clone().lerp(knee, WINTER.thigh.com) });
    parts.push({ name: `pierna_${s}`, m: WINTER.leg.mass, p: knee.clone().lerp(ankle, WINTER.leg.com) });
    parts.push({ name: `pie_${s}`, m: WINTER.foot.mass, p: heel.clone().lerp(toe, WINTER.foot.com) });
    parts.push({ name: `brazo_${s}`, m: WINTER.upperArm.mass, p: shoulder.clone().lerp(elbow, WINTER.upperArm.com) });
    parts.push({ name: `antebrazo_mano_${s}`, m: WINTER.forearmHand.mass, p: elbow.clone().lerp(wrist, WINTER.forearmHand.com) });
  }
  const hipMid = J('thigh_l').add(J('thigh_r')).multiplyScalar(0.5);
  const shMid = J('humerus_l').add(J('humerus_r')).multiplyScalar(0.5);
  parts.push({ name: 'tronco', m: WINTER.trunk.mass, p: hipMid.clone().lerp(shMid, WINTER.trunk.com) });
  const headO = SEGMENT_BY_ID.head!.origin;
  parts.push({ name: 'cabeza_cuello', m: WINTER.headNeck.mass, p: P('head', [0, headO[1] + 0.07, 0.01]) });
  const total = parts.reduce((a, x) => a + x.m, 0);
  const com = parts.reduce((a, x) => a.addScaledVector(x.p, x.m / total), new Vector3());
  return { com, parts, totalFraction: total };
}

/** Polígono de apoyo simplificado: talones y antepiés de los pies apoyados (proyección XZ). */
export function supportPolygon(world: WorldMatrices, feet: ('l' | 'r')[]) {
  const pts: { x: number; z: number }[] = [];
  for (const s of feet) {
    const sg = s === 'l' ? 1 : -1;
    for (const p of [[0.12 * sg, 0.0, -0.065], [0.075 * sg, 0.0, -0.065], [0.13 * sg, 0.0, 0.13], [0.06 * sg, 0.0, 0.15], [0.1 * sg, 0.0, 0.2]] as const) {
      const v = attachPoint(world, p[2] > 0.17 ? `toes_${s}` : `foot_${s}`, p, new Vector3());
      pts.push({ x: v.x, z: v.z });
    }
  }
  return convexHull(pts);
}

export function convexHull(points: { x: number; z: number }[]) {
  const p = [...points].sort((a, b) => a.x - b.x || a.z - b.z);
  if (p.length < 3) return p;
  const cross = (o: { x: number; z: number }, a: { x: number; z: number }, b: { x: number; z: number }) => (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);
  const lower: typeof p = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 0) lower.pop(); lower.push(q); }
  const upper: typeof p = [];
  for (const q of [...p].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export function pointInPolygon(pt: { x: number; z: number }, poly: { x: number; z: number }[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a.z > pt.z !== b.z > pt.z && pt.x < ((b.x - a.x) * (pt.z - a.z)) / (b.z - a.z) + a.x) inside = !inside;
  }
  return inside;
}

/** Distancia (m) desde el punto al borde del polígono (positiva dentro). */
export function marginToEdge(pt: { x: number; z: number }, poly: { x: number; z: number }[]) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const abx = b.x - a.x, abz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * abx + (pt.z - a.z) * abz) / (abx * abx + abz * abz || 1)));
    best = Math.min(best, Math.hypot(pt.x - (a.x + t * abx), pt.z - (a.z + t * abz)));
  }
  return pointInPolygon(pt, poly) ? best : -best;
}
