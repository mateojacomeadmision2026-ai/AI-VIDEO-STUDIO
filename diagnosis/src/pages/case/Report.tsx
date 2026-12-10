import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { getLesson } from '@/data/lessons';
import { getReference } from '@/data/references';
import { getOrgan } from '@/data/anatomy';
import { MAX_BREAKDOWN } from '@/engine/scoring';
import type { CaseEvaluation, ClinicalCase, SessionState } from '@/engine/types';
import { Callout, Progress, ReviewBadge, Section } from '@/components/ui';
import { VitalsMonitor } from '@/components/VitalsMonitor';
import { ageInYears } from '@/lib/vitals';
import { LogPanel } from './panels';
import { fmtClock } from './labels';

const AREA: Record<keyof CaseEvaluation['breakdown'], string> = {
  diagnostico: 'Diagnóstico principal',
  diferencial: 'Diagnóstico diferencial',
  investigacion: 'Investigación y uso de pruebas',
  seguridad: 'Seguridad clínica',
  razonamiento: 'Razonamiento (pizarra y calibración)',
};

const GRADE_CLS = { Excelente: 'text-ok', Sólido: 'text-ok', Aceptable: 'text-warn', 'En desarrollo': 'text-risk' } as const;

export function Report({ def, state, ev, onRetry }: { def: ClinicalCase; state: SessionState; ev: CaseEvaluation; onRetry: () => void }) {
  const correct = def.diagnoses.find((d) => d.id === def.correctDiagnosis)!;
  const dxLabel = (id: string) => def.diagnoses.find((d) => d.id === id)?.label ?? id;
  const clueLabel = (id: string) => def.clues.find((c) => c.id === id)?.label ?? id;
  return (
    <div className="space-y-6" data-testid="informe">
      <section className="card p-5" aria-labelledby="resumen">
        <p className="text-sm text-muted">Informe del caso · {def.title}</p>
        <h2 id="resumen" className="mt-1 text-3xl font-black">
          <span className={GRADE_CLS[ev.grade]}>{ev.grade}</span> <span className="tabular">{ev.total}</span>
          <span className="text-lg text-muted">/100</span>
        </h2>
        <p className="mt-1 text-sm text-muted">
          +{ev.xp} XP · tiempo simulado {fmtClock(state.clock)} · recursos {state.resourcesUsed} pts · {state.orderedTests.length} pruebas
        </p>
        {ev.safetyIssues > 0 && (
          <p className="mt-2 text-sm text-warn">Hubo {ev.safetyIssues} problema(s) de seguridad: la nota se limita a 69 aunque el diagnóstico sea correcto. En medicina, no dañar es lo primero.</p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(Object.keys(AREA) as (keyof typeof AREA)[]).map((k) => (
            <div key={k}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{AREA[k]}</span>
                <span className="tabular text-muted">{ev.breakdown[k]}/{MAX_BREAKDOWN[k]}</span>
              </div>
              <Progress value={ev.breakdown[k]} max={MAX_BREAKDOWN[k]} label={AREA[k]} />
            </div>
          ))}
        </div>
      </section>

      {def.emergency && (
        <Callout tone={state.emergencyOutcome === 'estabilizado' ? 'bien' : 'riesgo'} title={state.emergencyOutcome === 'estabilizado' ? 'Paciente estabilizado (simulación)' : 'Evolución desfavorable en la simulación'}>
          <p>{state.emergencyMessage}</p>
          <p className="mt-1 text-xs">Es un resultado simulado con fines formativos: el objetivo es aprender qué medidas cambian la evolución y cuándo.</p>
        </Callout>
      )}

      <Section title="Diagnóstico">
        <div className="card space-y-2 p-4 text-sm">
          <p><span className="text-muted">Tu diagnóstico:</span> <strong>{dxLabel(state.submission?.primary ?? '')}</strong> (confianza {state.submission?.confidence})</p>
          <p><span className="text-muted">Diagnóstico del caso:</span> <strong>{correct.label}</strong></p>
          <p>{correct.explanation}</p>
          {def.keyDifferentials.length > 0 && (
            <p><span className="text-muted">Diferenciales clave:</span> {def.keyDifferentials.map(dxLabel).join(' · ')}</p>
          )}
        </div>
      </Section>

      <Section title="Valoración detallada">
        <ul className="space-y-2">
          {ev.feedback.map((f, i) => (
            <li key={i}>
              <Callout tone={f.tone} title={f.title}>
                {f.detail}
                {f.lesson && getLesson(f.lesson) && (
                  <Link className="mt-1 block text-info underline" to={`/aula/leccion/${f.lesson}`}>Repasar: {getLesson(f.lesson)!.title}</Link>
                )}
              </Callout>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Revisión de pistas">
        <p className="mb-2 text-sm text-muted">Qué pistas apoyaban el diagnóstico correcto y hacia dónde apuntaba cada una.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="text-left text-xs uppercase text-muted">
              <tr><th scope="col" className="py-1">Pista</th><th scope="col" className="py-1">¿Apoya el diagnóstico correcto?</th><th scope="col" className="py-1">Apunta también a</th></tr>
            </thead>
            <tbody>
              {ev.clueReview.map((c) => (
                <tr key={c.clue} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-2 font-normal">{clueLabel(c.clue)}</th>
                  <td className={`py-1.5 pr-2 ${c.supportsCorrect ? 'text-ok' : 'text-muted'}`}>{c.supportsCorrect ? 'Sí' : 'No / neutra'}</td>
                  <td className="py-1.5 text-muted">{c.pointsTo.filter((d) => d !== def.correctDiagnosis).map(dxLabel).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Vínculos de tu pizarra: {ev.linkAccuracy.correct} coherentes con el caso, {ev.linkAccuracy.incorrect} discutibles.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {def.diagnoses.map((d) => (
            <div key={d.id} className="card p-3 text-sm">
              <p className="font-semibold">{d.label}</p>
              {d.supports.length > 0 && <p className="text-ok">A favor: {d.supports.map(clueLabel).join(', ')}</p>}
              {d.against.length > 0 && <p className="text-risk">En contra: {d.against.map(clueLabel).join(', ')}</p>}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Fisiopatología y puntos docentes">
        <div className="card space-y-3 p-4 text-sm">
          <p>{def.pathophysiology}</p>
          <ul className="list-disc space-y-1 pl-5">{def.teachingPoints.map((t) => <li key={t}>{t}</li>)}</ul>
          <p><span className="text-muted">Evolución simulada:</span> {def.outcome}</p>
        </div>
      </Section>

      {state.vitalsHistory.length > 1 && (
        <Section title="Constantes al final del caso">
          <VitalsMonitor vitals={state.vitals} previous={def.initialVitals} ageYears={ageInYears(def.patient)} />
        </Section>
      )}

      <Section title="Para seguir aprendiendo">
        <div className="flex flex-wrap gap-2">
          {ev.recommendedLessons.map((l) => getLesson(l) && (
            <Link key={l} to={`/aula/leccion/${l}`} className="btn btn-sm">{getLesson(l)!.title}</Link>
          ))}
          {def.relatedOrgans.slice(0, 3).map((o) => getOrgan(o) && (
            <Link key={o} to={`/atlas?organo=${o}`} className="btn btn-sm btn-ghost">Atlas: {getOrgan(o)!.name}</Link>
          ))}
        </div>
      </Section>

      <Section title="Referencias">
        <ul className="space-y-1 text-sm text-muted">
          {def.references.map((r) => <li key={r}>{getReference(r)?.citation ?? r}</li>)}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          <ReviewBadge status={def.review.status} /> {def.review.note}
        </div>
      </Section>

      <details className="card p-4">
        <summary className="cursor-pointer font-semibold">Registro completo de decisiones</summary>
        <div className="mt-3"><LogPanel def={def} state={state} dispatch={() => undefined} mode="libre" /></div>
      </details>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={onRetry}><RotateCcw size={16} aria-hidden="true" />Repetir caso</button>
        <Link to="/casos" className="btn btn-primary">Elegir otro caso</Link>
        <Link to="/carrera" className="btn btn-ghost">Ver mi progreso</Link>
      </div>
    </div>
  );
}
