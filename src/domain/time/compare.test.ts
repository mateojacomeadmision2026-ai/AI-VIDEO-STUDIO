import { describe, expect, it } from 'vitest';
import { coexistence } from './compare';
import { ad, bc } from './dates';

describe('coexistencia de periodos', () => {
  it('detecta solapamiento', () => {
    const r = coexistence({ start: bc(206), end: ad(220) }, { start: bc(753), end: ad(476) });
    expect(r).toEqual({ kind: 'overlap', from: -205, to: 220, years: 425 });
  });
  it('detecta distancia sin año cero', () => {
    const r = coexistence({ start: bc(2600), end: bc(1900) }, { start: ad(1438), end: ad(1533) });
    expect(r.kind).toBe('gap');
    if (r.kind === 'gap') expect(r.years).toBe(1438 - (1 - 1900));
  });
});
