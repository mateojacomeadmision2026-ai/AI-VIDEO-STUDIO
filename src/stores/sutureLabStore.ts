import { create } from 'zustand';
import {
  computeSutureMetrics, createSutureState, sutureReducer, type SutureAction, type SutureState, type Tool,
} from '@/simulations/suture/engine';
import {
  createPrecision, createTrajectory, precisionMetrics, precisionTap, trajectoryInput, trajectoryMetrics,
  type PrecisionState, type TrajectoryState,
} from '@/simulations/training/exercises';
import { ReplayRecorder } from '@/simulations/training/replay';
import type { PracticeSession, ReplaySample } from '@/types/progress';
import type { Vec2 } from '@/simulations/geometry/vec';
import { useProgress } from './progressStore';

export type LabMode = 'suture' | 'trajectory' | 'precision';
export type LabView = 'oblicua' | 'cenital' | 'cercana';

interface LabState {
  mode: LabMode;
  suture: SutureState;
  trajectory: TrajectoryState;
  precision: PrecisionState;
  lastFeedback: { ok: boolean; at: number } | null;
  cameraMode: boolean;
  view: LabView;
  viewNonce: number;
  setView: (v: LabView) => void;
  savedSession: PracticeSession | null;
  replay: ReplaySample[] | null;
  replayPlaying: boolean;
  setMode: (m: LabMode) => void;
  selectTool: (t: Tool) => void;
  pointer: (kind: 'down' | 'move' | 'up', p: Vec2) => void;
  reset: () => void;
  setCameraMode: (v: boolean) => void;
  finishAndSave: () => PracticeSession | null;
  startReplay: (samples: ReplaySample[]) => void;
  stopReplay: () => void;
}

const recorder = new ReplayRecorder(33);
const now = () => performance.now();

let trajSeed = 7;
let precSeed = 11;

export const useSutureLab = create<LabState>((set, get) => ({
  mode: 'suture',
  suture: createSutureState(),
  trajectory: createTrajectory(trajSeed),
  precision: createPrecision(precSeed),
  lastFeedback: null,
  cameraMode: false,
  view: 'oblicua',
  viewNonce: 0,
  setView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1 })),
  savedSession: null,
  replay: null,
  replayPlaying: false,

  setMode: (mode) => {
    recorder.clear();
    set({ mode, suture: createSutureState(), trajectory: createTrajectory(trajSeed), precision: createPrecision(precSeed), savedSession: null, replay: null, replayPlaying: false });
  },

  selectTool: (tool) => set((s) => ({ suture: sutureReducer(s.suture, { type: 'selectTool', tool, t: now() }) })),

  pointer: (kind, p) => {
    const s = get();
    if (s.replayPlaying || s.cameraMode || s.savedSession) return;
    const t = now();
    if (kind !== 'move' || s.suture.pointerDown || s.trajectory.down) recorder.record(t, p.x, p.z, kind !== 'up', kind !== 'move');
    if (s.mode === 'suture') {
      const type = kind === 'down' ? 'pointerDown' : kind === 'move' ? 'pointerMove' : 'pointerUp';
      const action = { type, p, t } as SutureAction;
      const next = sutureReducer(s.suture, action);
      const lastNew = next.events.length > s.suture.events.length ? next.events[next.events.length - 1] : undefined;
      set({ suture: next, lastFeedback: lastNew && lastNew.kind !== 'info' ? { ok: lastNew.kind === 'success', at: t } : s.lastFeedback });
    } else if (s.mode === 'trajectory') {
      set({ trajectory: trajectoryInput(s.trajectory, kind, p, t) });
    } else if (kind === 'down') {
      const r = precisionTap(s.precision, p, t);
      set({ precision: r.state, lastFeedback: { ok: r.hit, at: t } });
    }
  },

  reset: () => {
    recorder.clear();
    const m = get().mode;
    if (m === 'trajectory') trajSeed += 1;
    if (m === 'precision') precSeed += 1;
    set({ suture: createSutureState(), trajectory: createTrajectory(trajSeed), precision: createPrecision(precSeed), savedSession: null, replay: null, replayPlaying: false, lastFeedback: null });
  },

  setCameraMode: (cameraMode) => set({ cameraMode }),

  finishAndSave: () => {
    const s = get();
    if (s.savedSession) return s.savedSession;
    const t = now();
    const replay = recorder.data;
    const add = useProgress.getState().addPracticeSession;
    let session: PracticeSession;
    if (s.mode === 'suture') {
      const m = computeSutureMetrics(s.suture, t);
      session = add({ kind: 'suture', replay, metrics: { durationMs: m.durationMs, meanDeviationCm: m.meanDeviationCm, attempts: m.attempts, unwantedContacts: m.unwantedContacts + m.wrongToolUses, precision: m.precision, stepsCompleted: m.stepsCompleted, stepsTotal: m.stepsTotal, errors: m.errors.slice(-60), score: m.score } });
    } else if (s.mode === 'trajectory') {
      const m = trajectoryMetrics(s.trajectory, t);
      session = add({ kind: 'trajectory', replay, metrics: { durationMs: m.durationMs, meanDeviationCm: m.meanDeviationCm, attempts: m.strokes, unwantedContacts: m.exits, precision: m.precision, stepsCompleted: Math.round(m.coverage * 100), stepsTotal: 100, errors: m.exits ? [`${m.exits} salida(s) del corredor`] : [], score: m.score } });
    } else {
      const m = precisionMetrics(s.precision, t);
      session = add({ kind: 'precision', replay, metrics: { durationMs: m.durationMs, meanDeviationCm: m.meanDeviationCm, attempts: m.taps, unwantedContacts: m.misses, precision: m.precision, stepsCompleted: m.completed, stepsTotal: m.total, errors: m.misses ? [`${m.misses} toque(s) fuera del objetivo`] : [], score: m.score } });
    }
    set({ savedSession: session });
    return session;
  },

  startReplay: (samples) => set({ replay: samples, replayPlaying: true }),
  stopReplay: () => set({ replayPlaying: false }),
}));
