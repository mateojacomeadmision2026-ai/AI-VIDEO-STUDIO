import { FICHAS, GLOSARIO, CATEGORIA_LABEL } from '../content';

export type DeckId = 'todo' | 'glosario' | 'anatomia' | 'segmentos';
export interface Card { id: string; deck: Exclude<DeckId, 'todo'>; front: string; back: string; hint?: string; href?: string }

let DECK: Card[] | null = null;

function firstSentence(s: string): string {
  const m = s.match(/^(.+?[.!?])(\s|$)/);
  return m ? m[1] : s;
}

/** Mazo derivado del contenido: glosario, fichas y segmentos. */
export function buildDeck(): Card[] {
  if (DECK) return DECK;
  const cards: Card[] = [];
  for (const g of GLOSARIO) cards.push({ id: `g:${g.id}`, deck: 'glosario', front: g.termino, back: g.definicion, href: g.ficha ? `#/ficha/${g.ficha}` : undefined });
  for (const f of FICHAS) {
    if (f.categoria === 'segmento') {
      cards.push({ id: `s:${f.id}`, deck: 'segmentos', front: `¿Qué segmento es ${f.codigo} del pulmón ${f.lado}?`, back: f.nombre, hint: f.latin, href: `#/ficha/${f.id}` });
      continue;
    }
    if (f.id.startsWith('bronq-seg-')) continue;
    cards.push({ id: `f:${f.id}`, deck: 'anatomia', front: f.nombre, back: `${firstSentence(f.descripcion)}${f.latin ? ` (${f.latin})` : ''}`, hint: CATEGORIA_LABEL[f.categoria], href: `#/ficha/${f.id}` });
  }
  DECK = cards;
  return cards;
}
