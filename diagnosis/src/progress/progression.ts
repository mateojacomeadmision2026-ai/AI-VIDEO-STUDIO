import { CASES } from '@/data/cases';
import { SPECIALTIES } from '@/data/specialties';
import type { SpecialtyId } from '@/engine/types';
import type { CaseResult, QuizAttempt } from './types';

export interface Rank {
  id: string;
  name: string;
  minXp: number;
  /** Requisitos adicionales: los rangos no se obtienen solo con rapidez o volumen. */
  minDistinctCases: number;
  /** Proporción mínima de casos sin problemas de seguridad. */
  minSafeRatio: number;
  minMastered: number;
  description: string;
}

export const RANKS: Rank[] = [
  { id: 'aspirante', name: 'Aspirante', minXp: 0, minDistinctCases: 0, minSafeRatio: 0, minMastered: 0, description: 'Primer contacto con el hospital virtual.' },
  { id: 'estudiante', name: 'Estudiante de medicina', minXp: 80, minDistinctCases: 1, minSafeRatio: 0, minMastered: 0, description: 'Has completado tu primer caso.' },
  { id: 'interno', name: 'Interno', minXp: 300, minDistinctCases: 3, minSafeRatio: 0.5, minMastered: 0, description: 'Manejas el método: historia, exploración y pruebas justificadas.' },
  { id: 'medico-general', name: 'Médico general simulado', minXp: 700, minDistinctCases: 7, minSafeRatio: 0.6, minMastered: 0, description: 'Resuelves casos frecuentes con seguridad.' },
  { id: 'residente', name: 'Residente', minXp: 1200, minDistinctCases: 11, minSafeRatio: 0.7, minMastered: 1, description: 'Te enfrentas a emergencias y a diagnósticos diferenciales complejos.' },
  { id: 'especialista', name: 'Especialista', minXp: 1900, minDistinctCases: 15, minSafeRatio: 0.75, minMastered: 3, description: 'Dominas varias especialidades.' },
  { id: 'investigador', name: 'Investigador clínico', minXp: 2700, minDistinctCases: 19, minSafeRatio: 0.8, minMastered: 5, description: 'Razonas bajo incertidumbre y justificas cada decisión.' },
  { id: 'maestro', name: 'Maestro del diagnóstico', minXp: 3600, minDistinctCases: 24, minSafeRatio: 0.85, minMastered: 8, description: 'Has resuelto todo el catálogo actual con seguridad.' },
];

export function levelFromXp(xp: number): { level: number; current: number; next: number } {
  const level = Math.floor(Math.sqrt(Math.max(0, xp) / 25)) + 1;
  return { level, current: 25 * (level - 1) ** 2, next: 25 * level ** 2 };
}

export function totalXp(results: CaseResult[], quiz: QuizAttempt[]): number {
  return results.reduce((s, r) => s + r.xp, 0) + quiz.filter((q) => q.correct).length * 2;
}

/** Mejor resultado por caso. */
export function bestByCase(results: CaseResult[]): Map<string, CaseResult> {
  const m = new Map<string, CaseResult>();
  for (const r of results) {
    const prev = m.get(r.caseId);
    if (!prev || r.total > prev.total) m.set(r.caseId, r);
  }
  return m;
}

/**
 * Especialidad dominada: todos sus casos principales (hasta 2) resueltos con nota ≥70,
 * diagnóstico correcto y sin problemas de seguridad.
 */
export function masteredSpecialties(results: CaseResult[]): SpecialtyId[] {
  const out: SpecialtyId[] = [];
  for (const sp of SPECIALTIES) {
    const cases = CASES.filter((c) => c.specialty === sp.id);
    if (cases.length === 0) continue;
    const needed = Math.min(2, cases.length);
    const good = cases.filter((c) => results.some((x) => x.caseId === c.id && x.total >= 70 && x.diagnosisCorrect && x.safetyIssues === 0)).length;
    if (good >= needed) out.push(sp.id);
  }
  return out;
}

export interface CareerStats {
  xp: number;
  level: ReturnType<typeof levelFromXp>;
  distinctCases: number;
  casesPlayed: number;
  accuracy: number;
  safeRatio: number;
  avgScore: number;
  mastered: SpecialtyId[];
  rank: Rank;
  nextRank?: Rank;
  /** Requisitos que faltan para el siguiente rango (texto legible). */
  missing: string[];
}

export function careerStats(results: CaseResult[], quiz: QuizAttempt[]): CareerStats {
  const xp = totalXp(results, quiz);
  const distinctCases = new Set(results.map((r) => r.caseId)).size;
  const casesPlayed = results.length;
  const accuracy = casesPlayed ? results.filter((r) => r.diagnosisCorrect).length / casesPlayed : 0;
  const safeRatio = casesPlayed ? results.filter((r) => r.safetyIssues === 0).length / casesPlayed : 0;
  const avgScore = casesPlayed ? results.reduce((s, r) => s + r.total, 0) / casesPlayed : 0;
  const mastered = masteredSpecialties(results);
  const qualifies = (r: Rank) =>
    xp >= r.minXp && distinctCases >= r.minDistinctCases && (r.minSafeRatio === 0 || safeRatio >= r.minSafeRatio) && mastered.length >= r.minMastered;
  let rank = RANKS[0]!;
  for (const r of RANKS) if (qualifies(r)) rank = r;
  else break;
  const nextRank = RANKS[RANKS.indexOf(rank) + 1];
  const missing: string[] = [];
  if (nextRank) {
    if (xp < nextRank.minXp) missing.push(`${nextRank.minXp - xp} XP más`);
    if (distinctCases < nextRank.minDistinctCases) missing.push(`${nextRank.minDistinctCases - distinctCases} casos distintos más`);
    if (nextRank.minSafeRatio > 0 && safeRatio < nextRank.minSafeRatio)
      missing.push(`≥${Math.round(nextRank.minSafeRatio * 100)} % de casos sin problemas de seguridad (ahora ${Math.round(safeRatio * 100)} %)`);
    if (mastered.length < nextRank.minMastered) missing.push(`${nextRank.minMastered - mastered.length} especialidades dominadas más`);
  }
  return { xp, level: levelFromXp(xp), distinctCases, casesPlayed, accuracy, safeRatio, avgScore, mastered, rank, nextRank, missing };
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  test: (r: CaseResult[], q: QuizAttempt[]) => boolean;
}

const has = (r: CaseResult[], id: string, pred: (x: CaseResult) => boolean = () => true) => r.some((x) => x.caseId === id && pred(x));

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primer-caso', name: 'Primera guardia', description: 'Completa tu primer caso.', icon: 'Stethoscope', test: (r) => r.length >= 1 },
  { id: 'sin-riesgos', name: 'Primum non nocere', description: 'Termina un caso sin ningún problema de seguridad.', icon: 'ShieldCheck', test: (r) => r.some((x) => x.safetyIssues === 0) },
  { id: 'excelente', name: 'Excelencia clínica', description: 'Obtén una calificación «Excelente».', icon: 'Award', test: (r) => r.some((x) => x.grade === 'Excelente') },
  { id: 'austero', name: 'Pruebas justas', description: 'Diagnóstico correcto sin ninguna prueba innecesaria en un caso con pruebas clave.', icon: 'Scale', test: (r) => r.some((x) => x.diagnosisCorrect && x.unnecessaryTests === 0 && x.testsOrdered > 0) },
  { id: 'clinica-pura', name: 'Ojo clínico', description: 'Resuelve correctamente la bronquiolitis, cuyo diagnóstico es clínico.', icon: 'Eye', test: (r) => has(r, 'bronquiolitis', (x) => x.diagnosisCorrect) },
  { id: 'humildad', name: 'Calibración', description: 'Declara confianza baja o moderada en un caso ambiguo y acierta.', icon: 'Gauge', test: (r) => r.some((x) => x.confidence !== 'alta' && x.diagnosisCorrect && (CASES.find((c) => c.id === x.caseId)?.tags.includes('ambiguo') ?? false)) },
  { id: 'estabilizador', name: 'Manos firmes', description: 'Estabiliza 3 emergencias distintas.', icon: 'Activity', test: (r) => new Set(r.filter((x) => x.emergencyOutcome === 'estabilizado').map((x) => x.caseId)).size >= 3 },
  { id: 'codigo-rojo', name: 'Código rojo', description: 'Estabiliza todas las emergencias del catálogo.', icon: 'Siren', test: (r) => { const ids = new Set(r.filter((x) => x.emergencyOutcome === 'estabilizado').map((x) => x.caseId)); return CASES.filter((c) => c.emergency).every((c) => ids.has(c.id)); } },
  { id: 'diez', name: 'Diez historias', description: 'Completa 10 casos distintos.', icon: 'BookOpen', test: (r) => new Set(r.map((x) => x.caseId)).size >= 10 },
  { id: 'catalogo', name: 'Catálogo completo', description: 'Completa todos los casos disponibles.', icon: 'Library', test: (r) => new Set(r.map((x) => x.caseId)).size >= CASES.length },
  { id: 'aprender-error', name: 'Aprender del error', description: 'Repite un caso fallado y obtén al menos «Sólido».', icon: 'RotateCcw', test: (r) => r.some((x) => x.total >= 70 && r.some((y) => y.caseId === x.caseId && y.finishedAt < x.finishedAt && y.total < 50)) },
  { id: 'aula-25', name: 'Estudiante constante', description: 'Responde 25 preguntas correctamente en el Aula.', icon: 'GraduationCap', test: (_r, q) => q.filter((x) => x.correct).length >= 25 },
  { id: 'aula-100', name: 'Biblioteca andante', description: 'Responde 100 preguntas correctamente.', icon: 'Brain', test: (_r, q) => q.filter((x) => x.correct).length >= 100 },
  { id: 'especialista', name: 'Primera especialidad', description: 'Domina una especialidad.', icon: 'Medal', test: (r) => masteredSpecialties(r).length >= 1 },
];

export function unlockedAchievements(results: CaseResult[], quiz: QuizAttempt[]): string[] {
  return ACHIEVEMENTS.filter((a) => a.test(results, quiz)).map((a) => a.id);
}

/** Modo historia: el capítulo n se desbloquea al completar todos los casos del capítulo n−1. */
export function unlockedChapters(story: { cases: string[] }[], results: CaseResult[]): number {
  const done = new Set(results.map((r) => r.caseId));
  let unlocked = 1;
  for (let i = 0; i < story.length - 1; i++) {
    if (story[i]!.cases.every((c) => done.has(c))) unlocked = i + 2;
    else break;
  }
  return unlocked;
}
