import type { Region } from '@/types/content';
import type { CameraTarget } from '@/graphics/scene/CameraRig';

export const REGION_CAMERA: Record<Region, CameraTarget> = {
  'cabeza-cuello': { target: [0, 1.58, 0], distance: 0.7, view: 'anterior' },
  columna: { target: [0, 1.2, -0.06], distance: 1.6, view: 'posterior' },
  torax: { target: [0, 1.3, 0.02], distance: 1.0, view: 'anterior' },
  abdomen: { target: [0, 1.05, 0.03], distance: 0.9, view: 'anterior' },
  hombro: { target: [0.16, 1.38, -0.02], distance: 0.8, view: 'anterior' },
  'brazo-codo': { target: [0.2, 1.2, -0.02], distance: 0.8, view: 'lateral' },
  'antebrazo-mano': { target: [0.23, 0.88, 0], distance: 0.6, view: 'anterior' },
  'pelvis-cadera': { target: [0.06, 0.93, 0], distance: 0.9, view: 'anterior' },
  'muslo-rodilla': { target: [0.09, 0.66, 0], distance: 1.0, view: 'anterior' },
  'pierna-pie': { target: [0.09, 0.22, 0.02], distance: 0.9, view: 'lateral' },
};
