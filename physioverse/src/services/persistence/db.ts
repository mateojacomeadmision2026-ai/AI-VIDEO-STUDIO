import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

/**
 * Persistencia local en IndexedDB. No hay servidor: nada sale del dispositivo
 * salvo las exportaciones que el usuario descarga explícitamente.
 */
type Key = 'settings' | 'userdata';

interface PhysioverseDB extends DBSchema {
  kv: { key: Key; value: unknown };
}

const DB_NAME = 'physioverse';
const DB_VERSION = 1;
let dbPromise: Promise<IDBPDatabase<PhysioverseDB>> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function getDb() {
  dbPromise ??= openDB<PhysioverseDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    },
  });
  return dbPromise;
}

export async function loadValue<T>(key: Key): Promise<T | undefined> {
  if (!isIndexedDbAvailable()) return undefined;
  try {
    return (await (await getDb()).get('kv', key)) as T | undefined;
  } catch {
    return undefined;
  }
}

export async function saveValue(key: Key, value: unknown): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  try {
    await (await getDb()).put('kv', structuredClone(value), key);
  } catch {
    /* almacenamiento lleno o modo privado: se ignora sin romper la app */
  }
}

export async function clearAll(): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  await (await getDb()).clear('kv');
}
