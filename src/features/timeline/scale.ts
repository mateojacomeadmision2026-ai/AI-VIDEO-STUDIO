import { MAX_YEAR, MIN_YEAR } from '@/domain/time/dates';
import { ZOOM_SPANS, type TimeZoom } from '@/store/time';

/**
 * Escala del deslizador. En "toda la historia" se usa una escala comprimida
 * por tramos para que la prehistoria no ocupe el 80 % del control; en los
 * demás zooms la escala es lineal dentro de una ventana centrada.
 */
export const SLIDER_MAX = 1000;

const SEGMENTS: [number, number, number, number][] = [
  // [añoDesde, añoHasta, posDesde, posHasta]
  [MIN_YEAR, -2999, 0, 160],
  [-2999, 1, 160, 420],
  [1, 1500, 420, 760],
  [1500, MAX_YEAR, 760, SLIDER_MAX],
];

export interface TimeWindow {
  from: number;
  to: number;
  compressed: boolean;
}

export function windowFor(zoom: TimeZoom, center: number): TimeWindow {
  const span = ZOOM_SPANS[zoom];
  if (span === null) return { from: MIN_YEAR, to: MAX_YEAR, compressed: true };
  let from = Math.round(center - span / 2);
  let to = from + span;
  if (from < MIN_YEAR) { from = MIN_YEAR; to = MIN_YEAR + span; }
  if (to > MAX_YEAR) { to = MAX_YEAR; from = MAX_YEAR - span; }
  return { from, to, compressed: false };
}

export function yearToPos(year: number, w: TimeWindow): number {
  if (!w.compressed) return ((year - w.from) / (w.to - w.from)) * SLIDER_MAX;
  for (const [y0, y1, p0, p1] of SEGMENTS) {
    if (year <= y1) return p0 + ((Math.max(year, y0) - y0) / (y1 - y0)) * (p1 - p0);
  }
  return SLIDER_MAX;
}

export function posToYear(pos: number, w: TimeWindow): number {
  if (!w.compressed) return Math.round(w.from + (pos / SLIDER_MAX) * (w.to - w.from));
  for (const [y0, y1, p0, p1] of SEGMENTS) {
    if (pos <= p1) return Math.round(y0 + ((pos - p0) / (p1 - p0)) * (y1 - y0));
  }
  return MAX_YEAR;
}

/** Marcas de referencia para la escala. */
export function ticksFor(w: TimeWindow): number[] {
  if (w.compressed) return [MIN_YEAR, 1, 1500, MAX_YEAR];
  const span = w.to - w.from;
  const step = span >= 1000 ? 250 : span >= 100 ? 25 : 2;
  const out: number[] = [];
  for (let y = Math.ceil(w.from / step) * step; y <= w.to; y += step) out.push(y);
  return out;
}
