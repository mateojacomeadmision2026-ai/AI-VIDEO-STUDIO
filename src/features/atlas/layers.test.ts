import { describe, expect, it } from 'vitest';
import { buildAtlasData, circlePolygon, DEFAULT_LAYERS } from './layers';
import { astroFromBC } from '@/domain/time/dates';

describe('capas del atlas', () => {
  it('el círculo aproximado está cerrado y a la distancia correcta', () => {
    const ring = circlePolygon([0, 0], 111.19, 32);
    expect(ring[0]).toEqual(ring[ring.length - 1]);
    expect(Math.abs(ring[0]![1] - 1)).toBeLessThan(0.01);
  });

  it('cambian los elementos con el año', () => {
    const base = { span: 50, categories: [], regions: [], layers: DEFAULT_LAYERS };
    const y117 = buildAtlasData({ ...base, year: 117 });
    const y1492 = buildAtlasData({ ...base, year: 1492 });
    const civ117 = y117.civilizations.features.map((f) => f.properties!.id);
    const civ1492 = y1492.civilizations.features.map((f) => f.properties!.id);
    expect(civ117).toContain('roma');
    expect(civ1492).not.toContain('roma');
    expect(civ1492).toContain('inca');
    expect(y1492.events.features.map((f) => f.properties!.id)).toContain('llegada-colon');
    expect(y1492.routes.features.map((f) => f.properties!.id)).toContain('ruta-colon-1492');
  });

  it('2500 a. C. incluye áreas aproximadas, nunca fronteras', () => {
    const d = buildAtlasData({ year: astroFromBC(2500), span: 150, categories: [], regions: [], layers: DEFAULT_LAYERS });
    expect(d.areas.features.length).toBeGreaterThan(0);
    for (const f of d.areas.features) expect(f.properties!.boundaryKind).toBe('area-aproximada');
  });

  it('respeta capas y filtros', () => {
    const d = buildAtlasData({ year: 1914, span: 10, categories: ['guerra'], regions: [], layers: { ...DEFAULT_LAYERS, civilizations: false } });
    expect(d.civilizations.features).toHaveLength(0);
    expect(d.events.features.every((f) => f.properties!.color)).toBe(true);
    expect(d.events.features.map((f) => f.properties!.id)).toContain('inicio-primera-guerra');
  });
});
