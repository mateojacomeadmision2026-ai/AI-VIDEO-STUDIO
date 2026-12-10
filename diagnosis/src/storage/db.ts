import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { SessionState } from '@/engine/types';
import type { CaseMode, CaseResult, QuizAttempt, SrsCard } from '@/progress/types';

/**
 * Persistencia local (IndexedDB). Nada sale del dispositivo: no hay cuentas ni servidores.
 */
export interface SavedSession {
  caseId: string;
  mode: CaseMode;
  state: SessionState;
  realStartedAt: number;
  updatedAt: number;
}

interface DiagnosisDB extends DBSchema {
  results: { key: string; value: CaseResult; indexes: { byCase: string } };
  quiz: { key: string; value: QuizAttempt };
  srs: { key: string; value: SrsCard };
  sessions: { key: string; value: SavedSession };
}

export const DB_NAME = 'project-diagnosis';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<DiagnosisDB>> | null = null;

export function db(): Promise<IDBPDatabase<DiagnosisDB>> {
  dbPromise ??= openDB<DiagnosisDB>(DB_NAME, DB_VERSION, {
    upgrade(d) {
      const r = d.createObjectStore('results', { keyPath: 'id' });
      r.createIndex('byCase', 'caseId');
      d.createObjectStore('quiz', { keyPath: 'id' });
      d.createObjectStore('srs', { keyPath: 'qid' });
      d.createObjectStore('sessions', { keyPath: 'caseId' });
    },
  });
  return dbPromise;
}

/** Solo para pruebas: cierra y olvida la conexión. */
export async function resetDbConnection(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

export const storage = {
  async allResults() { return (await db()).getAll('results'); },
  async addResult(r: CaseResult) { await (await db()).put('results', r); },
  async allQuiz() { return (await db()).getAll('quiz'); },
  async addQuiz(q: QuizAttempt) { await (await db()).put('quiz', q); },
  async allSrs() { return (await db()).getAll('srs'); },
  async putSrs(c: SrsCard) { await (await db()).put('srs', c); },
  async getSession(caseId: string) { return (await db()).get('sessions', caseId); },
  async allSessions() { return (await db()).getAll('sessions'); },
  async putSession(s: SavedSession) { await (await db()).put('sessions', s); },
  async deleteSession(caseId: string) { await (await db()).delete('sessions', caseId); },
  async clearAll() {
    const d = await db();
    const tx = d.transaction(['results', 'quiz', 'srs', 'sessions'], 'readwrite');
    await Promise.all([tx.objectStore('results').clear(), tx.objectStore('quiz').clear(), tx.objectStore('srs').clear(), tx.objectStore('sessions').clear(), tx.done]);
  },
};

export interface ExportBundle {
  app: 'project-diagnosis';
  version: 1;
  exportedAt: string;
  results: CaseResult[];
  quiz: QuizAttempt[];
  srs: SrsCard[];
}

export async function exportAll(): Promise<ExportBundle> {
  const [results, quiz, srs] = await Promise.all([storage.allResults(), storage.allQuiz(), storage.allSrs()]);
  return { app: 'project-diagnosis', version: 1, exportedAt: new Date().toISOString(), results, quiz, srs };
}

/** Valida estructuralmente un archivo exportado antes de importarlo. */
export function parseBundle(raw: unknown): ExportBundle {
  if (!raw || typeof raw !== 'object') throw new Error('El archivo no contiene un objeto JSON.');
  const b = raw as Partial<ExportBundle>;
  if (b.app !== 'project-diagnosis') throw new Error('El archivo no es una exportación de PROJECT DIAGNOSIS.');
  if (b.version !== 1) throw new Error('Versión de exportación no compatible.');
  if (!Array.isArray(b.results) || !Array.isArray(b.quiz) || !Array.isArray(b.srs)) throw new Error('Faltan secciones en el archivo.');
  for (const r of b.results) {
    if (typeof r?.id !== 'string' || typeof r.caseId !== 'string' || typeof r.total !== 'number') throw new Error('Hay resultados con formato no válido.');
  }
  return b as ExportBundle;
}

export async function importBundle(b: ExportBundle): Promise<void> {
  const d = await db();
  const tx = d.transaction(['results', 'quiz', 'srs'], 'readwrite');
  await Promise.all([
    ...b.results.map((r) => tx.objectStore('results').put(r)),
    ...b.quiz.map((q) => tx.objectStore('quiz').put(q)),
    ...b.srs.map((c) => tx.objectStore('srs').put(c)),
    tx.done,
  ]);
}
