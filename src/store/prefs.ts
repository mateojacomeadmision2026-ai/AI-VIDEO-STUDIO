import { safeJSONStorage } from '@/lib/idbStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemePref = 'system' | 'light' | 'dark';

export interface PrefsState {
  theme: ThemePref;
  fontScale: number;
  reducedMotion: boolean;
  highContrast: boolean;
  /** Calidad del globo 3D: 'auto' detecta dispositivos modestos. */
  globeQuality: 'auto' | 'alta' | 'baja';
  setTheme: (t: ThemePref) => void;
  setFontScale: (n: number) => void;
  setReducedMotion: (b: boolean) => void;
  setHighContrast: (b: boolean) => void;
  setGlobeQuality: (q: PrefsState['globeQuality']) => void;
  reset: () => void;
}

const DEFAULTS = { theme: 'system' as ThemePref, fontScale: 1, reducedMotion: false, highContrast: false, globeQuality: 'auto' as const };

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale: Math.min(1.4, Math.max(0.85, fontScale)) }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setGlobeQuality: (globeQuality) => set({ globeQuality }),
      reset: () => set(DEFAULTS),
    }),
    { name: 'timeatlas-prefs', version: 1, storage: safeJSONStorage },
  ),
);

export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref !== 'system') return pref;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
