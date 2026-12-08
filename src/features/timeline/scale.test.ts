import { describe, expect, it } from 'vitest';
import { posToYear, SLIDER_MAX, windowFor, yearToPos } from './scale';
import { MAX_YEAR, MIN_YEAR } from '@/domain/time/dates';

describe('escala del deslizador', () => {
  it('es monótona y casi reversible en modo comprimido', () => {
    const w = windowFor('todo', 0);
    let prev = -1;
    for (let y = MIN_YEAR; y <= MAX_YEAR; y += 97) {
      const p = yearToPos(y, w);
      expect(p).toBeGreaterThanOrEqual(prev);
      prev = p;
      expect(Math.abs(posToYear(p, w) - y)).toBeLessThanOrEqual(1);
    }
    expect(yearToPos(MIN_YEAR, w)).toBe(0);
    expect(yearToPos(MAX_YEAR, w)).toBe(SLIDER_MAX);
  });

  it('ventanas lineales centradas y acotadas', () => {
    expect(windowFor('siglo', 1492)).toEqual({ from: 1442, to: 1542, compressed: false });
    expect(windowFor('milenio', 2000).to).toBe(MAX_YEAR);
    expect(windowFor('milenio', -9999).from).toBe(MIN_YEAR);
    const w = windowFor('decada', 1914);
    expect(posToYear(yearToPos(1914, w), w)).toBe(1914);
  });
});
