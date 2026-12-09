/**
 * Ejercicios de control de movimiento sobre el plano de la almohadilla.
 * Métricas puramente geométricas dentro de la simulación.
 */
import { clamp, dist2, seededRandom, v2, type Vec2 } from '../geometry/vec';
import { polylineLength, projectOnPolyline } from '../collisions/primitives';

// ---------- Seguimiento de trayectoria ----------

export function makeTrajectory(seed = 7, samples = 80): Vec2[] {
  const rnd = seededRandom(seed);
  const a1 = 0.9 + rnd() * 0.5, a2 = 0.3 + rnd() * 0.4, f1 = 0.55 + rnd() * 0.2, f2 = 1.3 + rnd() * 0.5, ph = rnd() * Math.PI;
  const pts: Vec2[] = [];
  for (let i = 0; i < samples; i++) {
    const x = -4.8 + (9.6 * i) / (samples - 1);
    pts.push(v2(x, a1 * Math.sin(f1 * x + ph) + a2 * Math.sin(f2 * x)));
  }
  return pts;
}

export interface TrajectoryState {
  path: Vec2[];
  pathLength: number;
  corridor: number;
  samples: { p: Vec2; d: number }[];
  maxArc: number;
  strokes: number;
  exits: number;
  wasInside: boolean;
  startTime: number | null;
  endTime: number | null;
  down: boolean;
}

export function createTrajectory(seed = 7, corridor = 0.35): TrajectoryState {
  const path = makeTrajectory(seed);
  return { path, pathLength: polylineLength(path), corridor, samples: [], maxArc: 0, strokes: 0, exits: 0, wasInside: true, startTime: null, endTime: null, down: false };
}

export function trajectoryInput(s: TrajectoryState, kind: 'down' | 'move' | 'up', p: Vec2, t: number): TrajectoryState {
  if (s.endTime !== null) return s;
  if (kind === 'up') return { ...s, down: false };
  if (kind === 'down') {
    // Solo se puede empezar o reanudar cerca del punto alcanzado.
    const pr = projectOnPolyline(p, s.path);
    if (pr.distance > s.corridor * 2 || pr.arcLength > s.maxArc + 0.6) return { ...s, strokes: s.strokes + 1, exits: s.exits + 1 };
    s = { ...s, down: true, strokes: s.strokes + 1, startTime: s.startTime ?? t, wasInside: true };
  }
  if (!s.down) return s;
  const pr = projectOnPolyline(p, s.path);
  const inside = pr.distance <= s.corridor;
  const exits = s.wasInside && !inside ? s.exits + 1 : s.exits;
  // El progreso solo avanza de forma continua (no se permite "saltar").
  const maxArc = inside && pr.arcLength <= s.maxArc + 0.8 ? Math.max(s.maxArc, pr.arcLength) : s.maxArc;
  const samples = s.samples.length < 6000 ? [...s.samples, { p, d: pr.distance }] : s.samples;
  const done = maxArc >= s.pathLength * 0.985;
  return { ...s, samples, maxArc, exits, wasInside: inside, endTime: done ? t : null, down: done ? false : s.down };
}

export function trajectoryMetrics(s: TrajectoryState, now: number) {
  const n = s.samples.length;
  const meanDev = n ? s.samples.reduce((a, x) => a + x.d, 0) / n : 0;
  const rms = n ? Math.sqrt(s.samples.reduce((a, x) => a + x.d * x.d, 0) / n) : 0;
  const coverage = s.pathLength ? s.maxArc / s.pathLength : 0;
  const precision = n ? clamp(1 - meanDev / s.corridor, 0, 1) * 100 : 0;
  const score = Math.round(clamp(55 * coverage + 45 * (precision / 100) * coverage - 2 * s.exits, 0, 100));
  return {
    durationMs: s.startTime === null ? 0 : (s.endTime ?? now) - s.startTime,
    meanDeviationCm: meanDev,
    rmsDeviationCm: rms,
    coverage,
    precision: Math.round(precision * 10) / 10,
    exits: s.exits,
    strokes: s.strokes,
    score,
    finished: s.endTime !== null,
  };
}

// ---------- Objetivos de precisión ----------

export interface PrecisionState {
  targets: Vec2[];
  radius: number;
  index: number;
  hits: { d: number; t: number }[];
  misses: number;
  taps: number;
  startTime: number | null;
  endTime: number | null;
}

export function createPrecision(seed = 11, count = 8, radius = 0.45): PrecisionState {
  const rnd = seededRandom(seed);
  const targets: Vec2[] = [];
  while (targets.length < count) {
    const p = v2(-4.6 + rnd() * 9.2, -2.8 + rnd() * 5.6);
    if (targets.every((q) => dist2(p, q) > 1.6)) targets.push(p);
  }
  return { targets, radius, index: 0, hits: [], misses: 0, taps: 0, startTime: null, endTime: null };
}

export function precisionTap(s: PrecisionState, p: Vec2, t: number): { state: PrecisionState; hit: boolean } {
  if (s.endTime !== null) return { state: s, hit: false };
  const target = s.targets[s.index];
  if (!target) return { state: s, hit: false };
  const d = dist2(p, target);
  const base = { ...s, taps: s.taps + 1, startTime: s.startTime ?? t };
  if (d <= s.radius) {
    const index = s.index + 1;
    return { state: { ...base, index, hits: [...s.hits, { d, t }], endTime: index >= s.targets.length ? t : null }, hit: true };
  }
  return { state: { ...base, misses: s.misses + 1 }, hit: false };
}

export function precisionMetrics(s: PrecisionState, now: number) {
  const meanDev = s.hits.length ? s.hits.reduce((a, h) => a + h.d, 0) / s.hits.length : 0;
  const precision = s.hits.length ? clamp(1 - meanDev / s.radius, 0, 1) * 100 : 0;
  const completion = s.index / s.targets.length;
  const score = Math.round(clamp(50 * completion + 50 * (precision / 100) * completion - 4 * s.misses, 0, 100));
  return {
    durationMs: s.startTime === null ? 0 : (s.endTime ?? now) - s.startTime,
    meanDeviationCm: meanDev,
    precision: Math.round(precision * 10) / 10,
    misses: s.misses,
    taps: s.taps,
    completed: s.index,
    total: s.targets.length,
    score,
    finished: s.endTime !== null,
  };
}
