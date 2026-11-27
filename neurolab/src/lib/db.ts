// Persistencia local con IndexedDB (base propia "neurolab"). Si IndexedDB no está disponible
// (navegación privada restrictiva), se usa memoria y se avisa al usuario.
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SrsState } from './srs';

export interface Note {
  id: string;
  target?: string; // id de ficha/lección/laboratorio
  targetTitle?: string;
  text: string;
  createdAt: number;
  updatedAt: number;
}
export interface Favorite {
  id: string; // id de destino
  title: string;
  to: string;
  addedAt: number;
}
export interface ProgressRec {
  id: string; // "lesson:l.intro", "quiz:q.01", "case:c.x", "lab:cortes", "ident:..."
  kind: 'lesson' | 'quiz' | 'case' | 'lab' | 'ident';
  done?: boolean;
  correct?: number;
  wrong?: number;
  lastCorrect?: boolean;
  score?: number;
  at: number;
}
export interface SettingRec {
  key: string;
  value: unknown;
}

export const STORES = ['settings', 'notes', 'favorites', 'srs', 'progress'] as const;
export type StoreName = (typeof STORES)[number];

interface NeuroDB extends DBSchema {
  settings: { key: string; value: SettingRec };
  notes: { key: string; value: Note };
  favorites: { key: string; value: Favorite };
  srs: { key: string; value: SrsState };
  progress: { key: string; value: ProgressRec };
}

type RecordOf<S extends StoreName> = NeuroDB[S]['value'];

const DB_NAME = 'neurolab';
const DB_VERSION = 1;

let dbp: Promise<IDBPDatabase<NeuroDB> | null> | null = null;
const memory: Record<StoreName, Map<string, unknown>> = {
  settings: new Map(),
  notes: new Map(),
  favorites: new Map(),
  srs: new Map(),
  progress: new Map(),
};
export let usingMemoryFallback = false;

function keyOf(store: StoreName, v: unknown): string {
  const o = v as Record<string, unknown>;
  return String(store === 'settings' ? o.key : o.id);
}

export function getDB(): Promise<IDBPDatabase<NeuroDB> | null> {
  if (!dbp) {
    dbp = (async () => {
      try {
        if (typeof indexedDB === 'undefined') throw new Error('sin IndexedDB');
        return await openDB<NeuroDB>(DB_NAME, DB_VERSION, {
          upgrade(db) {
            db.createObjectStore('settings', { keyPath: 'key' });
            db.createObjectStore('notes', { keyPath: 'id' });
            db.createObjectStore('favorites', { keyPath: 'id' });
            db.createObjectStore('srs', { keyPath: 'id' });
            db.createObjectStore('progress', { keyPath: 'id' });
          },
        });
      } catch {
        usingMemoryFallback = true;
        return null;
      }
    })();
  }
  return dbp;
}

/** Solo para pruebas: reinicia la conexión. */
export function _resetForTests() {
  dbp = null;
  usingMemoryFallback = false;
  for (const s of STORES) memory[s].clear();
}

// ——— Notificación de cambios para que la UI se actualice ———
type Listener = (store: StoreName) => void;
const listeners = new Set<Listener>();
export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function emit(store: StoreName) {
  for (const l of listeners) l(store);
}

export async function getAll<S extends StoreName>(store: S): Promise<RecordOf<S>[]> {
  const db = await getDB();
  if (!db) return [...memory[store].values()] as RecordOf<S>[];
  return (await db.getAll(store)) as RecordOf<S>[];
}

export async function get<S extends StoreName>(store: S, key: string): Promise<RecordOf<S> | undefined> {
  const db = await getDB();
  if (!db) return memory[store].get(key) as RecordOf<S> | undefined;
  return (await db.get(store, key)) as RecordOf<S> | undefined;
}

export async function put<S extends StoreName>(store: S, value: RecordOf<S>): Promise<void> {
  const db = await getDB();
  if (!db) memory[store].set(keyOf(store, value), value);
  else await db.put(store, value as never);
  emit(store);
}

export async function del(store: StoreName, key: string): Promise<void> {
  const db = await getDB();
  if (!db) memory[store].delete(key);
  else await db.delete(store, key);
  emit(store);
}

export async function clear(store: StoreName): Promise<void> {
  const db = await getDB();
  if (!db) memory[store].clear();
  else await db.clear(store);
  emit(store);
}

export async function putMany<S extends StoreName>(store: S, values: RecordOf<S>[]): Promise<void> {
  const db = await getDB();
  if (!db) for (const v of values) memory[store].set(keyOf(store, v), v);
  else {
    const tx = db.transaction(store, 'readwrite');
    await Promise.all([...values.map((v) => tx.store.put(v as never)), tx.done]);
  }
  emit(store);
}

// ——— Ajustes ———
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const r = await get('settings', key);
  return r ? (r.value as T) : fallback;
}
export async function setSetting(key: string, value: unknown): Promise<void> {
  await put('settings', { key, value });
}

// ——— Almacenamiento persistente ———
export async function requestPersistence(): Promise<boolean | null> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* no disponible */
  }
  return null;
}
export async function storageInfo(): Promise<{ persisted: boolean | null; usage?: number; quota?: number }> {
  try {
    const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : null;
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : undefined;
    return { persisted, usage: est?.usage, quota: est?.quota };
  } catch {
    return { persisted: null };
  }
}
