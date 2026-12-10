import { getTest } from '@/data/testCatalog';
import { resolveTestResult } from './results';
import { minuteOfAction } from './session';
import type { CaseEvaluation, ClinicalCase, FeedbackItem, ScoreBreakdown, SessionState } from './types';

/**
 * Reglas de puntuación (publicadas también en la pantalla "Cómo se evalúa").
 *
 *  - Diagnóstico principal ........ 35  (aceptable: 20)
 *  - Diagnóstico diferencial ...... 15  (proporción de diferenciales clave incluidos)
 *  - Investigación ................ 20  (pruebas clave, pistas que apoyan el diagnóstico, uso justificado de recursos)
 *  - Seguridad clínica ............ 20  (acciones esenciales, acciones perjudiciales, tiempos críticos en urgencias)
 *  - Razonamiento ................. 10  (hipótesis, vínculos justificados en la pizarra, calibración de la confianza)
 *
 * Tope de seguridad: si se omitió una acción esencial o se realizó una perjudicial, la nota total no
 * supera 69 aunque el diagnóstico sea correcto. La rapidez nunca suma puntos por sí misma.
 */
export const MAX_BREAKDOWN: ScoreBreakdown = { diagnostico: 35, diferencial: 15, investigacion: 20, seguridad: 20, razonamiento: 10 };
export const SAFETY_CAP = 69;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function gradeFor(total: number): CaseEvaluation['grade'] {
  if (total >= 85) return 'Excelente';
  if (total >= 70) return 'Sólido';
  if (total >= 50) return 'Aceptable';
  return 'En desarrollo';
}

export function xpFor(total: number, difficulty: number, safetyIssues: number): number {
  const base = total * (1 + 0.25 * (difficulty - 1));
  return Math.round(base + (safetyIssues === 0 ? 10 : 0));
}

export function evaluateSession(def: ClinicalCase, state: SessionState): CaseEvaluation {
  const feedback: FeedbackItem[] = [];
  const sub = state.submission;
  const correct = def.diagnoses.find((d) => d.id === def.correctDiagnosis)!;

  /* 1. Diagnóstico */
  const diagnosisCorrect = sub?.primary === def.correctDiagnosis;
  const diagnosisPartial = !diagnosisCorrect && !!sub && (def.acceptableDiagnoses ?? []).includes(sub.primary);
  const diagnostico = diagnosisCorrect ? 35 : diagnosisPartial ? 20 : 0;
  if (diagnosisCorrect) {
    feedback.push({ tone: 'bien', title: `Diagnóstico correcto: ${correct.label}`, detail: correct.explanation });
  } else {
    const chosen = def.diagnoses.find((d) => d.id === sub?.primary);
    feedback.push({
      tone: diagnosisPartial ? 'mejorable' : 'riesgo',
      title: diagnosisPartial
        ? `Diagnóstico aproximado: ${chosen?.label ?? '—'}`
        : `El diagnóstico principal era: ${correct.label}`,
      detail: `${chosen ? `Propusiste «${chosen.label}». ${chosen.explanation} ` : ''}${correct.explanation}`,
    });
  }

  /* 2. Diferencial */
  const diffs = sub?.differentials ?? [];
  const keyDiffs = def.keyDifferentials;
  const includedKey = keyDiffs.filter((d) => diffs.includes(d) || sub?.primary === d);
  const diferencial = keyDiffs.length ? Math.round((includedKey.length / keyDiffs.length) * 15) : 15;
  const missingDiffs = keyDiffs.filter((d) => !includedKey.includes(d));
  if (missingDiffs.length) {
    feedback.push({
      tone: 'mejorable',
      title: 'Diferenciales importantes no considerados',
      detail: missingDiffs
        .map((id) => def.diagnoses.find((d) => d.id === id))
        .filter(Boolean)
        .map((d) => `${d!.label}: ${d!.explanation}`)
        .join(' '),
    });
  }

  /* 3. Investigación */
  const ordered = state.orderedTests.map((o) => o.id);
  const keyTests = def.tests.filter((t) => t.relevance === 'clave').map((t) => t.test);
  const missedKeyTests = keyTests.filter((t) => !ordered.includes(t));
  const results = ordered.map((id) => resolveTestResult(def, id));
  const unnecessary = results.filter((r) => r.relevance === 'baja' || r.relevance === 'inapropiada');
  const inappropriate = results.filter((r) => r.relevance === 'inapropiada');
  const supportClues = correct.supports;
  const supportFound = supportClues.filter((c) => state.discoveredClues.includes(c)).length;
  const keyFraction = keyTests.length ? (keyTests.length - missedKeyTests.length) / keyTests.length : 1;
  const clueFraction = supportClues.length ? supportFound / supportClues.length : 1;
  const lowCount = unnecessary.length - inappropriate.length;
  const investigacion = Math.round(clamp(10 * keyFraction + 6 * clueFraction + 4 - lowCount * 1 - inappropriate.length * 3, 0, 20));
  for (const id of missedKeyTests) {
    const ct = def.tests.find((t) => t.test === id)!;
    feedback.push({ tone: 'mejorable', title: `Prueba clave no solicitada: ${getTest(id).label}`, detail: ct.rationale });
  }
  for (const r of unnecessary) {
    feedback.push({
      tone: r.relevance === 'inapropiada' ? 'riesgo' : 'info',
      title: `${r.relevance === 'inapropiada' ? 'Prueba inapropiada' : 'Prueba de bajo rendimiento'}: ${r.test.label}`,
      detail: r.rationale,
    });
  }

  /* 4. Seguridad */
  const done = state.performedActions;
  const essentials = def.actions.filter((a) => a.rating === 'esencial');
  const missedEssential = essentials.filter((a) => !done.includes(a.id));
  const harmful = def.actions.filter((a) => a.rating === 'perjudicial' && done.includes(a.id));
  const needless = def.actions.filter((a) => a.rating === 'innecesaria' && done.includes(a.id));
  let seguridad = 20 - missedEssential.length * 6 - harmful.length * 8 - needless.length * 1;
  let lateCritical = 0;
  if (def.emergency) {
    for (const a of def.emergency.criticalActions) {
      const t = minuteOfAction(state, a);
      if (t !== null && t > def.emergency.criticalWindow) lateCritical++;
    }
    const triggered = def.emergency.deterioration.filter((r) =>
      state.log.some((l) => l.type === 'evento' && l.message === r.message),
    ).length;
    seguridad -= lateCritical * 4 + triggered * 4;
    if (state.emergencyOutcome === 'deterioro') seguridad -= 4;
  }
  seguridad = Math.round(clamp(seguridad, 0, 20));
  for (const a of missedEssential) {
    feedback.push({ tone: 'riesgo', title: `Acción esencial omitida: ${a.label}`, detail: a.feedback });
  }
  for (const a of harmful) {
    feedback.push({ tone: 'riesgo', title: `Decisión potencialmente perjudicial: ${a.label}`, detail: a.feedback });
  }
  for (const a of needless) {
    feedback.push({ tone: 'info', title: `Acción innecesaria: ${a.label}`, detail: a.feedback });
  }
  for (const a of def.actions.filter((x) => (x.rating === 'esencial' || x.rating === 'apropiada') && done.includes(x.id))) {
    feedback.push({ tone: 'bien', title: `Bien: ${a.label}`, detail: a.feedback });
  }
  if (lateCritical > 0) {
    feedback.push({
      tone: 'riesgo',
      title: 'Medidas críticas tardías',
      detail: `${lateCritical} medida(s) crítica(s) se realizaron después de los primeros ${def.emergency!.criticalWindow} minutos simulados. En urgencias, estabilizar precede a completar el estudio.`,
    });
  }

  /* 5. Razonamiento */
  let razonamiento = 0;
  if (state.hypotheses.length >= 2) razonamiento += 3;
  else if (state.hypotheses.length === 1) razonamiento += 1;
  let linkCorrect = 0;
  let linkIncorrect = 0;
  for (const h of state.hypotheses) {
    const dx = def.diagnoses.find((d) => d.id === h.dx);
    if (!dx) continue;
    for (const [clue, rel] of Object.entries(h.links)) {
      const ok = rel === 'apoya' ? dx.supports.includes(clue) : dx.against.includes(clue);
      if (ok) linkCorrect++;
      else linkIncorrect++;
    }
  }
  const links = linkCorrect + linkIncorrect;
  if (links >= 3) razonamiento += Math.round((linkCorrect / links) * 4);
  else if (links > 0) razonamiento += Math.round((linkCorrect / links) * 2);
  const conf = sub?.confidence ?? 'moderada';
  const ambiguous = def.tags.includes('ambiguo');
  if (diagnosisCorrect) razonamiento += ambiguous ? (conf === 'alta' ? 2 : 3) : conf === 'baja' ? 1 : 3;
  else razonamiento += conf === 'baja' ? 3 : conf === 'moderada' ? 1 : 0;
  razonamiento = clamp(razonamiento, 0, 10);
  if (!diagnosisCorrect && conf === 'alta') {
    feedback.push({
      tone: 'mejorable',
      title: 'Confianza alta en un diagnóstico incorrecto',
      detail: 'Reconocer la incertidumbre es una competencia clínica. Cuando las pistas no son concluyentes, conviene declarar una confianza menor y mantener el diferencial abierto.',
      lesson: 'razonamiento-clinico',
    });
  }
  if (def.uncertaintyNote) feedback.push({ tone: 'info', title: 'Sobre la incertidumbre en este caso', detail: def.uncertaintyNote });

  const breakdown: ScoreBreakdown = { diagnostico, diferencial, investigacion, seguridad, razonamiento };
  const safetyIssues = missedEssential.length + harmful.length + lateCritical + (state.emergencyOutcome === 'deterioro' ? 1 : 0);
  let total = diagnostico + diferencial + investigacion + seguridad + razonamiento;
  if (missedEssential.length > 0 || harmful.length > 0) total = Math.min(total, SAFETY_CAP);

  const clueReview = state.discoveredClues.map((clue) => ({
    clue,
    supportsCorrect: correct.supports.includes(clue),
    pointsTo: def.diagnoses.filter((d) => d.supports.includes(clue)).map((d) => d.id),
  }));

  const lessons = new Set<string>(feedback.map((f) => f.lesson).filter((x): x is string => !!x));
  if (total < 85 || !diagnosisCorrect) for (const l of def.relatedLessons) lessons.add(l);

  return {
    caseId: def.id,
    total,
    breakdown,
    maxBreakdown: MAX_BREAKDOWN,
    grade: gradeFor(total),
    diagnosisCorrect,
    diagnosisPartial,
    safetyIssues,
    feedback,
    missedKeyTests,
    unnecessaryTests: unnecessary.map((r) => r.test.id),
    missedEssentialActions: missedEssential.map((a) => a.id),
    harmfulActions: harmful.map((a) => a.id),
    clueReview,
    linkAccuracy: { correct: linkCorrect, incorrect: linkIncorrect },
    recommendedLessons: [...lessons],
    xp: xpFor(total, def.difficulty, safetyIssues),
  };
}
