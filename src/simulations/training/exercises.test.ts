import { describe, expect, it } from 'vitest';
import { createPrecision, createTrajectory, precisionMetrics, precisionTap, trajectoryInput, trajectoryMetrics } from './exercises';
import { ReplayRecorder, sampleAt } from './replay';
import { v2 } from '../geometry/vec';
import { crossesLineZ, projectOnPolyline } from '../collisions/primitives';

describe('trayectoria', () => {
  it('seguir exactamente la trayectoria da precisión máxima y la completa', () => {
    let s = createTrajectory(3);
    s = trajectoryInput(s, 'down', s.path[0]!, 0);
    s.path.forEach((p, i) => { s = trajectoryInput(s, 'move', p, i * 10); });
    const m = trajectoryMetrics(s, 2000);
    expect(m.finished).toBe(true);
    expect(m.precision).toBeGreaterThan(99);
    expect(m.exits).toBe(0);
  });

  it('no permite saltar al final', () => {
    let s = createTrajectory(3);
    s = trajectoryInput(s, 'down', s.path[s.path.length - 1]!, 0);
    expect(trajectoryMetrics(s, 1).finished).toBe(false);
  });

  it('salir del corredor se cuenta', () => {
    let s = createTrajectory(3);
    s = trajectoryInput(s, 'down', s.path[0]!, 0);
    s = trajectoryInput(s, 'move', v2(s.path[0]!.x, s.path[0]!.z + 2), 1);
    expect(s.exits).toBe(1);
  });
});

describe('objetivos de precisión', () => {
  it('impactos en el centro completan con precisión 100', () => {
    let s = createPrecision(5, 4);
    for (const tgt of [...s.targets]) s = precisionTap(s, tgt, 1).state;
    const m = precisionMetrics(s, 10);
    expect(m.finished).toBe(true);
    expect(m.precision).toBe(100);
    expect(m.score).toBe(100);
  });
  it('los fallos penalizan', () => {
    let s = createPrecision(5, 4);
    s = precisionTap(s, v2(100, 100), 0).state;
    expect(s.misses).toBe(1);
  });
  it('los objetivos son deterministas por semilla', () => {
    expect(createPrecision(9).targets).toEqual(createPrecision(9).targets);
  });
});

describe('colisiones y repetición', () => {
  it('proyección sobre polilínea', () => {
    const pr = projectOnPolyline(v2(1, 1), [v2(0, 0), v2(2, 0)]);
    expect(pr.distance).toBeCloseTo(1);
    expect(pr.arcLength).toBeCloseTo(1);
  });
  it('cruce de la línea de incisión', () => {
    expect(crossesLineZ(v2(0, -1), v2(0, 1), 0, 3)).toBe(true);
    expect(crossesLineZ(v2(5, -1), v2(5, 1), 0, 3)).toBe(false);
    expect(crossesLineZ(v2(0, -1), v2(0, -0.2), 0, 3)).toBe(false);
  });
  it('el grabador limita la frecuencia y la interpolación es lineal', () => {
    const r = new ReplayRecorder(33);
    r.record(0, 0, 0, false);
    r.record(10, 5, 5, false); // descartada
    r.record(100, 1, 0, true);
    expect(r.data).toHaveLength(2);
    expect(sampleAt(r.data, 50)?.x).toBeCloseTo(0.5);
  });
});
