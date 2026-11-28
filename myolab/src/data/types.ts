export type Level = 'basico' | 'intermedio' | 'universitario';
export type Layer = 'superficial' | 'intermedio' | 'profundo';
export type ReviewStatus = 'borrador' | 'revisado-interno' | 'revisado-experto';

export interface MusclePart {
  id: string; es: string; la?: string; o: string; i: string; n?: string[]; a?: string;
}
export interface Muscle {
  id: string; es: string; la: string; syn: string[];
  region: string; group: string; comp?: string; layer: Layer; layerNote?: string;
  side: 'par' | 'impar'; sideNote?: string; level: Level;
  desc: string; parts?: MusclePart[];
  o: string; i: string; ft?: string;
  a1: string[]; a2: string[]; aText: string[];
  stab?: string;
  n: string[]; nNote?: string;
  blood: string[]; drain?: string;
  rel: string[];
  synergists: string[]; antagonists: string[];
  embryo?: string; histo?: string; var?: string[]; clin: string[]; pitfall?: string;
  src: string[]; review: ReviewStatus;
}
export interface Movement {
  id: string; es: string;
  anim: { view: 'sagital' | 'frontal' | 'transversal'; from: number; to: number } | null;
  romText: string;
}
export interface Joint {
  id: string; es: string; la: string; kind: 'articulacion' | 'no-articular' | 'funcion';
  limits: Partial<Record<'sagital' | 'frontal' | 'transversal', [number, number]>>;
  movements: Movement[];
}
export interface Nerve {
  id: string; es: string; la: string; group: string; roots: string[]; origin: string; parent?: string;
}
export interface Region {
  id: string; es: string; map: string[]; desc: string; embryo: string; groups: string[];
}
export interface QuizItem { q: string; options: string[]; answer: number; explain: string }
export interface Lesson {
  id: string; title: string; topic: string; level: Level; minutes: number;
  summary: string;
  sections: { h: string; p: string[]; list?: string[]; diagram?: string }[];
  keyPoints: string[]; quiz: QuizItem[]; related: string[]; src: string[];
}
export interface GlossaryTerm { id: string; term: string; la?: string; def: string; related?: string[] }
export interface ClinicalCase {
  id: string; title: string; level: Level; vignette: string;
  questions: QuizItem[]; related: string[]; takeaways: string[];
}
export interface Source {
  id: string; title: string; org: string; url: string; license: string;
  usage: string; status: string; restrictions?: string;
}
