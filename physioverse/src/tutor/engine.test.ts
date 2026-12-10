import { describe, expect, it } from 'vitest';
import { answer } from './engine';

describe('tutor local determinista', () => {
  it('responde la inervación desde la ficha', () => {
    const a = answer('¿Qué nervio inerva el deltoides?');
    expect(a.kind).toBe('dato');
    expect(a.lines.join(' ')).toMatch(/axilar/i);
  });
  it('reconoce abreviaturas como LCA', () => {
    expect(answer('lesiones del LCA').links.some((l) => l.path === '/lesiones/lesion-lca')).toBe(true);
  });
  it('rango articular con fuente', () => {
    const a = answer('rango de movimiento de la rodilla');
    expect(a.lines.join(' ')).toMatch(/135/);
  });
  it('declara cuando no sabe', () => {
    expect(answer('xyzzy quantum').kind).toBe('sin-respuesta');
  });
});
