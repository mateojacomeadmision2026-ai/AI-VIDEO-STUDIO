import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { EntityRef } from '@/domain/model/types';
import { idbStorage } from '@/lib/idbStorage';

export interface Collection {
  id: string;
  name: string;
  items: EntityRef[];
  createdAt: string;
}

export interface HistoryEntry extends EntityRef {
  at: string;
}

export interface QuizAttempt {
  questionId: string;
  correct: boolean;
  score: number;
  at: string;
}

export interface QuizSession {
  id: string;
  at: string;
  total: number;
  score: number;
  difficulty: string;
  topic: string;
}

export interface LibraryData {
  favorites: EntityRef[];
  collections: Collection[];
  history: HistoryEntry[];
  attempts: QuizAttempt[];
  sessions: QuizSession[];
  lastExploration: { path: string; year: number; at: string } | null;
}

export interface LibraryState extends LibraryData {
  hydrated: boolean;
  isFavorite: (ref: EntityRef) => boolean;
  toggleFavorite: (ref: EntityRef) => boolean;
  createCollection: (name: string) => string;
  renameCollection: (id: string, name: string) => void;
  deleteCollection: (id: string) => void;
  toggleInCollection: (collectionId: string, ref: EntityRef) => void;
  recordVisit: (ref: EntityRef) => void;
  clearHistory: () => void;
  recordAttempt: (a: Omit<QuizAttempt, 'at'>) => void;
  recordSession: (s: Omit<QuizSession, 'id' | 'at'>) => void;
  setLastExploration: (path: string, year: number) => void;
  exportData: () => string;
  importData: (json: string) => { ok: true } | { ok: false; error: string };
  resetAll: () => void;
}

const same = (a: EntityRef, b: EntityRef) => a.type === b.type && a.id === b.id;
const now = () => new Date().toISOString();
const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `c-${Date.now()}-${Math.round(Math.random() * 1e6)}`);

export const EMPTY_LIBRARY: LibraryData = {
  favorites: [],
  collections: [],
  history: [],
  attempts: [],
  sessions: [],
  lastExploration: null,
};

const EXPORT_FORMAT = 'timeatlas-backup';

/** Valida un respaldo importado sin confiar en su contenido. */
export function parseBackup(json: string): LibraryData {
  const raw: unknown = JSON.parse(json);
  if (!raw || typeof raw !== 'object') throw new Error('El archivo no contiene un objeto JSON.');
  const obj = raw as Record<string, unknown>;
  if (obj.format !== EXPORT_FORMAT) throw new Error('El archivo no es un respaldo de TimeAtlas.');
  const data = obj.data as Record<string, unknown> | undefined;
  if (!data) throw new Error('El respaldo no contiene datos.');
  const isRef = (x: unknown): x is EntityRef =>
    !!x && typeof x === 'object' && typeof (x as EntityRef).id === 'string' && typeof (x as EntityRef).type === 'string';
  const arr = (k: string) => (Array.isArray(data[k]) ? (data[k] as unknown[]) : []);
  return {
    favorites: arr('favorites').filter(isRef).map((r) => ({ type: r.type, id: r.id })),
    collections: arr('collections')
      .filter((c): c is Collection => !!c && typeof (c as Collection).name === 'string' && Array.isArray((c as Collection).items))
      .map((c) => ({ id: String(c.id ?? uid()), name: c.name.slice(0, 80), items: c.items.filter(isRef), createdAt: String(c.createdAt ?? now()) })),
    history: arr('history').filter(isRef).map((h) => ({ type: h.type, id: h.id, at: String((h as HistoryEntry).at ?? now()) })).slice(0, 200),
    attempts: arr('attempts').filter((a): a is QuizAttempt => !!a && typeof (a as QuizAttempt).questionId === 'string'),
    sessions: arr('sessions').filter((s): s is QuizSession => !!s && typeof (s as QuizSession).total === 'number'),
    lastExploration: (data.lastExploration as LibraryData['lastExploration']) ?? null,
  };
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set, get) => ({
      ...EMPTY_LIBRARY,
      hydrated: false,
      isFavorite: (ref) => get().favorites.some((f) => same(f, ref)),
      toggleFavorite: (ref) => {
        const exists = get().isFavorite(ref);
        set((s) => ({ favorites: exists ? s.favorites.filter((f) => !same(f, ref)) : [{ type: ref.type, id: ref.id }, ...s.favorites] }));
        return !exists;
      },
      createCollection: (name) => {
        const id = uid();
        set((s) => ({ collections: [...s.collections, { id, name: name.trim().slice(0, 80) || 'Colección sin nombre', items: [], createdAt: now() }] }));
        return id;
      },
      renameCollection: (id, name) =>
        set((s) => ({ collections: s.collections.map((c) => (c.id === id ? { ...c, name: name.trim().slice(0, 80) || c.name } : c)) })),
      deleteCollection: (id) => set((s) => ({ collections: s.collections.filter((c) => c.id !== id) })),
      toggleInCollection: (collectionId, ref) =>
        set((s) => ({
          collections: s.collections.map((c) =>
            c.id !== collectionId ? c : { ...c, items: c.items.some((i) => same(i, ref)) ? c.items.filter((i) => !same(i, ref)) : [...c.items, { type: ref.type, id: ref.id }] },
          ),
        })),
      recordVisit: (ref) =>
        set((s) => ({ history: [{ type: ref.type, id: ref.id, at: now() }, ...s.history.filter((h) => !same(h, ref))].slice(0, 100) })),
      clearHistory: () => set({ history: [] }),
      recordAttempt: (a) => set((s) => ({ attempts: [...s.attempts, { ...a, at: now() }].slice(-2000) })),
      recordSession: (x) => set((s) => ({ sessions: [...s.sessions, { ...x, id: uid(), at: now() }].slice(-500) })),
      setLastExploration: (path, year) => set({ lastExploration: { path, year, at: now() } }),
      exportData: () => {
        const { favorites, collections, history, attempts, sessions, lastExploration } = get();
        return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: now(), data: { favorites, collections, history, attempts, sessions, lastExploration } }, null, 2);
      },
      importData: (json) => {
        try {
          set(parseBackup(json));
          return { ok: true };
        } catch (e) {
          return { ok: false, error: e instanceof Error ? e.message : 'Archivo no válido.' };
        }
      },
      resetAll: () => set({ ...EMPTY_LIBRARY }),
    }),
    {
      name: 'timeatlas-library',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ favorites, collections, history, attempts, sessions, lastExploration }) => ({ favorites, collections, history, attempts, sessions, lastExploration }),
      onRehydrateStorage: () => () => useLibrary.setState({ hydrated: true }),
    },
  ),
);
