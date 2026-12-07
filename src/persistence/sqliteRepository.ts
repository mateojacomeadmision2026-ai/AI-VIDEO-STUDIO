import { invoke } from "@tauri-apps/api/core";
import type {
  ProgressSnapshot,
  QuizAnswerRecord,
  QuizAttempt,
  QuizScope,
  Repository,
  SrsCard,
  StructureStats,
} from "./repository";

type Row = Record<string, unknown>;
type Param = string | number | boolean | null;

const q = (sql: string, params: Param[] = []) => invoke<Row[]>("db_query", { sql, params });
const x = (sql: string, params: Param[] = []) =>
  invoke<{ changes: number; lastInsertId: number }>("db_execute", { sql, params });
const batch = (statements: { sql: string; params: Param[] }[]) => invoke<number>("db_batch", { statements });

const toSrs = (r: Row): SrsCard => ({
  structureId: r.structure_id as string,
  ease: r.ease as number,
  interval: r.interval as number,
  reps: r.reps as number,
  lapses: r.lapses as number,
  dueAt: r.due_at as number,
  lastAt: (r.last_at as number | null) ?? null,
});
const toAttempt = (r: Row): QuizAttempt => ({
  id: r.id as number,
  mode: r.mode as string,
  scope: JSON.parse(r.scope as string) as QuizScope,
  startedAt: r.started_at as number,
  finishedAt: (r.finished_at as number | null) ?? null,
  correct: r.correct as number,
  total: r.total as number,
});
const toAnswer = (r: Row): QuizAnswerRecord => ({
  attemptId: r.attempt_id as number,
  questionId: r.question_id as string,
  kind: r.kind as string,
  structureId: (r.structure_id as string | null) ?? null,
  prompt: r.prompt as string,
  given: (r.given as string | null) ?? null,
  expected: r.expected as string,
  correct: !!r.correct,
  answeredAt: r.answered_at as number,
  ms: (r.ms as number | null) ?? null,
});

/** Persistencia de la aplicación de escritorio: SQLite gestionado por Rust. */
export class SqliteRepository implements Repository {
  readonly kind = "sqlite" as const;

  async getSetting<T>(key: string) {
    const r = await q("SELECT value FROM settings WHERE key = ?1", [key]);
    return r[0] ? (JSON.parse(r[0].value as string) as T) : undefined;
  }
  async setSetting<T>(key: string, value: T) {
    await x(
      "INSERT INTO settings(key, value, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
      [key, JSON.stringify(value), Date.now()],
    );
  }

  async recordVisit(id: string) {
    await x("INSERT INTO visits(structure_id, visited_at) VALUES (?1, ?2)", [id, Date.now()]);
  }
  async recentVisits(limit: number) {
    const r = await q(
      "SELECT structure_id, MAX(visited_at) AS t FROM visits GROUP BY structure_id ORDER BY t DESC LIMIT ?1",
      [limit],
    );
    return r.map((v) => ({ structureId: v.structure_id as string, visitedAt: v.t as number }));
  }
  async visitCount() {
    const r = await q("SELECT COUNT(DISTINCT structure_id) AS n FROM visits");
    return (r[0]?.n as number) ?? 0;
  }

  async favorites() {
    return (await q("SELECT structure_id FROM favorites ORDER BY created_at DESC")).map((r) => r.structure_id as string);
  }
  async setFavorite(id: string, on: boolean) {
    if (on) await x("INSERT OR IGNORE INTO favorites(structure_id, created_at) VALUES (?1, ?2)", [id, Date.now()]);
    else await x("DELETE FROM favorites WHERE structure_id = ?1", [id]);
  }
  async reviewFlags() {
    return (await q("SELECT structure_id FROM review_flags ORDER BY created_at DESC")).map((r) => r.structure_id as string);
  }
  async setReviewFlag(id: string, on: boolean) {
    if (on) await x("INSERT OR IGNORE INTO review_flags(structure_id, created_at) VALUES (?1, ?2)", [id, Date.now()]);
    else await x("DELETE FROM review_flags WHERE structure_id = ?1", [id]);
  }

  async getNote(id: string) {
    const r = await q("SELECT body FROM notes WHERE structure_id = ?1", [id]);
    return (r[0]?.body as string) ?? "";
  }
  async setNote(id: string, body: string) {
    if (body.trim())
      await x(
        "INSERT INTO notes(structure_id, body, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(structure_id) DO UPDATE SET body = excluded.body, updated_at = excluded.updated_at",
        [id, body, Date.now()],
      );
    else await x("DELETE FROM notes WHERE structure_id = ?1", [id]);
  }
  async allNotes() {
    const r = await q("SELECT structure_id, body, updated_at FROM notes ORDER BY updated_at DESC");
    return r.map((n) => ({ structureId: n.structure_id as string, body: n.body as string, updatedAt: n.updated_at as number }));
  }

  async startAttempt(mode: string, scope: QuizScope) {
    const r = await x("INSERT INTO quiz_attempts(mode, scope, started_at) VALUES (?1, ?2, ?3)", [
      mode,
      JSON.stringify(scope),
      Date.now(),
    ]);
    return r.lastInsertId;
  }
  async recordAnswer(a: QuizAnswerRecord) {
    await x(
      "INSERT INTO quiz_answers(attempt_id, question_id, kind, structure_id, prompt, given, expected, correct, answered_at, ms) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",
      [a.attemptId, a.questionId, a.kind, a.structureId, a.prompt, a.given, a.expected, a.correct ? 1 : 0, a.answeredAt, a.ms],
    );
  }
  async finishAttempt(id: number, correct: number, total: number) {
    await x("UPDATE quiz_attempts SET finished_at = ?1, correct = ?2, total = ?3 WHERE id = ?4", [Date.now(), correct, total, id]);
  }
  async attempts(limit: number) {
    return (await q("SELECT * FROM quiz_attempts ORDER BY started_at DESC LIMIT ?1", [limit])).map(toAttempt);
  }
  async wrongAnswers(limit: number) {
    return (await q("SELECT * FROM quiz_answers WHERE correct = 0 ORDER BY answered_at DESC LIMIT ?1", [limit])).map(toAnswer);
  }
  async structureStats(): Promise<StructureStats[]> {
    const r = await q(
      "SELECT structure_id, SUM(correct) AS c, SUM(1 - correct) AS w, MAX(answered_at) AS t FROM quiz_answers WHERE structure_id IS NOT NULL GROUP BY structure_id",
    );
    return r.map((s) => ({ structureId: s.structure_id as string, correct: s.c as number, wrong: s.w as number, lastAt: s.t as number }));
  }

  async getSrs(id: string) {
    const r = await q("SELECT * FROM srs_cards WHERE structure_id = ?1", [id]);
    return r[0] ? toSrs(r[0]) : undefined;
  }
  async putSrs(c: SrsCard) {
    await x(
      "INSERT INTO srs_cards(structure_id, ease, interval, reps, lapses, due_at, last_at) VALUES (?1,?2,?3,?4,?5,?6,?7) ON CONFLICT(structure_id) DO UPDATE SET ease=excluded.ease, interval=excluded.interval, reps=excluded.reps, lapses=excluded.lapses, due_at=excluded.due_at, last_at=excluded.last_at",
      [c.structureId, c.ease, c.interval, c.reps, c.lapses, c.dueAt, c.lastAt],
    );
  }
  async dueSrs(now: number, limit: number) {
    return (await q("SELECT * FROM srs_cards WHERE due_at <= ?1 ORDER BY due_at LIMIT ?2", [now, limit])).map(toSrs);
  }
  async allSrs() {
    return (await q("SELECT * FROM srs_cards")).map(toSrs);
  }

  async getTour(id: string) {
    const r = await q("SELECT step, completed FROM tour_progress WHERE tour_id = ?1", [id]);
    return r[0] ? { step: r[0].step as number, completed: !!r[0].completed } : undefined;
  }
  async setTour(id: string, step: number, completed: boolean) {
    await x(
      "INSERT INTO tour_progress(tour_id, step, completed, updated_at) VALUES (?1,?2,?3,?4) ON CONFLICT(tour_id) DO UPDATE SET step=excluded.step, completed=excluded.completed, updated_at=excluded.updated_at",
      [id, step, completed ? 1 : 0, Date.now()],
    );
  }

  async exportSnapshot(): Promise<ProgressSnapshot> {
    const settings: Record<string, unknown> = {};
    for (const r of await q("SELECT key, value FROM settings")) settings[r.key as string] = JSON.parse(r.value as string);
    const ids = (rows: Row[]) => rows.map((r) => ({ structureId: r.structure_id as string, createdAt: r.created_at as number }));
    return {
      format: "corpus3d-progress",
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      favorites: ids(await q("SELECT * FROM favorites")),
      reviewFlags: ids(await q("SELECT * FROM review_flags")),
      notes: await this.allNotes(),
      visits: (await q("SELECT structure_id, visited_at FROM visits ORDER BY visited_at")).map((v) => ({
        structureId: v.structure_id as string,
        visitedAt: v.visited_at as number,
      })),
      srs: await this.allSrs(),
      attempts: (await q("SELECT * FROM quiz_attempts ORDER BY id")).map(toAttempt),
      answers: (await q("SELECT * FROM quiz_answers ORDER BY id")).map(toAnswer),
      tours: (await q("SELECT * FROM tour_progress")).map((t) => ({
        tourId: t.tour_id as string,
        step: t.step as number,
        completed: !!t.completed,
        updatedAt: t.updated_at as number,
      })),
    };
  }

  async importSnapshot(s: ProgressSnapshot) {
    const st: { sql: string; params: Param[] }[] = [];
    for (const t of ["quiz_answers", "quiz_attempts", "favorites", "review_flags", "notes", "visits", "srs_cards", "tour_progress", "settings"])
      st.push({ sql: `DELETE FROM ${t}`, params: [] });
    for (const [k, v] of Object.entries(s.settings))
      st.push({ sql: "INSERT INTO settings(key, value, updated_at) VALUES (?1,?2,?3)", params: [k, JSON.stringify(v), Date.now()] });
    for (const f of s.favorites) st.push({ sql: "INSERT INTO favorites VALUES (?1,?2)", params: [f.structureId, f.createdAt] });
    for (const f of s.reviewFlags) st.push({ sql: "INSERT INTO review_flags VALUES (?1,?2)", params: [f.structureId, f.createdAt] });
    for (const n of s.notes) st.push({ sql: "INSERT INTO notes VALUES (?1,?2,?3)", params: [n.structureId, n.body, n.updatedAt] });
    for (const v of s.visits) st.push({ sql: "INSERT INTO visits(structure_id, visited_at) VALUES (?1,?2)", params: [v.structureId, v.visitedAt] });
    for (const c of s.srs)
      st.push({
        sql: "INSERT INTO srs_cards VALUES (?1,?2,?3,?4,?5,?6,?7)",
        params: [c.structureId, c.ease, c.interval, c.reps, c.lapses, c.dueAt, c.lastAt],
      });
    for (const a of s.attempts)
      st.push({
        sql: "INSERT INTO quiz_attempts(id, mode, scope, started_at, finished_at, correct, total) VALUES (?1,?2,?3,?4,?5,?6,?7)",
        params: [a.id, a.mode, JSON.stringify(a.scope), a.startedAt, a.finishedAt, a.correct, a.total],
      });
    for (const a of s.answers)
      st.push({
        sql: "INSERT INTO quiz_answers(attempt_id, question_id, kind, structure_id, prompt, given, expected, correct, answered_at, ms) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)",
        params: [a.attemptId, a.questionId, a.kind, a.structureId, a.prompt, a.given, a.expected, a.correct ? 1 : 0, a.answeredAt, a.ms],
      });
    for (const t of s.tours)
      st.push({ sql: "INSERT INTO tour_progress VALUES (?1,?2,?3,?4)", params: [t.tourId, t.step, t.completed ? 1 : 0, t.updatedAt] });
    await batch(st); // transacción única: todo o nada
  }

  async resetAll() {
    await batch(
      ["quiz_answers", "quiz_attempts", "favorites", "review_flags", "notes", "visits", "srs_cards", "tour_progress", "settings"].map((t) => ({
        sql: `DELETE FROM ${t}`,
        params: [],
      })),
    );
  }
}

export interface DbInfo {
  path: string;
  dataDir: string;
  schemaVersion: number;
  sizeBytes: number;
  appVersion: string;
}
export const nativeDbInfo = () => invoke<DbInfo>("db_info");
export const nativeBackup = () => invoke<string>("backup_create");
export const nativeBackupList = () => invoke<{ name: string; path: string; sizeBytes: number }[]>("backup_list");
export const nativeExportText = (fileName: string, contents: string) => invoke<string>("export_text_file", { fileName, contents });
export const nativeSaveScreenshot = (fileName: string, data: string) => invoke<string>("save_screenshot", { fileName, data });
