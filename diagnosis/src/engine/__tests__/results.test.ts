import { describe, expect, it } from 'vitest';
import { getCase } from '@/data/cases';
import { getTest } from '@/data/testCatalog';
import { flagValue, resolveTestResult } from '@/engine/results';

describe('resultados de laboratorio', () => {
  it('marca valores altos, bajos y críticos', () => {
    const hb = getTest('hemograma').analytes!.find((a) => a.id === 'hb')!;
    expect(flagValue(hb, 14)).toBe('normal');
    expect(flagValue(hb, 9)).toBe('bajo');
    expect(flagValue(hb, 5)).toBe('critico');
  });

  it('usa los valores del caso y completa el resto con valores normales del catálogo', () => {
    const r = resolveTestResult(getCase('tutorial-neumonia')!, 'hemograma');
    const leu = r.rows.find((x) => x.analyte.id === 'leucocitos')!;
    expect(leu.flag).toBe('alto');
    expect(r.rows.find((x) => x.analyte.id === 'hb')!.flag).toBe('normal');
  });

  it('una prueba no definida en el caso devuelve un resultado normal de baja relevancia', () => {
    const r = resolveTestResult(getCase('tutorial-neumonia')!, 'tiroides');
    expect(r.relevance).toBe('baja');
    expect(r.rows.every((x) => x.flag === 'normal')).toBe(true);
  });
});
