import { create } from 'zustand';
import { evaluateSession } from '@/engine/scoring';
import type { CaseEvaluation, ClinicalCase, SessionState } from '@/engine/types';
import { reviewCard } from '@/progress/srs';
import type { CaseMode, CaseResult, QuizAttempt, QuizMode, SrsCard } from '@/progress/types';
import { exportAll, importBundle, parseBundle, storage } from '@/storage/db';
import { uid } from '@/storage/uid';
import type { Question } from '@/data/questions';

interface ProgressState {
  loaded: boolean;
  error?: string;
  results: CaseResult[];
  quiz: QuizAttempt[];
  srs: SrsCard[];
  load: () => Promise<void>;
  recordCase: (def: ClinicalCase, state: SessionState, mode: CaseMode, realSeconds: number) => Promise<{ result: CaseResult; evaluation: CaseEvaluation }>;
  recordAnswer: (q: Question, chosen: number, mode: QuizMode) => Promise<QuizAttempt>;
  importJson: (text: string) => Promise<number>;
  exportJson: () => Promise<string>;
  resetAll: () => Promise<void>;
}

export function buildResult(def: ClinicalCase, state: SessionState, ev: CaseEvaluation, mode: CaseMode, realSeconds: number): CaseResult {
  return {
    id: uid(),
    caseId: def.id,
    specialty: def.specialty,
    difficulty: def.difficulty,
    mode,
    total: ev.total,
    breakdown: ev.breakdown,
    grade: ev.grade,
    diagnosisCorrect: ev.diagnosisCorrect,
    diagnosisPartial: ev.diagnosisPartial,
    safetyIssues: ev.safetyIssues,
    xp: ev.xp,
    submittedDx: state.submission?.primary ?? '',
    correctDx: def.correctDiagnosis,
    confidence: state.submission?.confidence ?? 'moderada',
    testsOrdered: state.orderedTests.length,
    unnecessaryTests: ev.unnecessaryTests.length,
    resourcesUsed: state.resourcesUsed,
    simulatedMinutes: state.clock,
    realSeconds,
    missedEssentialActions: ev.missedEssentialActions,
    harmfulActions: ev.harmfulActions,
    emergencyOutcome: state.emergencyOutcome,
    finishedAt: state.finishedAt ?? Date.now(),
  };
}

export const useProgress = create<ProgressState>((set, get) => ({
  loaded: false,
  results: [],
  quiz: [],
  srs: [],
  async load() {
    try {
      const [results, quiz, srs] = await Promise.all([storage.allResults(), storage.allQuiz(), storage.allSrs()]);
      set({ results, quiz, srs, loaded: true, error: undefined });
    } catch (e) {
      set({ loaded: true, error: `No se pudo abrir el almacenamiento local: ${(e as Error).message}. El progreso no se guardará en esta sesión.` });
    }
  },
  async recordCase(def, state, mode, realSeconds) {
    const evaluation = evaluateSession(def, state);
    const result = buildResult(def, state, evaluation, mode, realSeconds);
    set({ results: [...get().results, result] });
    try {
      await storage.addResult(result);
      await storage.deleteSession(def.id);
    } catch (e) {
      set({ error: `No se pudo guardar el resultado: ${(e as Error).message}` });
    }
    return { result, evaluation };
  },
  async recordAnswer(q, chosen, mode) {
    const attempt: QuizAttempt = { id: uid(), qid: q.id, lesson: q.lesson, correct: chosen === q.answer, chosen, mode, at: Date.now() };
    const card = reviewCard(get().srs.find((c) => c.qid === q.id), q.id, attempt.correct);
    set({ quiz: [...get().quiz, attempt], srs: [...get().srs.filter((c) => c.qid !== q.id), card] });
    try {
      await storage.addQuiz(attempt);
      await storage.putSrs(card);
    } catch (e) {
      set({ error: `No se pudo guardar la respuesta: ${(e as Error).message}` });
    }
    return attempt;
  },
  async importJson(text) {
    const bundle = parseBundle(JSON.parse(text));
    await importBundle(bundle);
    await get().load();
    return bundle.results.length;
  },
  async exportJson() {
    return JSON.stringify(await exportAll(), null, 2);
  },
  async resetAll() {
    await storage.clearAll();
    set({ results: [], quiz: [], srs: [] });
  },
}));
