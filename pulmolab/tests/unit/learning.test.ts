import { describe, it, expect } from 'vitest';
import { review, newCard, DAY } from '../../src/lib/srs';
import { search, normalize } from '../../src/lib/search';
import { answer, recommendations } from '../../src/lib/tutor';
import { buildDeck } from '../../src/lib/deck';
import { FICHAS, FICHA_BY_ID, expandSegments } from '../../src/content';
import { DIAGRAMS, treeLayout } from '../../src/atlas/diagrams';
import { COVERAGE, refExists } from '../../src/content/coverage';
import segmentRows from '../../src/data/segments.json';

describe('Repetición espaciada', () => {
  const t0 = Date.UTC(2026, 0, 1);
  it('intervalos crecientes al acertar', () => {
    let c = newCard(t0);
    c = review(c, 4, t0); expect(c.interval).toBe(1);
    c = review(c, 4, t0 + DAY); expect(c.interval).toBe(6);
    c = review(c, 4, t0 + 7 * DAY); expect(c.interval).toBeGreaterThan(12);
  });
  it('fallar reinicia y reduce la facilidad sin bajar de 1,3', () => {
    let c = newCard(t0);
    for (let i = 0; i < 20; i++) c = review(c, 0, t0);
    expect(c.reps).toBe(0);
    expect(c.ease).toBe(1.3);
    expect(c.due).toBe(t0 + 10 * 60_000);
  });
});

describe('Búsqueda', () => {
  it('ignora acentos y encuentra por latín, sinónimo y código', () => {
    expect(normalize('Língula PULMÓN')).toBe('lingula pulmon');
    expect(search('lingula')[0].id).toBe('lingula');
    expect(search('Fissura horizontalis').some((h) => h.id === 'cisura-horizontal')).toBe(true);
    expect(search('cisura menor').some((h) => h.id === 'cisura-horizontal')).toBe(true);
    expect(search('S6 derecho')[0].id).toBe('seg-d-6');
  });
  it('sin resultados para texto sin sentido', () => {
    expect(search('zzqxw')).toHaveLength(0);
  });
});

describe('Tutor offline', () => {
  it('responde con contenido preescrito', () => {
    const r = answer('¿Qué diferencia hay entre capacidad vital y volumen residual?');
    expect(r.entries[0].id).toBe('t-cv-vr');
  });
  it('activa el aviso de seguridad ante consultas personales', () => {
    const r = answer('tengo tos y me duele el pecho, ¿qué me pasa?');
    expect(r.safety).toBe(true);
    expect(r.entries.some((e) => e.id === 't-espirometria-diagnostico')).toBe(true);
  });
  it('recomienda empezar por lo básico y reforzar temas fallados', () => {
    const empty = recommendations({ progress: {}, attempts: {}, srs: {}, settings: {} });
    expect(empty[0].href).toBe('#/leccion/l-vias-superiores');
    const weak = recommendations({ progress: {}, srs: {}, settings: {}, attempts: { 'q-boyle': { correct: 0, wrong: 2, last: false, at: 1 }, 'q-crf': { correct: 0, wrong: 1, last: false, at: 1 } } });
    expect(weak.some((r) => r.title.includes('Microanatomía y fisiología'))).toBe(true);
    expect(weak.some((r) => r.href === '#/progreso')).toBe(true);
  });
});

describe('Contenido derivado', () => {
  it('el mazo tiene tarjetas únicas', () => {
    const d = buildDeck();
    expect(new Set(d.map((c) => c.id)).size).toBe(d.length);
    expect(d.length).toBeGreaterThan(100);
  });
  it('cada fila de segmento genera ficha de segmento y de bronquio', () => {
    const out = expandSegments(segmentRows);
    expect(out).toHaveLength(segmentRows.length * 2);
  });
  it('todas las regiones de los diagramas enlazan con fichas existentes', () => {
    for (const d of DIAGRAMS) for (const id of d.regiones) expect(FICHA_BY_ID.has(id), `${d.id}: ${id}`).toBe(true);
  });
  it('el árbol bronquial del diagrama coloca todos los bronquios', () => {
    const { pos, nodes } = treeLayout();
    for (const n of nodes) expect(pos[n.id], n.id).toBeDefined();
    // ramas derechas a la izquierda de la imagen
    expect(pos['bronq-principal-d'].x).toBeLessThan(pos['bronq-principal-i'].x);
  });
  it('cobertura: todas las referencias existen', () => {
    for (const c of COVERAGE) for (const r of c.refs) expect(refExists(r), r).toBe(true);
  });
  it('hay fichas para cada segmento, rama bronquial, lóbulo y músculo', () => {
    const cats = new Set(FICHAS.map((f) => f.categoria));
    for (const c of ['segmento', 'bronquio', 'lobulo', 'musculo', 'microanatomia', 'vaso', 'nervio', 'linfatico', 'pleura', 'cisura']) expect(cats.has(c as never), c).toBe(true);
  });
});
