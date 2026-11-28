import type { Muscle, Joint, Nerve, Region, Lesson, GlossaryTerm, ClinicalCase, Source } from './types';
import jointsJson from './joints.json';
import nervesJson from './nerves.json';
import regionsJson from './regions.json';
import cabeza from './muscles/cabeza.json';
import cuello from './muscles/cuello.json';
import tronco from './muscles/tronco.json';
import pelvis from './muscles/pelvis-perine.json';
import cintura from './muscles/cintura-escapular.json';
import ms from './muscles/miembro-superior.json';
import mi from './muscles/miembro-inferior.json';
import lessonsJson from './lessons.json';
import glossaryJson from './glossary.json';
import casesJson from './cases.json';
import sourcesJson from './sources.json';

export const muscles: Muscle[] = [
  ...cabeza, ...cuello, ...tronco, ...pelvis, ...cintura, ...ms, ...mi,
] as Muscle[];
export const joints: Joint[] = jointsJson.joints as Joint[];
export const opposites: Record<string, string> = jointsJson.opposites;
export const romNote: string = jointsJson.note;
export const nerves: Nerve[] = nervesJson.nerves as Nerve[];
export const nervesNote: string = nervesJson.note;
export const regions: Region[] = regionsJson.regions as Region[];
export const layerNames: Record<string, string> = regionsJson.layers;
export const lessons: Lesson[] = lessonsJson as Lesson[];
export const glossary: GlossaryTerm[] = glossaryJson as GlossaryTerm[];
export const cases: ClinicalCase[] = casesJson as ClinicalCase[];
export const sources: Source[] = sourcesJson as Source[];

export const muscleById = new Map(muscles.map((m) => [m.id, m]));
export const jointById = new Map(joints.map((j) => [j.id, j]));
export const nerveById = new Map(nerves.map((n) => [n.id, n]));
export const regionById = new Map(regions.map((r) => [r.id, r]));
export const lessonById = new Map(lessons.map((l) => [l.id, l]));
export const sourceById = new Map(sources.map((s) => [s.id, s]));

export function parseAction(a: string): { joint: string; movement: string } {
  const [joint, movement] = a.split(':');
  return { joint, movement };
}
export function movementLabel(a: string): string {
  const { joint, movement } = parseAction(a);
  const j = jointById.get(joint);
  const m = j?.movements.find((x) => x.id === movement);
  return m && j ? `${m.es} — ${j.es}` : a;
}
export function movementName(jointId: string, movementId: string): string {
  return jointById.get(jointId)?.movements.find((m) => m.id === movementId)?.es ?? movementId;
}
