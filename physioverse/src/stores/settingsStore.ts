import { create } from 'zustand';
import { loadValue, saveValue } from '@/services/persistence/db';

export type QualityLevel = 'eficiente' | 'alto' | 'ultra';
export type ThemePref = 'system' | 'light' | 'dark';
export type Locale = 'es' | 'en';

export interface Settings {
  theme: ThemePref;
  quality: QualityLevel;
  /** Multiplicador de resolución sobre el perfil (0,5–1). */
  resolutionScale: number;
  shadows: boolean;
  reducedMotion: 'system' | 'on' | 'off';
  fontScale: number;
  locale: Locale;
  showLabels: boolean;
  autoRotateHome: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  quality: 'alto',
  resolutionScale: 1,
  shadows: true,
  reducedMotion: 'system',
  fontScale: 1,
  locale: 'es',
  showLabels: true,
  autoRotateHome: true,
};

export interface QualityProfile {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  envResolution: number;
  ringsScale: number;
  contactShadows: boolean;
  physical: boolean;
  antialias: boolean;
}

/** Perfiles gráficos. "Eficiente" prioriza fluidez; "Ultra" la fidelidad. */
export function qualityProfile(s: Pick<Settings, 'quality' | 'resolutionScale' | 'shadows'>): QualityProfile {
  const k = s.resolutionScale;
  switch (s.quality) {
    case 'eficiente':
      return { dpr: [0.75 * k, 1 * k], shadows: false, shadowMapSize: 512, envResolution: 32, ringsScale: 0.55, contactShadows: false, physical: false, antialias: false };
    case 'ultra':
      return { dpr: [1 * k, 2 * k], shadows: s.shadows, shadowMapSize: 2048, envResolution: 256, ringsScale: 1.4, contactShadows: true, physical: true, antialias: true };
    default:
      return { dpr: [1 * k, 1.6 * k], shadows: s.shadows, shadowMapSize: 1024, envResolution: 128, ringsScale: 1, contactShadows: true, physical: true, antialias: true };
  }
}

/** Sugerencia inicial de calidad según las capacidades del dispositivo. */
export function detectQuality(): QualityLevel {
  if (typeof navigator === 'undefined') return 'alto';
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 4;
  const small = typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 500;
  if ((mem !== undefined && mem <= 3) || cores <= 4) return 'eficiente';
  if (small) return 'alto';
  return mem !== undefined && mem >= 8 && cores >= 8 ? 'ultra' : 'alto';
}

interface SettingsState {
  settings: Settings;
  loaded: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
}

function sanitize(raw: unknown): Settings {
  const s = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  if (r.theme === 'system' || r.theme === 'light' || r.theme === 'dark') s.theme = r.theme;
  if (r.quality === 'eficiente' || r.quality === 'alto' || r.quality === 'ultra') s.quality = r.quality;
  if (typeof r.resolutionScale === 'number') s.resolutionScale = Math.min(1, Math.max(0.5, r.resolutionScale));
  if (typeof r.shadows === 'boolean') s.shadows = r.shadows;
  if (r.reducedMotion === 'system' || r.reducedMotion === 'on' || r.reducedMotion === 'off') s.reducedMotion = r.reducedMotion;
  if (typeof r.fontScale === 'number') s.fontScale = Math.min(1.3, Math.max(0.85, r.fontScale));
  if (r.locale === 'es' || r.locale === 'en') s.locale = r.locale;
  if (typeof r.showLabels === 'boolean') s.showLabels = r.showLabels;
  if (typeof r.autoRotateHome === 'boolean') s.autoRotateHome = r.autoRotateHome;
  return s;
}

export const useSettings = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  async load() {
    const raw = await loadValue<unknown>('settings');
    const s = raw ? sanitize(raw) : { ...DEFAULT_SETTINGS, quality: detectQuality() };
    set({ settings: s, loaded: true });
  },
  update(patch) {
    const settings = sanitize({ ...get().settings, ...patch });
    set({ settings });
    void saveValue('settings', settings);
    try {
      localStorage.setItem('pv-theme', JSON.stringify(settings.theme));
    } catch { /* sin localStorage */ }
  },
  reset() {
    set({ settings: DEFAULT_SETTINGS });
    void saveValue('settings', DEFAULT_SETTINGS);
  },
}));

export { sanitize as sanitizeSettings };

export function prefersReducedMotion(s: Settings): boolean {
  if (s.reducedMotion === 'on') return true;
  if (s.reducedMotion === 'off') return false;
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
