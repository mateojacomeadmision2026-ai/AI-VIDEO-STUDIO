/**
 * Modelo de las fichas anatómicas.
 *
 * Una ficha se asocia a todas las estructuras con el mismo nombre base inglés
 * (`key` = Structure.baseEn), de modo que «femur» describe el fémur derecho y el
 * izquierdo. Agregar o corregir una ficha = editar un archivo en src/content/cards.
 */

export type CardKind = "bone" | "muscle" | "organ" | "nerve" | "vessel" | "brain" | "other";

export interface SourceRef {
  /** Clave de src/content/sources.ts */
  id: string;
  /** Capítulo, página o sección consultada. */
  detail?: string;
}

/**
 * Estado editorial:
 *  - "draft": redactado a partir de las fuentes citadas, pendiente de revisión docente.
 *  - "reviewed": revisado y firmado por un docente (ver `reviewedBy`).
 */
export type ReviewStatus = "draft" | "reviewed";

interface CardCommon {
  key: string;
  /** Otras claves baseEn que comparten esta ficha (p. ej. las porciones de un músculo). */
  alsoKeys?: string[];
  kind: CardKind;
  latin?: string;
  synonyms?: string[];
  summary: string;
  relations?: string[];
  clinical?: string[];
  /** Claves (baseEn) de estructuras relacionadas presentes en el atlas. */
  related?: string[];
  sources: SourceRef[];
  review: ReviewStatus;
  reviewedBy?: string;
  /** Campos marcados explícitamente como pendientes de verificación. */
  pending?: string[];
}

export interface BoneCard extends CardCommon {
  kind: "bone";
  classification: string;
  location: string;
  landmarks: string[];
  articulations: string[];
  muscleAttachments?: string[];
}

export interface MuscleCard extends CardCommon {
  kind: "muscle";
  origin: string;
  insertion: string;
  innervation: string;
  bloodSupply: string;
  action: string;
  secondaryActions?: string[];
}

export interface OrganCard extends CardCommon {
  kind: "organ";
  location: string;
  gross: string;
  function: string;
  bloodSupply: string;
  innervation: string;
  histology?: string;
}

export interface NerveCard extends CardCommon {
  kind: "nerve" | "brain";
  origin?: string;
  course?: string;
  territory?: string;
  functions: string;
  lesion?: string;
  location?: string;
  bloodSupply?: string;
}

export interface VesselCard extends CardCommon {
  kind: "vessel";
  origin: string;
  course: string;
  branches?: string[];
  territory: string;
}

export type Card = BoneCard | MuscleCard | OrganCard | NerveCard | VesselCard;

/** Etiquetas en español y orden de presentación de los campos por tipo de ficha. */
export const FIELD_LABELS: Record<string, string> = {
  classification: "Clasificación",
  location: "Localización",
  landmarks: "Accidentes anatómicos",
  articulations: "Articulaciones",
  muscleAttachments: "Inserciones musculares relevantes",
  origin: "Origen",
  insertion: "Inserción",
  innervation: "Inervación",
  bloodSupply: "Irrigación",
  action: "Acción principal",
  secondaryActions: "Acciones secundarias",
  gross: "Anatomía macroscópica",
  function: "Función",
  histology: "Histología básica",
  course: "Trayecto",
  territory: "Territorio",
  functions: "Funciones",
  lesion: "Consecuencias de lesiones",
  branches: "Ramas / afluentes",
  relations: "Relaciones anatómicas",
  clinical: "Importancia clínica",
};

export const FIELD_ORDER: Record<Card["kind"], string[]> = {
  bone: ["classification", "location", "landmarks", "articulations", "muscleAttachments", "relations", "clinical"],
  muscle: ["origin", "insertion", "innervation", "bloodSupply", "action", "secondaryActions", "relations", "clinical"],
  organ: ["location", "gross", "function", "bloodSupply", "innervation", "relations", "histology", "clinical"],
  nerve: ["origin", "course", "territory", "functions", "relations", "lesion", "clinical"],
  brain: ["location", "functions", "bloodSupply", "relations", "lesion", "clinical"],
  vessel: ["origin", "course", "branches", "territory", "relations", "clinical"],
};

export const KIND_LABEL: Record<Card["kind"], string> = {
  bone: "Hueso",
  muscle: "Músculo",
  organ: "Órgano",
  nerve: "Nervio",
  brain: "Estructura del sistema nervioso central",
  vessel: "Vaso sanguíneo",
};
