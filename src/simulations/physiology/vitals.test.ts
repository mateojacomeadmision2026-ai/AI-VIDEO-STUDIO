import { describe, expect, it } from 'vitest';
import { createSimulator, ecgShape, meanArterialPressure, stepSimulator, VITAL_SCENARIOS } from './vitals';

describe('monitor educativo', () => {
  it('la fase cardíaca avanza según la frecuencia', () => {
    const t = VITAL_SCENARIOS[0]!.targets;
    let sim = createSimulator(t);
    let beats = 0, prev = 0;
    for (let i = 0; i < 600; i++) {
      sim = stepSimulator(sim, t, 0.1);
      if (sim.cardiacPhase < prev) beats++;
      prev = sim.cardiacPhase;
    }
    expect(beats).toBeGreaterThanOrEqual(71);
    expect(beats).toBeLessThanOrEqual(73);
  });
  it('converge hacia el objetivo', () => {
    let sim = createSimulator(VITAL_SCENARIOS[0]!.targets);
    const target = VITAL_SCENARIOS[2]!.targets;
    for (let i = 0; i < 300; i++) sim = stepSimulator(sim, target, 0.1);
    expect(sim.current.spo2).toBeCloseTo(target.spo2, 1);
  });
  it('el pico R es el máximo del ECG', () => {
    let maxP = 0, maxV = -Infinity;
    for (let i = 0; i < 1000; i++) { const v = ecgShape(i / 1000); if (v > maxV) { maxV = v; maxP = i / 1000; } }
    expect(maxP).toBeCloseTo(0.3, 2);
  });
  it('PAM', () => { expect(meanArterialPressure(120, 80)).toBeCloseTo(93.33, 1); });
});
