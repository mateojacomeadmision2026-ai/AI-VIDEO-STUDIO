/** Repetición espaciada (variante de SM-2). Calificaciones: 0 otra vez, 1 difícil, 2 bien, 3 fácil. */
export interface SrsState { ef: number; interval: number; reps: number; due: number; lapses: number; last?: number }
export const DAY = 86_400_000;

export function newCard(now = Date.now()): SrsState { return { ef: 2.5, interval: 0, reps: 0, due: now, lapses: 0 }; }

export function review(s: SrsState, grade: 0 | 1 | 2 | 3, now = Date.now()): SrsState {
  const q = [1, 3, 4, 5][grade]; // equivalencia con la escala 0–5 de SM-2
  let { ef, interval, reps, lapses } = s;
  if (grade === 0) {
    reps = 0; lapses += 1; interval = 0;
    return { ef: Math.max(1.3, ef - 0.2), interval, reps, lapses, due: now + 10 * 60_000, last: now };
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  reps += 1;
  if (reps === 1) interval = grade === 3 ? 3 : 1;
  else if (reps === 2) interval = grade === 1 ? 3 : 6;
  else interval = Math.round(interval * (grade === 1 ? 1.2 : ef) * (grade === 3 ? 1.3 : 1));
  interval = Math.max(1, interval);
  return { ef, interval, reps, lapses, due: now + interval * DAY, last: now };
}

export function isDue(s: SrsState | undefined, now = Date.now()) { return !s || s.due <= now; }
