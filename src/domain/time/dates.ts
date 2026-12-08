/**
 * Sistema temporal de TimeAtlas.
 *
 * Representación interna: numeración ASTRONÓMICA de años.
 *   1 d. C.  →  1
 *   1 a. C.  →  0
 *   2 a. C.  → -1
 *   N a. C.  → 1 - N
 *
 * Así la aritmética (duraciones, comparaciones, rangos) es continua y no existe
 * un "salto" entre 1 a. C. y 1 d. C. El año 0 astronómico se muestra SIEMPRE
 * como "1 a. C."; nunca se presenta un "año 0" histórico al usuario.
 */

export type Era = 'a. C.' | 'd. C.';

export type DatePrecision = 'day' | 'month' | 'year' | 'decade' | 'century' | 'millennium';

export interface HDate {
  /** Año astronómico (ver cabecera). */
  y: number;
  /** Mes 1–12 (solo si se conoce). */
  m?: number;
  /** Día 1–31 (solo si se conoce). */
  d?: number;
  precision: DatePrecision;
  /** Fecha aproximada ("c."). */
  approx?: boolean;
}

export interface DateRange {
  start: HDate;
  /** Si falta, el registro es puntual (o sigue vigente si `ongoing`). */
  end?: HDate;
  ongoing?: boolean;
}

export const MIN_YEAR = astroFromBC(10000); // 10 000 a. C.
export const CURRENT_YEAR = 2026;
export const MAX_YEAR = CURRENT_YEAR;

/** Convierte un año "a. C." (positivo) a año astronómico. */
export function astroFromBC(bcYear: number): number {
  if (!Number.isInteger(bcYear) || bcYear < 1) throw new RangeError(`Año a. C. no válido: ${bcYear}`);
  return 1 - bcYear;
}

/** Convierte un año "d. C." (positivo) a año astronómico (idéntico). */
export function astroFromAD(adYear: number): number {
  if (!Number.isInteger(adYear) || adYear < 1) throw new RangeError(`Año d. C. no válido: ${adYear}`);
  return adYear;
}

/** Convierte año + era histórica a astronómico. */
export function fromHistorical(year: number, era: Era): number {
  return era === 'a. C.' ? astroFromBC(year) : astroFromAD(year);
}

/** Convierte un año astronómico a año + era histórica (sin año cero). */
export function toHistorical(astro: number): { year: number; era: Era } {
  if (!Number.isInteger(astro)) throw new RangeError(`Año astronómico no entero: ${astro}`);
  return astro >= 1 ? { year: astro, era: 'd. C.' } : { year: 1 - astro, era: 'a. C.' };
}

function inferPrecision(m?: number, d?: number): DatePrecision {
  if (d !== undefined) return 'day';
  if (m !== undefined) return 'month';
  return 'year';
}

interface DateOpts {
  m?: number;
  d?: number;
  approx?: boolean;
  precision?: DatePrecision;
}

/** Constructor legible para datos: `bc(2560, { approx: true })`. */
export function bc(year: number, opts: DateOpts = {}): HDate {
  return build(astroFromBC(year), opts);
}

/** Constructor legible para datos: `ad(1822, { m: 5, d: 24 })`. */
export function ad(year: number, opts: DateOpts = {}): HDate {
  return build(astroFromAD(year), opts);
}

function build(y: number, opts: DateOpts): HDate {
  const date: HDate = { y, precision: opts.precision ?? inferPrecision(opts.m, opts.d) };
  if (opts.m !== undefined) date.m = opts.m;
  if (opts.d !== undefined) date.d = opts.d;
  if (opts.approx) date.approx = true;
  return date;
}

export const MONTHS_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;

const ROMAN: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
];

export function toRoman(n: number): string {
  let out = '';
  let rest = n;
  for (const [v, s] of ROMAN) {
    while (rest >= v) {
      out += s;
      rest -= v;
    }
  }
  return out;
}

/** Siglo histórico de un año astronómico (siglo I d. C. = años 1–100; siglo I a. C. = 100–1 a. C.). */
export function centuryOf(astro: number): { century: number; era: Era } {
  const { year, era } = toHistorical(astro);
  return { century: Math.ceil(year / 100), era };
}

export function millenniumOf(astro: number): { millennium: number; era: Era } {
  const { year, era } = toHistorical(astro);
  return { millennium: Math.ceil(year / 1000), era };
}

export interface FormatOptions {
  /** Mostrar "d. C." también en años recientes (por defecto solo antes del año 1000). */
  explicitEra?: boolean;
}

const fmtNumber = (n: number) => (n >= 10000 ? n.toLocaleString('es-ES') : String(n));

/** Formatea un año astronómico, p. ej. -2559 → "2560 a. C.". */
export function formatYear(astro: number, opts: FormatOptions = {}): string {
  const { year, era } = toHistorical(astro);
  const showEra = era === 'a. C.' || opts.explicitEra || year < 1000;
  return showEra ? `${fmtNumber(year)} ${era}` : fmtNumber(year);
}

/** Formatea una fecha respetando su precisión: nunca añade precisión que no existe. */
export function formatDate(date: HDate, opts: FormatOptions = {}): string {
  const prefix = date.approx ? 'c. ' : '';
  switch (date.precision) {
    case 'millennium': {
      const { millennium, era } = millenniumOf(date.y);
      return `${prefix}${toRoman(millennium)} milenio ${era}`;
    }
    case 'century': {
      const { century, era } = centuryOf(date.y);
      return `${prefix}siglo ${toRoman(century)} ${era}`;
    }
    case 'decade': {
      const { year, era } = toHistorical(date.y);
      const decade = Math.floor(year / 10) * 10;
      return `${prefix}década de ${decade}${era === 'a. C.' || opts.explicitEra ? ` ${era}` : ''}`;
    }
    case 'month':
      return `${prefix}${MONTHS_ES[(date.m ?? 1) - 1]} de ${formatYear(date.y, opts)}`;
    case 'day':
      return `${prefix}${date.d} de ${MONTHS_ES[(date.m ?? 1) - 1]} de ${formatYear(date.y, opts)}`;
    case 'year':
    default:
      return `${prefix}${formatYear(date.y, opts)}`;
  }
}

/** Formatea un rango, simplificando la era cuando ambos extremos la comparten. */
export function formatRange(range: DateRange, opts: FormatOptions = {}): string {
  const { start, end, ongoing } = range;
  if (!end) return ongoing ? `${formatDate(start, opts)} – actualidad` : formatDate(start, opts);
  const s = toHistorical(start.y);
  const e = toHistorical(end.y);
  const simple = start.precision === 'year' && end.precision === 'year';
  if (simple && s.era === e.era && s.era === 'a. C.') {
    return `${start.approx ? 'c. ' : ''}${fmtNumber(s.year)} – ${end.approx ? 'c. ' : ''}${fmtNumber(e.year)} a. C.`;
  }
  return `${formatDate(start, opts)} – ${formatDate(end, opts)}`;
}

/** Año final efectivo de un rango (los vigentes terminan en el año actual). */
export function rangeEnd(range: DateRange): number {
  if (range.end) return range.end.y;
  return range.ongoing ? MAX_YEAR : range.start.y;
}

export function rangeContains(range: DateRange, astro: number): boolean {
  return astro >= range.start.y && astro <= rangeEnd(range);
}

export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.start.y <= rangeEnd(b) && b.start.y <= rangeEnd(a);
}

/** ¿El rango interseca la ventana [from, to] (años astronómicos)? */
export function rangeIntersects(range: DateRange, from: number, to: number): boolean {
  return range.start.y <= to && rangeEnd(range) >= from;
}

/** Duración en años de un rango (aritmética astronómica, sin año cero). */
export function durationYears(range: DateRange): number {
  return rangeEnd(range) - range.start.y;
}

export function compareDates(a: HDate, b: HDate): number {
  return a.y - b.y || (a.m ?? 0) - (b.m ?? 0) || (a.d ?? 0) - (b.d ?? 0);
}

export function clampYear(astro: number): number {
  return Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(astro)));
}

/**
 * Ventana de contexto automática: cuántos años alrededor del año elegido se
 * consideran "contemporáneos". La densidad de registros y la precisión de la
 * datación cambian mucho entre la prehistoria y el siglo XX.
 */
export function autoContextSpan(astro: number): number {
  if (astro < -3000) return 600;
  if (astro < -1000) return 150;
  if (astro < 500) return 60;
  if (astro < 1500) return 40;
  if (astro < 1800) return 25;
  if (astro < 1900) return 15;
  return 8;
}

/** Interpreta texto como "117 d. C.", "2500 a.C.", "-500", "1492". Devuelve año astronómico o null. */
export function parseYearInput(text: string): number | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!t) return null;
  const m = t.match(/^(-?\d{1,5})\s*(a\.?\s*c\.?|d\.?\s*c\.?|bc|ad|ac|dc)?$/);
  if (!m || m[1] === undefined) return null;
  const n = Number(m[1]);
  const suffix = (m[2] ?? '').replace(/[\s.]/g, '');
  if (n < 0) {
    // Entrada con signo: se interpreta como "N a. C." (convención histórica, no astronómica).
    if (suffix) return null;
    return clampYear(astroFromBC(-n));
  }
  if (n === 0) return null; // no existe el año 0 histórico
  if (suffix === 'ac' || suffix === 'bc') return clampYear(astroFromBC(n));
  return clampYear(astroFromAD(n));
}
