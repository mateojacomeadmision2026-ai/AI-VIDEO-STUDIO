import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Preferences, ProgressData } from '@/types/progress';

interface SurgeonXDB extends DBSchema {
  kv: { key: 'progress' | 'preferences'; value: ProgressData | Preferences };
}

const DB_NAME = 'surgeon-x';
const DB_VERSION = 1;
let dbPromise: Promise<IDBPDatabase<SurgeonXDB>> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

function getDb(): Promise<IDBPDatabase<SurgeonXDB>> {
  dbPromise ??= openDB<SurgeonXDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    },
  });
  return dbPromise;
}

export async function loadValue<K extends 'progress' | 'preferences'>(
  key: K,
): Promise<(K extends 'progress' ? ProgressData : Preferences) | undefined> {
  if (!isIndexedDbAvailable()) return undefined;
  const db = await getDb();
  return (await db.get('kv', key)) as (K extends 'progress' ? ProgressData : Preferences) | undefined;
}

export async function saveValue(key: 'progress' | 'preferences', value: ProgressData | Preferences): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await getDb();
  await db.put('kv', structuredClone(value), key);
}

export async function clearAll(): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await getDb();
  await db.clear('kv');
}
