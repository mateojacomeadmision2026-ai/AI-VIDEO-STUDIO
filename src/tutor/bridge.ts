import { create } from "zustand";

/** Permite que otras vistas (p. ej. la ficha) envíen una pregunta al tutor. */
export const useTutorBridge = create<{ pending: string | null; ask(q: string): void; take(): string | null }>((set, get) => ({
  pending: null,
  ask: (q) => set({ pending: q }),
  take: () => {
    const p = get().pending;
    set({ pending: null });
    return p;
  },
}));
