/**
 * Contrato de persistencia de CORPUS 3D.
 *
 * Dos implementaciones:
 *  - SqliteRepository: aplicación de escritorio (Tauri) — SQLite local con migraciones.
 *  - LocalRepository : navegador / pruebas — localStorage con el mismo comportamiento.
 * La interfaz de usuario sólo conoce este contrato.
 */

export interface SrsCard {
  structureId: string;
  ease: number;
  interval: number; // días
  reps: number;
  lapses: number;
  dueAt: number; // epoch ms
  lastAt: number | null;
}

export interface QuizAttempt {
  id: number;
  mode: string;
  scope: QuizScope;
  startedAt: number;
  finishedAt: number | null;
  correct: number;
  total: number;
}

export interface QuizScope {
  systems: string[];
  regions: string[];
  difficulty: number;
  label?: string;
}

export interface QuizAnswerRecord {
  attemptId: number;
  questionId: string;
  kind: string;
  structureId: string | null;
  prompt: string;
  given: string | null;
  expected: string;
  correct: boolean;
  answeredAt: number;
  ms: number | null;
}

export interface Visit {
  structureId: string;
  visitedAt: number;
}

export interface StructureStats {
  structureId: string;
  correct: number;
  wrong: number;
  lastAt: number;
}

export interface ProgressSnapshot {
  format: "corpus3d-progress";
  version: 1;
  exportedAt: string;
  settings: Record<string, unknown>;
  favorites: { structureId: string; createdAt: number }[];
  reviewFlags: { structureId: string; createdAt: number }[];
  notes: { structureId: string; body: string; updatedAt: number }[];
  visits: Visit[];
  srs: SrsCard[];
  attempts: QuizAttempt[];
  answers: QuizAnswerRecord[];
  tours: { tourId: string; step: number; completed: boolean; updatedAt: number }[];
}

export interface Repository {
  readonly kind: "sqlite" | "local";

  getSetting<T>(key: string): Promise<T | undefined>;
  setSetting<T>(key: string, value: T): Promise<void>;

  recordVisit(structureId: string): Promise<void>;
  recentVisits(limit: number): Promise<Visit[]>;
  visitCount(): Promise<number>;

  favorites(): Promise<string[]>;
  setFavorite(structureId: string, on: boolean): Promise<void>;
  reviewFlags(): Promise<string[]>;
  setReviewFlag(structureId: string, on: boolean): Promise<void>;

  getNote(structureId: string): Promise<string>;
  setNote(structureId: string, body: string): Promise<void>;
  allNotes(): Promise<{ structureId: string; body: string; updatedAt: number }[]>;

  startAttempt(mode: string, scope: QuizScope): Promise<number>;
  recordAnswer(a: QuizAnswerRecord): Promise<void>;
  finishAttempt(id: number, correct: number, total: number): Promise<void>;
  attempts(limit: number): Promise<QuizAttempt[]>;
  wrongAnswers(limit: number): Promise<QuizAnswerRecord[]>;
  structureStats(): Promise<StructureStats[]>;

  getSrs(structureId: string): Promise<SrsCard | undefined>;
  putSrs(card: SrsCard): Promise<void>;
  dueSrs(now: number, limit: number): Promise<SrsCard[]>;
  allSrs(): Promise<SrsCard[]>;

  getTour(tourId: string): Promise<{ step: number; completed: boolean } | undefined>;
  setTour(tourId: string, step: number, completed: boolean): Promise<void>;

  exportSnapshot(): Promise<ProgressSnapshot>;
  importSnapshot(s: ProgressSnapshot): Promise<void>;
  resetAll(): Promise<void>;
}

export function validateSnapshot(x: unknown): ProgressSnapshot {
  const s = x as ProgressSnapshot;
  if (!s || s.format !== "corpus3d-progress" || s.version !== 1) {
    throw new Error("El archivo no es una exportación de progreso de CORPUS 3D (versión 1).");
  }
  for (const k of ["favorites", "reviewFlags", "notes", "visits", "srs", "attempts", "answers", "tours"] as const) {
    if (!Array.isArray(s[k])) throw new Error(`Exportación incompleta: falta «${k}».`);
  }
  return s;
}
