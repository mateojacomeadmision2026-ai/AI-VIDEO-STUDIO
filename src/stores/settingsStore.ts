import { create } from 'zustand';
import type { Preferences } from '@/types/progress';
import { defaultPreferences, validatePreferences } from '@/services/persistence/validation';
import { loadValue, saveValue } from '@/services/persistence/db';

interface SettingsState {
  prefs: Preferences;
  hydrate: () => Promise<void>;
  update: (patch: Partial<Preferences>) => void;
  replace: (p: Preferences) => void;
}

export const useSettings = create<SettingsState>((set, get) => ({
  prefs: {
    ...defaultPreferences,
    reducedMotion:
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false,
  },
  hydrate: async () => {
    try {
      const stored = await loadValue('preferences');
      if (stored) set({ prefs: validatePreferences(stored) });
    } catch {
      /* preferencias por defecto */
    }
  },
  update: (patch) => {
    const prefs = { ...get().prefs, ...patch };
    set({ prefs });
    void saveValue('preferences', prefs).catch(() => undefined);
  },
  replace: (prefs) => {
    set({ prefs });
    void saveValue('preferences', prefs).catch(() => undefined);
  },
}));

export interface QualityProfile {
  dpr: [number, number];
  shadows: boolean;
  segments: number;
  envResolution: number;
}

export function qualityProfile(q: Preferences['quality']): QualityProfile {
  switch (q) {
    case 'low':
      return { dpr: [1, 1], shadows: false, segments: 0.5, envResolution: 64 };
    case 'high':
      return { dpr: [1, 2], shadows: true, segments: 1.4, envResolution: 256 };
    default:
      return { dpr: [1, 1.5], shadows: false, segments: 1, envResolution: 128 };
  }
}
