// Tutor offline: respuestas preescritas + búsqueda + reglas pedagógicas. No genera texto.
import { lessons, quiz, tutorEntries, BLOCK_LABEL } from './content';
import { norm, search } from './search';
import type { ProgressRec } from './db';
import type { Block, TutorEntry } from '../data/types';

export interface TutorAnswer {
  entry?: TutorEntry;
  score: number;
  related: { title: string; to: string; type: string }[];
}

export function answer(question: string): TutorAnswer {
  const q = norm(question);
  const words = new Set(q.split(' ').filter((w) => w.length > 2));
  let best: TutorEntry | undefined;
  let bestScore = 0;
  for (const e of tutorEntries) {
    let s = 0;
    for (const k of e.keywords) {
      const kn = norm(k);
      if (kn.includes(' ') ? q.includes(kn) : words.has(kn)) s += 3;
      else if ([...words].some((w) => w.length > 3 && (kn.startsWith(w) || w.startsWith(kn)))) s += 1;
    }
    const qn = norm(e.q);
    if (qn === q) s += 10;
    if (s > bestScore) {
      bestScore = s;
      best = e;
    }
  }
  const related = search(question, 6, ['ficha', 'leccion', 'laboratorio', 'glosario']).map((r) => ({ title: r.doc.title, to: r.doc.to, type: r.doc.type }));
  return { entry: bestScore >= 3 ? best : undefined, score: bestScore, related };
}

export interface Advice {
  id: string;
  text: string;
  to: string;
  label: string;
}

/** Reglas pedagógicas basadas en el progreso local. */
export function advise(progress: ProgressRec[], dueCards: number): Advice[] {
  const out: Advice[] = [];
  if (dueCards > 0) out.push({ id: 'due', text: `Tienes ${dueCards} flashcard${dueCards === 1 ? '' : 's'} pendiente${dueCards === 1 ? '' : 's'} de repaso. Repasar a tiempo consolida la memoria.`, to: '#/flashcards', label: 'Repasar ahora' });
  const byBlock = new Map<Block, { c: number; w: number }>();
  const qById = new Map(quiz.map((q) => [q.id, q]));
  for (const p of progress) {
    if (p.kind !== 'quiz') continue;
    const q = qById.get(p.id.replace(/^quiz:/, ''));
    if (!q) continue;
    const agg = byBlock.get(q.block) ?? { c: 0, w: 0 };
    agg.c += p.correct ?? 0;
    agg.w += p.wrong ?? 0;
    byBlock.set(q.block, agg);
  }
  let weakest: { block: Block; acc: number } | null = null;
  for (const [block, { c, w }] of byBlock) {
    if (c + w < 3) continue;
    const acc = c / (c + w);
    if (acc < 0.7 && (!weakest || acc < weakest.acc)) weakest = { block, acc };
  }
  if (weakest) {
    const l = lessons.find((x) => x.block === weakest!.block);
    out.push({ id: 'weak', text: `Tu acierto en «${BLOCK_LABEL[weakest.block]}» es del ${Math.round(weakest.acc * 100)} %. Repasa la lección antes de volver a las preguntas.`, to: l ? `#/leccion/${l.id}` : '#/lecciones', label: l ? l.title : 'Lecciones' });
  }
  const done = new Set(progress.filter((p) => p.kind === 'lesson' && p.done).map((p) => p.id.replace(/^lesson:/, '')));
  const next = lessons.find((l) => !done.has(l.id));
  if (next) out.push({ id: 'next', text: `Siguiente lección recomendada: «${next.title}» (${next.minutes} min).`, to: `#/leccion/${next.id}`, label: 'Abrir lección' });
  else out.push({ id: 'all', text: 'Has completado todas las lecciones. Pon a prueba tu razonamiento con los casos educativos.', to: '#/casos', label: 'Casos' });
  return out;
}
