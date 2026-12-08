import { useEffect, useState } from 'react';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

export interface MiniMapPoint {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  color?: string;
  state?: 'default' | 'correct' | 'wrong' | 'selected';
}

const W = 960;
const H = 480;
const project = (lng: number, lat: number): [number, number] => [((lng + 180) / 360) * W, ((90 - lat) / 180) * H];

let landPathCache: string | null = null;

async function loadLandPath(): Promise<string> {
  if (landPathCache) return landPathCache;
  const [{ feature }, topo] = await Promise.all([import('topojson-client'), import('world-atlas/land-110m.json')]);
  const t = (topo as { default?: unknown }).default ?? topo;
  const land = feature(t as Topology, (t as Topology).objects.land as GeometryCollection) as FeatureCollection<Geometry> | Feature<Geometry>;
  const parts: string[] = [];
  const ring = (coords: number[][]) => {
    let d = '';
    let prevX: number | null = null;
    coords.forEach(([lng, lat], i) => {
      const [x, y] = project(lng!, lat!);
      // Evita trazos horizontales al cruzar el antimeridiano.
      const jump = prevX !== null && Math.abs(x - prevX) > W / 2;
      d += `${i === 0 || jump ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      prevX = x;
    });
    return d + 'Z';
  };
  const geoms: (Geometry | null)[] = land.type === 'FeatureCollection' ? land.features.map((f) => f.geometry) : [land.geometry];
  for (const g of geoms) {
    if (!g) continue;
    if (g.type === 'Polygon') g.coordinates.forEach((r) => parts.push(ring(r)));
    if (g.type === 'MultiPolygon') g.coordinates.forEach((p) => p.forEach((r) => parts.push(ring(r))));
  }
  landPathCache = parts.join('');
  return landPathCache;
}

const STATE_FILL: Record<NonNullable<MiniMapPoint['state']>, string> = {
  default: 'var(--gold)',
  selected: 'var(--blue)',
  correct: 'var(--success)',
  wrong: 'var(--danger)',
};

/**
 * Mapa mundial ligero en SVG (proyección equirrectangular) para fichas y
 * cuestionarios. Usa la misma geografía de Natural Earth que el atlas.
 */
export function WorldMiniMap({
  points,
  onPick,
  focus,
  ariaLabel = 'Mapa mundial',
  showLabels = true,
}: {
  points: MiniMapPoint[];
  onPick?: (id: string) => void;
  focus?: { lat: number; lng: number; zoom?: number };
  ariaLabel?: string;
  showLabels?: boolean;
}) {
  const [land, setLand] = useState<string | null>(landPathCache);
  useEffect(() => {
    let alive = true;
    loadLandPath().then((p) => alive && setLand(p)).catch(() => alive && setLand(''));
    return () => { alive = false; };
  }, []);
  let viewBox = `0 0 ${W} ${H}`;
  if (focus) {
    const z = focus.zoom ?? 3;
    const [fx, fy] = project(focus.lng, focus.lat);
    const vw = W / z;
    const vh = H / z;
    const x = Math.min(Math.max(fx - vw / 2, 0), W - vw);
    const y = Math.min(Math.max(fy - vh / 2, 0), H - vh);
    viewBox = `${x} ${y} ${vw} ${vh}`;
  }
  const scale = focus ? 1 / (focus.zoom ?? 3) : 1;
  return (
    <svg viewBox={viewBox} className="h-auto w-full rounded-2xl" style={{ background: 'var(--map-ocean)' }} role="img" aria-label={ariaLabel}>
      {land === null ? (
        <text x={W / 2} y={H / 2} textAnchor="middle" fill="var(--muted)" fontSize={18}>Cargando mapa…</text>
      ) : (
        <path d={land} fill="var(--map-land)" stroke="var(--map-border)" strokeWidth={0.6 * scale} />
      )}
      {points.map((p) => {
        const [x, y] = project(p.lng, p.lat);
        const r = (onPick ? 9 : 6) * Math.max(scale, 0.45);
        const interactive = !!onPick;
        return (
          <g
            key={p.id}
            role={interactive ? 'button' : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={interactive ? `Elegir punto ${p.label ?? ''}`.trim() : undefined}
            onClick={interactive ? () => onPick!(p.id) : undefined}
            onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick!(p.id); } } : undefined}
            className={interactive ? 'cursor-pointer focus:outline-none' : undefined}
            data-point={p.id}
          >
            {interactive && <circle cx={x} cy={y} r={r * 2.4} fill="transparent" />}
            <circle cx={x} cy={y} r={r * 1.8} fill={p.color ?? STATE_FILL[p.state ?? 'default']} opacity={0.18} />
            <circle cx={x} cy={y} r={r} fill={p.color ?? STATE_FILL[p.state ?? 'default']} stroke="var(--surface-solid)" strokeWidth={2 * scale} />
            {showLabels && p.label && (
              <text x={x} y={y - r - 6 * scale} textAnchor="middle" fontSize={14 * scale} fontWeight={600} fill="var(--text)" paintOrder="stroke" stroke="var(--map-ocean)" strokeWidth={3 * scale}>
                {p.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
