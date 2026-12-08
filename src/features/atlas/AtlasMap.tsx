import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSource, Map as MLMap, MapLayerMouseEvent, StyleSpecification } from 'maplibre-gl';
// El worker de MapLibre se empaqueta como archivo propio (funciona sin conexión vía service worker).
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { AtlasData } from './layers';
import { graticule } from './layers';
import { loadCountries } from './basemap';
import { usePrefs, resolveTheme } from '@/store/prefs';

export interface MapSelection {
  kind: 'event' | 'civilization' | 'area' | 'route';
  id: string;
}

export interface MapFocus {
  lng: number;
  lat: number;
  zoom?: number;
  /** Cambia para forzar un nuevo vuelo hacia el mismo punto. */
  nonce: number;
}

maplibregl.setWorkerUrl(workerUrl);

const EMPTY = { type: 'FeatureCollection', features: [] } as const;
const INTERACTIVE = ['events-circle', 'civs-circle', 'routes-line', 'areas-fill'];

function css(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
}

function buildStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      countries: { type: 'geojson', data: EMPTY as never },
      graticule: { type: 'geojson', data: graticule() },
      areas: { type: 'geojson', data: EMPTY as never },
      routes: { type: 'geojson', data: EMPTY as never },
      civs: { type: 'geojson', data: EMPTY as never },
      events: { type: 'geojson', data: EMPTY as never },
    },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': css('--map-ocean') } },
      { id: 'graticule', type: 'line', source: 'graticule', paint: { 'line-color': css('--map-border'), 'line-opacity': 0.35, 'line-width': 0.6 } },
      { id: 'countries-fill', type: 'fill', source: 'countries', paint: { 'fill-color': css('--map-land') } },
      { id: 'countries-line', type: 'line', source: 'countries', paint: { 'line-color': css('--map-border'), 'line-width': 0.6 } },
      { id: 'areas-fill', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.13 } },
      { id: 'areas-line', type: 'line', source: 'areas', paint: { 'line-color': ['get', 'color'], 'line-width': 1.4, 'line-dasharray': [2, 2], 'line-opacity': 0.8 } },
      { id: 'routes-line', type: 'line', source: 'routes', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 2.6, 'line-dasharray': [1.5, 1.5] } },
      { id: 'civs-halo', type: 'circle', source: 'civs', paint: { 'circle-radius': 16, 'circle-color': ['get', 'color'], 'circle-opacity': 0.16 } },
      { id: 'civs-circle', type: 'circle', source: 'civs', paint: { 'circle-radius': 8, 'circle-color': css('--surface-solid'), 'circle-stroke-color': ['get', 'color'], 'circle-stroke-width': 3 } },
      { id: 'events-circle', type: 'circle', source: 'events', paint: {
        'circle-radius': ['match', ['get', 'relevance'], 3, 7, 2, 5.5, 4.5],
        'circle-color': ['get', 'color'],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.5,
      } },
      { id: 'selected', type: 'circle', source: 'events', filter: ['==', ['get', 'id'], ''], paint: { 'circle-radius': 14, 'circle-color': 'transparent', 'circle-stroke-color': css('--gold'), 'circle-stroke-width': 3 } },
      { id: 'selected-civ', type: 'circle', source: 'civs', filter: ['==', ['get', 'id'], ''], paint: { 'circle-radius': 15, 'circle-color': 'transparent', 'circle-stroke-color': css('--gold'), 'circle-stroke-width': 3 } },
    ],
  };
}

function applyTheme(map: MLMap) {
  map.setPaintProperty('background', 'background-color', css('--map-ocean'));
  map.setPaintProperty('countries-fill', 'fill-color', css('--map-land'));
  map.setPaintProperty('countries-line', 'line-color', css('--map-border'));
  map.setPaintProperty('graticule', 'line-color', css('--map-border'));
  map.setPaintProperty('civs-circle', 'circle-color', css('--surface-solid'));
  map.setPaintProperty('selected', 'circle-stroke-color', css('--gold'));
  map.setPaintProperty('selected-civ', 'circle-stroke-color', css('--gold'));
}

export function AtlasMap({
  data,
  selection,
  onSelect,
  focus,
  className,
}: {
  data: AtlasData;
  selection: MapSelection | null;
  onSelect: (s: MapSelection | null) => void;
  focus: MapFocus | null;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const theme = usePrefs((s) => s.theme);

  // Creación del mapa (una sola vez).
  useEffect(() => {
    if (!container.current) return;
    let map: MLMap;
    try {
      map = new maplibregl.Map({
        container: container.current,
        style: buildStyle(),
        center: [20, 25],
        zoom: 1.3,
        minZoom: 0.6,
        maxZoom: 7.5,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true, customAttribution: 'Geografía actual: Natural Earth (dominio público) · Datos históricos: TimeAtlas' },
      });
    } catch (e) {
      setFailed(e instanceof Error ? e.message : 'WebGL no disponible');
      return;
    }
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.touchZoomRotate.disableRotation();
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: 12 });
    map.on('load', async () => {
      setReady(true);
      try {
        const countries = await loadCountries('110m');
        (map.getSource('countries') as GeoJSONSource | undefined)?.setData(countries);
      } catch {
        /* el mapa sigue siendo usable sin geografía base */
      }
    });
    // Mayor detalle geográfico al acercarse (carga diferida).
    let detailed = false;
    map.on('zoomend', async () => {
      if (detailed || map.getZoom() < 3.5) return;
      detailed = true;
      try {
        const countries = await loadCountries('50m');
        (map.getSource('countries') as GeoJSONSource | undefined)?.setData(countries);
      } catch {
        detailed = false;
      }
    });
    const onEnter = (e: MapLayerMouseEvent) => {
      map.getCanvas().style.cursor = 'pointer';
      const f = e.features?.[0];
      if (!f) return;
      const title = String(f.properties?.title ?? '');
      const extra = f.properties?.kind === 'area' ? '<br><span style="opacity:.7;font-weight:400">Zona aproximada: no es una frontera</span>' : f.properties?.kind === 'route' ? '<br><span style="opacity:.7;font-weight:400">Reconstrucción aproximada</span>' : '';
      const el = document.createElement('div');
      el.textContent = title;
      popup.setLngLat(e.lngLat).setHTML(`${el.innerHTML}${extra}`).addTo(map);
    };
    const onLeave = () => {
      map.getCanvas().style.cursor = '';
      popup.remove();
    };
    for (const layer of INTERACTIVE) {
      map.on('mouseenter', layer, onEnter);
      map.on('mousemove', layer, onEnter);
      map.on('mouseleave', layer, onLeave);
    }
    map.on('click', (e) => {
      const feats = map.queryRenderedFeatures(e.point, { layers: INTERACTIVE });
      // Prioridad: acontecimientos > civilizaciones > rutas > áreas.
      const order = ['event', 'civilization', 'route', 'area'];
      const f = feats.sort((a, b) => order.indexOf(String(a.properties?.kind)) - order.indexOf(String(b.properties?.kind)))[0];
      if (f) onSelectRef.current({ kind: f.properties?.kind as MapSelection['kind'], id: String(f.properties?.id) });
      else onSelectRef.current(null);
    });
    return () => {
      popup.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Datos históricos por año.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource('events') as GeoJSONSource | undefined)?.setData(data.events);
    (map.getSource('civs') as GeoJSONSource | undefined)?.setData(data.civilizations);
    (map.getSource('areas') as GeoJSONSource | undefined)?.setData(data.areas);
    (map.getSource('routes') as GeoJSONSource | undefined)?.setData(data.routes);
  }, [data, ready]);

  // Resaltado de la selección.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setFilter('selected', ['==', ['get', 'id'], selection?.kind === 'event' ? selection.id : '']);
    map.setFilter('selected-civ', ['==', ['get', 'id'], selection?.kind === 'civilization' ? selection.id : '']);
  }, [selection, ready]);

  // Vuelo hacia un punto.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focus) return;
    const reduce = document.documentElement.dataset.motion === 'reduced' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom ?? Math.max(map.getZoom(), 4), duration: reduce ? 0 : 1400, essential: true });
  }, [focus]);

  // Tema claro/oscuro.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    // Espera a que AppShell aplique el atributo data-theme.
    const t = setTimeout(() => applyTheme(map), 50);
    return () => clearTimeout(t);
  }, [theme, ready]);

  if (failed) {
    return (
      <div className={className} role="alert">
        <div className="grid h-full place-items-center p-6 text-center text-sm text-muted">
          <div>
            <p className="font-semibold text-ink">No se pudo iniciar el mapa interactivo.</p>
            <p className="mt-1">Tu navegador o dispositivo no ofrece WebGL ({failed}). La lista de acontecimientos y civilizaciones sigue disponible.</p>
          </div>
        </div>
      </div>
    );
  }
  return <div ref={container} className={className} role="region" aria-label={`Mapa histórico interactivo${resolveTheme(theme) === 'dark' ? '' : ''}`} data-testid="atlas-map" data-ready={ready ? 'true' : 'false'} />;
}
