import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as db from './lib/db';
import { review, newCard, type CardState, type Grade } from './lib/srs';

export interface Settings {
  theme: 'auto' | 'light' | 'dark';
  viewer: 'auto' | '3d' | '2d';
  lod: 'auto' | 'bajo' | 'alto';
  text: 'normal' | 'grande';
  labels: boolean;
  lastBackup?: number;
}
export const DEFAULT_SETTINGS: Settings = { theme: 'auto', viewer: 'auto', lod: 'auto', text: 'normal', labels: true };

export interface Attempt { correct: number; wrong: number; last: boolean; at: number }
export interface LessonProgress { done: boolean; at: number }

interface UserData {
  ready: boolean;
  storageError: string | null;
  favorites: Record<string, number>;
  notes: Record<string, string>;
  progress: Record<string, LessonProgress>;
  srs: Record<string, CardState>;
  attempts: Record<string, Attempt>;
  settings: Settings;
}

interface Actions {
  toggleFavorite(id: string): Promise<void>;
  setNote(id: string, text: string): Promise<void>;
  markLesson(id: string, done: boolean): Promise<void>;
  gradeCard(id: string, grade: Grade): Promise<CardState>;
  recordAttempt(id: string, correct: boolean): Promise<void>;
  setSettings(patch: Partial<Settings>): Promise<void>;
  reload(): Promise<void>;
  resetAll(): Promise<void>;
  toast(msg: string, action?: { label: string; run: () => void }): void;
}

const Ctx = createContext<(UserData & Actions) | null>(null);

const EMPTY: UserData = { ready: false, storageError: null, favorites: {}, notes: {}, progress: {}, srs: {}, attempts: {}, settings: DEFAULT_SETTINGS };

async function loadAll(): Promise<UserData> {
  const [fav, notes, progress, srs, attempts, settings] = await Promise.all([
    db.entries<number>('favorites'), db.entries<string>('notes'), db.entries<LessonProgress>('progress'),
    db.entries<CardState>('srs'), db.entries<Attempt>('attempts'), db.get<Settings>('settings', 'settings'),
  ]);
  return {
    ready: true,
    storageError: null,
    favorites: Object.fromEntries(fav),
    notes: Object.fromEntries(notes),
    progress: Object.fromEntries(progress),
    srs: Object.fromEntries(srs),
    attempts: Object.fromEntries(attempts),
    settings: { ...DEFAULT_SETTINGS, ...(settings ?? {}) },
  };
}

export function UserDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserData>(EMPTY);
  const [toastState, setToast] = useState<{ msg: string; action?: { label: string; run: () => void } } | null>(null);
  const toastTimer = useRef<number>(0);
  const memoryOnly = useRef(false);

  const reload = useCallback(async () => {
    try {
      setState(await loadAll());
    } catch (e) {
      memoryOnly.current = true;
      setState({ ...EMPTY, ready: true, storageError: `No se pudo abrir el almacenamiento local (${(e as Error).message}). Los cambios no se guardarán.` });
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  // Tema y tamaño de texto
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', state.settings.theme);
    root.setAttribute('data-text', state.settings.text);
    const meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute('content', state.settings.theme === 'dark' ? '#000000' : '#f5f5f7');
  }, [state.settings.theme, state.settings.text]);

  const persist = useCallback(async (fn: () => Promise<void>) => {
    if (memoryOnly.current) return;
    try { await fn(); } catch (e) { setToast({ msg: `Error al guardar: ${(e as Error).message}` }); }
  }, []);

  const toast = useCallback((msg: string, action?: { label: string; run: () => void }) => {
    setToast({ msg, action });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), action ? 6000 : 3000);
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;
  /** Aplica un cambio síncrono al estado (y a la referencia) para poder persistir el valor exacto. */
  const commit = useCallback((fn: (s: UserData) => UserData) => {
    const next = fn(stateRef.current);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  const actions: Actions = useMemo(() => ({
    async toggleFavorite(id) {
      const on = !stateRef.current.favorites[id];
      const now = Date.now();
      commit((s) => {
        const favorites = { ...s.favorites };
        if (on) favorites[id] = now; else delete favorites[id];
        return { ...s, favorites };
      });
      await persist(() => (on ? db.put('favorites', id, now) : db.del('favorites', id)));
    },
    async setNote(id, text) {
      commit((s) => {
        const notes = { ...s.notes };
        if (text.trim()) notes[id] = text; else delete notes[id];
        return { ...s, notes };
      });
      await persist(() => (text.trim() ? db.put('notes', id, text) : db.del('notes', id)));
    },
    async markLesson(id, done) {
      const v = { done, at: Date.now() };
      commit((s) => ({ ...s, progress: { ...s.progress, [id]: v } }));
      await persist(() => db.put('progress', id, v));
    },
    async gradeCard(id, grade) {
      const next = review(stateRef.current.srs[id] ?? newCard(), grade);
      commit((s) => ({ ...s, srs: { ...s.srs, [id]: next } }));
      await persist(() => db.put('srs', id, next));
      return next;
    },
    async recordAttempt(id, correct) {
      const prev = stateRef.current.attempts[id] ?? { correct: 0, wrong: 0, last: correct, at: 0 };
      const next: Attempt = { correct: prev.correct + (correct ? 1 : 0), wrong: prev.wrong + (correct ? 0 : 1), last: correct, at: Date.now() };
      commit((s) => ({ ...s, attempts: { ...s.attempts, [id]: next } }));
      await persist(() => db.put('attempts', id, next));
    },
    async setSettings(patch) {
      const next = { ...stateRef.current.settings, ...patch };
      commit((s) => ({ ...s, settings: next }));
      await persist(() => db.put('settings', 'settings', next));
    },
    reload,
    async resetAll() {
      await persist(async () => { for (const s of db.STORES) await db.clear(s); });
      await reload();
    },
    toast,
  }), [persist, reload, toast, commit]);

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {toastState && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toastState.msg}</span>
          {toastState.action && <button onClick={() => { toastState.action!.run(); setToast(null); }}>{toastState.action.label}</button>}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useUser() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUser fuera de UserDataProvider');
  return v;
}
