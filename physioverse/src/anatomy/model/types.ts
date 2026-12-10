import type { BufferGeometry } from 'three';
import type { TissueKind } from '@/graphics/materials';
import type { LayerId } from '@/types/content';
import type { V3 } from '@/simulation-engine/rig';

/** Geometría rígida asociada a un segmento (coordenadas locales del segmento). */
export interface StaticPart {
  structureId: string;
  segment: string;
  tissue: TissueKind;
  layer: LayerId;
  geometry: BufferGeometry;
}

/** Punto de anclaje: segmento + posición de reposo en coordenadas mundo. */
export interface Anchor {
  seg: string;
  p: V3;
}

/** Hebra deformable: trayectoria por anclajes en distintos segmentos (sigue el movimiento). */
export interface Strand {
  anchors: Anchor[];
  radius: (t: number) => number;
  flatten?: number;
  /** Dirección "exterior" de reposo para aplanar la sección. */
  flattenDir?: V3;
  /** Fracción tendinosa en cada extremo (para el color vientre → tendón). */
  tendon?: [number, number];
  rings?: number;
  radial?: number;
}

export interface DynamicPart {
  structureId: string;
  tissue: TissueKind;
  layer: LayerId;
  strands: Strand[];
}
