import { describe, expect, it } from 'vitest';
import { ORGANS } from '@/data/anatomy';
import { CASES } from '@/data/cases';
import { ARTICLES } from '@/data/encyclopedia';
import { LESSONS } from '@/data/lessons';
import { QUESTIONS } from '@/data/questions';
import { REFERENCES } from '@/data/references';
import { validateCase } from '@/engine/validate';

const lessonIds = new Set(LESSONS.map((l) => l.id));
const organIds = new Set(ORGANS.map((o) => o.id));
const refIds = new Set(REFERENCES.map((r) => r.id));

describe('integridad del contenido', () => {
  it('cada caso enlaza lecciones y órganos existentes', () => {
    const errors = CASES.flatMap((c) => validateCase(c, { lessonIds, organIds }));
    expect(errors).toEqual([]);
  });
  it('las preguntas tienen respuesta válida y lección existente', () => {
    const ids = new Set<string>();
    for (const q of QUESTIONS) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      expect(lessonIds.has(q.lesson), q.id).toBe(true);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
    }
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(50);
  });
  it('lecciones, artículos y órganos citan referencias y lecciones existentes', () => {
    for (const l of LESSONS) for (const r of l.references) expect(refIds.has(r), `${l.id}:${r}`).toBe(true);
    for (const a of ARTICLES) {
      for (const r of a.references) expect(refIds.has(r), `${a.id}:${r}`).toBe(true);
      for (const l of a.related) expect(lessonIds.has(l), `${a.id}:${l}`).toBe(true);
    }
    for (const o of ORGANS) for (const l of o.lessons) expect(lessonIds.has(l), `${o.id}:${l}`).toBe(true);
  });
  it('ninguna referencia contiene un DOI', () => {
    for (const r of REFERENCES) expect(r.citation).not.toMatch(/doi/i);
  });
});
