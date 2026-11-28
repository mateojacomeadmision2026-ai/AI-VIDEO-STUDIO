import { muscles, jointById, opposites } from '../data';
import type { Muscle, Movement } from '../data/types';

export function clampAngle(jointId: string, view: 'sagital' | 'frontal' | 'transversal', angle: number): number {
  const lim = jointById.get(jointId)?.limits[view];
  if (!lim) return 0;
  return Math.min(lim[1], Math.max(lim[0], angle));
}

/** Ángulo para un progreso t∈[0,1] de un movimiento, siempre dentro de los límites articulares. */
export function angleAt(jointId: string, mv: Movement, t: number): number {
  if (!mv.anim) return 0;
  const tt = Math.min(1, Math.max(0, t));
  return clampAngle(jointId, mv.anim.view, mv.anim.from + (mv.anim.to - mv.anim.from) * tt);
}

export interface MovementRoles { agonists: Muscle[]; synergists: Muscle[]; antagonists: Muscle[]; stabilizers: Muscle[] }

/** Clasifica músculos para un movimiento según las fichas: a1 = agonista, a2 = sinergista, opuesto = antagonista. */
export function rolesFor(jointId: string, movementId: string): MovementRoles {
  const key = `${jointId}:${movementId}`;
  const opp = opposites[movementId];
  const oppKey = opp ? `${jointId}:${opp}` : null;
  const agonists = muscles.filter((m) => m.a1.includes(key));
  const synergists = muscles.filter((m) => m.a2.includes(key));
  const antagonists = oppKey ? muscles.filter((m) => m.a1.includes(oppKey)) : [];
  const stabilizers = muscles.filter((m) => m.stab && (m.a1.concat(m.a2).some((a) => a.startsWith(jointId + ':')) || (jointId === 'hombro' && m.region === 'cintura-escapular') || (jointId === 'cadera' && m.id.startsWith('gluteo'))) && !agonists.includes(m));
  return { agonists, synergists, antagonists, stabilizers };
}
