import { getCase } from '@/data/cases';
import { getSpecialty } from '@/data/specialties';
import type { CaseResult, QuizAttempt } from './types';

export function scoreTrend(results: CaseResult[]) {
  return [...results]
    .sort((a, b) => a.finishedAt - b.finishedAt)
    .map((r, i) => ({ n: i + 1, total: r.total, caso: getCase(r.caseId)?.title ?? r.caseId, fecha: new Date(r.finishedAt).toLocaleDateString('es') }));
}

export function bySpecialty(results: CaseResult[]) {
  const m = new Map<string, { name: string; casos: number; media: number; aciertos: number }>();
  for (const r of results) {
    const key = r.specialty;
    const e = m.get(key) ?? { name: getSpecialty(r.specialty).short, casos: 0, media: 0, aciertos: 0 };
    e.media = (e.media * e.casos + r.total) / (e.casos + 1);
    e.casos += 1;
    e.aciertos += r.diagnosisCorrect ? 1 : 0;
    m.set(key, e);
  }
  return [...m.values()].map((e) => ({ ...e, media: Math.round(e.media) }));
}

export function breakdownAverages(results: CaseResult[]) {
  const keys = ['diagnostico', 'diferencial', 'investigacion', 'seguridad', 'razonamiento'] as const;
  const max = { diagnostico: 35, diferencial: 15, investigacion: 20, seguridad: 20, razonamiento: 10 };
  const label = { diagnostico: 'Diagnóstico', diferencial: 'Diferencial', investigacion: 'Investigación', seguridad: 'Seguridad', razonamiento: 'Razonamiento' };
  return keys.map((k) => ({
    area: label[k],
    porcentaje: results.length ? Math.round((results.reduce((s, r) => s + r.breakdown[k], 0) / results.length / max[k]) * 100) : 0,
  }));
}

export function quizByLesson(quiz: QuizAttempt[]) {
  const m = new Map<string, { lesson: string; total: number; correct: number }>();
  for (const q of quiz) {
    const e = m.get(q.lesson) ?? { lesson: q.lesson, total: 0, correct: 0 };
    e.total++;
    if (q.correct) e.correct++;
    m.set(q.lesson, e);
  }
  return [...m.values()];
}

function csvCell(v: unknown): string {
  const s = Array.isArray(v) ? v.join(' | ') : String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function resultsToCsv(results: CaseResult[]): string {
  const cols: (keyof CaseResult)[] = [
    'finishedAt', 'caseId', 'specialty', 'difficulty', 'mode', 'total', 'grade', 'diagnosisCorrect', 'diagnosisPartial',
    'submittedDx', 'correctDx', 'confidence', 'safetyIssues', 'testsOrdered', 'unnecessaryTests', 'resourcesUsed',
    'simulatedMinutes', 'realSeconds', 'xp', 'emergencyOutcome', 'missedEssentialActions', 'harmfulActions',
  ];
  const head = [...cols, 'diag', 'dif', 'inv', 'seg', 'raz'].join(',');
  const rows = results.map((r) =>
    [
      ...cols.map((c) => (c === 'finishedAt' ? new Date(r.finishedAt).toISOString() : csvCell(r[c]))),
      r.breakdown.diagnostico, r.breakdown.diferencial, r.breakdown.investigacion, r.breakdown.seguridad, r.breakdown.razonamiento,
    ].join(','),
  );
  return [head, ...rows].join('\n');
}
