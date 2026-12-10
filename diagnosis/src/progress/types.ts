import type { CaseEvaluation, ScoreBreakdown, SpecialtyId } from '@/engine/types';

export type CaseMode = 'aprendizaje' | 'libre' | 'historia' | 'investigador';
export type QuizMode = 'practica' | 'contrarreloj' | 'examen' | 'repaso';

/** Resultado de un caso terminado, tal como se guarda en el dispositivo. */
export interface CaseResult {
  id: string;
  caseId: string;
  specialty: SpecialtyId;
  difficulty: number;
  mode: CaseMode;
  total: number;
  breakdown: ScoreBreakdown;
  grade: CaseEvaluation['grade'];
  diagnosisCorrect: boolean;
  diagnosisPartial: boolean;
  safetyIssues: number;
  xp: number;
  submittedDx: string;
  correctDx: string;
  confidence: 'alta' | 'moderada' | 'baja';
  testsOrdered: number;
  unnecessaryTests: number;
  resourcesUsed: number;
  simulatedMinutes: number;
  realSeconds: number;
  missedEssentialActions: string[];
  harmfulActions: string[];
  emergencyOutcome?: 'en-curso' | 'estabilizado' | 'deterioro';
  finishedAt: number;
}

export interface QuizAttempt {
  id: string;
  qid: string;
  lesson: string;
  correct: boolean;
  chosen: number;
  mode: QuizMode;
  at: number;
}

/** Estado de repetición espaciada (sistema Leitner de 5 cajas). */
export interface SrsCard {
  qid: string;
  box: number;
  due: number;
  lastReviewed: number;
}
