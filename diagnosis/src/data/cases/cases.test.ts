import { describe, expect, it } from 'vitest';
import { CASES, STORY } from './index';
import { validateCase } from '@/engine/validate';

describe('catálogo de casos', () => {
  it('contiene al menos 24 casos con ids únicos', () => {
    expect(CASES.length).toBeGreaterThanOrEqual(24);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
  });
  it('todos los casos superan la validación de integridad', () => {
    const errors = CASES.flatMap((c) => validateCase(c));
    expect(errors).toEqual([]);
  });
  it('el modo historia incluye cada caso una sola vez', () => {
    const ids = STORY.flatMap((s) => s.cases);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(CASES.map((c) => c.id).sort());
  });
});
