import type {
  ChallengeResult, ExportFile, PracticeSession, Preferences, ProgressData, QuizResult, ReplaySample,
} from '@/types/progress';

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export const defaultPreferences: Preferences = {
  quality: 'medium',
  antialias: true,
  showLabels: true,
  reducedMotion: false,
  handedness: 'right',
};

export const emptyProgress = (): ProgressData => ({
  schemaVersion: 1,
  lessonsCompleted: [],
  quizResults: [],
  practiceSessions: [],
  challengeResults: [],
  achievements: [],
  exploredOrgans: [],
  exploredInstruments: [],
});

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length <= max;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const isIso = (v: unknown): v is string => isStr(v, 40) && !Number.isNaN(Date.parse(v));
const strArr = (v: unknown, maxLen = 2000): v is string[] =>
  Array.isArray(v) && v.length <= maxLen && v.every((s) => isStr(s));

export class ValidationError extends Error {
  constructor(public readonly path: string, message: string) {
    super(`${path}: ${message}`);
    this.name = 'ValidationError';
  }
}

function req(cond: boolean, path: string, msg: string): asserts cond {
  if (!cond) throw new ValidationError(path, msg);
}

function validateQuiz(v: unknown, p: string): QuizResult {
  req(isObj(v), p, 'debe ser un objeto');
  req(isStr(v.id), `${p}.id`, 'texto requerido');
  req(['question-bank', 'organ-id-3d', 'instrument-id', 'organ-card'].includes(v.source as string), `${p}.source`, 'origen no válido');
  req(isStr(v.topic), `${p}.topic`, 'texto requerido');
  req(isNum(v.correct) && v.correct >= 0, `${p}.correct`, 'número ≥ 0');
  req(isNum(v.total) && v.total >= 1 && v.total >= (v.correct as number), `${p}.total`, 'total no válido');
  req(isIso(v.date), `${p}.date`, 'fecha ISO requerida');
  return { id: v.id, source: v.source as QuizResult['source'], topic: v.topic, correct: v.correct, total: v.total, date: v.date };
}

function validateReplay(v: unknown, p: string): ReplaySample[] {
  req(Array.isArray(v) && v.length <= 20000, p, 'lista de muestras no válida');
  return v.map((s, i) => {
    req(isObj(s) && isNum(s.t) && isNum(s.x) && isNum(s.z) && isBool(s.down), `${p}[${i}]`, 'muestra no válida');
    return { t: s.t as number, x: s.x as number, z: s.z as number, down: s.down as boolean };
  });
}

function validatePractice(v: unknown, p: string): PracticeSession {
  req(isObj(v), p, 'debe ser un objeto');
  req(isStr(v.id), `${p}.id`, 'texto requerido');
  req(['suture', 'trajectory', 'precision'].includes(v.kind as string), `${p}.kind`, 'tipo no válido');
  req(isIso(v.date), `${p}.date`, 'fecha ISO requerida');
  const m = v.metrics;
  req(isObj(m), `${p}.metrics`, 'métricas requeridas');
  for (const k of ['durationMs', 'meanDeviationCm', 'attempts', 'unwantedContacts', 'precision', 'stepsCompleted', 'stepsTotal', 'score'] as const) {
    req(isNum(m[k]) && (m[k] as number) >= 0, `${p}.metrics.${k}`, 'número ≥ 0');
  }
  req(strArr(m.errors, 500), `${p}.metrics.errors`, 'lista de textos');
  const out: PracticeSession = {
    id: v.id,
    kind: v.kind as PracticeSession['kind'],
    date: v.date,
    metrics: {
      durationMs: m.durationMs as number,
      meanDeviationCm: m.meanDeviationCm as number,
      attempts: m.attempts as number,
      unwantedContacts: m.unwantedContacts as number,
      precision: m.precision as number,
      stepsCompleted: m.stepsCompleted as number,
      stepsTotal: m.stepsTotal as number,
      errors: m.errors as string[],
      score: m.score as number,
    },
  };
  if (v.replay !== undefined) out.replay = validateReplay(v.replay, `${p}.replay`);
  return out;
}

function validateChallenge(v: unknown, p: string): ChallengeResult {
  req(isObj(v), p, 'debe ser un objeto');
  req(isStr(v.id) && isStr(v.challengeId), `${p}.id`, 'identificadores requeridos');
  req(isNum(v.score) && isNum(v.maxScore) && v.maxScore >= 0, `${p}.score`, 'puntuación no válida');
  req(isIso(v.date), `${p}.date`, 'fecha ISO requerida');
  req(Array.isArray(v.decisions) && v.decisions.length <= 100, `${p}.decisions`, 'lista requerida');
  const decisions = (v.decisions as unknown[]).map((d, i) => {
    req(isObj(d) && isStr(d.stepId) && isStr(d.optionId) && isNum(d.points), `${p}.decisions[${i}]`, 'decisión no válida');
    return { stepId: d.stepId as string, optionId: d.optionId as string, points: d.points as number };
  });
  return { id: v.id, challengeId: v.challengeId, score: v.score, maxScore: v.maxScore, date: v.date, decisions };
}

export function validateProgress(v: unknown, p = 'progress'): ProgressData {
  req(isObj(v), p, 'debe ser un objeto');
  req(v.schemaVersion === 1, `${p}.schemaVersion`, 'versión de esquema no compatible');
  for (const k of ['lessonsCompleted', 'achievements', 'exploredOrgans', 'exploredInstruments'] as const) {
    req(strArr(v[k]), `${p}.${k}`, 'lista de textos requerida');
  }
  req(Array.isArray(v.quizResults) && v.quizResults.length <= 5000, `${p}.quizResults`, 'lista requerida');
  req(Array.isArray(v.practiceSessions) && v.practiceSessions.length <= 2000, `${p}.practiceSessions`, 'lista requerida');
  req(Array.isArray(v.challengeResults) && v.challengeResults.length <= 2000, `${p}.challengeResults`, 'lista requerida');
  return {
    schemaVersion: 1,
    lessonsCompleted: [...new Set(v.lessonsCompleted as string[])],
    achievements: [...new Set(v.achievements as string[])],
    exploredOrgans: [...new Set(v.exploredOrgans as string[])],
    exploredInstruments: [...new Set(v.exploredInstruments as string[])],
    quizResults: (v.quizResults as unknown[]).map((q, i) => validateQuiz(q, `${p}.quizResults[${i}]`)),
    practiceSessions: (v.practiceSessions as unknown[]).map((s, i) => validatePractice(s, `${p}.practiceSessions[${i}]`)),
    challengeResults: (v.challengeResults as unknown[]).map((c, i) => validateChallenge(c, `${p}.challengeResults[${i}]`)),
  };
}

export function validatePreferences(v: unknown, p = 'preferences'): Preferences {
  req(isObj(v), p, 'debe ser un objeto');
  req(['low', 'medium', 'high'].includes(v.quality as string), `${p}.quality`, 'calidad no válida');
  req(isBool(v.antialias) && isBool(v.showLabels) && isBool(v.reducedMotion), p, 'valores booleanos requeridos');
  req(v.handedness === 'right' || v.handedness === 'left', `${p}.handedness`, 'lateralidad no válida');
  return {
    quality: v.quality as Preferences['quality'],
    antialias: v.antialias,
    showLabels: v.showLabels,
    reducedMotion: v.reducedMotion,
    handedness: v.handedness,
  };
}

export function parseExportFile(text: string): ExportFile {
  if (text.length > MAX_IMPORT_BYTES) throw new ValidationError('archivo', 'supera el tamaño máximo (5 MB)');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ValidationError('archivo', 'no es un JSON válido');
  }
  req(isObj(raw), 'archivo', 'estructura no válida');
  req(raw.app === 'surgeon-x', 'archivo.app', 'el archivo no pertenece a SURGEON X');
  req(isIso(raw.exportedAt), 'archivo.exportedAt', 'fecha de exportación no válida');
  return {
    app: 'surgeon-x',
    exportedAt: raw.exportedAt,
    progress: validateProgress(raw.progress),
    preferences: validatePreferences(raw.preferences),
  };
}

export function buildExportFile(progress: ProgressData, preferences: Preferences, now = new Date()): ExportFile {
  return { app: 'surgeon-x', exportedAt: now.toISOString(), progress, preferences };
}
