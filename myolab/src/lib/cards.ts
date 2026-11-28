import { muscles, glossary, nerveById, movementLabel } from '../data';
import type { Muscle } from '../data/types';

export interface Card { id: string; deck: string; front: string; back: string; href?: string }

export function nerveText(m: Muscle) {
  return m.n.map((id) => nerveById.get(id)?.es ?? id).join(' + ');
}
export function actionText(m: Muscle) {
  const a = m.a1.map(movementLabel);
  return (a.length ? a : m.aText).join('; ');
}

/** Genera tarjetas a partir de las fichas (no hay contenido inventado: todo sale de los datos). */
export function allCards(): Card[] {
  const out: Card[] = [];
  for (const m of muscles) {
    out.push({ id: `m:${m.id}:nervio`, deck: m.region, front: `Inervación del ${m.es.toLowerCase()}`, back: nerveText(m) + (m.nNote ? ` — ${m.nNote}` : ''), href: `/musculo/${m.id}` });
    out.push({ id: `m:${m.id}:accion`, deck: m.region, front: `Acción principal del ${m.es.toLowerCase()}`, back: actionText(m), href: `/musculo/${m.id}` });
    out.push({ id: `m:${m.id}:oi`, deck: m.region, front: `Origen e inserción del ${m.es.toLowerCase()}`, back: `Origen: ${m.o}. Inserción: ${m.i}.`, href: `/musculo/${m.id}` });
  }
  for (const g of glossary) out.push({ id: `g:${g.id}`, deck: 'glosario', front: g.term, back: g.def, href: `/glosario?t=${g.id}` });
  return out;
}
