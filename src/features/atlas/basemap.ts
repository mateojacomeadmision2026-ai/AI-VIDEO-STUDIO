import type { FeatureCollection, Geometry, Position } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';

/**
 * Geografía base ACTUAL (Natural Earth vía world-atlas), empaquetada con la
 * aplicación: no requiere servicios de teselas externos y funciona sin conexión.
 */
export type BaseResolution = '110m' | '50m';

const cache = new Map<BaseResolution, FeatureCollection<Geometry>>();

export async function loadCountries(res: BaseResolution): Promise<FeatureCollection<Geometry>> {
  const hit = cache.get(res);
  if (hit) return hit;
  const [{ feature }, mod] = await Promise.all([
    import('topojson-client'),
    res === '110m' ? import('world-atlas/countries-110m.json') : import('world-atlas/countries-50m.json'),
  ]);
  const topo = ((mod as { default?: unknown }).default ?? mod) as Topology;
  const fc = fixAntimeridian(feature(topo, topo.objects.countries as GeometryCollection) as FeatureCollection<Geometry>);
  cache.set(res, fc);
  return fc;
}

/**
 * Anillos que cruzan el antimeridiano (Rusia, Fiyi) saltan de +180 a −180 y,
 * proyectados en un plano, generan un polígono que cubre todo el mundo.
 * Se "desenrollan" para que las longitudes sean continuas (p. ej. 190 en vez
 * de −170); MapLibre las dibuja correctamente en la copia contigua del mundo.
 * Los anillos con un número impar de saltos (Antártida, que se cierra por el
 * polo) se dejan intactos porque ya son correctos.
 */
export function unwrapRing(ring: Position[]): Position[] {
  let jumps = 0;
  for (let i = 1; i < ring.length; i++) if (Math.abs(ring[i]![0]! - ring[i - 1]![0]!) > 180) jumps++;
  if (jumps === 0 || jumps % 2 === 1) return ring;
  let offset = 0;
  return ring.map((p, i) => {
    if (i > 0) {
      const d = p[0]! - ring[i - 1]![0]!;
      if (d > 180) offset -= 360;
      else if (d < -180) offset += 360;
    }
    return [p[0]! + offset, p[1]!];
  });
}

export function fixAntimeridian(fc: FeatureCollection<Geometry>): FeatureCollection<Geometry> {
  return {
    ...fc,
    features: fc.features.map((f) => {
      const g = f.geometry;
      if (g?.type === 'Polygon') return { ...f, geometry: { ...g, coordinates: g.coordinates.map(unwrapRing) } };
      if (g?.type === 'MultiPolygon') return { ...f, geometry: { ...g, coordinates: g.coordinates.map((p) => p.map(unwrapRing)) } };
      return f;
    }),
  };
}
