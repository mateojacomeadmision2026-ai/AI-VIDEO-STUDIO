import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Pause, Play, Search, Volume2 } from 'lucide-react';
import { TEST_CATALOG, TEST_CATEGORY_LABEL, getTest } from '@/data/testCatalog';
import { resolveTestResult } from '@/engine/results';
import { isLocked, isResultReady, resultReadyAt } from '@/engine/session';
import type { ClinicalCase, SessionEvent, SessionState, TestCategory } from '@/engine/types';
import { ResultView } from '@/components/ResultView';
import { playSound, SOUND_INFO, stopSound } from '@/audio/auscultation';
import { usePrefs } from '@/store/prefs';
import type { CaseMode } from '@/progress/types';
import { ACTION_CATEGORY, EXAM_SYSTEM, HISTORY_CATEGORY, RATING, RELEVANCE, describeLog, fmtClock } from './labels';

export interface PanelProps {
  def: ClinicalCase;
  state: SessionState;
  dispatch: (e: SessionEvent) => void;
  mode: CaseMode;
}

function groupBy<T, K extends string>(items: T[], key: (t: T) => K): [K, T[]][] {
  const m = new Map<K, T[]>();
  for (const it of items) m.set(key(it), [...(m.get(key(it)) ?? []), it]);
  return [...m.entries()];
}

export function HistoryPanel({ def, state, dispatch }: PanelProps) {
  const locked = isLocked(state);
  return (
    <div className="space-y-4">
      {groupBy(def.history, (h) => h.category).map(([cat, items]) => (
        <div key={cat}>
          <h3 className="mb-1.5 text-sm font-semibold text-muted">{HISTORY_CATEGORY[cat]}</h3>
          <ul className="space-y-2">
            {items.map((h) => {
              const asked = state.askedHistory.includes(h.id);
              return (
                <li key={h.id} className="card p-3">
                  {asked ? (
                    <div>
                      <p className="text-sm font-semibold">{h.question}</p>
                      <p className="mt-1 text-sm">«{h.answer}»</p>
                    </div>
                  ) : (
                    <button type="button" disabled={locked} className="flex w-full items-center justify-between gap-2 text-left text-sm font-semibold hover:text-accent disabled:opacity-50" onClick={() => dispatch({ type: 'ASK', id: h.id })}>
                      <span>{h.question}</span>
                      <span className="chip shrink-0"><Clock size={12} aria-hidden="true" />{h.minutes ?? 2} min</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function SoundButton({ id }: { id: NonNullable<ClinicalCase['exam'][number]['sound']> }) {
  const enabled = usePrefs((s) => s.sound);
  const [playing, setPlaying] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  if (!enabled) return <p className="mt-2 text-xs text-muted">Sonido desactivado en Ajustes. {SOUND_INFO[id].description}</p>;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="btn btn-sm"
        aria-pressed={playing}
        onClick={() => {
          if (playing) {
            stopSound();
            setPlaying(false);
            return;
          }
          const ok = playSound(id, 8, () => setPlaying(false));
          setUnsupported(!ok);
          setPlaying(ok);
        }}
      >
        {playing ? <Pause size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
        {playing ? 'Detener' : 'Escuchar'}: {SOUND_INFO[id].label}
      </button>
      <span className="text-xs text-muted">{unsupported ? 'Tu navegador no admite Web Audio.' : 'Sonido sintetizado didáctico (no es una grabación real). Usa auriculares.'}</span>
    </div>
  );
}

export function ExamPanel({ def, state, dispatch }: PanelProps) {
  const locked = isLocked(state);
  return (
    <div className="space-y-4">
      {groupBy(def.exam, (e) => e.system).map(([sys, items]) => (
        <div key={sys}>
          <h3 className="mb-1.5 text-sm font-semibold text-muted">{EXAM_SYSTEM[sys]}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {items.map((m) => {
              const done = state.performedExam.includes(m.id);
              return (
                <li key={m.id} className="card p-3">
                  {done ? (
                    <div>
                      <p className="text-sm font-semibold">{m.label}</p>
                      <p className="mt-1 text-sm">{m.finding}</p>
                      {m.sound && <SoundButton id={m.sound} />}
                    </div>
                  ) : (
                    <button type="button" disabled={locked} className="flex w-full items-center justify-between gap-2 text-left text-sm font-semibold hover:text-accent disabled:opacity-50" onClick={() => dispatch({ type: 'EXAMINE', id: m.id })}>
                      <span>{m.label}</span>
                      <span className="chip shrink-0"><Clock size={12} aria-hidden="true" />{m.minutes ?? 3} min</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function TestsPanel({ def, state, dispatch, mode }: PanelProps) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const locked = isLocked(state);
  const ordered = state.orderedTests;
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return TEST_CATALOG.filter((t) => !ordered.some((o) => o.id === t.id) && (!n || t.label.toLowerCase().includes(n) || t.short.toLowerCase().includes(n)));
  }, [q, ordered]);
  return (
    <div className="space-y-5">
      {ordered.length > 0 && (
        <section aria-labelledby="pedidas">
          <h3 id="pedidas" className="mb-1.5 text-sm font-semibold text-muted">Pruebas solicitadas</h3>
          <ul className="space-y-2">
            {ordered.map((o) => {
              const t = getTest(o.id);
              const ready = isResultReady(state, o.id);
              const at = resultReadyAt(state, o.id) ?? 0;
              const res = ready ? resolveTestResult(def, o.id) : null;
              return (
                <li key={o.id} className="card p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{t.label}</p>
                    {ready ? (
                      <button type="button" className="btn btn-sm" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>
                        {open === o.id ? 'Ocultar resultado' : 'Ver resultado'}
                      </button>
                    ) : (
                      <span className="chip text-info"><Clock size={12} aria-hidden="true" />Disponible en {fmtClock(at - state.clock)}</span>
                    )}
                  </div>
                  {res && open === o.id && (
                    <div className="mt-3">
                      <ResultView result={res} />
                      {mode === 'aprendizaje' && (
                        <p className="mt-2 text-sm">
                          <span className={`font-semibold ${RELEVANCE[res.relevance].cls}`}>{RELEVANCE[res.relevance].label}.</span> {res.rationale}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section aria-labelledby="catalogo">
        <h3 id="catalogo" className="mb-1.5 text-sm font-semibold text-muted">Catálogo de pruebas</h3>
        <label className="relative mb-3 block">
          <span className="sr-only">Buscar prueba</span>
          <Search size={16} className="absolute left-3 top-3.5 text-muted" aria-hidden="true" />
          <input className="input pl-9" placeholder="Buscar prueba…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <p className="mb-3 text-xs text-muted">Cada prueba consume tiempo simulado y recursos. Pide solo lo que pueda cambiar tu decisión.</p>
        {groupBy(filtered, (t) => t.category as TestCategory).map(([cat, items]) => (
          <div key={cat} className="mb-3">
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{TEST_CATEGORY_LABEL[cat]}</h4>
            <ul className="grid gap-2 sm:grid-cols-2">
              {items.map((t) => (
                <li key={t.id} className="card flex items-start justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{t.label}</p>
                    <p className="text-xs text-muted">{t.description}</p>
                    <p className="mt-1 text-xs text-muted">{t.minutes} min · {t.cost} pts de recursos</p>
                  </div>
                  <button type="button" disabled={locked} className="btn btn-sm shrink-0" onClick={() => dispatch({ type: 'ORDER_TEST', id: t.id })} aria-label={`Solicitar ${t.label}`}>
                    Solicitar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

export function ActionsPanel({ def, state, dispatch, mode }: PanelProps) {
  const locked = isLocked(state);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Las decisiones son irreversibles y algunas tienen efectos sobre las constantes. Piensa antes de actuar: se valora la seguridad, no la rapidez.</p>
      {groupBy(def.actions, (a) => a.category).map(([cat, items]) => (
        <div key={cat}>
          <h3 className="mb-1.5 text-sm font-semibold text-muted">{ACTION_CATEGORY[cat]}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {items.map((a) => {
              const done = state.performedActions.includes(a.id);
              return (
                <li key={a.id} className={`card p-3 ${done ? 'border-accent/60' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{a.label}</p>
                    {done ? (
                      <span className="chip text-ok"><CheckCircle2 size={12} aria-hidden="true" />Hecho</span>
                    ) : (
                      <button type="button" disabled={locked} className="btn btn-sm shrink-0" onClick={() => { dispatch({ type: 'ACTION', id: a.id }); setLast(a.id); }}>
                        <Play size={13} aria-hidden="true" />Realizar
                      </button>
                    )}
                  </div>
                  {done && mode === 'aprendizaje' && (
                    <p className="mt-1 text-xs"><span className={`font-semibold ${RATING[a.rating].cls}`}>{RATING[a.rating].label}:</span> {a.feedback}</p>
                  )}
                  {done && mode !== 'aprendizaje' && last === a.id && <p className="mt-1 text-xs text-muted">Registrado. Recibirás la valoración en el informe final.</p>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function LogPanel({ def, state }: PanelProps) {
  return (
    <ol className="space-y-1.5 text-sm" aria-label="Registro cronológico">
      {state.log.map((e, i) => (
        <li key={i} className={`flex gap-3 ${e.type === 'evento' ? 'font-semibold text-warn' : ''}`}>
          <span className="tabular w-16 shrink-0 text-muted">{fmtClock(e.t)}</span>
          <span>{describeLog(def, e)}</span>
        </li>
      ))}
    </ol>
  );
}
