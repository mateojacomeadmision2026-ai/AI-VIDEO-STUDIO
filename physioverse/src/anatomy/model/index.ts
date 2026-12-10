import { SphereGeometry, type BufferGeometry } from 'three';
import { SEGMENT_BY_ID, type V3 } from '@/simulation-engine/rig';
import { buildSkeleton } from './skeleton';
import { buildSoftTissue } from './softTissue';
import { ellipsoid, merge, rings } from './builders';
import type { DynamicPart, StaticPart } from './types';

export type { DynamicPart, StaticPart, Strand, Anchor } from './types';

function local(g: BufferGeometry, seg: string) {
  const o = SEGMENT_BY_ID[seg]!.origin;
  g.translate(-o[0], -o[1], -o[2]);
  return g;
}

function dome(c: V3, r: V3, q: number, upper: boolean): BufferGeometry {
  const g = new SphereGeometry(1, rings(28, q), rings(10, q), 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2);
  g.scale(r[0], r[1], r[2]);
  g.translate(c[0], c[1], c[2]);
  return g;
}

/** Estructuras estáticas no óseas: diafragma, suelo pélvico, cartílagos articulares y piel de la cabeza. */
function extras(q: number): StaticPart[] {
  const parts: StaticPart[] = [
    { structureId: 'diafragma', segment: 'thorax', tissue: 'muscle', layer: 'musculos-profundos', geometry: local(merge([dome([0.035, 1.165, 0.0], [0.09, 0.07, 0.09], q, true), dome([-0.035, 1.155, 0.0], [0.09, 0.065, 0.09], q, true)]), 'thorax') },
    { structureId: 'elevador_ano', segment: 'pelvis', tissue: 'muscle', layer: 'musculos-profundos', geometry: local(dome([0, 0.888, -0.015], [0.05, 0.026, 0.056], q, false), 'pelvis') },
    { structureId: 'piel', segment: 'head', tissue: 'skin', layer: 'piel', geometry: local(ellipsoid([0, 1.665, 0.008], [0.082, 0.106, 0.103], q), 'head') },
  ];
  for (const s of [1, -1]) {
    const side = s === 1 ? 'l' : 'r';
    const x = (v: number) => v * s;
    parts.push({ structureId: 'cartilago_femoral', segment: `thigh_${side}`, tissue: 'cartilage', layer: 'cartilago', geometry: local(merge([ellipsoid([x(0.07), 0.506, -0.009], [0.0205, 0.0238, 0.0308], q), ellipsoid([x(0.112), 0.508, -0.009], [0.0205, 0.0228, 0.0298], q)]), `thigh_${side}`) });
    parts.push({ structureId: 'cartilago_cadera', segment: `thigh_${side}`, tissue: 'cartilage', layer: 'cartilago', geometry: local(ellipsoid([x(0.09), 0.91, 0], [0.0255, 0.0255, 0.0255], q), `thigh_${side}`) });
  }
  return parts;
}

const cache = new Map<number, { statics: StaticPart[]; dynamics: DynamicPart[] }>();

/** Construye (y memoriza por calidad) la definición completa del cuerpo. */
export function getBodyDefinition(q: number) {
  let d = cache.get(q);
  if (!d) {
    d = { statics: [...buildSkeleton(q), ...extras(q)], dynamics: buildSoftTissue() };
    cache.set(q, d);
  }
  return d;
}

/** Libera la caché (al cambiar de perfil gráfico). */
export function disposeBodyCache() {
  for (const d of cache.values()) for (const s of d.statics) s.geometry.dispose();
  cache.clear();
}

/** Centro aproximado (reposo) y radio de una estructura, para encuadrar la cámara. */
export function structureBounds(id: string): { center: [number, number, number]; radius: number } | null {
  const def = getBodyDefinition(1);
  const pts: [number, number, number][] = [];
  for (const d of def.dynamics) if (d.structureId === id) for (const s of d.strands) for (const a of s.anchors) pts.push([a.p[0], a.p[1], a.p[2]]);
  for (const s of def.statics) if (s.structureId === id) {
    s.geometry.computeBoundingSphere();
    const c = s.geometry.boundingSphere!.center;
    const o = SEGMENT_BY_ID[s.segment]!.origin;
    pts.push([c.x + o[0], c.y + o[1], c.z + o[2]]);
  }
  if (!pts.length) return null;
  // Solo el lado izquierdo para estructuras bilaterales (más cerca de la vista lateral izquierda).
  const left = pts.filter((p) => p[0] >= -0.01);
  const use = left.length ? left : pts;
  const c = use.reduce((a, p) => [a[0] + p[0] / use.length, a[1] + p[1] / use.length, a[2] + p[2] / use.length] as [number, number, number], [0, 0, 0] as [number, number, number]);
  const r = Math.max(0.05, ...use.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
  return { center: c, radius: r };
}

/** Anclajes de origen e inserción (primera hebra, lado izquierdo) de una estructura deformable. */
export function originInsertion(id: string) {
  const def = getBodyDefinition(1);
  const part = def.dynamics.find((d) => d.structureId === id && d.strands[0]!.anchors[0]!.p[0] >= 0);
  if (!part) return null;
  const s = part.strands[0]!;
  return { origin: s.anchors[0]!, insertion: s.anchors[s.anchors.length - 1]! };
}
