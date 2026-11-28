/** Normaliza texto para búsqueda: minúsculas, sin tildes ni signos. */
export function norm(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function roman(n: number) { return ['I', 'II', 'III', 'IV', 'V'][n] ?? String(n); }
export const levelName: Record<string, string> = { basico: 'Básico', intermedio: 'Intermedio', universitario: 'Universitario' };
