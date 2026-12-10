import { MUSCLES } from '@/data/anatomy/muscles';
import { ALL_NON_MUSCLE } from '@/data/anatomy/structures';
import type { LayerId, StructureInfo } from '@/types/content';
import { matchScore } from '@/utils/text';

const PIEL: StructureInfo = {
  id: 'piel', kind: 'organo', name: 'Piel y tejido subcutáneo', regions: ['cabeza-cuello', 'torax', 'abdomen', 'hombro', 'brazo-codo', 'antebrazo-mano', 'pelvis-cadera', 'muslo-rodilla', 'pierna-pie'],
  layer: 'piel', refs: ['moore-anatomy'], specialties: ['quemaduras', 'linfatica'],
  description: 'Envoltura corporal esquemática. En el modelo representa el contorno superficial (anatomía de superficie) y puede hacerse translúcida para ver las capas profundas.',
  clinical: 'La anatomía de superficie (relieves óseos y musculares palpables) es la base de la palpación y la goniometría.',
};

export const ALL_STRUCTURES: StructureInfo[] = [...MUSCLES, ...ALL_NON_MUSCLE, PIEL];
export const STRUCTURE_BY_ID: Record<string, StructureInfo> = Object.fromEntries(ALL_STRUCTURES.map((s) => [s.id, s]));

export function searchStructures(q: string, limit = 12): StructureInfo[] {
  return ALL_STRUCTURES.map((s) => ({ s, score: matchScore(q, s.name, `${s.latin ?? ''} ${s.description}`) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.s);
}

export interface LayerDef {
  id: LayerId;
  label: string;
  color: string;
  defaultVisible: boolean;
  defaultOpacity: number;
}

export const LAYERS: LayerDef[] = [
  { id: 'piel', label: 'Piel', color: '#d8a588', defaultVisible: false, defaultOpacity: 0.35 },
  { id: 'fascias', label: 'Fascias', color: '#e8e1ef', defaultVisible: false, defaultOpacity: 0.6 },
  { id: 'musculos-superficiales', label: 'Músculos superficiales', color: '#b23a33', defaultVisible: true, defaultOpacity: 1 },
  { id: 'musculos-profundos', label: 'Músculos profundos', color: '#8f2f2a', defaultVisible: true, defaultOpacity: 1 },
  { id: 'ligamentos', label: 'Ligamentos y tendones', color: '#dfe3e2', defaultVisible: true, defaultOpacity: 1 },
  { id: 'cartilago', label: 'Cartílago y meniscos', color: '#bfd9e8', defaultVisible: true, defaultOpacity: 0.55 },
  { id: 'huesos', label: 'Huesos', color: '#e6d9bd', defaultVisible: true, defaultOpacity: 1 },
  { id: 'nervios', label: 'Nervios', color: '#f0c64a', defaultVisible: false, defaultOpacity: 1 },
  { id: 'vasos', label: 'Vasos', color: '#c9302b', defaultVisible: false, defaultOpacity: 1 },
];

export type LayerState = Record<LayerId, { visible: boolean; opacity: number }>;

export function defaultLayers(): LayerState {
  return Object.fromEntries(LAYERS.map((l) => [l.id, { visible: l.defaultVisible, opacity: l.defaultOpacity }])) as LayerState;
}

export const LAYER_PRESETS: { id: string; label: string; layers: Partial<Record<LayerId, boolean>> }[] = [
  { id: 'superficie', label: 'Superficie', layers: { piel: true, fascias: false, 'musculos-superficiales': true, 'musculos-profundos': true, huesos: true, ligamentos: false, cartilago: false, nervios: false, vasos: false } },
  { id: 'muscular', label: 'Muscular', layers: { piel: false, fascias: false, 'musculos-superficiales': true, 'musculos-profundos': true, huesos: true, ligamentos: true, cartilago: true, nervios: false, vasos: false } },
  { id: 'profundo', label: 'Profundo', layers: { piel: false, fascias: false, 'musculos-superficiales': false, 'musculos-profundos': true, huesos: true, ligamentos: true, cartilago: true, nervios: false, vasos: false } },
  { id: 'esqueleto', label: 'Esqueleto', layers: { piel: false, fascias: false, 'musculos-superficiales': false, 'musculos-profundos': false, huesos: true, ligamentos: true, cartilago: true, nervios: false, vasos: false } },
  { id: 'neurovascular', label: 'Neurovascular', layers: { piel: false, fascias: false, 'musculos-superficiales': false, 'musculos-profundos': false, huesos: true, ligamentos: false, cartilago: false, nervios: true, vasos: true } },
];
