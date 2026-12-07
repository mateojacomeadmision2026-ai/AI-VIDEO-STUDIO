/** Tipos centrales del catálogo anatómico de CORPUS 3D. */

export type SystemId =
  | "skeletal"
  | "muscular"
  | "nervous"
  | "cardiovascular"
  | "respiratory"
  | "digestive"
  | "urinary"
  | "reproductive"
  | "endocrine"
  | "lymphatic"
  | "sense"
  | "integumentary";

export type RegionId =
  | "head"
  | "neck"
  | "thorax"
  | "abdomen"
  | "pelvis"
  | "back"
  | "upper_limb"
  | "lower_limb"
  | "multiple";

export type Side = "right" | "left" | "midline";

/** Estructura con geometría real en el atlas (una malla BodyParts3D). */
export interface Structure {
  /** Identificador estable: FMAxxxx (Foundational Model of Anatomy) o BPxx (BodyParts3D). */
  id: string;
  nameEn: string;
  nameEs: string;
  /** Nombre inglés sin lateralidad: clave compartida por las fichas (p. ej. "femur"). */
  baseEn: string;
  system: SystemId;
  systems: SystemId[];
  region: RegionId;
  fmaRegions: string[];
  side: Side;
  groups: string[];
  bbox: [[number, number, number], [number, number, number]];
  triangles: number;
  sourceTriangles: number;
}

export interface Group {
  id: string;
  nameEn: string;
  nameEs: string;
}

export interface CatalogData {
  source: string;
  structures: Structure[];
  groups: Group[];
}
