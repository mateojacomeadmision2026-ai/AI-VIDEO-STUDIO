import { safeJSONStorage } from '@/lib/idbStorage';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { clampYear } from '@/domain/time/dates';

export type TimeZoom = 'todo' | 'milenio' | 'siglo' | 'decada';

export const ZOOM_SPANS: Record<TimeZoom, number | null> = {
  todo: null,
  milenio: 1000,
  siglo: 100,
  decada: 10,
};

export const ZOOM_LABELS: Record<TimeZoom, string> = {
  todo: 'Toda la historia',
  milenio: 'Milenio',
  siglo: 'Siglo',
  decada: 'Década',
};

/** Paso de reproducción (años por tic) según el zoom temporal. */
export const PLAY_STEP: Record<TimeZoom, number> = { todo: 50, milenio: 10, siglo: 1, decada: 1 };

export interface TimeState {
  year: number;
  zoom: TimeZoom;
  playing: boolean;
  /** Multiplicador de velocidad de reproducción. */
  speed: 0.5 | 1 | 2 | 4;
  setYear: (y: number) => void;
  shift: (delta: number) => void;
  setZoom: (z: TimeZoom) => void;
  setPlaying: (p: boolean) => void;
  setSpeed: (s: TimeState['speed']) => void;
}

export const useTime = create<TimeState>()(
  persist(
    (set) => ({
      year: 117,
      zoom: 'todo',
      playing: false,
      speed: 1,
      setYear: (y) => set({ year: clampYear(y) }),
      shift: (delta) => set((s) => ({ year: clampYear(s.year + delta) })),
      setZoom: (zoom) => set({ zoom }),
      setPlaying: (playing) => set({ playing }),
      setSpeed: (speed) => set({ speed }),
    }),
    { name: 'timeatlas-time', version: 1, storage: safeJSONStorage, partialize: (s) => ({ year: s.year, zoom: s.zoom, speed: s.speed }) },
  ),
);
