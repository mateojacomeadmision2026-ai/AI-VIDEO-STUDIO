import { del, get, set } from 'idb-keyval';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** Memoria de último recurso: si el navegador bloquea todo almacenamiento, la app sigue funcionando. */
const memory = new Map<string, string>();

/**
 * localStorage protegido: algunos entornos (marcos aislados, modos privados)
 * lanzan una excepción con solo leer la propiedad `localStorage`.
 */
export const safeLocalStorage: StateStorage = {
  getItem(name) {
    try { return window.localStorage.getItem(name); } catch { return memory.get(name) ?? null; }
  },
  setItem(name, value) {
    try { window.localStorage.setItem(name, value); } catch { memory.set(name, value); }
  },
  removeItem(name) {
    try { window.localStorage.removeItem(name); } catch { memory.delete(name); }
  },
};

export const safeJSONStorage = createJSONStorage(() => safeLocalStorage);

/**
 * Almacenamiento persistente en IndexedDB para zustand. Si IndexedDB no está
 * disponible, recurre a localStorage y, si tampoco, a memoria.
 */
export const idbStorage: StateStorage = {
  async getItem(name) {
    try {
      return (await get<string>(name)) ?? null;
    } catch {
      return safeLocalStorage.getItem(name) as string | null;
    }
  },
  async setItem(name, value) {
    try {
      await set(name, value);
    } catch {
      safeLocalStorage.setItem(name, value);
    }
  },
  async removeItem(name) {
    try {
      await del(name);
    } catch {
      safeLocalStorage.removeItem(name);
    }
  },
};
