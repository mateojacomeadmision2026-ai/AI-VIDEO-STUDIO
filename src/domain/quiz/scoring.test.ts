import { describe, expect, it } from 'vitest';
import { correctOrder, scoreAnswer, seededShuffle } from './scoring';
import { db, getEvent } from '@/data/repository';
import type { QuizQuestion } from '../model/types';

const q = (id: string) => db.quiz.find((x) => x.id === id)! as QuizQuestion;

describe('puntuación de cuestionarios', () => {
  it('opción múltiple', () => {
    const question = q('q-roma-117');
    expect(scoreAnswer(question, { type: 'multiple', choice: 1 }, getEvent)).toEqual({ correct: true, score: 1 });
    expect(scoreAnswer(question, { type: 'multiple', choice: 0 }, getEvent).correct).toBe(false);
  });

  it('verdadero/falso', () => {
    const question = q('q-anio-cero');
    expect(scoreAnswer(question, { type: 'truefalse', value: false }, getEvent).correct).toBe(true);
    expect(scoreAnswer(question, { type: 'truefalse', value: true }, getEvent).correct).toBe(false);
  });

  it('ordenación calculada desde fechas y con puntuación parcial', () => {
    const question = q('q-orden-antiguedad');
    if (question.type !== 'order') throw new Error();
    const order = correctOrder(question.eventIds, getEvent);
    expect(order).toEqual(['gran-piramide', 'codigo-hammurabi', 'ciro-babilonia', 'asesinato-cesar']);
    expect(scoreAnswer(question, { type: 'order', eventIds: order }, getEvent)).toEqual({ correct: true, score: 1 });
    const swapped = [order[1]!, order[0]!, order[2]!, order[3]!];
    expect(scoreAnswer(question, { type: 'order', eventIds: swapped }, getEvent)).toEqual({ correct: false, score: 0.5 });
  });

  it('localización y asociación', () => {
    expect(scoreAnswer(q('q-loc-cusco'), { type: 'locate', placeId: 'cusco' }, getEvent).correct).toBe(true);
    const m = q('q-match-antiguedad');
    if (m.type !== 'match') throw new Error();
    const all = Object.fromEntries(m.pairs.map((p) => [p.personId, p.civilizationId]));
    expect(scoreAnswer(m, { type: 'match', pairs: all }, getEvent).correct).toBe(true);
    const partial = { ...all, hammurabi: 'roma' };
    expect(scoreAnswer(m, { type: 'match', pairs: partial }, getEvent).score).toBe(0.75);
  });

  it('tipo de respuesta incorrecto puntúa 0', () => {
    expect(scoreAnswer(q('q-roma-117'), { type: 'truefalse', value: true }, getEvent).score).toBe(0);
  });

  it('barajado determinista que conserva elementos', () => {
    const a = seededShuffle([1, 2, 3, 4, 5], 42);
    expect(seededShuffle([1, 2, 3, 4, 5], 42)).toEqual(a);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
