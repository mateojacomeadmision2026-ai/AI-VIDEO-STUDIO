import type { QuizQuestion } from '../model/types';
import type { HistoricalEvent } from '../model/types';
import { compareDates } from '../time/dates';

/** Respuesta del usuario según el tipo de pregunta. */
export type QuizAnswer =
  | { type: 'multiple'; choice: number }
  | { type: 'truefalse'; value: boolean }
  | { type: 'order'; eventIds: string[] }
  | { type: 'locate'; placeId: string }
  | { type: 'match'; pairs: Record<string, string> };

/** Orden correcto de una pregunta de ordenación, calculado desde las fechas registradas. */
export function correctOrder(eventIds: string[], getEvent: (id: string) => HistoricalEvent | undefined): string[] {
  return [...eventIds].sort((a, b) => {
    const ea = getEvent(a);
    const eb = getEvent(b);
    if (!ea || !eb) throw new Error(`Evento inexistente en pregunta de orden: ${!ea ? a : b}`);
    return compareDates(ea.date.start, eb.date.start);
  });
}

export interface ScoreResult {
  correct: boolean;
  /** Puntuación parcial 0–1 (orden y asociación admiten aciertos parciales). */
  score: number;
}

export function scoreAnswer(
  q: QuizQuestion,
  a: QuizAnswer,
  getEvent: (id: string) => HistoricalEvent | undefined,
): ScoreResult {
  if (q.type !== a.type) return { correct: false, score: 0 };
  switch (q.type) {
    case 'multiple': {
      const ok = (a as Extract<QuizAnswer, { type: 'multiple' }>).choice === q.answer;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'truefalse': {
      const ok = (a as Extract<QuizAnswer, { type: 'truefalse' }>).value === q.answer;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'locate': {
      const ok = (a as Extract<QuizAnswer, { type: 'locate' }>).placeId === q.answerPlaceId;
      return { correct: ok, score: ok ? 1 : 0 };
    }
    case 'order': {
      const expected = correctOrder(q.eventIds, getEvent);
      const given = (a as Extract<QuizAnswer, { type: 'order' }>).eventIds;
      const hits = expected.filter((id, i) => given[i] === id).length;
      return { correct: hits === expected.length && given.length === expected.length, score: hits / expected.length };
    }
    case 'match': {
      const given = (a as Extract<QuizAnswer, { type: 'match' }>).pairs;
      const hits = q.pairs.filter((p) => given[p.personId] === p.civilizationId).length;
      return { correct: hits === q.pairs.length, score: hits / q.pairs.length };
    }
  }
}

/** Baraja determinista (semilla) para presentar opciones sin depender de Math.random en las pruebas. */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
