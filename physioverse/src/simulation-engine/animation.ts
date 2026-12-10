import { Vector3 } from 'three';
import { attachPoint, forwardKinematics, type Pose, type V3, type WorldMatrices } from './rig';
import type { ExerciseAnimation, GroundLock, Keyframe } from '@/data/exercises';

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Interpola los fotogramas clave (con suavizado) en la fase t ∈ [0,1). */
export function sampleKeyframes(frames: Keyframe[], t: number, base: Record<string, number> = {}): Record<string, number> {
  if (!frames.length) return {};
  const keys = new Set<string>();
  for (const f of frames) for (const k of Object.keys(f.a)) keys.add(k);
  let i = 0;
  while (i < frames.length - 1 && frames[i + 1]!.t <= t) i++;
  const a = frames[i]!;
  const b = frames[Math.min(frames.length - 1, i + 1)]!;
  const span = b.t - a.t;
  const u = span > 0 ? smooth(Math.min(1, Math.max(0, (t - a.t) / span))) : 0;
  const out: Record<string, number> = {};
  for (const k of keys) out[k] = (a.a[k] ?? base[k] ?? 0) * (1 - u) + (b.a[k] ?? base[k] ?? 0) * u;
  return out;
}

// Puntos de la suela del pie (reposo, lado izquierdo; el derecho se refleja).
const HEEL: V3 = [0.098, 0.006, -0.062];
const TOE: V3 = [0.088, 0.004, 0.13];
const TOE_TIP: V3 = [0.09, 0.006, 0.2];
const mir = (p: V3, s: 'l' | 'r'): V3 => (s === 'l' ? p : [-p[0], p[1], p[2]]);

const _w: WorldMatrices = {};
const _a = new Vector3();
const _b = new Vector3();
const _c = new Vector3();

function footPoints(world: WorldMatrices, s: 'l' | 'r') {
  const heel = attachPoint(world, `foot_${s}`, mir(HEEL, s), _a.clone());
  const toe = attachPoint(world, `foot_${s}`, mir(TOE, s), _b.clone());
  const tip = attachPoint(world, `toes_${s}`, mir(TOE_TIP, s), _c.clone());
  return { heel, toe, tip, minY: Math.min(heel.y, toe.y, tip.y) };
}

/**
 * Ajusta la traslación de la pelvis para que el pie (o pies) de apoyo permanezcan fijos
 * sobre el suelo. Es una restricción cinemática sencilla, no un modelo dinámico.
 */
export function applyGround(pose: Pose, lock: GroundLock | undefined): Pose {
  if (!lock || lock === 'none' || pose.bodyRot) return pose;
  const root0: V3 = pose.root ?? [0, 0, 0];
  const p0: Pose = { ...pose, root: [0, 0, 0] };
  forwardKinematics(p0, _w);
  const restW: WorldMatrices = {};
  forwardKinematics({ angles: {} }, restW);
  const feet: ('l' | 'r')[] = lock === 'both' || lock === 'auto-y' ? ['l', 'r'] : typeof lock === 'object' ? [lock.foot] : [lock];
  const h = typeof lock === 'object' ? lock.h : 0;
  if (lock === 'auto-y') {
    const m = Math.min(footPoints(_w, 'l').minY, footPoints(_w, 'r').minY);
    return { ...pose, root: [root0[0], -m, root0[2]] };
  }
  let dx = 0, dz = 0, dy = 0;
  for (const s of feet) {
    const now = footPoints(_w, s);
    const rest = footPoints(restW, s);
    const anchorNow = now.heel.y < now.toe.y + 0.01 ? now.heel.clone().add(now.toe).multiplyScalar(0.5) : now.toe;
    const anchorRest = now.heel.y < now.toe.y + 0.01 ? rest.heel.clone().add(rest.toe).multiplyScalar(0.5) : rest.toe;
    dx += anchorRest.x - anchorNow.x;
    dz += anchorRest.z - anchorNow.z;
    dy += h - now.minY;
  }
  const n = feet.length;
  return { ...pose, root: [dx / n, dy / n, dz / n] };
}

/** Pose completa de un ejercicio en la fase t. */
export function exercisePose(anim: ExerciseAnimation, t: number): Pose {
  const base = anim.base.angles ?? {};
  const angles = { ...base, ...sampleKeyframes(anim.frames, t, base) };
  const pose: Pose = { angles, root: anim.base.root ?? [0, 0, 0], ...(anim.base.bodyRot ? { bodyRot: anim.base.bodyRot } : {}) };
  return applyGround(pose, anim.ground);
}
