import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'oscuro' | 'claro' | 'sistema';
export type MotionPref = 'sistema' | 'reducido' | 'completo';
export type Quality3d = 'auto' | 'alta' | 'baja' | '2d';

interface Prefs {
  theme: Theme;
  motion: MotionPref;
  sound: boolean;
  quality3d: Quality3d;
  tutorialDone: boolean;
  textScale: 1 | 1.125 | 1.25;
  set: (p: Partial<Omit<Prefs, 'set'>>) => void;
}

export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      theme: 'oscuro',
      motion: 'sistema',
      sound: true,
      quality3d: 'auto',
      tutorialDone: false,
      textScale: 1,
      set: (p) => set(p),
    }),
    { name: 'diagnosis-prefs', version: 1 },
  ),
);

export function prefersReducedMotion(pref: MotionPref): boolean {
  if (pref === 'reducido') return true;
  if (pref === 'completo') return false;
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
