import airway from '../data/structures-airway.json';
import lungs from '../data/structures-lungs.json';
import thorax from '../data/structures-thorax.json';
import micro from '../data/structures-micro.json';
import segmentRows from '../data/segments.json';
import lessonsJson from '../data/lessons.json';
import quizJson from '../data/quiz.json';
import casesJson from '../data/cases.json';
import glossaryJson from '../data/glossary.json';
import sourcesJson from '../data/sources.json';
import tutorJson from '../data/tutor.json';
import modelSpec from '../data/model-spec.json';
import type {
  Caso, Ficha, Fuente, Leccion, Pregunta, SegmentRow, TerminoGlosario, TutorEntry,
} from './types';

type RawFicha = Omit<Ficha, 'estado'>;

const LOBE_PARENT_BRONCHUS: Record<string, string> = {
  'lobulo-superior-derecho': 'bronq-lobar-sup-d',
  'lobulo-medio': 'bronq-lobar-medio',
  'lobulo-inferior-derecho': 'bronq-lobar-inf-d',
  'lobulo-superior-izquierdo': 'bronq-lobar-sup-i',
  'lobulo-inferior-izquierdo': 'bronq-lobar-inf-i',
};

const LOBE_NAME: Record<string, string> = {
  'lobulo-superior-derecho': 'lóbulo superior derecho',
  'lobulo-medio': 'lóbulo medio',
  'lobulo-inferior-derecho': 'lóbulo inferior derecho',
  'lobulo-superior-izquierdo': 'lóbulo superior izquierdo',
  'lobulo-inferior-izquierdo': 'lóbulo inferior izquierdo',
};

/** Expande la tabla compacta de segmentos en fichas de segmento y de bronquio segmentario. */
export function expandSegments(rows: SegmentRow[]): Ficha[] {
  const out: Ficha[] = [];
  for (const r of rows) {
    const derecho = r.id.startsWith('seg-d');
    const lado = derecho ? 'derecho' : 'izquierdo';
    const pulmon = derecho ? 'pulmon-derecho' : 'pulmon-izquierdo';
    const lobeName = LOBE_NAME[r.lobulo];
    const bronchusParent = r.padreBronquio ?? LOBE_PARENT_BRONCHUS[r.lobulo];
    const bCode = r.codigo.replace('S', 'B');
    out.push({
      id: r.id,
      nombre: `Segmento ${r.nombre} (${r.codigo}) del ${lobeName}`,
      latin: r.latin,
      sinonimos: [`${r.codigo} ${lado}`, ...(r.sinonimos ?? [])],
      categoria: 'segmento',
      region: 'pulmones',
      lado,
      nivel: 'avanzado',
      codigo: r.codigo,
      pulmon,
      lobulo: r.lobulo,
      descripcion: `${r.ubicacion} Es el territorio ventilado por el bronquio segmentario ${bCode}, con su rama de la arteria pulmonar en posición central; las venas pulmonares discurren por sus límites (intersegmentarias).`,
      relaciones: [`Pertenece al ${lobeName}.`, `Bronquio: ${bCode} (rama del ${bronchusParent === 'bronq-lingular' ? 'bronquio lingular' : 'bronquio lobar correspondiente'}).`],
      funcion: 'Unidad anatómica, funcional y quirúrgica del parénquima pulmonar (segmentectomía).',
      irrigacion: 'Rama segmentaria de la arteria pulmonar (funcional) y ramas de las arterias bronquiales (nutricia).',
      drenaje: 'Venas pulmonares intersegmentarias e intrasegmentarias; linfáticos hacia ganglios intrapulmonares y broncopulmonares.',
      inervacion: 'Plexo pulmonar (autonómico) a lo largo del bronquio.',
      variantes: r.variante ?? 'El patrón de ramificación segmentaria presenta variaciones frecuentes; los límites intersegmentarios no son visibles en la superficie pleural.',
      clinica: r.clinica,
      fuentes: ['fipat-ta2'],
      diagramas: ['segmentos', 'arbol-bronquial'],
      modelo3d: true,
      estado: 'borrador-pendiente-revision',
      generada: true,
    });
    out.push({
      id: `bronq-${r.id}`,
      nombre: `Bronquio segmentario ${r.nombre} (${bCode}) ${lado}`,
      latin: r.bLatin,
      sinonimos: [`${bCode} ${lado}`, 'bronquio terciario'],
      categoria: 'bronquio',
      region: 'vias-inferiores',
      lado,
      nivel: 'avanzado',
      codigo: bCode,
      padre: bronchusParent,
      pulmon,
      lobulo: r.lobulo,
      generacion: bronchusParent === 'bronq-lingular' || bronchusParent === 'bronq-lobar-medio' || bronchusParent === 'bronq-lobar-inf-d' ? 4 : 3,
      descripcion: `Bronquio terciario que ventila el segmento ${r.nombre} (${r.codigo}) del ${lobeName}. Se acompaña de la rama segmentaria de la arteria pulmonar.`,
      relaciones: [`Rama de: ${bronchusParent}.`, `Ventila: ${r.id}.`],
      funcion: 'Conducción del aire al segmento correspondiente.',
      histologia: 'Placas de cartílago hialino irregulares, glándulas submucosas, músculo liso y epitelio respiratorio.',
      variantes: r.variante,
      fuentes: ['fipat-ta2'],
      diagramas: ['arbol-bronquial'],
      modelo3d: true,
      estado: 'borrador-pendiente-revision',
      generada: true,
    });
  }
  return out;
}

const handWritten = [...airway, ...lungs, ...thorax, ...micro] as RawFicha[];

export const FICHAS: Ficha[] = [
  ...handWritten.map((f) => ({ ...f, estado: 'borrador-pendiente-revision' as const })),
  ...expandSegments(segmentRows as SegmentRow[]),
];

export const FICHA_BY_ID: Map<string, Ficha> = new Map(FICHAS.map((f) => [f.id, f]));
export const LECCIONES = lessonsJson as Leccion[];
export const PREGUNTAS = quizJson as Pregunta[];
export const CASOS = casesJson as Caso[];
export const GLOSARIO = glossaryJson as TerminoGlosario[];
export const FUENTES = sourcesJson as Fuente[];
export const TUTOR = tutorJson as TutorEntry[];
export const MODEL_SPEC = modelSpec;

export function getFicha(id: string): Ficha | undefined {
  return FICHA_BY_ID.get(id);
}

export const CATEGORIA_LABEL: Record<Ficha['categoria'], string> = {
  'via-aerea': 'Vía aérea',
  bronquio: 'Bronquio',
  pulmon: 'Pulmón',
  lobulo: 'Lóbulo',
  segmento: 'Segmento',
  cisura: 'Cisura',
  region: 'Región',
  pleura: 'Pleura',
  musculo: 'Músculo',
  vaso: 'Vaso',
  linfatico: 'Linfático',
  nervio: 'Nervio',
  microanatomia: 'Microanatomía',
  control: 'Control respiratorio',
};

export const NIVEL_LABEL = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Universitario' } as const;
export const LADO_LABEL = { derecho: 'Derecho', izquierdo: 'Izquierdo', bilateral: 'Bilateral', impar: 'Impar / medial' } as const;
export const TEMA_LABEL = {
  vias: 'Vías respiratorias',
  'pulmones-torax': 'Pulmones y tórax',
  'micro-fisio': 'Microanatomía y fisiología',
  'desarrollo-clinica': 'Desarrollo y clínica',
} as const;

export const LAB_LABEL = {
  ventilacion: 'Inspiración y espiración',
  espirometria: 'Espirometría didáctica',
  difusion: 'Difusión alveolar',
  transporte: 'Transporte de gases y curva de la Hb',
  vq: 'Modelo V/Q',
  acidobase: 'Ácido–base',
} as const;

/** Hijos directos en el árbol bronquial. */
export function bronchialChildren(id: string): Ficha[] {
  return FICHAS.filter((f) => f.padre === id);
}
