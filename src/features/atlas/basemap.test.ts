import { describe, expect, it } from 'vitest';
import { unwrapRing } from './basemap';

describe('antimeridiano', () => {
  it('desenrolla un anillo que cruza ±180 para que sea continuo', () => {
    const ring = [[170, 60], [179, 61], [-179, 62], [-170, 63], [-179, 64], [179, 63], [170, 60]];
    const out = unwrapRing(ring);
    for (let i = 1; i < out.length; i++) expect(Math.abs(out[i]![0]! - out[i - 1]![0]!)).toBeLessThan(180);
    expect(out[2]![0]).toBe(181);
  });
  it('deja intactos los anillos con un solo salto (cierre polar)', () => {
    const ring = [[-180, -84], [0, -70], [180, -84], [-180, -84]];
    expect(unwrapRing(ring)).toBe(ring);
  });
});
