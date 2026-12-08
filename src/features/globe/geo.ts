import type { FeatureCollection, Geometry, Position } from 'geojson';

/** Convierte longitud/latitud en coordenadas cartesianas sobre una esfera de radio r. */
export function lngLatToVec3(lng: number, lat: number, r = 1): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return [-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)];
}

/** Segmentos (pares de puntos) de los contornos de países para LineSegments. */
export function outlineSegments(fc: FeatureCollection<Geometry>, r = 1.001): Float32Array {
  const out: number[] = [];
  const ring = (coords: Position[]) => {
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i]!;
      const b = coords[i + 1]!;
      if (Math.abs(a[0]! - b[0]!) > 180) continue; // evita líneas que cruzan el antimeridiano
      out.push(...lngLatToVec3(a[0]!, a[1]!, r), ...lngLatToVec3(b[0]!, b[1]!, r));
    }
  };
  for (const f of fc.features) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === 'Polygon') g.coordinates.forEach(ring);
    else if (g.type === 'MultiPolygon') g.coordinates.forEach((p) => p.forEach(ring));
  }
  return new Float32Array(out);
}

/** Densifica una línea para que siga la curvatura de la esfera. */
export function densify(path: [number, number][], stepDeg = 2): [number, number][] {
  const res: [number, number][] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const [x1, y1] = path[i]!;
    const [x2, y2] = path[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / stepDeg));
    for (let k = 0; k < n; k++) res.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  }
  const last = path[path.length - 1];
  if (last) res.push(last);
  return res;
}

/** Detecta si el navegador puede crear un contexto WebGL. */
export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Heurística de dispositivo modesto (sin acceso a datos personales). */
export function isLowPower(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const small = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 640px)').matches;
  return cores <= 4 || mem <= 2 || small;
}
