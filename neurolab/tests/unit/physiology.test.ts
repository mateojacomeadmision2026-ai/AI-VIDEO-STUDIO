import { describe, expect, it } from 'vitest';
import { DEFAULT_HH, DEFAULT_IONS, goldman, nernst, simulate, withDrugs } from '../../src/lib/hh';
import { hydrocephalus } from '../../src/lib/csf';
import { evaluateReflex } from '../../src/lib/reflex';
import { evaluateSynapse, summation } from '../../src/lib/synapse';

const base = { afferentCut: false, efferentCut: false, umnLesion: false, spinalShock: false, interneuronBlock: false };

describe('Hodgkin-Huxley', () => {
  it('reposo estable en torno a −65 mV sin estímulo', () => {
    const t = simulate(DEFAULT_HH, [], 30);
    expect(Math.max(...t.V)).toBeLessThan(-63);
    expect(Math.min(...t.V)).toBeGreaterThan(-67);
    expect(t.spikes).toHaveLength(0);
  });
  it('estímulo supraumbral → un potencial de acción con pico > +30 mV', () => {
    const t = simulate(DEFAULT_HH, [{ start: 5, duration: 1, amplitude: 10 }], 30);
    expect(t.spikes).toHaveLength(1);
    expect(Math.max(...t.V)).toBeGreaterThan(30);
    expect(Math.min(...t.V)).toBeLessThan(-70); // hiperpolarización posterior
  });
  it('estímulo subumbral → sin potencial de acción (todo o nada)', () => {
    expect(simulate(DEFAULT_HH, [{ start: 5, duration: 1, amplitude: 2 }], 30).spikes).toHaveLength(0);
  });
  it('TTX elimina el potencial de acción', () => {
    expect(simulate(withDrugs(DEFAULT_HH, { ttx: true }), [{ start: 5, duration: 1, amplitude: 20 }], 30).spikes).toHaveLength(0);
  });
  it('TEA prolonga la repolarización', () => {
    const width = (V: number[]) => V.filter((v) => v > 0).length;
    const a = simulate(DEFAULT_HH, [{ start: 5, duration: 1, amplitude: 10 }], 30);
    const b = simulate(withDrugs(DEFAULT_HH, { tea: true }), [{ start: 5, duration: 1, amplitude: 10 }], 30);
    expect(width(b.V)).toBeGreaterThan(width(a.V));
  });
  it('periodo refractario: segundo estímulo a 3 ms no dispara; a 20 ms sí', () => {
    const s = (gap: number) => simulate(DEFAULT_HH, [{ start: 5, duration: 1, amplitude: 10 }, { start: 5 + gap, duration: 1, amplitude: 10 }], 50).spikes.length;
    expect(s(3)).toBe(1);
    expect(s(20)).toBe(2);
  });
  it('Nernst y Goldman con concentraciones de mamífero', () => {
    expect(nernst(1, 5, 140)).toBeCloseTo(-89, 0);
    expect(nernst(1, 145, 15)).toBeGreaterThan(55);
    const vm = goldman(DEFAULT_IONS);
    expect(vm).toBeGreaterThan(-80);
    expect(vm).toBeLessThan(-60);
    expect(goldman({ ...DEFAULT_IONS, Ko: 10 })).toBeGreaterThan(vm); // hiperpotasemia despolariza
  });
});

describe('LCR', () => {
  it('estenosis del acueducto: laterales y III dilatados, IV normal', () => {
    const r = hydrocephalus('acueducto');
    expect(r.type).toBe('obstructiva');
    expect(r.dilated).toEqual(expect.arrayContaining(['lateral-izq', 'lateral-der', 'iii']));
    expect(r.dilated).not.toContain('iv');
  });
  it('fallo de granulaciones: comunicante con todo dilatado', () => {
    const r = hydrocephalus('granulaciones');
    expect(r.type).toBe('comunicante');
    expect(r.dilated).toContain('iv');
  });
  it('Monro izquierdo: solo el lateral izquierdo', () => {
    expect(hydrocephalus('monro-izq').dilated).toEqual(['lateral-izq']);
  });
});

describe('reflejo y sinapsis', () => {
  it('reflejo normal, arreflexia aferente, hiperreflexia por motoneurona superior', () => {
    expect(evaluateReflex(base).grade).toBe(2);
    expect(evaluateReflex({ ...base, afferentCut: true }).grade).toBe(0);
    expect(evaluateReflex({ ...base, efferentCut: true }).grade).toBe(0);
    expect(evaluateReflex({ ...base, umnLesion: true }).grade).toBe(3);
    expect(evaluateReflex({ ...base, umnLesion: true, spinalShock: true }).grade).toBe(0);
  });
  it('toxina botulínica y curare impiden alcanzar el umbral; neostigmina revierte parcialmente el curare', () => {
    const b = { botulinum: false, curare: false, neostigmine: false, lowCa: false };
    expect(evaluateSynapse(b).reachesThreshold).toBe(true);
    expect(evaluateSynapse({ ...b, botulinum: true }).reachesThreshold).toBe(false);
    expect(evaluateSynapse({ ...b, curare: true }).reachesThreshold).toBe(false);
    expect(evaluateSynapse({ ...b, curare: true, neostigmine: true }).epspPeak).toBeGreaterThan(evaluateSynapse({ ...b, curare: true }).epspPeak);
  });
  it('sumación: una entrada no dispara; varias simultáneas sí; inhibición lo impide', () => {
    expect(summation(1, 0, 0).fires).toBe(false);
    expect(summation(5, 0, 0).fires).toBe(true);
    expect(summation(5, 4, 0).fires).toBe(false);
  });
});
