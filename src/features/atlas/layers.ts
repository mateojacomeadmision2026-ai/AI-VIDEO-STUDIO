import type { Feature, FeatureCollection, LineString, Point, Polygon } from 'geojson';
import type { EventCategory, HistoricalBoundary, RegionId } from '@/domain/model/types';
import { CATEGORY_COLORS } from '@/domain/model/labels';
import { boundariesAt, civilizationsAt, eventsInWindow, getCivilization, routesInWindow } from '@/data/repository';

export interface LayerToggles {
  events: boolean;
  civilizations: boolean;
  areas: boolean;
  routes: boolean;
}

export const DEFAULT_LAYERS: LayerToggles = { events: true, civilizations: true, areas: true, routes: true };

export interface AtlasQuery {
  year: number;
  span: number;
  categories: EventCategory[];
  regions: RegionId[];
  layers: LayerToggles;
}

/** Polígono aproximado de un círculo geodésico (para áreas indicativas). */
export function circlePolygon(center: [number, number], radiusKm: number, steps = 64): [number, number][] {
  const [lng, lat] = center;
  const R = 6371;
  const d = radiusKm / R;
  const lat1 = (lat * Math.PI) / 180;
  const lng1 = (lng * Math.PI) / 180;
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const brng = (i / steps) * 2 * Math.PI;
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(brng));
    const lng2 = lng1 + Math.atan2(Math.sin(brng) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
    ring.push([((lng2 * 180) / Math.PI + 540) % 360 - 180, (lat2 * 180) / Math.PI]);
  }
  return ring;
}

export function boundaryPolygon(b: HistoricalBoundary): [number, number][][] {
  return b.geometry.type === 'circle' ? [circlePolygon(b.geometry.center, b.geometry.radiusKm)] : b.geometry.coordinates;
}

export interface AtlasData {
  events: FeatureCollection<Point>;
  civilizations: FeatureCollection<Point>;
  areas: FeatureCollection<Polygon>;
  routes: FeatureCollection<LineString>;
  counts: { events: number; civilizations: number; areas: number; routes: number };
}

/** Construye todas las capas para un año. Misma función para 2D y 3D. */
export function buildAtlasData(q: AtlasQuery): AtlasData {
  const events = q.layers.events
    ? eventsInWindow(q.year, q.span, { categories: q.categories, regions: q.regions }).filter((e) => e.location)
    : [];
  const civs = q.layers.civilizations ? civilizationsAt(q.year, q.regions) : [];
  const civIds = new Set(civilizationsAt(q.year, q.regions).map((c) => c.id));
  const areas = q.layers.areas ? boundariesAt(q.year).filter((b) => civIds.has(b.civilizationId)) : [];
  const routes = q.layers.routes ? routesInWindow(q.year, q.span) : [];

  const evFeatures: Feature<Point>[] = events.map((e) => ({
    type: 'Feature',
    id: e.id,
    geometry: { type: 'Point', coordinates: [e.location!.lng, e.location!.lat] },
    properties: {
      kind: 'event', id: e.id, title: e.title, color: CATEGORY_COLORS[e.categories[0] ?? 'politica'],
      relevance: e.relevance, certainty: e.certainty, precision: e.location!.precision,
    },
  }));
  const civFeatures: Feature<Point>[] = civs.map((c) => ({
    type: 'Feature',
    id: c.id,
    geometry: { type: 'Point', coordinates: [c.center.lng, c.center.lat] },
    properties: { kind: 'civilization', id: c.id, title: c.title, color: c.color, certainty: c.certainty, precision: c.center.precision },
  }));
  const areaFeatures: Feature<Polygon>[] = areas.map((b) => ({
    type: 'Feature',
    id: b.id,
    geometry: { type: 'Polygon', coordinates: boundaryPolygon(b) },
    properties: { kind: 'area', id: b.id, civilizationId: b.civilizationId, title: b.title, boundaryKind: b.kind, notes: b.boundaryNotes, color: getCivilization(b.civilizationId)?.color ?? '#d6b26e' },
  }));
  const routeFeatures: Feature<LineString>[] = routes.map((r) => ({
    type: 'Feature',
    id: r.id,
    geometry: { type: 'LineString', coordinates: r.path },
    properties: { kind: 'route', id: r.id, title: r.title, color: r.color, routeKind: r.kind },
  }));
  return {
    events: { type: 'FeatureCollection', features: evFeatures },
    civilizations: { type: 'FeatureCollection', features: civFeatures },
    areas: { type: 'FeatureCollection', features: areaFeatures },
    routes: { type: 'FeatureCollection', features: routeFeatures },
    counts: { events: evFeatures.length, civilizations: civFeatures.length, areas: areaFeatures.length, routes: routeFeatures.length },
  };
}

/** Retícula de meridianos y paralelos cada 30°. */
export function graticule(): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = [];
  for (let lng = -180; lng <= 180; lng += 30) {
    const coords: [number, number][] = [];
    for (let lat = -85; lat <= 85; lat += 5) coords.push([lng, lat]);
    features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: {} });
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const coords: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 5) coords.push([lng, lat]);
    features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: {} });
  }
  return { type: 'FeatureCollection', features };
}
