import { rangeEnd, type DateRange } from './dates';

export type Coexistence =
  | { kind: 'overlap'; from: number; to: number; years: number }
  | { kind: 'gap'; years: number; firstEndsAt: number; secondStartsAt: number };

/** Relación temporal entre dos rangos: solapamiento o distancia (en años, sin año cero). */
export function coexistence(a: DateRange, b: DateRange): Coexistence {
  const from = Math.max(a.start.y, b.start.y);
  const to = Math.min(rangeEnd(a), rangeEnd(b));
  if (from <= to) return { kind: 'overlap', from, to, years: to - from };
  const [first, second] = a.start.y <= b.start.y ? [a, b] : [b, a];
  return { kind: 'gap', years: second.start.y - rangeEnd(first), firstEndsAt: rangeEnd(first), secondStartsAt: second.start.y };
}
