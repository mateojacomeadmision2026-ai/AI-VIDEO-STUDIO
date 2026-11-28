/**
 * Repetición espaciada (variante del algoritmo SM-2).
 * Calificaciones: 0 = otra vez, 3 = difícil, 4 = bien, 5 = fácil.
 */
export interface CardState {
  ease: number; // factor de facilidad (≥ 1,3)
  interval: number; // días
  reps: number; // repeticiones correctas consecutivas
  due: number; // epoch ms
  lapses: number;
  last?: number;
}

export type Grade = 0 | 3 | 4 | 5;
export const DAY = 86_400_000;

export function newCard(now = Date.now()): CardState {
  return { ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 };
}

export function review(card: CardState, grade: Grade, now = Date.now()): CardState {
  let { ease, interval, reps, lapses } = card;
  if (grade < 3) {
    reps = 0;
    interval = 0; // se vuelve a mostrar en esta sesión (10 min)
    lapses += 1;
    ease = Math.max(1.3, ease - 0.2);
    return { ease, interval, reps, lapses, due: now + 10 * 60_000, last: now };
  }
  reps += 1;
  if (reps === 1) interval = grade === 5 ? 3 : 1;
  else if (reps === 2) interval = grade === 3 ? 3 : 6;
  else interval = Math.round(interval * ease * (grade === 3 ? 0.8 : grade === 5 ? 1.3 : 1));
  ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  return { ease: +ease.toFixed(3), interval, reps, lapses, due: now + interval * DAY, last: now };
}

export function isDue(card: CardState | undefined, now = Date.now()): boolean {
  return !card || card.due <= now;
}

export function formatInterval(days: number): string {
  if (days <= 0) return '10 min';
  if (days === 1) return '1 día';
  if (days < 30) return `${days} días`;
  const m = Math.round(days / 30);
  return m === 1 ? '1 mes' : `${m} meses`;
}
