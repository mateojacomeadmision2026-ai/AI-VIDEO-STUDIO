import { ALL_STRUCTURES } from '@/anatomy/registry';
import { KIND_LABEL } from '@/types/content';
import { EXERCISES } from '@/data/exercises';
import { INJURIES } from '@/data/injuries';
import { SPECIALTIES } from '@/data/specialties';
import { CASES } from '@/data/cases';
import { SUBJECTS } from '@/data/academy';
import { REFERENCES } from '@/data/references';
import { JOINTS } from '@/data/anatomy/joints';
import { ROOMS } from '@/data/rehab';
import { MODULES } from '@/app/navigation';
import { INSTRUMENTS } from '@/data/assessments';
import { matchScore } from '@/utils/text';
import type { ItemKind } from '@/stores/userStore';

export interface SearchItem {
  kind: ItemKind;
  id: string;
  title: string;
  subtitle: string;
  path: string;
  text: string;
  icon: string;
}

let index: SearchItem[] | null = null;

/** Índice local de todo el contenido (se construye una vez, sin red). */
export function getIndex(): SearchItem[] {
  if (index) return index;
  index = [
    ...MODULES.map((m) => ({ kind: 'modulo' as const, id: m.id, title: m.title, subtitle: 'Módulo', path: m.path, text: m.description, icon: m.icon })),
    ...ALL_STRUCTURES.map((s) => ({ kind: 'estructura' as const, id: s.id, title: s.name, subtitle: KIND_LABEL[s.kind], path: `/atlas/${s.id}`, text: `${s.latin ?? ''} ${s.description} ${s.clinical ?? ''}`, icon: 'atlas' })),
    ...JOINTS.map((j) => ({ kind: 'articulacion' as const, id: j.id, title: j.name, subtitle: 'Articulación · simulador', path: `/biomecanica?tab=articular&joint=${j.id}`, text: `${j.type} ${j.description}`, icon: 'biomech' })),
    ...SPECIALTIES.map((s) => ({ kind: 'especialidad' as const, id: s.id, title: s.name, subtitle: 'Especialidad', path: `/especialidades/${s.id}`, text: `${s.intro} ${s.conditions.map((c) => c.name).join(' ')}`, icon: 'specialties' })),
    ...EXERCISES.map((e) => ({ kind: 'ejercicio' as const, id: e.id, title: e.name, subtitle: 'Ejercicio', path: `/ejercicios/${e.id}`, text: `${e.summary} ${e.goals.join(' ')}`, icon: 'exercise' })),
    ...INJURIES.map((i) => ({ kind: 'lesion' as const, id: i.id, title: i.name, subtitle: 'Lesión', path: `/lesiones/${i.id}`, text: `${i.summary} ${i.mechanism.join(' ')}`, icon: 'injury' })),
    ...CASES.map((c) => ({ kind: 'caso' as const, id: c.id, title: c.title, subtitle: `Caso ficticio · ${c.persona}`, path: `/casos/${c.id}`, text: c.reason, icon: 'cases' })),
    ...SUBJECTS.flatMap((s) => [
      { kind: 'leccion' as const, id: s.id, title: s.name, subtitle: 'Materia', path: `/academia/${s.id}`, text: `${s.description} ${s.syllabus.join(' ')}`, icon: 'academy' },
      ...s.lessons.map((l) => ({ kind: 'leccion' as const, id: l.id, title: l.title, subtitle: `Lección · ${s.name}`, path: `/academia/${s.id}#${l.id}`, text: l.body.join(' '), icon: 'book' })),
    ]),
    ...REFERENCES.map((r) => ({ kind: 'evidencia' as const, id: r.id, title: r.title, subtitle: `${r.authors.split(',')[0]} · ${r.year}`, path: `/evidencia?ref=${r.id}`, text: `${r.summary} ${r.source}`, icon: 'evidence' })),
    ...ROOMS.map((r) => ({ kind: 'sala' as const, id: r.id, title: `Sala ${r.letter}: ${r.name}`, subtitle: 'Centro de rehabilitación', path: `/rehab/${r.id}`, text: r.description, icon: r.icon })),
    ...INSTRUMENTS.map((i) => ({ kind: 'modulo' as const, id: `inst-${i.id}`, title: i.name, subtitle: 'Evaluación funcional', path: `/evaluacion?tab=${i.id}`, text: i.purpose, icon: 'assessment' })),
  ];
  return index;
}

export function search(q: string, limit = 30): SearchItem[] {
  if (!q.trim()) return [];
  return getIndex()
    .map((it) => ({ it, s: matchScore(q, it.title, `${it.subtitle} ${it.text}`) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.it);
}
