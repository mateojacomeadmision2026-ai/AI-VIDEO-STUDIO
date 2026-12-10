import { describe, it, expect } from 'vitest';
import { runChecks } from '../../src/validation/checks';

describe('Validaciones anatómicas, de unidades y de contenido', () => {
  const results = runChecks();
  it('ejecuta un conjunto amplio de comprobaciones', () => {
    expect(results.length).toBeGreaterThan(35);
  });
  for (const r of results) {
    it(`[${r.grupo}] ${r.descripcion}`, () => {
      expect(r.detalle ?? 'ok').toBe('ok');
      expect(r.ok).toBe(true);
    });
  }
});
