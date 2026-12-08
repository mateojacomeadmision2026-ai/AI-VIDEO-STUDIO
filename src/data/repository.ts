import type {
  Civilization, EntityRef, EntityType, EventCategory, HistoricalBoundary, HistoricalEvent,
  HistoricalPerson, HistoricalPlace, HistoricalRoute, HistoricalSource, RegionId,
} from '@/domain/model/types';
import type { DateRange } from '@/domain/time/dates';
import { rangeContains, rangeIntersects } from '@/domain/time/dates';
import { normalize } from '@/domain/search/normalize';
import { SOURCES } from './sources';
import { PLACES } from './places';
import { CIVILIZATIONS } from './civilizations';
import { PEOPLE } from './people';
import { EVENTS } from './events';
import { PERIODS } from './periods';
import { BOUNDARIES } from './boundaries';
import { ROUTES } from './routes';
import { QUIZ } from './quiz';

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));

export const db = {
  sources: SOURCES,
  places: PLACES,
  civilizations: CIVILIZATIONS,
  people: PEOPLE,
  events: [...EVENTS].sort((a, b) => a.date.start.y - b.date.start.y),
  periods: PERIODS,
  boundaries: BOUNDARIES,
  routes: ROUTES,
  quiz: QUIZ,
};

const idx = {
  sources: byId(SOURCES),
  places: byId(PLACES),
  civilizations: byId(CIVILIZATIONS),
  people: byId(PEOPLE),
  events: byId(EVENTS),
  routes: byId(ROUTES),
};

export const getSource = (id: string): HistoricalSource | undefined => idx.sources.get(id);
export const getPlace = (id: string): HistoricalPlace | undefined => idx.places.get(id);
export const getCivilization = (id: string): Civilization | undefined => idx.civilizations.get(id);
export const getPerson = (id: string): HistoricalPerson | undefined => idx.people.get(id);
export const getEvent = (id: string): HistoricalEvent | undefined => idx.events.get(id);
export const getRoute = (id: string): HistoricalRoute | undefined => idx.routes.get(id);

export function getEntity(ref: EntityRef): { title: string; summary: string } | undefined {
  switch (ref.type) {
    case 'event': return getEvent(ref.id);
    case 'civilization': return getCivilization(ref.id);
    case 'person': return getPerson(ref.id);
    case 'place': return getPlace(ref.id);
    case 'route': return getRoute(ref.id);
    case 'source': { const s = getSource(ref.id); return s && { title: s.title, summary: s.authors?.join(', ') ?? '' }; }
    case 'period': { const p = db.periods.find((x) => x.id === ref.id); return p && { title: p.title, summary: p.description }; }
  }
}

/** Rango temporal de un personaje: vida si se conoce, si no periodo de actividad. */
export function personRange(p: HistoricalPerson): DateRange {
  const start = p.birth ?? p.active?.start ?? p.death ?? p.timeline[0]?.date;
  const end = p.death ?? p.active?.end;
  if (!start) throw new Error(`Personaje sin fechas: ${p.id}`);
  return end ? { start, end } : { start };
}

// — Consultas temporales —

export interface EventFilter {
  categories?: EventCategory[];
  regions?: RegionId[];
  civilizationId?: string;
  minRelevance?: 1 | 2 | 3;
  latamOnly?: boolean;
}

const LATAM_REGIONS: RegionId[] = ['america-sur', 'mesoamerica', 'caribe'];

export function filterEvents(events: HistoricalEvent[], f: EventFilter = {}): HistoricalEvent[] {
  return events.filter((e) => {
    if (f.categories?.length && !e.categories.some((c) => f.categories!.includes(c))) return false;
    if (f.regions?.length && !e.regions.some((r) => f.regions!.includes(r))) return false;
    if (f.civilizationId && !e.civilizations.includes(f.civilizationId)) return false;
    if (f.minRelevance && e.relevance < f.minRelevance) return false;
    if (f.latamOnly && !e.regions.some((r) => LATAM_REGIONS.includes(r))) return false;
    return true;
  });
}

export function eventsInWindow(year: number, span: number, f: EventFilter = {}): HistoricalEvent[] {
  return filterEvents(db.events.filter((e) => rangeIntersects(e.date, year - span, year + span)), f);
}

export function civilizationsAt(year: number, regions?: RegionId[]): Civilization[] {
  return db.civilizations
    .filter((c) => rangeContains(c.period, year))
    .filter((c) => !regions?.length || c.regions.some((r) => regions.includes(r)));
}

export function civilizationsInWindow(from: number, to: number, regions?: RegionId[]): Civilization[] {
  return db.civilizations
    .filter((c) => rangeIntersects(c.period, from, to))
    .filter((c) => !regions?.length || c.regions.some((r) => regions.includes(r)));
}

export function peopleInWindow(year: number, span: number): HistoricalPerson[] {
  return db.people.filter((p) => rangeIntersects(personRange(p), year - span, year + span));
}

export function boundariesAt(year: number): HistoricalBoundary[] {
  return db.boundaries.filter((b) => rangeContains(b.validity, year));
}

export function routesInWindow(year: number, span: number): HistoricalRoute[] {
  return db.routes.filter((r) => rangeIntersects(r.validity, year - span, year + span));
}

/** Acontecimiento más cercano a un año (para el titular del dashboard). */
export function nearestEvent(year: number, minRelevance: 1 | 2 | 3 = 3): HistoricalEvent | undefined {
  let best: HistoricalEvent | undefined;
  let bestDist = Infinity;
  for (const e of db.events) {
    if (e.relevance < minRelevance) continue;
    const dist = rangeContains(e.date, year) ? 0 : Math.min(Math.abs(e.date.start.y - year), Math.abs((e.date.end?.y ?? e.date.start.y) - year));
    if (dist < bestDist) { best = e; bestDist = dist; }
  }
  return best;
}

/** Saltos a acontecimientos: siguiente/anterior respecto a un año. */
export function adjacentEventYear(year: number, dir: 1 | -1): number | undefined {
  const years = [...new Set(db.events.map((e) => e.date.start.y))].sort((a, b) => a - b);
  return dir === 1 ? years.find((y) => y > year) : [...years].reverse().find((y) => y < year);
}

// — Relaciones inversas (grafo) —

export function eventsOfCivilization(id: string) { return db.events.filter((e) => e.civilizations.includes(id)); }
export function eventsOfPerson(id: string) { return db.events.filter((e) => e.people.includes(id)); }
export function eventsAtPlace(id: string) { return db.events.filter((e) => e.placeId === id); }
export function peopleOfCivilization(id: string) { return db.people.filter((p) => p.civilizations.includes(id)); }
export function placesOfCivilization(c: Civilization) {
  return [...new Set([...c.places, ...db.places.filter((p) => p.civilizations.includes(c.id)).map((p) => p.id)])]
    .map(getPlace).filter((p): p is HistoricalPlace => !!p);
}
export function routesOf(type: EntityType, id: string) {
  return db.routes.filter((r) => (type === 'civilization' ? r.civilizations.includes(id) : type === 'event' ? r.events.includes(id) : false));
}

export interface GraphNode extends EntityRef { title: string }
export interface GraphEdge { from: string; to: string }

const key = (r: EntityRef) => `${r.type}:${r.id}`;

/** Vecindario de una entidad en el grafo personajes–acontecimientos–civilizaciones–lugares. */
export function neighborhood(ref: EntityRef): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];
  const add = (r: EntityRef) => {
    const ent = getEntity(r);
    if (!ent) return false;
    nodes.set(key(r), { ...r, title: ent.title });
    return true;
  };
  const link = (a: EntityRef, b: EntityRef) => { if (add(b)) edges.push({ from: key(a), to: key(b) }); };
  add(ref);
  if (ref.type === 'event') {
    const e = getEvent(ref.id);
    if (e) {
      e.civilizations.forEach((id) => link(ref, { type: 'civilization', id }));
      e.people.forEach((id) => link(ref, { type: 'person', id }));
      e.related.forEach((id) => link(ref, { type: 'event', id }));
      if (e.placeId) link(ref, { type: 'place', id: e.placeId });
    }
  } else if (ref.type === 'person') {
    const p = getPerson(ref.id);
    if (p) {
      p.civilizations.forEach((id) => link(ref, { type: 'civilization', id }));
      eventsOfPerson(p.id).forEach((e) => link(ref, { type: 'event', id: e.id }));
      p.places.forEach((id) => link(ref, { type: 'place', id }));
    }
  } else if (ref.type === 'civilization') {
    const c = getCivilization(ref.id);
    if (c) {
      eventsOfCivilization(c.id).forEach((e) => link(ref, { type: 'event', id: e.id }));
      peopleOfCivilization(c.id).forEach((p) => link(ref, { type: 'person', id: p.id }));
      c.relations.forEach((r) => link(ref, { type: 'civilization', id: r.civilizationId }));
    }
  } else if (ref.type === 'place') {
    eventsAtPlace(ref.id).forEach((e) => link(ref, { type: 'event', id: e.id }));
    getPlace(ref.id)?.civilizations.forEach((id) => link(ref, { type: 'civilization', id }));
  }
  return { nodes: [...nodes.values()], edges };
}

// — Búsqueda —

export interface SearchResult extends EntityRef { title: string; subtitle: string; score: number }

interface IndexEntry extends EntityRef { title: string; subtitle: string; haystack: string; titleNorm: string }

let searchIndex: IndexEntry[] | null = null;

function buildIndex(): IndexEntry[] {
  const entries: IndexEntry[] = [];
  const push = (type: EntityType, id: string, title: string, subtitle: string, extra: string[]) => {
    entries.push({ type, id, title, subtitle, titleNorm: normalize(title), haystack: normalize([title, subtitle, ...extra].join(' ')) });
  };
  db.events.forEach((e) => push('event', e.id, e.title, e.summary, [...e.categories, ...e.regions]));
  db.civilizations.forEach((c) => push('civilization', c.id, c.title, c.summary, [...(c.altNames ?? []), c.locationText]));
  db.people.forEach((p) => push('person', p.id, p.title, p.summary, [...(p.altNames ?? []), ...p.roles]));
  db.places.forEach((p) => push('place', p.id, p.title, p.description, [p.modernName, p.modernCountry]));
  db.routes.forEach((r) => push('route', r.id, r.title, r.summary, r.waypoints));
  return entries;
}

export function search(query: string, limit = 20, types?: EntityType[]): SearchResult[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  searchIndex ??= buildIndex();
  const terms = q.split(' ');
  const results: SearchResult[] = [];
  for (const e of searchIndex) {
    if (types && !types.includes(e.type)) continue;
    if (!terms.every((t) => e.haystack.includes(t))) continue;
    let score = 1;
    if (e.titleNorm === q) score += 10;
    else if (e.titleNorm.startsWith(q)) score += 6;
    else if (terms.every((t) => e.titleNorm.includes(t))) score += 3;
    results.push({ type: e.type, id: e.id, title: e.title, subtitle: e.subtitle, score });
  }
  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'es')).slice(0, limit);
}

/** Descubrimiento del día: determinista por fecha (sin aleatoriedad). */
export function discoveryOfDay(date = new Date()): HistoricalEvent {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const pool = db.events.filter((e) => e.relevance >= 2);
  return pool[dayNumber % pool.length]!;
}
