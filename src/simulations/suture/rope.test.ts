import { describe, expect, it } from 'vitest';
import { Rope } from './rope';

describe('hilo (Verlet)', () => {
  it('mantiene aproximadamente su longitud y no atraviesa el suelo', () => {
    const rope = new Rope([0, 1, 0], { segments: 30, segmentLength: 0.2, gravity: 9.8, damping: 0.98, iterations: 20, floorY: () => 0, radius: 0.02 });
    rope.pin(0, [0, 1, 0]);
    for (let i = 0; i < 600; i++) rope.step(1 / 60);
    const L = rope.length();
    expect(L).toBeGreaterThan(30 * 0.2 * 0.95);
    expect(L).toBeLessThan(30 * 0.2 * 1.05);
    for (let i = 0; i < rope.n; i++) {
      const [x, y, z] = rope.point(i);
      expect(Number.isFinite(x + y + z)).toBe(true);
      expect(y).toBeGreaterThanOrEqual(0.02 - 1e-4);
    }
    expect(rope.point(0)).toEqual([0, 1, 0]);
  });
});
