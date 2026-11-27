// Agregador del contenido local (JSON). Convierte pares espinales, plexos y vías en fichas homogéneas.
import type {
  ClinicalCase,
  CranialNerve,
  Ficha,
  Flashcard,
  GlossaryTerm,
  Lesson,
  Plexus,
  QuizQuestion,
  Source,
  SpinalNerve,
  Tract,
  TutorEntry,
} from '../data/types';
import central from '../data/fichas-central.json';
import protSent from '../data/fichas-proteccion-sentidos.json';
import microEtc from '../data/fichas-micro-autonomo-clinica.json';
import cranialRaw from '../data/cranial-nerves.json';
import spinalRaw from '../data/spinal-nerves.json';
import plexusRaw from '../data/plexuses.json';
import tractRaw from '../data/tracts.json';
import lessonsRaw from '../data/lessons.json';
import glossaryRaw from '../data/glossary.json';
import quizRaw from '../data/quiz.json';
import flashRaw from '../data/flashcards.json';
import casesRaw from '../data/cases.json';
import tutorRaw from '../data/tutor.json';
import sourcesRaw from '../data/sources.json';

export const cranialNerves = cranialRaw as unknown as CranialNerve[];
export const spinalNerves = spinalRaw as unknown as SpinalNerve[];
export const plexuses = plexusRaw as unknown as Plexus[];
export const tracts = tractRaw as unknown as Tract[];
export const lessons = lessonsRaw as unknown as Lesson[];
export const glossary = glossaryRaw as unknown as GlossaryTerm[];
export const quiz = quizRaw as unknown as QuizQuestion[];
export const cases = casesRaw as unknown as ClinicalCase[];
export const tutorEntries = tutorRaw as unknown as TutorEntry[];
export const sources = sourcesRaw as unknown as Source[];

const REGION_ES: Record<SpinalNerve['region'], string> = {
  cervical: 'Cervical',
  toracica: 'Torácica',
  lumbar: 'Lumbar',
  sacra: 'Sacra',
  coccigea: 'Coccígea',
};

export function spinalToFicha(s: SpinalNerve): Ficha {
  return {
    id: s.id,
    kind: 'nervio-espinal',
    nameEs: `Nervio espinal ${s.segment}`,
    nameLa: `Nervus spinalis ${s.segment}`,
    block: 'periferico',
    region: `Región ${REGION_ES[s.region].toLowerCase()}`,
    level: 'intermedio',
    description: `Par espinal n.º ${s.index} de 31 (${REGION_ES[s.region]}). Formado por la unión de las raíces anterior y posterior del segmento medular ${s.segment}.`,
    realOrigin: `Motor: asta anterior del segmento ${s.segment}. Sensitivo: ganglio de la raíz posterior ${s.segment}.`,
    apparentOrigin: `Surcos anterolateral (raíz anterior) y posterolateral (raíz posterior) del segmento ${s.segment}.`,
    course: `Salida: ${s.exit}. Segmento medular situado aprox. a la altura de la vértebra ${s.segmentVertebralLevel} en el adulto.`,
    territory: `Dermatoma: ${s.dermatome}. Miotoma: ${s.myotome || '—'}.`,
    function: [s.reflex ? `Reflejo: ${s.reflex}.` : '', s.autonomic ?? ''].filter(Boolean).join(' ') || undefined,
    modality: ['Mixto: sensitivo, motor somático' + (s.autonomic ? ' y autonómico' : '')],
    relations: s.plexus && s.plexus !== 'ninguno' ? `Su ramo anterior contribuye al plexo ${s.plexus}.` : 'Su ramo anterior forma un nervio intercostal/subcostal sin plexo.',
    lesion: `Radiculopatía ${s.segment}: dolor/parestesias en el dermatoma, debilidad del miotoma${s.reflex ? ' y reflejo ' + s.reflex.split(' ')[0].toLowerCase() + ' disminuido' : ''}. Los mapas dermatómicos son aproximados y se solapan.`,
    related: ['snp.nervio-espinal', ...(s.plexus && s.plexus !== 'ninguno' && s.plexus !== 'coccigeo' ? [`pl.${s.plexus}`] : [])],
    sources: ['openstax-ap2e', 'neurolab-original'],
    review: 'borrador',
  };
}

export function plexusToFicha(p: Plexus): Ficha {
  return {
    id: p.id,
    kind: 'plexo',
    nameEs: p.nameEs,
    nameLa: p.nameLa,
    block: 'periferico',
    region: p.location,
    level: 'intermedio',
    description: p.organization,
    realOrigin: `Ramos anteriores de ${p.roots.join(', ')}.`,
    branches: p.branches.map((b) => `${b.name} (${b.roots.join('–')}): ${b.motor !== '—' ? 'motor ' + b.motor : 'sensitivo'}`),
    territory: p.branches.map((b) => `${b.name}: ${b.sensory}`).join(' · '),
    clinical: p.clinical,
    lesion: p.branches.map((b) => `${b.name}: ${b.lesion}`).join(' · '),
    related: ['snp.nervio-espinal', ...p.roots.map((r) => `ne.${r}`)],
    sources: p.sources,
    review: p.review,
  };
}

export function tractToFicha(t: Tract): Ficha {
  return {
    id: t.id,
    kind: 'via',
    nameEs: t.nameEs,
    nameLa: t.nameLa,
    block: 'vias',
    region: t.funiculus ?? 'Neuroeje',
    level: 'universitario',
    description: `Vía ${t.direction}. Modalidad: ${t.modality}.${t.receptors ? ' Receptores: ' + t.receptors + '.' : ''}`,
    realOrigin: t.neurons[0]?.soma,
    course: t.course.join(' → '),
    connections: t.neurons.map((n) => `Neurona de ${n.order}.º orden — ${n.soma}: ${n.axon}`),
    function: t.modality,
    relations: `Decusación: ${t.decussation.structure}.`,
    territory: t.somatotopy,
    lesion: t.lesion,
    related: [],
    sources: t.sources,
    review: t.review,
    schematic: true,
  };
}

const baseFichas = [...(central as Ficha[]), ...(protSent as Ficha[]), ...(microEtc as Ficha[])];

export const fichas: Ficha[] = [
  ...baseFichas,
  ...cranialNerves,
  ...spinalNerves.map(spinalToFicha),
  ...plexuses.map(plexusToFicha),
  ...tracts.map(tractToFicha),
];

export const fichaById = new Map<string, Ficha>(fichas.map((f) => [f.id, f]));
export const sourceById = new Map<string, Source>(sources.map((s) => [s.id, s]));
export const lessonById = new Map<string, Lesson>(lessons.map((l) => [l.id, l]));
export const caseById = new Map<string, ClinicalCase>(cases.map((c) => [c.id, c]));
export const tractById = new Map<string, Tract>(tracts.map((t) => [t.id, t]));

/** Flashcards generadas de forma determinista a partir de los datos (IDs estables). */
export function generatedFlashcards(): Flashcard[] {
  const out: Flashcard[] = [];
  for (const n of cranialNerves) {
    out.push({ id: `f.nc.${n.roman}.salida`, front: `Par ${n.roman} (${n.nameEs}): ¿por dónde sale del cráneo?`, back: n.exit, block: 'periferico', level: 'intermedio', ficha: n.id });
    out.push({ id: `f.nc.${n.roman}.aparente`, front: `Par ${n.roman}: origen aparente`, back: n.apparentOrigin ?? '', block: 'periferico', level: 'intermedio', ficha: n.id });
    out.push({ id: `f.nc.${n.roman}.lesion`, front: `Lesión del par ${n.roman}: signos`, back: n.lesion ?? '', block: 'periferico', level: 'universitario', ficha: n.id });
    out.push({ id: `f.nc.${n.roman}.nombre`, front: `¿Qué número tiene el ${n.nameEs.toLowerCase()}?`, back: `${n.roman} (${n.number})`, block: 'periferico', level: 'basico', ficha: n.id });
  }
  for (const s of spinalNerves) {
    out.push({ id: `f.ne.${s.segment}.derm`, front: `Dermatoma ${s.segment}`, back: s.dermatome, block: 'periferico', level: 'intermedio', ficha: s.id });
    out.push({ id: `f.ne.${s.segment}.salida`, front: `¿Por dónde sale el nervio ${s.segment}?`, back: s.exit, block: 'periferico', level: 'intermedio', ficha: s.id });
  }
  for (const t of tracts) {
    out.push({ id: `f.${t.id}.dec`, front: `${t.nameEs}: ¿dónde decusa?`, back: t.decussation.structure, block: 'vias', level: 'universitario', ficha: t.id });
  }
  for (const g of glossary) {
    out.push({ id: `f.g.${slug(g.term)}`, front: `Define: ${g.term}`, back: g.def, block: 'central', level: 'basico', ficha: g.ficha });
  }
  return out;
}

export const allFlashcards: Flashcard[] = [...(flashRaw as Flashcard[]), ...generatedFlashcards()];

export function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const BLOCK_LABEL: Record<Ficha['block'], string> = {
  central: 'Sistema central',
  periferico: 'Sistema periférico',
  autonomo: 'Sistema autónomo',
  proteccion: 'Protección y vascularización',
  vias: 'Vías',
  sentidos: 'Sentidos',
  micro: 'Microanatomía y fisiología',
  clinica: 'Correlación clínica',
};

export const LEVEL_LABEL: Record<Ficha['level'], string> = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  universitario: 'Universitario',
};

export const KIND_LABEL: Record<Ficha['kind'], string> = {
  region: 'Región',
  nucleo: 'Núcleo',
  'area-funcional': 'Área funcional',
  'nervio-craneal': 'Par craneal',
  'nervio-espinal': 'Nervio espinal',
  'nervio-periferico': 'Nervio periférico',
  plexo: 'Plexo',
  via: 'Vía',
  vaso: 'Vaso',
  meninge: 'Meninge',
  ventriculo: 'Ventrículo',
  celula: 'Célula',
  'organo-sensorial': 'Sentido',
  concepto: 'Concepto',
};

export const REVIEW_LABEL: Record<Ficha['review'], string> = {
  borrador: 'Borrador · pendiente de revisión experta',
  'contrastado-fuentes': 'Contrastado con fuentes',
  'revisado-experto': 'Revisado por experto',
};
