import type { DateRange, HDate } from '../time/dates';

/**
 * Nivel de certeza de un registro histórico.
 * - confirmado: respaldado por fuentes fiables y concordantes.
 * - aproximado: reconstrucción basada en evidencia incompleta (p. ej. dataciones por radiocarbono).
 * - debatido: existen interpretaciones historiográficas distintas.
 * - desconocido: no hay datos suficientes.
 */
export type Certainty = 'confirmado' | 'aproximado' | 'debatido' | 'desconocido';

export type RegionId =
  | 'africa'
  | 'europa'
  | 'oriente-medio'
  | 'asia-central'
  | 'asia-sur'
  | 'asia-este'
  | 'sudeste-asiatico'
  | 'oceania'
  | 'america-norte'
  | 'mesoamerica'
  | 'caribe'
  | 'america-sur';

export type EventCategory =
  | 'politica'
  | 'sociedad'
  | 'ciencia'
  | 'cultura'
  | 'religion'
  | 'economia'
  | 'exploracion'
  | 'guerra'
  | 'tecnologia'
  | 'ambiente';

export type EntityType = 'event' | 'civilization' | 'person' | 'place' | 'route' | 'source' | 'period';

export interface EntityRef {
  type: EntityType;
  id: string;
}

export interface GeoPoint {
  lat: number;
  lng: number;
  /** exacta: sitio identificado; aproximada: zona general; debatida: la localización está en discusión. */
  precision: 'exacta' | 'aproximada' | 'debatida';
  note?: string;
}

export interface Debate {
  topic: string;
  positions: string[];
}

/** Campos comunes obligatorios de todo registro histórico. */
export interface BaseRecord {
  id: string;
  title: string;
  summary: string;
  /** Identificadores de HistoricalSource. Nunca vacío. */
  sources: string[];
  certainty: Certainty;
  /** Fecha (ISO) de la última revisión editorial del registro. */
  reviewedAt: string;
  uncertaintyNotes?: string;
}

export interface HistoricalSource {
  id: string;
  kind: 'libro' | 'articulo' | 'fuente-primaria' | 'institucion' | 'datos';
  title: string;
  authors?: string[];
  editors?: string[];
  year?: string;
  publisher?: string;
  journal?: string;
  volume?: string;
  pages?: string;
  doi?: string;
  url?: string;
  /** Advertencias sobre la fuente (sesgos, contexto de producción, licencia...). */
  notes?: string;
}

export interface EventDetails {
  context?: string;
  participants?: string[];
  causes?: string[];
  development?: string;
  result?: string;
  consequences?: string[];
}

export interface HistoricalEvent extends BaseRecord {
  date: DateRange;
  categories: EventCategory[];
  regions: RegionId[];
  location?: GeoPoint;
  placeId?: string;
  civilizations: string[];
  people: string[];
  related: string[];
  /** Relevancia educativa: 3 = esencial, 2 = importante, 1 = complementaria. */
  relevance: 1 | 2 | 3;
  details?: EventDetails;
  debates?: Debate[];
}

export interface CivilizationRelation {
  civilizationId: string;
  description: string;
}

export interface Civilization extends BaseRecord {
  altNames?: string[];
  period: DateRange;
  regions: RegionId[];
  /** Centro de referencia (capital o núcleo documentado), no una extensión territorial. */
  center: GeoPoint;
  locationText: string;
  origin: string;
  politics: string;
  economy: string;
  society: string;
  culture: string;
  religion: string;
  science: string;
  transformations: string;
  relations: CivilizationRelation[];
  places: string[];
  /** Color de acento para mapas y gráficos. */
  color: string;
  /** Marca registros de la sección América Latina / Ecuador. */
  latam?: boolean;
  debates?: Debate[];
}

export interface PersonTimelineEntry {
  date: HDate;
  text: string;
}

export interface HistoricalPerson extends BaseRecord {
  altNames?: string[];
  birth?: HDate;
  death?: HDate;
  /** Periodo de actividad o reinado, cuando es más fiable que nacimiento/muerte. */
  active?: DateRange;
  roles: string[];
  civilizations: string[];
  location: GeoPoint;
  places: string[];
  biography: string;
  context: string;
  legacy: string;
  timeline: PersonTimelineEntry[];
  debates?: Debate[];
  latam?: boolean;
}

export interface HistoricalPlace extends BaseRecord {
  modernName: string;
  modernCountry: string;
  kind: 'ciudad' | 'sitio-arqueologico' | 'campo-de-batalla' | 'region' | 'monumento';
  location: GeoPoint;
  description: string;
  civilizations: string[];
  /** Ocupación/uso histórico relevante (si se conoce). */
  period?: DateRange;
  latam?: boolean;
}

export interface HistoricalPeriod {
  id: string;
  title: string;
  range: DateRange;
  description: string;
  /** Ámbito al que se aplica la periodización (las periodizaciones no son universales). */
  scope: string;
  sources: string[];
  certainty: Certainty;
}

/**
 * Representación territorial. TimeAtlas NO dibuja fronteras sin datos verificables.
 * - poligono-documentado: geometría procedente de un conjunto de datos citado.
 * - area-aproximada: zona indicativa (centro + radio) señalada explícitamente como no-frontera.
 */
export interface HistoricalBoundary extends BaseRecord {
  civilizationId: string;
  validity: DateRange;
  kind: 'poligono-documentado' | 'area-aproximada';
  geometry:
    | { type: 'circle'; center: [number, number]; radiusKm: number }
    | { type: 'Polygon'; coordinates: [number, number][][] };
  boundaryNotes: string;
}

export interface HistoricalRoute extends BaseRecord {
  validity: DateRange;
  /** documentada: trazado atestiguado; reconstruccion-aproximada: secuencia de puntos documentados unidos de forma indicativa. */
  kind: 'documentada' | 'reconstruccion-aproximada';
  /** [lng, lat] */
  path: [number, number][];
  waypoints: string[];
  civilizations: string[];
  events: string[];
  color: string;
}

export type Difficulty = 'facil' | 'medio' | 'dificil';

interface QuizBase {
  id: string;
  difficulty: Difficulty;
  prompt: string;
  explanation: string;
  /** Entidades que respaldan la pregunta: sus fuentes son las fuentes de la pregunta. */
  related: EntityRef[];
  sources: string[];
  reviewedAt: string;
  topic: 'cronologia' | 'geografia' | 'personajes' | 'civilizaciones' | 'conceptos' | 'ecuador';
}

export interface MultipleChoiceQuestion extends QuizBase {
  type: 'multiple';
  options: string[];
  answer: number;
}

export interface TrueFalseQuestion extends QuizBase {
  type: 'truefalse';
  answer: boolean;
}

/** Ordenar acontecimientos: la respuesta correcta se calcula a partir de las fechas de los eventos. */
export interface OrderQuestion extends QuizBase {
  type: 'order';
  eventIds: string[];
}

/** Localizar en el mapa: elegir el punto correcto entre candidatos (lugares registrados). */
export interface LocateQuestion extends QuizBase {
  type: 'locate';
  placeIds: string[];
  answerPlaceId: string;
}

/** Asociar personajes con civilizaciones. */
export interface MatchQuestion extends QuizBase {
  type: 'match';
  pairs: { personId: string; civilizationId: string }[];
}

export type QuizQuestion =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | OrderQuestion
  | LocateQuestion
  | MatchQuestion;
