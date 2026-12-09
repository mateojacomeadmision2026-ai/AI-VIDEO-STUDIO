export type QualityLevel = 'low' | 'medium' | 'high';

export interface Preferences {
  quality: QualityLevel;
  antialias: boolean;
  showLabels: boolean;
  reducedMotion: boolean;
  handedness: 'right' | 'left';
}

export type QuizSource = 'question-bank' | 'organ-id-3d' | 'instrument-id' | 'organ-card';

export interface QuizResult {
  id: string;
  source: QuizSource;
  topic: string;
  correct: number;
  total: number;
  date: string; // ISO
}

export type PracticeKind = 'suture' | 'trajectory' | 'precision';

export interface PracticeMetrics {
  durationMs: number;
  /** Media de desviación respecto a los objetivos virtuales (cm de simulación). */
  meanDeviationCm: number;
  attempts: number;
  unwantedContacts: number;
  /** 0-100, precisión del movimiento dentro de la simulación. */
  precision: number;
  stepsCompleted: number;
  stepsTotal: number;
  errors: string[];
  score: number;
}

export interface ReplaySample {
  t: number;
  x: number;
  z: number;
  down: boolean;
}

export interface PracticeSession {
  id: string;
  kind: PracticeKind;
  date: string;
  metrics: PracticeMetrics;
  replay?: ReplaySample[];
}

export interface ChallengeResult {
  id: string;
  challengeId: string;
  score: number;
  maxScore: number;
  date: string;
  decisions: { stepId: string; optionId: string; points: number }[];
}

export interface ProgressData {
  schemaVersion: 1;
  lessonsCompleted: string[];
  quizResults: QuizResult[];
  practiceSessions: PracticeSession[];
  challengeResults: ChallengeResult[];
  achievements: string[];
  exploredOrgans: string[];
  exploredInstruments: string[];
}

export interface ExportFile {
  app: 'surgeon-x';
  exportedAt: string;
  progress: ProgressData;
  preferences: Preferences;
}
