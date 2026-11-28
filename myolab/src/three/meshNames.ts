import { muscles } from '../data';
import { norm } from '../lib/text';

export type Side = 'izquierdo' | 'derecho' | null;

/** Extrae lado y nombre base de nombres de malla habituales (p. ej. «Musculus biceps brachii.l», «Biceps_brachii_R»). */
export function parseMeshName(raw: string): { base: string; side: Side } {
  let s = raw.trim();
  let side: Side = null;
  const m = s.match(/(?:[._\s-](l|r|left|right|izq|izquierdo|der|derecho|sin|dex|sinister|dexter))$/i) || s.match(/\((left|right|l|r)\)$/i);
  if (m) {
    const t = m[1].toLowerCase();
    side = ['l', 'left', 'izq', 'izquierdo', 'sin', 'sinister'].includes(t) ? 'izquierdo' : 'derecho';
    s = s.slice(0, m.index).trim();
  }
  s = s.replace(/[._]\d{3}$/, '').replace(/_/g, ' ');
  return { base: s, side };
}

const index = muscles.map((m) => ({ m, keys: [m.la, m.es].map((k) => norm(k.replace(/^musculus\s+|^musculi\s+/i, ''))) }));

export function matchMuscle(raw: string) {
  const { base, side } = parseMeshName(raw);
  const n = norm(base.replace(/^musculus\s+|^musculi\s+|^m\s+/i, ''));
  if (!n) return { muscle: undefined, side };
  const exact = index.find((x) => x.keys.includes(n));
  if (exact) return { muscle: exact.m, side };
  const partial = index.find((x) => x.keys.some((k) => k.length > 5 && n.startsWith(k + " ")));
  return { muscle: partial?.m, side };
}
