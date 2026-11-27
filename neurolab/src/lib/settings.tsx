import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getSetting, setSetting } from './db';

export interface Settings {
  theme: 'sistema' | 'claro' | 'oscuro';
  lite2d: boolean; // modo 2D ligero: no carga el visor 3D
  detail: 'auto' | 'baja' | 'alta';
  motion: 'sistema' | 'reducida';
  textSize: 'normal' | 'grande';
  level: 'todos' | 'basico' | 'intermedio' | 'universitario';
}

export const DEFAULT_SETTINGS: Settings = { theme: 'sistema', lite2d: false, detail: 'auto', motion: 'sistema', textSize: 'normal', level: 'todos' };

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  ready: boolean;
}
const SettingsContext = createContext<Ctx>({ settings: DEFAULT_SETTINGS, update: () => {}, ready: false });

export function applyTheme(s: Settings) {
  const root = document.documentElement;
  if (s.theme === 'sistema') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', s.theme === 'claro' ? 'light' : 'dark');
  root.setAttribute('data-motion', s.motion);
  root.setAttribute('data-textsize', s.textSize);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    getSetting<Partial<Settings>>('settings', {}).then((s) => {
      const merged = { ...DEFAULT_SETTINGS, ...s };
      setSettings(merged);
      applyTheme(merged);
      setReady(true);
    });
  }, []);
  const update = (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      applyTheme(next);
      void setSetting('settings', next);
      return next;
    });
  };
  return <SettingsContext.Provider value={{ settings, update, ready }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);

/** Detalle efectivo para el 3D según ajuste y dispositivo. */
export function effectiveDetail(d: Settings['detail']): 'baja' | 'alta' {
  if (d !== 'auto') return d;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const small = Math.min(window.screen.width, window.screen.height) < 500;
  if ((mem && mem <= 4) || small) return 'baja';
  return 'alta';
}
