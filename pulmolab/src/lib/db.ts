/**
 * Almacenamiento local de PulmoLab en IndexedDB (sin servidor ni cuentas).
 * Almacenes: notes, favorites, progress, srs, attempts, settings.
 */
export const DB_NAME = 'pulmolab';
export const DB_VERSION = 1;
export const STORES = ['notes', 'favorites', 'progress', 'srs', 'attempts', 'settings'] as const;
export type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function idb(): IDBFactory {
  if (typeof indexedDB === 'undefined') throw new Error('IndexedDB no disponible');
  return indexedDB;
}

export function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = idb().open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const s of STORES) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

/** Solo para pruebas: cierra y olvida la conexión. */
export async function resetConnection(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

function tx<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return openDB().then((db) => new Promise<T>((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const r = fn(s);
    let result: T;
    if (r) r.onsuccess = () => { result = r.result; };
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

export function get<T>(store: StoreName, key: string): Promise<T | undefined> {
  return tx<T | undefined>(store, 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>);
}
export function put<T>(store: StoreName, key: string, value: T): Promise<void> {
  return tx<IDBValidKey>(store, 'readwrite', (s) => s.put(value, key)).then(() => undefined);
}
export function del(store: StoreName, key: string): Promise<void> {
  return tx<undefined>(store, 'readwrite', (s) => s.delete(key)).then(() => undefined);
}
export function clear(store: StoreName): Promise<void> {
  return tx<undefined>(store, 'readwrite', (s) => s.clear()).then(() => undefined);
}

export async function entries<T>(store: StoreName): Promise<[string, T][]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, 'readonly');
    const s = t.objectStore(store);
    const out: [string, T][] = [];
    const req = s.openCursor();
    req.onsuccess = () => {
      const c = req.result;
      if (c) { out.push([String(c.key), c.value as T]); c.continue(); }
    };
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
  });
}

/** Escritura atómica de varios almacenes (usada al importar). */
export async function replaceAll(data: Partial<Record<StoreName, [string, unknown][]>>): Promise<void> {
  const db = await openDB();
  const names = Object.keys(data) as StoreName[];
  if (!names.length) return;
  await new Promise<void>((resolve, reject) => {
    const t = db.transaction(names, 'readwrite');
    for (const n of names) {
      const s = t.objectStore(n);
      s.clear();
      for (const [k, v] of data[n] ?? []) s.put(v, k);
    }
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export async function requestPersistence(): Promise<boolean | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return null;
  try {
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch { return null; }
}

export async function storageEstimate(): Promise<{ usage: number; quota: number; persisted: boolean | null } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
  const e = await navigator.storage.estimate();
  let persisted: boolean | null = null;
  try { persisted = await navigator.storage.persisted(); } catch { /* sin soporte */ }
  return { usage: e.usage ?? 0, quota: e.quota ?? 0, persisted };
}
