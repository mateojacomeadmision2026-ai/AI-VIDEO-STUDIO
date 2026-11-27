// Repetición espaciada: variante del algoritmo SM-2 (SuperMemo 2).
export interface SrsState {
  id: string;
  ease: number; // factor de facilidad (≥ 1.3)
  interval: number; // días
  reps: number; // repeticiones correctas seguidas
  due: number; // timestamp (ms)
  lapses: number;
  last?: number;
}

/** Calificación: 0 = otra vez, 1 = difícil, 2 = bien, 3 = fácil. */
export type Grade = 0 | 1 | 2 | 3;

const DAY = 24 * 60 * 60 * 1000;

export function newState(id: string, now = Date.now()): SrsState {
  return { id, ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 };
}

export function review(s: SrsState, grade: Grade, now = Date.now()): SrsState {
  // Mapea a la escala de calidad SM-2 (0–5).
  const q = [1, 3, 4, 5][grade];
  let { ease, interval, reps, lapses } = s;
  if (q < 3) {
    reps = 0;
    lapses += 1;
    interval = 0; // se repite en esta sesión (10 min)
  } else {
    reps += 1;
    if (reps === 1) interval = grade === 3 ? 3 : 1;
    else if (reps === 2) interval = grade === 3 ? 7 : 6;
    else interval = Math.round(interval * ease * (grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1));
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const due = interval === 0 ? now + 10 * 60 * 1000 : now + interval * DAY;
  return { id: s.id, ease: Math.round(ease * 100) / 100, interval, reps, due, lapses, last: now };
}

export function isDue(s: SrsState | undefined, now = Date.now()): boolean {
  return !s || s.due <= now;
}

/** Ordena: primero vencidas (más antiguas), después nuevas. */
export function dueQueue<T extends { id: string }>(cards: T[], states: Map<string, SrsState>, now = Date.now(), newLimit = 20): T[] {
  const due: { c: T; d: number }[] = [];
  const fresh: T[] = [];
  for (const c of cards) {
    const s = states.get(c.id);
    if (!s) fresh.push(c);
    else if (s.due <= now) due.push({ c, d: s.due });
  }
  due.sort((a, b) => a.d - b.d);
  return [...due.map((x) => x.c), ...fresh.slice(0, newLimit)];
}
