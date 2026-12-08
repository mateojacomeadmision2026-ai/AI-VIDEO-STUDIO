import { describe, expect, it } from 'vitest';
import { densify, lngLatToVec3 } from './geo';

describe('geometría del globo', () => {
  it('proyecta los polos y el ecuador sobre la esfera unidad', () => {
    const [, y] = lngLatToVec3(0, 90);
    expect(y).toBeCloseTo(1);
    const p = lngLatToVec3(30, 0);
    expect(Math.hypot(...p)).toBeCloseTo(1);
  });
  it('densifica conservando extremos', () => {
    const d = densify([[0, 0], [10, 0]], 2);
    expect(d[0]).toEqual([0, 0]);
    expect(d[d.length - 1]).toEqual([10, 0]);
    expect(d.length).toBe(6);
  });
});
