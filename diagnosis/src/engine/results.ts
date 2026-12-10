import { getTest } from '@/data/testCatalog';
import type { AnalyteDef, CaseTest, ClinicalCase, TestDef, TestRelevance, Visual } from './types';

export type Flag = 'alto' | 'bajo' | 'normal' | 'anormal' | 'critico';

export interface ResultRow {
  analyte: AnalyteDef;
  value: number | string;
  display: string;
  flag: Flag;
}

export interface TestResult {
  test: TestDef;
  rows: ResultRow[];
  report: string | null;
  visual: Visual | null;
  relevance: TestRelevance;
  rationale: string;
  /** Si el caso define explícitamente esta prueba. */
  defined: boolean;
}

export const DEFAULT_RATIONALE =
  'Con los datos del caso, esta prueba no estaba indicada: su resultado no cambia la orientación ni el manejo.';

export function formatValue(a: AnalyteDef, v: number | string): string {
  if (typeof v === 'string') return v;
  const d = a.decimals ?? (Number.isInteger(v) ? 0 : 1);
  return v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d });
}

/**
 * Bandera de un valor frente al rango orientativo. Se marca "crítico" cuando el valor se aleja
 * más de un 50 % del límite (regla didáctica simple, no un umbral de alerta de laboratorio real).
 */
export function flagValue(a: AnalyteDef, v: number | string): Flag {
  if (typeof v === 'string') {
    return v === a.normal || v.startsWith('<') ? 'normal' : 'anormal';
  }
  const { low, high } = a.ref;
  if (high !== undefined && v > high) return v > high * 1.5 && high > 0 ? 'critico' : 'alto';
  if (low !== undefined && v < low) return v < low * 0.5 ? 'critico' : 'bajo';
  return 'normal';
}

export function caseTest(def: ClinicalCase, testId: string): CaseTest | undefined {
  return def.tests.find((t) => t.test === testId);
}

/** Resultado determinista de una prueba en un caso: siempre el mismo para el mismo caso. */
export function resolveTestResult(def: ClinicalCase, testId: string): TestResult {
  const test = getTest(testId);
  const ct = caseTest(def, testId);
  const rows: ResultRow[] = (test.analytes ?? []).map((a) => {
    const value = ct?.values?.[a.id] ?? a.normal;
    return { analyte: a, value, display: formatValue(a, value), flag: flagValue(a, value) };
  });
  let report = ct?.report ?? (test.analytes ? null : (test.normalReport ?? null));
  if (!ct && testId === 'ecg') {
    const hr = def.initialVitals.hr;
    const desc = hr > 100 ? 'Taquicardia sinusal' : hr < 60 ? 'Bradicardia sinusal' : 'Ritmo sinusal';
    report = `${desc} a ${hr} lpm, eje normal, sin alteraciones agudas de la repolarización.`;
  }
  return {
    test,
    rows,
    report,
    visual: ct?.visual ?? defaultVisual(def, testId),
    relevance: ct?.relevance ?? 'baja',
    rationale: ct?.rationale ?? DEFAULT_RATIONALE,
    defined: ct !== undefined,
  };
}

function defaultVisual(def: ClinicalCase, testId: string): Visual | null {
  switch (testId) {
    case 'ecg': {
      // Coherencia: un ECG no definido refleja la frecuencia cardíaca inicial del paciente.
      const rate = def.initialVitals.hr;
      const rhythm = rate > 100 ? 'taquicardia-sinusal' : rate < 60 ? 'bradicardia-sinusal' : 'sinusal';
      return { kind: 'ecg', ecg: { rhythm, rate } };
    }
    case 'rx-torax':
      return { kind: 'rx-torax', findings: ['normal'] };
    case 'tc-craneo':
      return { kind: 'tc-craneo', findings: ['normal'] };
    case 'rx-cadera':
      return { kind: 'rx-cadera', findings: ['normal'] };
    case 'eco-abdominal':
      return { kind: 'eco', findings: ['normal'] };
    case 'frotis':
      return { kind: 'frotis', finding: 'normal' };
    default:
      return null;
  }
}
