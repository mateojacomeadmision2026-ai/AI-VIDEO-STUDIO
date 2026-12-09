import { create } from 'zustand';
import type { ChallengeResult, PracticeSession, ProgressData, QuizResult } from '@/types/progress';
import { emptyProgress, validateProgress } from '@/services/persistence/validation';
import { loadValue, saveValue } from '@/services/persistence/db';
import { computeAchievements } from './achievements';

interface ProgressState {
  data: ProgressData;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  addQuizResult: (r: Omit<QuizResult, 'id' | 'date'>) => void;
  addPracticeSession: (s: Omit<PracticeSession, 'id' | 'date'>) => PracticeSession;
  addChallengeResult: (r: Omit<ChallengeResult, 'id' | 'date'>) => void;
  completeLesson: (id: string) => void;
  markOrganExplored: (id: string) => void;
  markInstrumentExplored: (id: string) => void;
  replaceAll: (p: ProgressData) => void;
  reset: () => void;
}

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const MAX_SESSIONS = 300;

function finalize(p: ProgressData): ProgressData {
  const achievements = [...new Set([...p.achievements, ...computeAchievements(p)])];
  return { ...p, achievements };
}

export const useProgress = create<ProgressState>((set, get) => {
  const commit = (fn: (p: ProgressData) => ProgressData) => {
    const next = finalize(fn(get().data));
    set({ data: next });
    void saveValue('progress', next).catch(() => undefined);
  };

  return {
    data: emptyProgress(),
    hydrated: false,
    hydrate: async () => {
      try {
        const stored = await loadValue('progress');
        if (stored) set({ data: finalize(validateProgress(stored)) });
      } catch {
        // Datos locales corruptos o IndexedDB no disponible: se continúa con progreso vacío.
      } finally {
        set({ hydrated: true });
      }
    },
    addQuizResult: (r) =>
      commit((p) => ({ ...p, quizResults: [...p.quizResults, { ...r, id: uid(), date: new Date().toISOString() }].slice(-2000) })),
    addPracticeSession: (s) => {
      const session: PracticeSession = { ...s, id: uid(), date: new Date().toISOString() };
      commit((p) => {
        // Solo se conserva la repetición de las 20 sesiones más recientes para limitar memoria.
        const sessions = [...p.practiceSessions, session].slice(-MAX_SESSIONS).map((x, i, arr) =>
          i < arr.length - 20 && x.replay ? { ...x, replay: undefined } : x,
        );
        return { ...p, practiceSessions: sessions };
      });
      return session;
    },
    addChallengeResult: (r) =>
      commit((p) => ({ ...p, challengeResults: [...p.challengeResults, { ...r, id: uid(), date: new Date().toISOString() }].slice(-1000) })),
    completeLesson: (id) =>
      commit((p) => (p.lessonsCompleted.includes(id) ? p : { ...p, lessonsCompleted: [...p.lessonsCompleted, id] })),
    markOrganExplored: (id) =>
      commit((p) => (p.exploredOrgans.includes(id) ? p : { ...p, exploredOrgans: [...p.exploredOrgans, id] })),
    markInstrumentExplored: (id) =>
      commit((p) => (p.exploredInstruments.includes(id) ? p : { ...p, exploredInstruments: [...p.exploredInstruments, id] })),
    replaceAll: (p) => commit(() => p),
    reset: () => commit(() => emptyProgress()),
  };
});
