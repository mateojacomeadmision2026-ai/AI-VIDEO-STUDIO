import type { SrsCard } from './types';

/** Intervalos del sistema Leitner (en días) por caja 1–5. */
export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const;
const DAY = 24 * 60 * 60 * 1000;

export function reviewCard(card: SrsCard | undefined, qid: string, correct: boolean, now = Date.now()): SrsCard {
  const box = correct ? Math.min(5, (card?.box ?? 0) + 1) : 1;
  const days = BOX_INTERVAL_DAYS[box] ?? 1;
  return { qid, box, due: now + days * DAY, lastReviewed: now };
}

export function dueCards(cards: SrsCard[], now = Date.now()): SrsCard[] {
  return cards.filter((c) => c.due <= now).sort((a, b) => a.box - b.box || a.due - b.due);
}
