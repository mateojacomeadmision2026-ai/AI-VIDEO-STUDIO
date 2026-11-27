// Tipos del contenido de NeuroLab. Todo el contenido vive en JSON local (src/data/*.json).

export type Level = 'basico' | 'intermedio' | 'universitario';

/** Estado de revisión honesto: nada está validado clínicamente. */
export type ReviewStatus = 'borrador' | 'contrastado-fuentes' | 'revisado-experto';

export type Block =
  | 'central'
  | 'periferico'
  | 'autonomo'
  | 'proteccion'
  | 'vias'
  | 'sentidos'
  | 'micro'
  | 'clinica';

export type FichaKind =
  | 'region'
  | 'nucleo'
  | 'area-funcional'
  | 'nervio-craneal'
  | 'nervio-espinal'
  | 'nervio-periferico'
  | 'plexo'
  | 'via'
  | 'vaso'
  | 'meninge'
  | 'ventriculo'
  | 'celula'
  | 'organo-sensorial'
  | 'concepto';

export interface Ficha {
  id: string;
  kind: FichaKind;
  nameEs: string;
  nameLa?: string;
  synonyms?: string[];
  block: Block;
  region: string;
  level: Level;
  description: string;
  relations?: string;
  function?: string;
  connections?: string[];
  irrigation?: string;
  drainage?: string;
  innervation?: string;
  histology?: string;
  embryology?: string;
  variants?: string;
  clinical?: string;
  lesion?: string;
  // Nervios / vías
  realOrigin?: string;
  apparentOrigin?: string;
  course?: string;
  branches?: string[];
  modality?: string[];
  territory?: string;
  related?: string[];
  sources: string[];
  review: ReviewStatus;
  /** Si la representación visual asociada es un esquema funcional simplificado. */
  schematic?: boolean;
}

export interface CranialNerve extends Ficha {
  kind: 'nervio-craneal';
  number: number;
  roman: string;
  nuclei: string[];
  exit: string;
  /** Componentes funcionales (nomenclatura clásica en español). */
  components: Component[];
  exam: string;
  /** Lado del déficit respecto a la lesión del nervio periférico: siempre ipsilateral. */
  emergence: 'telencefalo' | 'diencefalo' | 'mesencefalo' | 'protuberancia' | 'union-bulboprotuberancial' | 'bulbo' | 'medula-cervical';
  emergenceSurface: 'ventral' | 'dorsal' | 'lateral';
}

export type Component = 'ASG' | 'AVG' | 'AVE' | 'ASE' | 'ESG' | 'EVG' | 'EVE';

export interface SpinalNerve {
  id: string;
  segment: string; // "C1".."Co1"
  region: 'cervical' | 'toracica' | 'lumbar' | 'sacra' | 'coccigea';
  index: number; // 1..31
  /** Relación de salida respecto a las vértebras (foramen intervertebral). */
  exit: string;
  /** Nivel vertebral aproximado del SEGMENTO medular en el adulto. */
  segmentVertebralLevel: string;
  dermatome: string;
  myotome: string;
  reflex?: string;
  plexus?: 'cervical' | 'braquial' | 'lumbar' | 'sacro' | 'coccigeo' | 'ninguno';
  autonomic?: string;
}

export interface PlexusBranch {
  name: string;
  nameLa?: string;
  roots: string[];
  motor: string;
  sensory: string;
  lesion: string;
}

export interface Plexus {
  id: string;
  nameEs: string;
  nameLa: string;
  roots: string[];
  organization: string;
  location: string;
  branches: PlexusBranch[];
  clinical: string;
  sources: string[];
  review: ReviewStatus;
}

export interface TractNeuron {
  order: number;
  soma: string;
  axon: string;
}

export interface Tract {
  id: string;
  nameEs: string;
  nameLa?: string;
  direction: 'ascendente' | 'descendente';
  modality: string;
  receptors?: string;
  neurons: TractNeuron[];
  decussation: {
    /** Nivel de decusación usado por el motor de lesiones. */
    level: 'medula-segmentaria' | 'bulbo' | 'bulbo-caudal' | 'mesencefalo' | 'protuberancia' | 'ninguna' | 'doble' | 'bilateral';
    structure: string;
  };
  funiculus?: string;
  course: string[];
  termination: string;
  somatotopy?: string;
  lesion: string;
  sources: string[];
  review: ReviewStatus;
}

export interface Source {
  id: string;
  title: string;
  author: string;
  url: string;
  license: string;
  licenseStatus: 'verificada' | 'declarada-no-verificada' | 'restringida' | 'no-consultada';
  use: string;
  imported: boolean;
  notes: string;
}

export interface LessonSection {
  heading: string;
  body: string[];
  fichas?: string[];
}

export interface Lesson {
  id: string;
  title: string;
  level: Level;
  block: Block;
  minutes: number;
  summary: string;
  objectives: string[];
  sections: LessonSection[];
  labs?: string[];
  quiz?: string[];
  sources: string[];
  review: ReviewStatus;
}

export interface GlossaryTerm {
  term: string;
  la?: string;
  def: string;
  ficha?: string;
}

export interface QuizQuestion {
  id: string;
  block: Block;
  level: Level;
  stem: string;
  options: string[];
  answer: number;
  explanation: string;
  /** Explicación específica de por qué cada distractor es incorrecto (mismo índice que options). */
  why: string[];
  ficha?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  block: Block;
  level: Level;
  ficha?: string;
}

export interface CaseStep {
  prompt: string;
  options: string[];
  answer: number;
  feedback: string;
}

export interface ClinicalCase {
  id: string;
  title: string;
  level: Level;
  vignette: string;
  steps: CaseStep[];
  teaching: string;
  fichas: string[];
  disclaimer?: string;
}

export interface TutorEntry {
  id: string;
  q: string;
  keywords: string[];
  answer: string;
  links?: { label: string; to: string }[];
}
