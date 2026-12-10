/**
 * Esquemas tipados del contenido educativo de PHYSIOVERSE Ω.
 * El contenido vive en src/data como módulos TypeScript validados en las pruebas
 * (referencias cruzadas existentes, campos obligatorios, sin referencias inventadas).
 */

/** Nivel de certeza de una afirmación o recurso. */
export type Certainty = 'consolidada' | 'moderada' | 'limitada' | 'hipotesis' | 'modelo-educativo';

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  consolidada: 'Evidencia consolidada',
  moderada: 'Evidencia moderada',
  limitada: 'Evidencia limitada',
  hipotesis: 'Hipótesis / en debate',
  'modelo-educativo': 'Modelo educativo',
};

export type RefType = 'libro' | 'guia' | 'revision-sistematica' | 'consenso' | 'articulo' | 'clasificacion' | 'documento-profesional';

export interface Reference {
  id: string;
  type: RefType;
  title: string;
  authors: string;
  year: number;
  source: string;
  doi?: string;
  url?: string;
  pmid?: string;
  topics: EvidenceTopic[];
  /** Resumen original redactado para esta app (no copia del abstract). */
  summary: string;
  certainty?: Certainty;
  /** Fecha de la última revisión de la ficha en la app (AAAA-MM). */
  reviewed: string;
  /** Verificación del identificador: 'pubmed' = DOI/PMID comprobado contra PubMed. */
  verified?: 'pubmed' | 'catalogo' | 'pendiente';
}

export type EvidenceTopic =
  | 'anatomia'
  | 'evaluacion'
  | 'ejercicio'
  | 'patologia'
  | 'especialidades'
  | 'biomecanica'
  | 'rehabilitacion'
  | 'guias'
  | 'investigacion';

export type StructureKind =
  | 'hueso'
  | 'musculo'
  | 'ligamento'
  | 'tendon'
  | 'cartilago'
  | 'nervio'
  | 'arteria'
  | 'vena'
  | 'fascia'
  | 'organo';

export const KIND_LABEL: Record<StructureKind, string> = {
  hueso: 'Hueso',
  musculo: 'Músculo',
  ligamento: 'Ligamento',
  tendon: 'Tendón',
  cartilago: 'Cartílago / menisco',
  nervio: 'Nervio',
  arteria: 'Arteria',
  vena: 'Vena',
  fascia: 'Fascia',
  organo: 'Órgano',
};

export type Region =
  | 'cabeza-cuello'
  | 'columna'
  | 'torax'
  | 'abdomen'
  | 'hombro'
  | 'brazo-codo'
  | 'antebrazo-mano'
  | 'pelvis-cadera'
  | 'muslo-rodilla'
  | 'pierna-pie';

export const REGION_LABEL: Record<Region, string> = {
  'cabeza-cuello': 'Cabeza y cuello',
  columna: 'Columna vertebral',
  torax: 'Tórax',
  abdomen: 'Abdomen y pelvis menor',
  hombro: 'Hombro y cintura escapular',
  'brazo-codo': 'Brazo y codo',
  'antebrazo-mano': 'Antebrazo, muñeca y mano',
  'pelvis-cadera': 'Pelvis y cadera',
  'muslo-rodilla': 'Muslo y rodilla',
  'pierna-pie': 'Pierna, tobillo y pie',
};

export type LayerId = 'piel' | 'fascias' | 'musculos-superficiales' | 'musculos-profundos' | 'huesos' | 'ligamentos' | 'cartilago' | 'nervios' | 'vasos';

export interface StructureBase {
  id: string;
  kind: StructureKind;
  name: string;
  latin?: string;
  regions: Region[];
  layer: LayerId;
  description: string;
  clinical?: string;
  refs: string[];
  joints?: string[];
  exercises?: string[];
  injuries?: string[];
  specialties?: string[];
}

export interface MuscleInfo extends StructureBase {
  kind: 'musculo';
  origin: string;
  insertion: string;
  innervation: string;
  roots: string;
  blood?: string;
  actionPrimary: string[];
  actionSecondary: string[];
  synergists: string[];
  antagonists: string[];
  functional: string;
  /** Movimiento que la demostración 3D realiza (grados de libertad del rig). */
  demo?: { dof: string; from: number; to: number; label: string }[];
}

export type StructureInfo = StructureBase | MuscleInfo;

export function isMuscle(s: StructureInfo): s is MuscleInfo {
  return s.kind === 'musculo';
}

export interface JointMovement {
  dof: string;
  name: string;
  /** Rango de referencia (grados) y su fuente. */
  rom: [number, number];
  plane: 'sagital' | 'frontal' | 'transversal';
  axis: string;
  muscles: string[];
}

export interface JointInfo {
  id: string;
  name: string;
  type: string;
  regions: Region[];
  description: string;
  bones: string[];
  ligaments: string[];
  movements: JointMovement[];
  biomechanics: string[];
  closePacked?: string;
  refs: string[];
  camera: { target: [number, number, number]; distance: number; view: 'anterior' | 'posterior' | 'lateral' | 'medial' | 'superior' };
}
