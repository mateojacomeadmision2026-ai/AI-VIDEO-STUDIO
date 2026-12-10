import { create } from 'zustand';
import { getCase } from '@/data/cases';
import { createSession, sessionReducer } from '@/engine/session';
import type { SessionEvent, SessionState } from '@/engine/types';
import type { CaseMode } from '@/progress/types';
import { storage } from '@/storage/db';

interface ActiveSession {
  caseId: string | null;
  mode: CaseMode;
  state: SessionState | null;
  realStartedAt: number;
  /** Carga una sesión guardada o crea una nueva. */
  open: (caseId: string, mode: CaseMode, opts?: { fresh?: boolean }) => Promise<void>;
  dispatch: (e: SessionEvent) => void;
  close: () => void;
  discard: () => Promise<void>;
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;

export const useSession = create<ActiveSession>((set, get) => ({
  caseId: null,
  mode: 'libre',
  state: null,
  realStartedAt: Date.now(),
  async open(caseId, mode, opts) {
    const def = getCase(caseId);
    if (!def) throw new Error(`Caso no encontrado: ${caseId}`);
    let saved;
    try {
      saved = opts?.fresh ? undefined : await storage.getSession(caseId);
    } catch {
      saved = undefined;
    }
    if (saved && saved.state.phase !== 'informe') {
      set({ caseId, mode: saved.mode, state: saved.state, realStartedAt: saved.realStartedAt });
    } else {
      set({ caseId, mode, state: createSession(def), realStartedAt: Date.now() });
    }
  },
  dispatch(e) {
    const { caseId, state, mode, realStartedAt } = get();
    const def = caseId ? getCase(caseId) : undefined;
    if (!def || !state) return;
    const next = sessionReducer(def, state, e);
    if (next === state) return;
    set({ state: next });
    clearTimeout(saveTimer);
    if (next.phase === 'informe') return;
    saveTimer = setTimeout(() => {
      storage.putSession({ caseId: def.id, mode, state: next, realStartedAt, updatedAt: Date.now() }).catch(() => undefined);
    }, 250);
  },
  close() {
    clearTimeout(saveTimer);
    const { caseId, state, mode, realStartedAt } = get();
    if (caseId && state && state.phase !== 'informe' && state.phase !== 'briefing') {
      storage.putSession({ caseId, mode, state, realStartedAt, updatedAt: Date.now() }).catch(() => undefined);
    }
    set({ caseId: null, state: null });
  },
  async discard() {
    const { caseId } = get();
    clearTimeout(saveTimer);
    if (caseId) await storage.deleteSession(caseId).catch(() => undefined);
    set({ caseId: null, state: null });
  },
}));

/** Guarda inmediatamente (p. ej. antes de cerrar la pestaña). */
export async function flushSession(): Promise<void> {
  clearTimeout(saveTimer);
  const { caseId, state, mode, realStartedAt } = useSession.getState();
  if (caseId && state && state.phase !== 'informe') {
    await storage.putSession({ caseId, mode, state, realStartedAt, updatedAt: Date.now() });
  }
}
