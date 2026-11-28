import { describe, it, expect } from 'vitest';
import { muscles, joints, nerves, regions, sources, opposites, lessons, glossary, cases, nerveById, muscleById } from '../../src/data';
import { validateAll, validateMuscle } from '../../src/lib/validate';

const cat = { muscles, joints, nerves, regions, sources, opposites };

describe('validación de fichas musculares', () => {
  const issues = validateAll(cat);
  it('no hay errores de coherencia interna', () => {
    const errors = issues.filter((i) => i.severity === 'error');
    expect(errors, JSON.stringify(errors, null, 1)).toEqual([]);
  });
  it('cada ficha tiene origen ≠ inserción, lado definido y nervio existente', () => {
    for (const m of muscles) {
      expect(m.o.length, m.id).toBeGreaterThan(3);
      expect(m.i.length, m.id).toBeGreaterThan(3);
      expect(m.o.toLowerCase()).not.toBe(m.i.toLowerCase());
      expect(['par', 'impar']).toContain(m.side);
      for (const n of m.n) expect(nerveById.has(n), `${m.id}: ${n}`).toBe(true);
    }
  });
  it('cada acción referencia una articulación y movimiento válidos', () => {
    for (const m of muscles) for (const a of [...m.a1, ...m.a2]) {
      const [j, mv] = a.split(':');
      expect(joints.find((x) => x.id === j)?.movements.some((y) => y.id === mv), `${m.id}: ${a}`).toBe(true);
    }
  });
  it('IDs únicos y estables', () => {
    expect(new Set(muscles.map((m) => m.id)).size).toBe(muscles.length);
    expect(new Set(nerves.map((m) => m.id)).size).toBe(nerves.length);
    expect(new Set(glossary.map((m) => m.id)).size).toBe(glossary.length);
  });
  it('ninguna ficha se declara revisada por experto sin registro', () => {
    expect(muscles.every((m) => m.review === 'borrador')).toBe(true);
  });
  it('el validador detecta errores reales (prueba negativa)', () => {
    const bad = { ...muscleById.get('biceps-braquial')!, i: 'Tubérculo supraglenoideo de la escápula (cabeza larga) y apófisis coracoides (cabeza corta)', o: 'Tubérculo supraglenoideo de la escápula (cabeza larga) y apófisis coracoides (cabeza corta)', n: ['nervio-inventado'], a1: ['codo:volar'], antagonists: ['braquial'] };
    const checks = validateMuscle(bad, cat).filter((i) => i.severity === 'error').map((i) => i.check);
    expect(checks).toContain('origen-inserción');
    expect(checks).toContain('nervio');
    expect(checks).toContain('acción');
    expect(checks).toContain('antagonista');
  });
  it('antagonistas clásicos verificados', () => {
    const tri = muscleById.get('triceps-braquial')!;
    expect(tri.antagonists).toContain('biceps-braquial');
    expect(muscleById.get('tibial-anterior')!.antagonists).toContain('gastrocnemio');
  });
  it('inervaciones de referencia', () => {
    const expectN: Record<string, string> = { deltoides: 'axilar', 'serrato-anterior': 'toracico-largo', 'biceps-braquial': 'musculocutaneo', buccinador: 'facial', 'recto-lateral': 'abducens', 'oblicuo-superior': 'troclear', diafragma: 'frenico', 'gluteo-medio': 'gluteo-superior', 'gluteo-mayor': 'gluteo-inferior', 'tibial-anterior': 'peroneo-profundo', trapecio: 'accesorio' };
    for (const [m, n] of Object.entries(expectN)) expect(muscleById.get(m)!.n, m).toContain(n);
  });
});

describe('articulaciones', () => {
  it('las animaciones respetan los límites articulares', () => {
    for (const j of joints) for (const mv of j.movements) if (mv.anim) {
      const lim = j.limits[mv.anim.view]!;
      expect(lim, `${j.id}:${mv.id}`).toBeDefined();
      expect(mv.anim.from).toBeGreaterThanOrEqual(lim[0]); expect(mv.anim.from).toBeLessThanOrEqual(lim[1]);
      expect(mv.anim.to).toBeGreaterThanOrEqual(lim[0]); expect(mv.anim.to).toBeLessThanOrEqual(lim[1]);
    }
  });
  it('opuestos simétricos', () => { for (const [k, v] of Object.entries(opposites)) expect(opposites[v]).toBe(k); });
});

describe('contenido didáctico', () => {
  it('respuestas de lecciones y casos dentro de rango', () => {
    for (const l of lessons) for (const q of l.quiz) { expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(q.options.length); }
    for (const c of cases) for (const q of c.questions) expect(q.answer).toBeLessThan(q.options.length);
  });
  it('referencias cruzadas existen', () => {
    for (const l of lessons) for (const r of l.related) expect(muscleById.has(r), `${l.id}→${r}`).toBe(true);
    for (const c of cases) for (const r of c.related) expect(muscleById.has(r), `${c.id}→${r}`).toBe(true);
    for (const l of lessons) for (const s of l.src) expect(sources.some((x) => x.id === s)).toBe(true);
  });
  it('cubre el temario mínimo por región', () => {
    for (const r of regions) expect(muscles.filter((m) => m.region === r.id).length, r.id).toBeGreaterThan(0);
    const topics = new Set(lessons.map((l) => l.id));
    for (const t of ['tipos-musculo', 'sarcomero', 'union-neuromuscular', 'acoplamiento-ec', 'metabolismo-fatiga', 'miogenesis', 'hipertrofia-atrofia', 'tipos-contraccion', 'lesiones', 'distrofias', 'palancas-postura']) expect(topics.has(t), t).toBe(true);
  });
});
