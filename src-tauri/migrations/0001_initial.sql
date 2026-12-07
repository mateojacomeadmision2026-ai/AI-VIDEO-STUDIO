-- CORPUS 3D — esquema inicial (versión 1)
-- Todas las tablas usan identificadores estables de estructura (FMAxxxx / BPxx).

CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,           -- JSON
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS visits (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  structure_id TEXT NOT NULL,
  visited_at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_visits_structure ON visits(structure_id);
CREATE INDEX IF NOT EXISTS idx_visits_time ON visits(visited_at);

CREATE TABLE IF NOT EXISTS favorites (
  structure_id TEXT PRIMARY KEY,
  created_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  structure_id TEXT PRIMARY KEY,
  body         TEXT NOT NULL,
  updated_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS review_flags (      -- "pendientes de repasar"
  structure_id TEXT PRIMARY KEY,
  created_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  mode        TEXT NOT NULL,            -- mcq | truefalse | identify3d | mixed | srs
  scope       TEXT NOT NULL,            -- JSON: { systems, regions, difficulty }
  started_at  INTEGER NOT NULL,
  finished_at INTEGER,
  correct     INTEGER NOT NULL DEFAULT 0,
  total       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quiz_answers (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id   INTEGER NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  question_id  TEXT NOT NULL,
  kind         TEXT NOT NULL,
  structure_id TEXT,
  prompt       TEXT NOT NULL,
  given        TEXT,
  expected     TEXT NOT NULL,
  correct      INTEGER NOT NULL,
  answered_at  INTEGER NOT NULL,
  ms           INTEGER
);
CREATE INDEX IF NOT EXISTS idx_answers_structure ON quiz_answers(structure_id);
CREATE INDEX IF NOT EXISTS idx_answers_attempt ON quiz_answers(attempt_id);

CREATE TABLE IF NOT EXISTS srs_cards (           -- repetición espaciada (SM-2)
  structure_id TEXT PRIMARY KEY,
  ease         REAL NOT NULL DEFAULT 2.5,
  interval     INTEGER NOT NULL DEFAULT 0,     -- días
  reps         INTEGER NOT NULL DEFAULT 0,
  lapses       INTEGER NOT NULL DEFAULT 0,
  due_at       INTEGER NOT NULL,
  last_at      INTEGER
);
CREATE INDEX IF NOT EXISTS idx_srs_due ON srs_cards(due_at);

CREATE TABLE IF NOT EXISTS study_sessions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  kind       TEXT NOT NULL,                   -- atlas | quiz | tour | srs
  ref        TEXT,
  started_at INTEGER NOT NULL,
  ended_at   INTEGER
);

CREATE TABLE IF NOT EXISTS tour_progress (
  tour_id     TEXT PRIMARY KEY,
  step        INTEGER NOT NULL,
  completed   INTEGER NOT NULL DEFAULT 0,
  updated_at  INTEGER NOT NULL
);
