import { del, get, set } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

/**
 * Almacenamiento persistente en IndexedDB para zustand. Si IndexedDB no está
 * disponible (p. ej. modo privado antiguo de Safari), recurre a localStorage.
 */
export const idbStorage: StateStorage = {
  async getItem(name) {
    try {
      return (await get<string>(name)) ?? null;
    } catch {
      return localStorage.getItem(name);
    }
  },
  async setItem(name, value) {
    try {
      await set(name, value);
    } catch {
      localStorage.setItem(name, value);
    }
  },
  async removeItem(name) {
    try {
      await del(name);
    } catch {
      localStorage.removeItem(name);
    }
  },
};
