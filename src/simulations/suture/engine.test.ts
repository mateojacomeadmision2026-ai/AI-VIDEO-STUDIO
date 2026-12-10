import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONFIG, computeSutureMetrics, createSutureState, entryTarget, exitTarget, gapAt, knotPoint,
  needleArc, stabilizeTarget, sutureReducer, tailDirection, type SutureAction, type SutureState,
} from './engine';
import { v2 } from '../geometry/vec';

const run = (s: SutureState, actions: SutureAction[]) => actions.reduce(sutureReducer, s);
const c = DEFAULT_CONFIG;

function perfectStitch(s: SutureState, t0: number): SutureState {
  const x = c.stitchXs[s.stitchIndex] as number;
  const k = knotPoint(c, x);
  const tail = 0.7;
  return run(s, [
    { type: 'selectTool', tool: 'forceps', t: t0 },
    { type: 'pointerDown', p: stabilizeTarget(c, x), t: t0 + 1 },
    { type: 'pointerUp', p: stabilizeTarget(c, x), t: t0 + 2 },
    { type: 'selectTool', tool: 'needleHolder', t: t0 + 3 },
    { type: 'pointerDown', p: entryTarget(c, x), t: t0 + 4 },
    { type: 'pointerMove', p: v2(x, 0), t: t0 + 5 },
    { type: 'pointerUp', p: exitTarget(c, x), t: t0 + 6 },
    { type: 'pointerDown', p: k, t: t0 + 7 },
    { type: 'pointerMove', p: v2(k.x - c.tieScale, k.z), t: t0 + 8 },
    { type: 'pointerUp', p: v2(k.x - c.tieScale, k.z), t: t0 + 9 },
    { type: 'selectTool', tool: 'scissors', t: t0 + 10 },
    { type: 'pointerDown', p: v2(x + tailDirection.x * tail, tailDirection.z * tail), t: t0 + 11 },
    { type: 'pointerUp', p: v2(x + tailDirection.x * tail, tailDirection.z * tail), t: t0 + 12 },
  ]);
}

describe('motor de sutura', () => {
  it('un ejercicio perfecto completa todos los pasos con puntuación máxima', () => {
    let s = createSutureState();
    for (let i = 0; i < c.stitchXs.length; i++) s = perfectStitch(s, i * 100);
    expect(s.phase).toBe('finished');
    const m = computeSutureMetrics(s, 1000);
    expect(m.stepsCompleted).toBe(m.stepsTotal);
    expect(m.unwantedContacts).toBe(0);
    expect(m.meanDeviationCm).toBeCloseTo(0, 6);
    expect(m.tensionInRange).toBe(4);
    expect(m.tailsInRange).toBe(4);
    expect(m.score).toBe(100);
  });

  it('cerrar puntos reduce la separación de los bordes', () => {
    const s0 = createSutureState();
    const gap0 = gapAt(s0, -2.4);
    const s1 = perfectStitch(s0, 0);
    expect(gapAt(s1, -2.4)).toBeLessThan(gap0 * 0.1);
    // un punto lejano casi no se ve afectado
    expect(gapAt(s1, 2.4)).toBeGreaterThan(gapAt(s0, 2.4) * 0.95);
  });

  it('usar un instrumento incorrecto registra error y no avanza', () => {
    const s = run(createSutureState(), [
      { type: 'selectTool', tool: 'scissors', t: 0 },
      { type: 'pointerDown', p: stabilizeTarget(c, -2.4), t: 1 },
    ]);
    expect(s.step).toBe('stabilize');
    expect(s.wrongToolUses).toBe(1);
  });

  it('una punción fuera del objetivo cuenta como contacto no deseado e intento', () => {
    let s = run(createSutureState(), [
      { type: 'pointerDown', p: stabilizeTarget(c, -2.4), t: 0 },
      { type: 'selectTool', tool: 'needleHolder', t: 1 },
    ]);
    s = sutureReducer(s, { type: 'pointerDown', p: v2(-2.4, -2.5), t: 2 });
    expect(s.unwantedContacts).toBe(1);
    expect(s.attempts).toBe(1);
    expect(s.phase).toBe('idle');
  });

  it('el trayecto que excede la cuerda de la aguja se aborta (colisión/desgarro simulado)', () => {
    let s = run(createSutureState(), [
      { type: 'pointerDown', p: stabilizeTarget(c, -2.4), t: 0 },
      { type: 'selectTool', tool: 'needleHolder', t: 1 },
      { type: 'pointerDown', p: entryTarget(c, -2.4), t: 2 },
    ]);
    expect(s.phase).toBe('needleIn');
    s = sutureReducer(s, { type: 'pointerMove', p: v2(-2.4, 2.5), t: 3 });
    expect(s.phase).toBe('idle');
    expect(s.unwantedContacts).toBe(1);
  });

  it('un pase que no cruza la herida no avanza', () => {
    const s = run(createSutureState(), [
      { type: 'pointerDown', p: stabilizeTarget(c, -2.4), t: 0 },
      { type: 'selectTool', tool: 'needleHolder', t: 1 },
      { type: 'pointerDown', p: entryTarget(c, -2.4), t: 2 },
      { type: 'pointerUp', p: v2(-2.0, -0.6), t: 3 },
    ]);
    expect(s.step).toBe('pass');
  });

  it('la tensión excesiva se registra como error pero el paso se completa', () => {
    const k = knotPoint(c, -2.4);
    const s = run(createSutureState(), [
      { type: 'pointerDown', p: stabilizeTarget(c, -2.4), t: 0 },
      { type: 'selectTool', tool: 'needleHolder', t: 1 },
      { type: 'pointerDown', p: entryTarget(c, -2.4), t: 2 },
      { type: 'pointerUp', p: exitTarget(c, -2.4), t: 3 },
      { type: 'pointerDown', p: k, t: 4 },
      { type: 'pointerMove', p: v2(k.x - c.tieScale * 1.8, 0), t: 5 },
      { type: 'pointerUp', p: v2(k.x - c.tieScale * 1.8, 0), t: 6 },
    ]);
    expect(s.step).toBe('cut');
    expect(s.stitches[0]?.tension).toBeGreaterThan(c.tensionRange[1]);
    expect(computeSutureMetrics(s, 10).tensionInRange).toBe(0);
  });

  it('el arco de la aguja queda bajo la superficie y respeta extremos', () => {
    const arc = needleArc(v2(0, -0.7), v2(0, 0.7), c.needleRadius);
    expect(arc[0]?.[1]).toBeCloseTo(0);
    expect(arc[arc.length - 1]?.[1]).toBeCloseTo(0);
    expect(Math.min(...arc.map((p) => p[1]))).toBeLessThan(0);
  });

  it('reset devuelve el estado inicial', () => {
    const s = sutureReducer(perfectStitch(createSutureState(), 0), { type: 'reset' });
    expect(s.stitchIndex).toBe(0);
    expect(s.events).toHaveLength(0);
  });
});
