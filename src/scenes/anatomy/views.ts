import type { AtlasView } from '@/stores/atlasStore';

export const VIEW_LABEL: Record<AtlasView, string> = {
  anterior: 'Anterior',
  oblicua: 'Oblicua',
  'lateral-derecha': 'Lateral der.',
  'lateral-izquierda': 'Lateral izq.',
  superior: 'Superior',
  posterior: 'Posterior',
};

export const VIEWS: Record<AtlasView, [number, number, number, number, number, number]> = {
  anterior: [0, 0.3, 8.6, 0, 0.1, 0],
  oblicua: [5.2, 3.2, 6.2, 0, 0.1, 0],
  // Lado derecho del paciente en −X.
  'lateral-derecha': [-8.6, 0.3, 0.2, 0, 0.1, 0],
  'lateral-izquierda': [8.6, 0.3, 0.2, 0, 0.1, 0],
  superior: [0, 8.8, 0.6, 0, 0, 0],
  posterior: [0, 0.3, -8.6, 0, 0.1, 0],
};

