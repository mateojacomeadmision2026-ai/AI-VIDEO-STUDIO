/**
 * Repetición espaciada (variante del algoritmo SM-2 de P. Woźniak, SuperMemo).
 *
 * Calidad de la respuesta (0–5):
 *   5 = correcta y rápida · 4 = correcta · 3 = correcta con dificultad
 *   2 = incorrecta pero cercana (p. ej. lado contrario) · 1 = incorrecta
 */
import type { SrsCard } from "@/persistence/repository";

export const DAY = 86_400_000;
/** Un fallo vuelve a programarse a los 10 minutos (repaso en la misma sesión o la siguiente). */
export const RELEARN_DELAY = 10 * 60_000;

export function newCard(structureId: string, now: number): SrsCard {
  return { structureId, ease: 2.5, interval: 0, reps: 0, lapses: 0, dueAt: now, lastAt: null };
}

export function review(card: SrsCard | undefined, structureId: string, quality: number, now: number): SrsCard {
  const c = card ? { ...card } : newCard(structureId, now);
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  c.ease = Math.max(1.3, c.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (q < 3) {
    c.reps = 0;
    c.interval = 0;
    c.lapses += 1;
    c.dueAt = now + RELEARN_DELAY;
  } else {
    c.reps += 1;
    c.interval = c.reps === 1 ? 1 : c.reps === 2 ? 6 : Math.round(Math.max(1, c.interval) * c.ease);
    c.dueAt = now + c.interval * DAY;
  }
  c.lastAt = now;
  return c;
}

/** Convierte el resultado de una pregunta en calidad SM-2. */
export function qualityFor(correct: boolean, ms: number | null, nearMiss = false): number {
  if (!correct) return nearMiss ? 2 : 1;
  if (ms !== null && ms < 6000) return 5;
  if (ms !== null && ms > 20000) return 3;
  return 4;
}

/** Nivel de dominio para mostrar en el progreso. */
export function masteryLabel(c: SrsCard): "nuevo" | "aprendiendo" | "consolidando" | "dominado" {
  if (c.reps === 0) return c.lapses ? "aprendiendo" : "nuevo";
  if (c.interval < 7) return "aprendiendo";
  if (c.interval < 21) return "consolidando";
  return "dominado";
}
