import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { idbAll, idbSet, idbDel } from './db';
import type { SrsState } from './srs';

export interface Settings {
  theme: 'system' | 'light' | 'dark';
  textScale: number;
  reduceMotion: boolean;
  lite2D: boolean;
  level: 'todos' | 'basico' | 'intermedio' | 'universitario';
  socratic: boolean;
  quality3D: 'alta' | 'media' | 'baja';
  lastBackup?: string;
}
export const defaultSettings: Settings = { theme: 'system', textScale: 1, reduceMotion: false, lite2D: false, level: 'todos', socratic: false, quality3D: 'media' };

export interface Note { text: string; updated: string; title: string }
export interface QuizStat { right: number; wrong: number; lastWrong?: string }
export interface LessonState { done: boolean; at: string; score?: number }

interface UserData {
  ready: boolean; dbError: string | null;
  settings: Settings; notes: Record<string, Note>; favorites: Record<string, { at: string; title: string }>;
  srs: Record<string, SrsState>; quiz: Record<string, QuizStat>; lessons: Record<string, LessonState>;
  setSettings: (p: Partial<Settings>) => void;
  saveNote: (id: string, title: string, text: string) => void;
  toggleFav: (id: string, title: string) => void;
  setSrs: (id: string, s: SrsState) => void;
  recordQuiz: (topic: string, correct: boolean) => void;
  markLesson: (id: string, score?: number) => void;
  reload: () => Promise<void>;
}

const Ctx = createContext<UserData | null>(null);

export function UserDataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);
  const [notes, setNotes] = useState<Record<string, Note>>({});
  const [favorites, setFavs] = useState<Record<string, { at: string; title: string }>>({});
  const [srs, setSrsState] = useState<Record<string, SrsState>>({});
  const [quiz, setQuiz] = useState<Record<string, QuizStat>>({});
  const [lessons, setLessons] = useState<Record<string, LessonState>>({});

  const reload = useCallback(async () => {
    try {
      const [kv, n, f, s, q, l] = await Promise.all([idbAll<unknown>('kv'), idbAll<Note>('notes'), idbAll<{ at: string; title: string }>('favorites'), idbAll<SrsState>('srs'), idbAll<QuizStat>('quiz'), idbAll<LessonState>('lessons')]);
      setSettingsState({ ...defaultSettings, ...((kv.settings as Partial<Settings>) ?? {}) });
      setNotes(n); setFavs(f); setSrsState(s); setQuiz(q); setLessons(l);
      setDbError(null);
    } catch (e) {
      setDbError(e instanceof Error ? e.message : String(e));
    } finally { setReady(true); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  const persist = (p: Promise<unknown>) => p.catch((e) => setDbError(String(e)));

  const value = useMemo<UserData>(() => ({
    ready, dbError, settings, notes, favorites, srs, quiz, lessons, reload,
    setSettings: (p) => setSettingsState((prev) => { const next = { ...prev, ...p }; persist(idbSet('kv', 'settings', next)); return next; }),
    saveNote: (id, title, text) => {
      if (!text.trim()) { setNotes((prev) => { const n = { ...prev }; delete n[id]; return n; }); persist(idbDel('notes', id)); return; }
      const note = { text, title, updated: new Date().toISOString() };
      setNotes((prev) => ({ ...prev, [id]: note })); persist(idbSet('notes', id, note));
    },
    toggleFav: (id, title) => setFavs((prev) => {
      const n = { ...prev };
      if (n[id]) { delete n[id]; persist(idbDel('favorites', id)); } else { n[id] = { at: new Date().toISOString(), title }; persist(idbSet('favorites', id, n[id])); }
      return n;
    }),
    setSrs: (id, s) => { setSrsState((prev) => ({ ...prev, [id]: s })); persist(idbSet('srs', id, s)); },
    recordQuiz: (topic, correct) => setQuiz((prev) => {
      const cur = prev[topic] ?? { right: 0, wrong: 0 };
      const next = { ...cur, right: cur.right + (correct ? 1 : 0), wrong: cur.wrong + (correct ? 0 : 1), lastWrong: correct ? cur.lastWrong : new Date().toISOString() };
      persist(idbSet('quiz', topic, next));
      return { ...prev, [topic]: next };
    }),
    markLesson: (id, score) => { const st = { done: true, at: new Date().toISOString(), score }; setLessons((prev) => ({ ...prev, [id]: st })); persist(idbSet('lessons', id, st)); },
  }), [ready, dbError, settings, notes, favorites, srs, quiz, lessons, reload]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUser(): UserData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUser fuera de UserDataProvider');
  return v;
}

export function weakTopics(quiz: Record<string, QuizStat>): string[] {
  return Object.entries(quiz).filter(([, s]) => s.wrong >= 2 && s.wrong / Math.max(1, s.right + s.wrong) > 0.4).map(([t]) => t);
}
