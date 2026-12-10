import { create } from 'zustand';
import { loadValue, saveValue } from '@/services/persistence/db';

/** Tipos de contenido que se pueden marcar como favorito o aparecer en el historial. */
export type ItemKind = 'estructura' | 'especialidad' | 'ejercicio' | 'lesion' | 'caso' | 'leccion' | 'evidencia' | 'sala' | 'articulacion' | 'modulo';

export interface ItemRef {
  kind: ItemKind;
  id: string;
  title: string;
  path: string;
}

export interface HistoryEntry extends ItemRef {
  at: number;
}

export interface QuizAttempt {
  id: string;
  at: number;
  mode: 'estudio' | 'examen' | 'identificacion' | 'repaso';
  subject: string;
  score: number;
  total: number;
  /** IDs de preguntas respondidas incorrectamente. */
  wrong: string[];
  /** IDs de preguntas respondidas correctamente. */
  right: string[];
  durationSec: number;
}

export interface SessionExercise {
  exerciseId: string;
  sets: number;
  reps: string;
  restSec: number;
  notes: string;
}

export interface SessionPlan {
  id: string;
  title: string;
  goal: string;
  region: string;
  createdAt: number;
  updatedAt: number;
  items: SessionExercise[];
  notes: string;
}

export interface CaseProgress {
  caseId: string;
  decisions: Record<string, string>;
  completed: boolean;
  score: number;
  updatedAt: number;
}

export interface AtlasPrefs {
  layers: Record<string, { visible: boolean; opacity: number }>;
  lastStructure?: string;
}

export interface UserData {
  version: 1;
  favorites: ItemRef[];
  history: HistoryEntry[];
  quizzes: QuizAttempt[];
  sessions: SessionPlan[];
  cases: Record<string, CaseProgress>;
  atlas: AtlasPrefs;
  lessonsDone: string[];
}

export const EMPTY_USER_DATA: UserData = {
  version: 1,
  favorites: [],
  history: [],
  quizzes: [],
  sessions: [],
  cases: {},
  atlas: { layers: {} },
  lessonsDone: [],
};

const MAX_HISTORY = 60;
const MAX_QUIZZES = 400;

const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const KINDS: ItemKind[] = ['estructura', 'especialidad', 'ejercicio', 'lesion', 'caso', 'leccion', 'evidencia', 'sala', 'articulacion', 'modulo'];

function validItemRef(v: unknown): v is ItemRef {
  if (!v || typeof v !== 'object') return false;
  const r = v as Record<string, unknown>;
  return KINDS.includes(r.kind as ItemKind) && isStr(r.id) && isStr(r.title) && isStr(r.path) && r.path.startsWith('/');
}

/**
 * Valida y normaliza datos importados. Todo lo que no cumpla el esquema se descarta;
 * nunca se ejecuta contenido importado.
 */
export function sanitizeUserData(raw: unknown): UserData {
  const out: UserData = structuredClone(EMPTY_USER_DATA);
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  if (Array.isArray(r.favorites)) out.favorites = r.favorites.filter(validItemRef).slice(0, 500);
  if (Array.isArray(r.history))
    out.history = r.history.filter((h): h is HistoryEntry => validItemRef(h) && isNum((h as HistoryEntry).at)).slice(0, MAX_HISTORY);
  if (Array.isArray(r.quizzes))
    out.quizzes = r.quizzes
      .filter((q): q is QuizAttempt => {
        const x = q as QuizAttempt;
        return !!x && isStr(x.id) && isNum(x.at) && isStr(x.subject) && isNum(x.score) && isNum(x.total) && x.score >= 0 && x.score <= x.total &&
          Array.isArray(x.wrong) && x.wrong.every(isStr) && Array.isArray(x.right) && x.right.every(isStr) &&
          ['estudio', 'examen', 'identificacion', 'repaso'].includes(x.mode);
      })
      .map((q) => ({ ...q, durationSec: isNum(q.durationSec) ? q.durationSec : 0 }))
      .slice(-MAX_QUIZZES);
  if (Array.isArray(r.sessions))
    out.sessions = r.sessions
      .filter((s): s is SessionPlan => {
        const x = s as SessionPlan;
        return !!x && isStr(x.id) && isStr(x.title) && Array.isArray(x.items);
      })
      .map((s) => ({
        id: s.id,
        title: s.title.slice(0, 120),
        goal: isStr(s.goal) ? s.goal.slice(0, 200) : '',
        region: isStr(s.region) ? s.region : '',
        createdAt: isNum(s.createdAt) ? s.createdAt : Date.now(),
        updatedAt: isNum(s.updatedAt) ? s.updatedAt : Date.now(),
        notes: isStr(s.notes) ? s.notes.slice(0, 2000) : '',
        items: s.items
          .filter((i) => i && isStr(i.exerciseId))
          .map((i) => ({
            exerciseId: i.exerciseId,
            sets: isNum(i.sets) ? Math.max(1, Math.min(20, Math.round(i.sets))) : 1,
            reps: isStr(i.reps) ? i.reps.slice(0, 40) : '',
            restSec: isNum(i.restSec) ? Math.max(0, Math.min(900, i.restSec)) : 60,
            notes: isStr(i.notes) ? i.notes.slice(0, 300) : '',
          })),
      }));
  if (r.cases && typeof r.cases === 'object')
    for (const [k, v] of Object.entries(r.cases as Record<string, unknown>)) {
      const c = v as CaseProgress;
      if (c && isStr(c.caseId) && c.decisions && typeof c.decisions === 'object')
        out.cases[k] = {
          caseId: c.caseId,
          decisions: Object.fromEntries(Object.entries(c.decisions).filter(([, d]) => isStr(d))) as Record<string, string>,
          completed: !!c.completed,
          score: isNum(c.score) ? c.score : 0,
          updatedAt: isNum(c.updatedAt) ? c.updatedAt : Date.now(),
        };
    }
  if (r.atlas && typeof r.atlas === 'object') {
    const a = r.atlas as AtlasPrefs;
    if (a.layers && typeof a.layers === 'object')
      for (const [k, v] of Object.entries(a.layers))
        if (v && typeof v.visible === 'boolean' && isNum(v.opacity)) out.atlas.layers[k] = { visible: v.visible, opacity: Math.min(1, Math.max(0, v.opacity)) };
    if (isStr(a.lastStructure)) out.atlas.lastStructure = a.lastStructure;
  }
  if (Array.isArray(r.lessonsDone)) out.lessonsDone = r.lessonsDone.filter(isStr).slice(0, 1000);
  return out;
}

interface UserState {
  data: UserData;
  loaded: boolean;
  load: () => Promise<void>;
  replace: (d: UserData) => void;
  toggleFavorite: (item: ItemRef) => void;
  isFavorite: (kind: ItemKind, id: string) => boolean;
  visit: (item: ItemRef) => void;
  addQuiz: (q: QuizAttempt) => void;
  saveSession: (s: SessionPlan) => void;
  deleteSession: (id: string) => void;
  saveCase: (c: CaseProgress) => void;
  setAtlas: (a: Partial<AtlasPrefs>) => void;
  markLesson: (id: string) => void;
  clearHistory: () => void;
}

export const useUser = create<UserState>((set, get) => {
  const commit = (data: UserData) => {
    set({ data });
    void saveValue('userdata', data);
  };
  return {
    data: EMPTY_USER_DATA,
    loaded: false,
    async load() {
      const raw = await loadValue<unknown>('userdata');
      set({ data: sanitizeUserData(raw), loaded: true });
    },
    replace: (d) => commit(sanitizeUserData(d)),
    toggleFavorite(item) {
      const d = get().data;
      const exists = d.favorites.some((f) => f.kind === item.kind && f.id === item.id);
      commit({ ...d, favorites: exists ? d.favorites.filter((f) => !(f.kind === item.kind && f.id === item.id)) : [item, ...d.favorites] });
    },
    isFavorite: (kind, id) => get().data.favorites.some((f) => f.kind === kind && f.id === id),
    visit(item) {
      const d = get().data;
      const history = [{ ...item, at: Date.now() }, ...d.history.filter((h) => !(h.kind === item.kind && h.id === item.id))].slice(0, MAX_HISTORY);
      commit({ ...d, history });
    },
    addQuiz(q) {
      const d = get().data;
      commit({ ...d, quizzes: [...d.quizzes, q].slice(-MAX_QUIZZES) });
    },
    saveSession(s) {
      const d = get().data;
      const others = d.sessions.filter((x) => x.id !== s.id);
      commit({ ...d, sessions: [{ ...s, updatedAt: Date.now() }, ...others] });
    },
    deleteSession(id) {
      const d = get().data;
      commit({ ...d, sessions: d.sessions.filter((s) => s.id !== id) });
    },
    saveCase(c) {
      const d = get().data;
      commit({ ...d, cases: { ...d.cases, [c.caseId]: { ...c, updatedAt: Date.now() } } });
    },
    setAtlas(a) {
      const d = get().data;
      commit({ ...d, atlas: { ...d.atlas, ...a } });
    },
    markLesson(id) {
      const d = get().data;
      if (d.lessonsDone.includes(id)) return;
      commit({ ...d, lessonsDone: [...d.lessonsDone, id] });
    },
    clearHistory() {
      commit({ ...get().data, history: [] });
    },
  };
});

export function uid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
