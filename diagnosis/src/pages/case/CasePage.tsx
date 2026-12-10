import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Coins, Hourglass, Siren } from 'lucide-react';
import { getCase, TUTORIAL_CASE_ID } from '@/data/cases';
import { getSpecialty } from '@/data/specialties';
import { evaluateSession } from '@/engine/scoring';
import { isLocked, nextPendingResult } from '@/engine/session';
import type { CaseEvaluation, SessionEvent } from '@/engine/types';
import type { CaseMode } from '@/progress/types';
import { useProgress } from '@/store/progress';
import { useSession } from '@/store/session';
import { Callout, ReviewBadge, Tabs } from '@/components/ui';
import { VitalsMonitor } from '@/components/VitalsMonitor';
import { Disclaimer } from '@/components/Disclaimer';
import { ageInYears } from '@/lib/vitals';
import { ActionsPanel, ExamPanel, HistoryPanel, LogPanel, TestsPanel } from './panels';
import { Board } from './Board';
import { DiagnosisForm } from './DiagnosisForm';
import { Report } from './Report';
import { TutorPanel } from './Tutor';
import { fmtClock } from './labels';

const MODES: Record<CaseMode, { label: string; description: string }> = {
  aprendizaje: { label: 'Aprendizaje', description: 'El tutor sugiere el siguiente paso y cada prueba o acción muestra su justificación al momento.' },
  libre: { label: 'Caso libre', description: 'Sin ayudas durante el caso; recibirás toda la valoración en el informe final.' },
  historia: { label: 'Historia', description: 'Caso del modo historia: completa los capítulos en orden.' },
  investigador: { label: 'Investigador', description: 'Sin ayudas. Antes de diagnosticar debes tener al menos dos hipótesis y tres vínculos razonados en la pizarra.' },
};

type Tab = 'historia' | 'exploracion' | 'pruebas' | 'acciones' | 'pizarra' | 'registro';

function isMode(v: string | null): v is CaseMode {
  return v === 'aprendizaje' || v === 'libre' || v === 'historia' || v === 'investigador';
}

export default function CasePage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const def = getCase(id);
  const requested: CaseMode = isMode(params.get('modo')) ? (params.get('modo') as CaseMode) : id === TUTORIAL_CASE_ID ? 'aprendizaje' : 'libre';
  const { state, mode, caseId, open, dispatch, close, realStartedAt } = useSession();
  const recordCase = useProgress((s) => s.recordCase);
  const [tab, setTab] = useState<Tab>('historia');
  const [evaluation, setEvaluation] = useState<CaseEvaluation | null>(null);
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!def) return;
    setEvaluation(null);
    open(def.id, requested).catch((e: Error) => setLoadError(e.message));
    return () => close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def?.id]);

  const ready = def && state && caseId === def.id;
  const ev = useMemo(() => (ready && state.phase === 'informe' ? (evaluation ?? evaluateSession(def, state)) : null), [ready, def, state, evaluation]);

  if (!def) {
    return (
      <div className="card p-6">
        <p className="mb-3">No existe ningún caso con el identificador «{id}».</p>
        <Link to="/casos" className="btn">Ver casos disponibles</Link>
      </div>
    );
  }
  if (loadError) return <Callout tone="riesgo" title="No se pudo abrir el caso">{loadError}</Callout>;
  if (!ready) return <p role="status" className="py-16 text-center text-muted">Preparando el caso…</p>;

  const sp = getSpecialty(def.specialty);
  const age = ageInYears(def.patient);
  const locked = isLocked(state);
  const props = { def, state, dispatch, mode };
  const events = state.log.filter((l) => l.type === 'evento');
  const lastEvent = events[events.length - 1];
  const pending = nextPendingResult(state);
  const linksCount = state.hypotheses.reduce((s, h) => s + Object.keys(h.links).length, 0);
  const activeHyp = state.hypotheses.filter((h) => h.status === 'activa').length;
  const investigatorBlocked = mode === 'investigador' && (activeHyp < 2 || linksCount < 3);

  const finish = async () => {
    const ev: SessionEvent = { type: 'FINISH', now: Date.now() };
    dispatch(ev);
    const s = useSession.getState().state;
    if (s?.phase === 'informe') {
      const { evaluation: e } = await recordCase(def, s, mode, Math.round((Date.now() - realStartedAt) / 1000));
      setEvaluation(e);
      window.scrollTo(0, 0);
    }
  };

  const header = (
    <header className="mb-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => navigate('/casos')}>
          <ArrowLeft size={16} aria-hidden="true" />Salir {state.phase !== 'informe' && state.phase !== 'briefing' && '(se guarda)'}
        </button>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="chip">{MODES[mode].label}</span>
          <span className="chip" style={{ color: `hsl(${sp.hue} 70% 65%)` }}>{sp.name}</span>
          {def.emergency && <span className="chip text-risk"><Siren size={12} aria-hidden="true" />Urgencia</span>}
        </div>
      </div>
      <h1 className="text-xl font-bold md:text-2xl">{state.phase === 'informe' ? def.title : def.teaser}</h1>
      <p className="text-sm text-muted">
        {def.patient.alias}, {def.patient.age} {def.patient.ageUnit ?? 'años'}, {def.patient.sex === 'F' ? 'mujer' : 'hombre'} · {def.patient.context}
      </p>
    </header>
  );

  if (state.phase === 'briefing') {
    return (
      <div>
        {header}
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <section className="card space-y-3 p-5" aria-labelledby="motivo">
            <div className="flex flex-wrap gap-1.5">
              <span className="chip">Triaje: prioridad {def.triage}</span>
              <span className="chip">{def.setting === 'consulta' ? 'Consulta' : def.setting === 'urgencias' ? 'Urgencias' : 'UCI'}</span>
              <span className="chip">Dificultad {'●'.repeat(def.difficulty)}{'○'.repeat(5 - def.difficulty)}</span>
              <ReviewBadge status={def.review.status} />
            </div>
            <h2 id="motivo" className="text-lg font-semibold">Motivo de consulta</h2>
            <p className="text-lg">«{def.chiefComplaint}»</p>
            <p className="text-sm">{def.hpi}</p>
            {def.background.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted">Datos conocidos</h3>
                <ul className="list-disc pl-5 text-sm">{def.background.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            )}
            <VitalsMonitor vitals={state.vitals} ageYears={age} />
            {def.tags.includes('pediatrico') && <p className="text-xs text-muted">Paciente pediátrico: los rangos normales de las constantes dependen de la edad y el monitor los ajusta de forma orientativa.</p>}
          </section>
          <aside className="space-y-3">
            <div className="card p-4 text-sm">
              <h2 className="mb-1 font-semibold">Objetivos de aprendizaje</h2>
              <ul className="list-disc space-y-1 pl-5">{def.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
            <div className="card p-4 text-sm">
              <h2 className="mb-1 font-semibold">Modo: {MODES[mode].label}</h2>
              <p className="text-muted">{MODES[mode].description}</p>
              {def.emergency && <p className="mt-2 text-warn">Escenario tiempo-dependiente: el reloj simulado avanza con cada decisión y el paciente puede empeorar si no actúas.</p>}
            </div>
            <button type="button" className="btn btn-primary w-full" onClick={() => dispatch({ type: 'START', now: Date.now() })}>
              Comenzar la atención
            </button>
            <Disclaimer compact />
          </aside>
        </div>
      </div>
    );
  }

  if (state.phase === 'informe' && ev) {
    return (
      <div>
        {header}
        <Report def={def} state={state} ev={ev} onRetry={() => { setEvaluation(null); void open(def.id, mode, { fresh: true }); }} />
      </div>
    );
  }

  const statusBar = (
    <div className="sticky top-0 z-30 -mx-4 mb-4 space-y-2 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur md:-mx-8 md:px-8">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="tabular flex items-center gap-1" aria-label={`Tiempo simulado: ${fmtClock(state.clock)}`}><Clock size={15} aria-hidden="true" />{fmtClock(state.clock)}</span>
        <span className="tabular flex items-center gap-1" aria-label={`Recursos usados: ${state.resourcesUsed} puntos`}><Coins size={15} aria-hidden="true" />{state.resourcesUsed} pts</span>
        <span className="text-muted">{state.discoveredClues.length} pistas</span>
        {def.emergency && state.emergencyOutcome === 'en-curso' && <span className="text-xs text-warn">Ventana crítica: {def.emergency.criticalWindow} min</span>}
      </div>
      <VitalsMonitor vitals={state.vitals} ageYears={age} highlight={def.emergency?.monitored} previous={state.vitalsHistory[state.vitalsHistory.length - 2]?.vitals} compact={!!def.emergency} />
    </div>
  );

  return (
    <div>
      {header}
      {statusBar}
      <div aria-live="assertive" className="mb-3 space-y-2">
        {state.emergencyOutcome === 'deterioro' && (
          <Callout tone="riesgo" title="El paciente se ha deteriorado (simulación)">
            {state.emergencyMessage} No puedes realizar más intervenciones; formula tu diagnóstico para ver el informe y aprender qué habría cambiado la evolución.
          </Callout>
        )}
        {lastEvent && lastEvent.type === 'evento' && state.emergencyOutcome !== 'deterioro' && (
          <Callout tone="mejorable" title={`Minuto ${lastEvent.t}`}>{lastEvent.message}</Callout>
        )}
      </div>

      {state.phase === 'diagnostico' ? (
        <DiagnosisForm {...props} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            {state.phase === 'manejo' && (
              <Callout tone="info" title="Fase de manejo">
                Diagnóstico propuesto: {def.diagnoses.find((d) => d.id === state.submission?.primary)?.label}. Completa el tratamiento y el destino del paciente, y después termina el caso.
              </Callout>
            )}
            <div className="mt-3">
              <Tabs<Tab>
                label="Áreas de trabajo del caso"
                value={state.phase === 'manejo' && (tab === 'historia' || tab === 'exploracion' || tab === 'pizarra') ? 'acciones' : tab}
                onChange={setTab}
                tabs={
                  state.phase === 'manejo'
                    ? [{ id: 'acciones', label: 'Tratamiento y destino' }, { id: 'pruebas', label: 'Pruebas' }, { id: 'registro', label: 'Registro' }]
                    : [
                        { id: 'historia', label: 'Anamnesis', badge: <span className="text-xs opacity-70">{state.askedHistory.length}/{def.history.length}</span> },
                        { id: 'exploracion', label: 'Exploración', badge: <span className="text-xs opacity-70">{state.performedExam.length}/{def.exam.length}</span> },
                        { id: 'pruebas', label: 'Pruebas', badge: state.orderedTests.length ? <span className="text-xs opacity-70">{state.orderedTests.length}</span> : undefined },
                        { id: 'acciones', label: 'Acciones' },
                        { id: 'pizarra', label: 'Pizarra' },
                        { id: 'registro', label: 'Registro' },
                      ]
                }
              />
            </div>
            <div role="tabpanel">
              {(() => {
                const current = state.phase === 'manejo' && (tab === 'historia' || tab === 'exploracion' || tab === 'pizarra') ? 'acciones' : tab;
                switch (current) {
                  case 'historia': return <HistoryPanel {...props} />;
                  case 'exploracion': return <ExamPanel {...props} />;
                  case 'pruebas': return <TestsPanel {...props} />;
                  case 'acciones': return <ActionsPanel {...props} />;
                  case 'pizarra': return <Board {...props} />;
                  case 'registro': return <LogPanel {...props} />;
                }
              })()}
            </div>
          </div>
          <div className="order-first space-y-3 xl:order-none">
            <div className="card space-y-2 p-4">
              {state.phase === 'investigacion' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className="btn btn-sm" disabled={locked} onClick={() => dispatch({ type: 'WAIT', minutes: 10 })}>
                      <Hourglass size={14} aria-hidden="true" />Esperar 10 min
                    </button>
                    <button type="button" className="btn btn-sm" disabled={locked || pending === null} onClick={() => pending !== null && dispatch({ type: 'WAIT', minutes: pending - state.clock })}>
                      Próximo resultado
                    </button>
                  </div>
                  <button type="button" className="btn btn-primary w-full" disabled={investigatorBlocked} onClick={() => dispatch({ type: 'GO_TO_DIAGNOSIS' })}>
                    Formular diagnóstico
                  </button>
                  {investigatorBlocked && <p className="text-xs text-muted">Modo investigador: necesitas ≥2 hipótesis activas y ≥3 vínculos en la pizarra (ahora {activeHyp} y {linksCount}).</p>}
                </>
              )}
              {state.phase === 'manejo' && (
                <>
                  {!confirmFinish ? (
                    <button type="button" className="btn btn-primary w-full" onClick={() => setConfirmFinish(true)}>Terminar caso</button>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm">¿Has completado el tratamiento y decidido el destino del paciente? No podrás cambiar nada después.</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" className="btn btn-sm" onClick={() => setConfirmFinish(false)}>Seguir</button>
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => void finish()}>Sí, terminar</button>
                      </div>
                    </div>
                  )}
                  <button type="button" className="btn btn-sm btn-ghost w-full" onClick={() => dispatch({ type: 'BACK_TO_INVESTIGATION' })}>Volver a investigar</button>
                </>
              )}
            </div>
            <TutorPanel {...props} />
          </div>
        </div>
      )}
    </div>
  );
}
