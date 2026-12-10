export type Nivel = 'basico' | 'intermedio' | 'avanzado';
export type Lado = 'derecho' | 'izquierdo' | 'bilateral' | 'impar';
export type Categoria =
  | 'via-aerea' | 'bronquio' | 'pulmon' | 'lobulo' | 'segmento' | 'cisura' | 'region'
  | 'pleura' | 'musculo' | 'vaso' | 'linfatico' | 'nervio' | 'microanatomia' | 'control';
export type Region = 'vias-superiores' | 'vias-inferiores' | 'pulmones' | 'torax' | 'microanatomia' | 'snc';

export interface Ficha {
  id: string;
  nombre: string;
  latin?: string;
  sinonimos: string[];
  categoria: Categoria;
  region: Region;
  lado: Lado;
  nivel: Nivel;
  descripcion: string;
  relaciones?: string[];
  funcion?: string;
  irrigacion?: string;
  drenaje?: string;
  inervacion?: string;
  histologia?: string;
  embriologia?: string;
  variantes?: string;
  clinica?: string;
  fuentes: string[];
  diagramas?: string[];
  modelo3d?: boolean;
  // relaciones estructurales para validación y navegación
  padre?: string;
  generacion?: number;
  pulmon?: string;
  lobulo?: string;
  lobulos?: string[];
  segmentos?: string[];
  cisuras?: string[];
  separa?: string[];
  circulacion?: 'pulmonar' | 'bronquial';
  codigo?: string;
  /** Estado editorial: todas las fichas son borradores sin revisión experta. */
  estado: 'borrador-pendiente-revision';
  /** Indica que la ficha se generó a partir de una tabla compacta (segmentos). */
  generada?: boolean;
}

export interface SegmentRow {
  id: string;
  codigo: string;
  nombre: string;
  latin: string;
  bLatin: string;
  lobulo: string;
  ubicacion: string;
  clinica?: string;
  variante?: string;
  sinonimos?: string[];
  padreBronquio?: string;
}

export interface Leccion {
  id: string;
  titulo: string;
  nivel: Nivel;
  tema: Tema;
  duracionMin: number;
  objetivos: string[];
  secciones: { titulo: string; texto: string[]; puntosClave?: string[] }[];
  fichas: string[];
  laboratorio?: LabId | null;
  preguntas: string[];
}

export type Tema = 'vias' | 'pulmones-torax' | 'micro-fisio' | 'desarrollo-clinica';
export type LabId = 'ventilacion' | 'espirometria' | 'difusion' | 'transporte' | 'vq' | 'acidobase';

export interface Pregunta {
  id: string;
  tema: Tema;
  nivel: Nivel;
  enunciado: string;
  correcta: number;
  opciones: { texto: string; explicacion: string }[];
}

export interface Caso {
  id: string;
  titulo: string;
  nivel: Nivel;
  tema: string;
  presentacion: string;
  datos: { etiqueta: string; valor: string }[];
  pasos: { pregunta: string; opciones: string[]; correcta: number; feedback: string[] }[];
  conclusion: string;
  fichas: string[];
  laboratorio?: LabId;
}

export interface TerminoGlosario { id: string; termino: string; definicion: string; ficha?: string }
export interface Fuente { id: string; titulo: string; url: string; licencia: string; uso: string; importado: boolean; estado: string }
export interface TutorEntry { id: string; pregunta: string; claves: string[]; respuesta: string; enlaces: string[] }
