import { describe, expect, it } from 'vitest';
import { getCase } from '@/data/cases';
import { evaluateSession, gradeFor, SAFETY_CAP, xpFor } from '@/engine/scoring';
import { replay } from '@/engine/session';
import type { SessionEvent } from '@/engine/types';

const def = getCase('tutorial-neumonia')!;
const base: SessionEvent[] = [
  { type: 'START', now: 0 },
  ...def.history.map((h) => ({ type: 'ASK' as const, id: h.id })),
  { type: 'EXAMINE', id: 'e-pulmonar' },
  { type: 'EXAMINE', id: 'e-percusion' },
  { type: 'ORDER_TEST', id: 'rx-torax' },
  { type: 'ORDER_TEST', id: 'hemograma' },
  { type: 'WAIT', minutes: 60 },
  { type: 'ADD_HYPOTHESIS', dx: 'nac' },
  { type: 'ADD_HYPOTHESIS', dx: 'tep' },
  { type: 'LINK', clue: 'consolidacion', dx: 'nac', relation: 'apoya' },
  { type: 'LINK', clue: 'sin-inmovilizacion', dx: 'tep', relation: 'contradice' },
  { type: 'GO_TO_DIAGNOSIS' },
  { type: 'SUBMIT_DIAGNOSIS', submission: { primary: 'nac', differentials: ['tep', 'icc'], confidence: 'alta' } },
  { type: 'ACTION', id: 'oxigeno' },
  { type: 'ACTION', id: 'antibiotico' },
  { type: 'ACTION', id: 'ingreso' },
];

describe('evaluación', () => {
  it('un abordaje completo y seguro obtiene nota alta', () => {
    const s = replay(def, [...base, { type: 'FINISH', now: 1 }]);
    const ev = evaluateSession(def, s);
    expect(ev.diagnosisCorrect).toBe(true);
    expect(ev.safetyIssues).toBe(0);
    expect(ev.total).toBeGreaterThanOrEqual(85);
    expect(ev.grade).toBe('Excelente');
  });

  it('una acción perjudicial limita la nota aunque el diagnóstico sea correcto', () => {
    const s = replay(def, [...base, { type: 'ACTION', id: 'alta' }, { type: 'FINISH', now: 1 }]);
    const ev = evaluateSession(def, s);
    expect(ev.diagnosisCorrect).toBe(true);
    expect(ev.harmfulActions).toContain('alta');
    expect(ev.total).toBeLessThanOrEqual(SAFETY_CAP);
  });

  it('omitir una acción esencial se señala y limita la nota', () => {
    const s = replay(def, [...base.filter((e) => !(e.type === 'ACTION' && e.id === 'antibiotico')), { type: 'FINISH', now: 1 }]);
    const ev = evaluateSession(def, s);
    expect(ev.missedEssentialActions).toContain('antibiotico');
    expect(ev.total).toBeLessThanOrEqual(SAFETY_CAP);
  });

  it('un diagnóstico incorrecto no recibe los puntos de diagnóstico', () => {
    const events = base.map((e) => (e.type === 'SUBMIT_DIAGNOSIS' ? { ...e, submission: { primary: 'tep', differentials: ['nac'], confidence: 'alta' as const } } : e));
    const ev = evaluateSession(def, replay(def, [...events, { type: 'FINISH', now: 1 }]));
    expect(ev.diagnosisCorrect).toBe(false);
    expect(ev.breakdown.diagnostico).toBe(0);
  });

  it('las pruebas innecesarias se identifican', () => {
    const ev = evaluateSession(def, replay(def, [...base, { type: 'ORDER_TEST', id: 'angio-tc-pulmonar' }, { type: 'FINISH', now: 1 }]));
    expect(ev.unnecessaryTests).toContain('angio-tc-pulmonar');
  });

  it('grados y XP', () => {
    expect(gradeFor(90)).toBe('Excelente');
    expect(gradeFor(72)).toBe('Sólido');
    expect(gradeFor(55)).toBe('Aceptable');
    expect(gradeFor(10)).toBe('En desarrollo');
    expect(xpFor(80, 1, 0)).toBe(90);
    expect(xpFor(80, 3, 1)).toBe(120);
  });
});
