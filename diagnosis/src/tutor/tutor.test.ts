import { describe, expect, it } from 'vitest';
import { getCase } from '@/data/cases';
import { replay } from '@/engine/session';
import { askTutor, caseHints } from '@/tutor/tutor';

describe('tutor local', () => {
  it('encuentra contenido por palabras clave', () => {
    const a = askTutor('¿Qué es el anión gap?');
    expect(a.found).toBe(true);
    expect(a.sources.some((s) => s.id === 'gasometria' || s.kind === 'leccion')).toBe(true);
  });
  it('admite sus límites cuando no sabe', () => {
    const a = askTutor('xilofonía cuántica marciana');
    expect(a.found).toBe(false);
    expect(a.text).toMatch(/no una IA generativa/);
  });
  it('en una emergencia prioriza la estabilización', () => {
    const def = getCase('crisis-asmatica')!;
    const hints = caseHints(def, replay(def, [{ type: 'START', now: 0 }]));
    expect(hints[0]?.id).toBe('abcde');
  });
});
