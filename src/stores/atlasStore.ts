import { create } from 'zustand';
import type { LayerId } from '@/educational-content/organs';

export type AtlasView = 'anterior' | 'oblicua' | 'lateral-derecha' | 'lateral-izquierda' | 'superior' | 'posterior';

interface AtlasState {
  selectedId: string | null;
  hoveredId: string | null;
  isolated: boolean;
  transparent: boolean;
  cutaway: boolean;
  hiddenLayers: LayerId[];
  hiddenOrgans: string[];
  view: AtlasView;
  viewNonce: number;
  focusNonce: number;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  toggleIsolate: () => void;
  toggleTransparent: () => void;
  toggleCutaway: () => void;
  toggleLayer: (l: LayerId) => void;
  toggleOrgan: (id: string) => void;
  setView: (v: AtlasView) => void;
  focusSelected: () => void;
  reset: () => void;
}

const initial = {
  selectedId: null,
  hoveredId: null,
  isolated: false,
  transparent: false,
  cutaway: true,
  hiddenLayers: [] as LayerId[],
  hiddenOrgans: [] as string[],
  view: 'anterior' as AtlasView,
};

export const useAtlas = create<AtlasState>((set) => ({
  ...initial,
  viewNonce: 0,
  focusNonce: 0,
  select: (id) => set((s) => ({ selectedId: id, isolated: id ? s.isolated : false })),
  hover: (id) => set({ hoveredId: id }),
  toggleIsolate: () => set((s) => ({ isolated: s.selectedId ? !s.isolated : false })),
  toggleTransparent: () => set((s) => ({ transparent: !s.transparent })),
  toggleCutaway: () => set((s) => ({ cutaway: !s.cutaway })),
  toggleLayer: (l) => set((s) => ({ hiddenLayers: s.hiddenLayers.includes(l) ? s.hiddenLayers.filter((x) => x !== l) : [...s.hiddenLayers, l] })),
  toggleOrgan: (id) => set((s) => ({ hiddenOrgans: s.hiddenOrgans.includes(id) ? s.hiddenOrgans.filter((x) => x !== id) : [...s.hiddenOrgans, id] })),
  setView: (v) => set((s) => ({ view: v, viewNonce: s.viewNonce + 1 })),
  focusSelected: () => set((s) => ({ focusNonce: s.focusNonce + 1 })),
  reset: () => set((s) => ({ ...initial, viewNonce: s.viewNonce + 1 })),
}));

export function isOrganVisible(
  s: Pick<AtlasState, 'selectedId' | 'isolated' | 'hiddenLayers' | 'hiddenOrgans'>,
  id: string,
  layer: LayerId,
): boolean {
  if (s.isolated && s.selectedId) return s.selectedId === id;
  return !s.hiddenLayers.includes(layer) && !s.hiddenOrgans.includes(id);
}
