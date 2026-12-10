import type { Phase, ActionCategory, ActionRating, ExamSystem, HistoryItem, LogEntry, ClinicalCase, TestRelevance } from '@/engine/types';
import { getTest } from '@/data/testCatalog';

export const HISTORY_CATEGORY: Record<HistoryItem['category'], string> = {
  'enfermedad-actual': 'Enfermedad actual',
  antecedentes: 'Antecedentes',
  medicacion: 'Medicación y alergias',
  habitos: 'Hábitos',
  familia: 'Antecedentes familiares',
  'revision-sistemas': 'Revisión por sistemas',
  social: 'Contexto social',
};

export const EXAM_SYSTEM: Record<ExamSystem, string> = {
  general: 'Inspección general',
  cardiaca: 'Cardiovascular',
  pulmonar: 'Respiratorio',
  abdominal: 'Abdomen',
  neurologica: 'Neurológica',
  musculoesqueletica: 'Musculoesquelética',
  piel: 'Piel y mucosas',
  'cabeza-cuello': 'Cabeza y cuello',
  ginecologica: 'Ginecológica',
};

export const ACTION_CATEGORY: Record<ActionCategory, string> = {
  estabilizacion: 'Estabilización',
  monitorizacion: 'Monitorización y valoración',
  tratamiento: 'Tratamiento',
  interconsulta: 'Interconsulta',
  disposicion: 'Destino del paciente',
  educacion: 'Educación y prevención',
};

export const RATING: Record<ActionRating, { label: string; cls: string }> = {
  esencial: { label: 'Esencial', cls: 'text-ok' },
  apropiada: { label: 'Apropiada', cls: 'text-ok' },
  neutral: { label: 'Neutral', cls: 'text-muted' },
  innecesaria: { label: 'Innecesaria', cls: 'text-warn' },
  perjudicial: { label: 'Perjudicial', cls: 'text-risk' },
};

export const RELEVANCE: Record<TestRelevance, { label: string; cls: string }> = {
  clave: { label: 'Prueba clave', cls: 'text-ok' },
  util: { label: 'Útil', cls: 'text-ok' },
  baja: { label: 'Poco útil aquí', cls: 'text-warn' },
  inapropiada: { label: 'No indicada', cls: 'text-risk' },
};

export const PHASE: Record<Phase, string> = { briefing: 'presentación', investigacion: 'investigación', diagnostico: 'diagnóstico', manejo: 'manejo', informe: 'informe' };

export function fmtClock(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

export function describeLog(def: ClinicalCase, e: LogEntry): string {
  switch (e.type) {
    case 'inicio': return 'Comienza la atención.';
    case 'pregunta': return `Pregunta: ${def.history.find((h) => h.id === e.id)?.question ?? e.id}`;
    case 'exploracion': return `Exploración: ${def.exam.find((x) => x.id === e.id)?.label ?? e.id}`;
    case 'prueba': return `Solicita: ${getTest(e.id).label}`;
    case 'accion': return `Acción: ${def.actions.find((a) => a.id === e.id)?.label ?? e.id}`;
    case 'hipotesis-anadida': return `Hipótesis añadida: ${def.diagnoses.find((d) => d.id === e.id)?.label ?? e.id}`;
    case 'hipotesis-descartada': return `Hipótesis descartada: ${def.diagnoses.find((d) => d.id === e.id)?.label ?? e.id}${e.reason ? ` — «${e.reason}»` : ''}`;
    case 'vinculo': {
      const clue = def.clues.find((c) => c.id === e.clue)?.label ?? e.clue;
      const dx = def.diagnoses.find((d) => d.id === e.dx)?.label ?? e.dx;
      return e.relation === null ? `Vínculo retirado: ${clue} — ${dx}` : `«${clue}» ${e.relation === 'apoya' ? 'apoya' : 'contradice'} «${dx}»`;
    }
    case 'evento': return `⚠ ${e.message}`;
    case 'fase': return `Fase: ${PHASE[e.phase]}`;
    case 'esperar': return `Espera ${e.minutes} min`;
  }
}
