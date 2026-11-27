import { describe, expect, it } from 'vitest';
import { dueQueue, newState, review } from '../../src/lib/srs';
import { search } from '../../src/lib/search';
import { advise, answer } from '../../src/lib/tutor';

describe('repetición espaciada (SM-2)', () => {
  const now = 1_700_000_000_000;
  it('intervalos crecientes con respuestas correctas', () => {
    let s = newState('x', now);
    s = review(s, 2, now);
    expect(s.interval).toBe(1);
    s = review(s, 2, now);
    expect(s.interval).toBe(6);
    s = review(s, 2, now);
    expect(s.interval).toBeGreaterThan(6);
  });
  it('un fallo reinicia y reduce la facilidad, con mínimo 1,3', () => {
    let s = newState('x', now);
    for (let i = 0; i < 10; i++) s = review(s, 0, now);
    expect(s.reps).toBe(0);
    expect(s.ease).toBe(1.3);
    expect(s.due).toBe(now + 10 * 60 * 1000);
    expect(s.lapses).toBe(10);
  });
  it('cola: vencidas primero, luego nuevas con límite', () => {
    const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const st = new Map([['a', { ...newState('a'), due: now + 1e9 }], ['b', { ...newState('b'), due: now - 10 }]]);
    expect(dueQueue(cards, st, now, 1).map((c) => c.id)).toEqual(['b', 'c']);
  });
});

describe('búsqueda local', () => {
  it('insensible a acentos y mayúsculas', () => {
    expect(search('nervio optico')[0].doc.id).toBe('nc.II');
    expect(search('NERVIO FACIAL')[0].doc.id).toBe('nc.VII');
  });
  it('encuentra por latín, sinónimo y segmento', () => {
    expect(search('Rolando')[0].doc.id).toBe('snc.surco-central');
    expect(search('nervus vagus')[0].doc.id).toBe('nc.X');
    expect(search('C8').some((r) => r.doc.id === 'ne.C8')).toBe(true);
  });
  it('encuentra laboratorios y lecciones', () => {
    expect(search('hodgkin').some((r) => r.doc.type === 'laboratorio')).toBe(true);
    expect(search('decusaciones').some((r) => r.doc.type === 'leccion')).toBe(true);
  });
  it('consulta vacía no devuelve nada', () => {
    expect(search('   ')).toEqual([]);
  });
});

describe('tutor offline', () => {
  it('responde con contenido preescrito según palabras clave', () => {
    expect(answer('¿Por qué hay 8 nervios cervicales y 7 vértebras?').entry?.id).toBe('t.c8');
    expect(answer('recorrido del liquido cefalorraquideo').entry?.id).toBe('t.lcr');
  });
  it('sin coincidencia no inventa respuesta', () => {
    expect(answer('receta de paella').entry).toBeUndefined();
  });
  it('reglas: recomienda repasar si hay tarjetas vencidas y detecta bloque débil', () => {
    const progress = [
      { id: 'quiz:q.31', kind: 'quiz' as const, correct: 0, wrong: 2, at: 0 },
      { id: 'quiz:q.32', kind: 'quiz' as const, correct: 0, wrong: 2, at: 0 },
    ];
    const a = advise(progress, 3);
    expect(a[0].id).toBe('due');
    expect(a.find((x) => x.id === 'weak')!.to).toBe('#/leccion/l.vias');
  });
});
