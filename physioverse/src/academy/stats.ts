import { QUESTION_BY_ID, QUESTIONS, type Question } from '@/data/academy';
import type { QuizAttempt } from '@/stores/userStore';

/** Estado por pregunta según el último resultado registrado. */
export function lastResults(quizzes: QuizAttempt[]): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const q of quizzes) {
    for (const id of q.right) out[id] = true;
    for (const id of q.wrong) out[id] = false;
  }
  return out;
}

/** Preguntas cuyo último intento fue incorrecto (repaso de errores). */
export function wrongQuestions(quizzes: QuizAttempt[]): Question[] {
  const r = lastResults(quizzes);
  return Object.entries(r).filter(([, ok]) => !ok).map(([id]) => QUESTION_BY_ID[id]).filter((q): q is Question => !!q);
}

export function subjectStats(quizzes: QuizAttempt[]) {
  const r = lastResults(quizzes);
  const stats: Record<string, { seen: number; right: number; total: number }> = {};
  for (const q of QUESTIONS) {
    const s = (stats[q.subject] ??= { seen: 0, right: 0, total: 0 });
    s.total++;
    if (q.id in r) { s.seen++; if (r[q.id]) s.right++; }
  }
  return stats;
}

/** Barajado con semilla (reproducible). */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
