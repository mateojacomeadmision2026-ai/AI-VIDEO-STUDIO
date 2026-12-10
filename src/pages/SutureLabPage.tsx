import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { SutureScene } from '@/scenes/suture-lab/SutureScene';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Pill, ProgressBar, Stat } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { useSutureLab, type LabMode, type LabView } from '@/stores/sutureLabStore';
import {
  STEP_LABEL, STEP_ORDER, STEP_TOOL, TOOL_LABEL, computeSutureMetrics, currentStitch, stepsCompleted, stepsTotal, type Tool,
} from '@/simulations/suture/engine';
import { precisionMetrics, trajectoryMetrics } from '@/simulations/training/exercises';

const MODES: { id: LabMode; label: string; desc: string }[] = [
  { id: 'suture', label: 'Aproximación de bordes', desc: 'Puntos simples sobre material sintético virtual: presentar el borde, pasar la aguja, anudar y cortar.' },
  { id: 'trajectory', label: 'Seguimiento de trayectoria', desc: 'Recorre la curva manteniendo la punta del instrumento dentro del corredor.' },
  { id: 'precision', label: 'Coordinación de precisión', desc: 'Toca el centro de cada objetivo en el orden indicado.' },
];

const TOOLS: Tool[] = ['forceps', 'needleHolder', 'scissors'];
const TOOL_ICON: Record<Tool, 'instruments' | 'suture' | 'focus'> = { forceps: 'focus', needleHolder: 'suture', scissors: 'instruments' };

const fmtTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function useTick(ms = 500) {
  const [, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}

function StepGuide() {
  const s = useSutureLab((x) => x.suture);
  const st = currentStitch(s);
  const instructions: Record<string, string> = {
    stabilize: 'Con la pinza, toca el borde de la herida marcado en ámbar para presentarlo.',
    pass: 'Con el portaagujas, pulsa en el punto de entrada (cian) y, sin soltar, arrastra a través de la herida hasta el punto de salida. Suelta allí.',
    tie: 'Con el portaagujas, pulsa sobre el nudo (azul) y arrastra alejándote para tensar. Suelta cuando los bordes queden aproximados sin fruncirse.',
    cut: 'Con las tijeras, toca el hilo dentro del tramo verde para dejar un cabo de longitud adecuada.',
  };
  if (s.phase === 'finished') return <p className="text-[13px] text-signal-green">Ejercicio completado. Revisa tus resultados.</p>;
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="eyebrow">Punto {s.stitchIndex + 1} de {s.stitches.length}</p>
        <Pill tone="blue">{TOOL_LABEL[STEP_TOOL[s.step]]}</Pill>
      </div>
      <ol className="mt-3 space-y-1.5">
        {STEP_ORDER.map((k, i) => {
          const idx = STEP_ORDER.indexOf(s.step);
          const state = i < idx ? 'done' : i === idx ? 'now' : 'next';
          return (
            <li key={k} className={`flex items-center gap-2.5 text-[13px] ${state === 'now' ? 'text-white' : state === 'done' ? 'text-ink-400' : 'text-ink-500'}`}>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] ${state === 'done' ? 'bg-signal-green/20 text-signal-green' : state === 'now' ? 'bg-clinical-500 text-white' : 'bg-white/[0.06]'}`}>
                {state === 'done' ? <Icon name="check" size={12} /> : i + 1}
              </span>
              {STEP_LABEL[k]}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 rounded-2xl bg-white/[0.04] p-3 text-[12.5px] leading-relaxed text-ink-200">{instructions[s.step]}</p>
      {s.phase === 'needleIn' && <p className="mt-2 text-[12px] text-signal-cyan">Aguja dentro del material: arrastra hacia la salida…</p>}
      {s.phase === 'tying' && (
        <div className="mt-2">
          <div className="flex justify-between text-[12px] text-ink-300"><span>Tensión simulada</span><span className="tabular">{s.liveTension.toFixed(2)}</span></div>
          <div className="relative mt-1 h-2 rounded-full bg-white/[0.07]">
            <div className="absolute inset-y-0 rounded-full bg-signal-green/30" style={{ left: `${(s.config.tensionRange[0] / 2) * 100}%`, width: `${((s.config.tensionRange[1] - s.config.tensionRange[0]) / 2) * 100}%` }} />
            <div className="absolute top-1/2 h-3.5 w-1 -translate-y-1/2 rounded bg-white" style={{ left: `${Math.min(1, s.liveTension / 2) * 100}%` }} />
          </div>
        </div>
      )}
      {st && st.passAttempts > 1 && <p className="mt-2 text-[11.5px] text-ink-400">Intentos de pase en este punto: {st.passAttempts}</p>}
    </div>
  );
}

function LiveMetrics() {
  useTick();
  const mode = useSutureLab((s) => s.mode);
  const suture = useSutureLab((s) => s.suture);
  const traj = useSutureLab((s) => s.trajectory);
  const prec = useSutureLab((s) => s.precision);
  const now = performance.now();
  if (mode === 'suture') {
    const m = computeSutureMetrics(suture, now);
    return (
      <div className="grid grid-cols-3 gap-x-4 gap-y-3">
        <Stat label="Tiempo" value={fmtTime(m.durationMs)} />
        <Stat label="Desviación" value={m.meanDeviationCm.toFixed(2)} unit="cm" />
        <Stat label="Precisión" value={m.precision.toFixed(0)} unit="/100" />
        <Stat label="Intentos" value={m.attempts} />
        <Stat label="Contactos" value={m.unwantedContacts} tone={m.unwantedContacts ? 'warn' : 'default'} />
        <Stat label="Pasos" value={`${stepsCompleted(suture)}/${stepsTotal(suture)}`} />
      </div>
    );
  }
  if (mode === 'trajectory') {
    const m = trajectoryMetrics(traj, now);
    return (
      <div className="grid grid-cols-3 gap-x-4 gap-y-3">
        <Stat label="Tiempo" value={fmtTime(m.durationMs)} />
        <Stat label="Desv. media" value={m.meanDeviationCm.toFixed(2)} unit="cm" />
        <Stat label="Precisión" value={m.precision.toFixed(0)} unit="/100" />
        <Stat label="Recorrido" value={(m.coverage * 100).toFixed(0)} unit="%" />
        <Stat label="Salidas" value={m.exits} tone={m.exits ? 'warn' : 'default'} />
        <Stat label="Trazos" value={m.strokes} />
      </div>
    );
  }
  const m = precisionMetrics(prec, now);
  return (
    <div className="grid grid-cols-3 gap-x-4 gap-y-3">
      <Stat label="Tiempo" value={fmtTime(m.durationMs)} />
      <Stat label="Desv. media" value={m.meanDeviationCm.toFixed(2)} unit="cm" />
      <Stat label="Precisión" value={m.precision.toFixed(0)} unit="/100" />
      <Stat label="Objetivos" value={`${m.completed}/${m.total}`} />
      <Stat label="Fallos" value={m.misses} tone={m.misses ? 'warn' : 'default'} />
      <Stat label="Toques" value={m.taps} />
    </div>
  );
}

function EventLog() {
  const events = useSutureLab((s) => s.suture.events);
  const last = events.slice(-6).reverse();
  if (!last.length) return <p className="text-[12px] text-ink-500">Aún no hay eventos registrados.</p>;
  return (
    <ul className="space-y-1.5" aria-live="polite">
      {last.map((e, i) => (
        <li key={`${e.t}-${i}`} className={`flex gap-2 text-[12px] leading-snug ${e.kind === 'error' ? 'text-signal-amber' : e.kind === 'success' ? 'text-signal-green' : 'text-ink-300'}`}>
          <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
          {e.message}
        </li>
      ))}
    </ul>
  );
}

function Results({ onClose }: { onClose: () => void }) {
  const session = useSutureLab((s) => s.savedSession);
  const startReplay = useSutureLab((s) => s.startReplay);
  const reset = useSutureLab((s) => s.reset);
  if (!session) return null;
  const m = session.metrics;
  const tone = m.score >= 80 ? 'good' : m.score >= 50 ? 'warn' : 'bad';
  const uniqueErrors = [...new Set(m.errors)].slice(0, 6);
  return (
    <motion.div className="absolute inset-0 z-30 grid place-items-center bg-black/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div role="dialog" aria-label="Resultados de la práctica" className="glass-strong max-h-full w-full max-w-lg overflow-y-auto rounded-3xl p-6" initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }}>
        <p className="eyebrow">Resultados de la simulación</p>
        <div className="mt-2 flex items-end gap-3">
          <span className={`tabular text-5xl font-semibold ${tone === 'good' ? 'text-signal-green' : tone === 'warn' ? 'text-signal-amber' : 'text-signal-red'}`}>{m.score}</span>
          <span className="pb-2 text-sm text-ink-400">/ 100 puntos en este ejercicio</span>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-4">
          <Stat label="Tiempo" value={fmtTime(m.durationMs)} />
          <Stat label="Desviación" value={m.meanDeviationCm.toFixed(2)} unit="cm" />
          <Stat label="Precisión" value={m.precision.toFixed(0)} unit="/100" />
          <Stat label="Intentos" value={m.attempts} />
          <Stat label="Contactos no deseados" value={m.unwantedContacts} />
          <Stat label="Pasos" value={`${m.stepsCompleted}/${m.stepsTotal}`} />
        </div>
        {uniqueErrors.length > 0 && (
          <div className="mt-5">
            <p className="eyebrow mb-2">Aspectos a mejorar</p>
            <ul className="space-y-1 text-[12.5px] text-ink-200">{uniqueErrors.map((e) => <li key={e}>· {e}</li>)}</ul>
          </div>
        )}
        <div className="mt-5"><Disclaimer compact>Estos resultados describen tu desempeño dentro de esta simulación geométrica simplificada. No miden competencia quirúrgica real ni reproducen fuerzas o tejidos reales.</Disclaimer></div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {session.replay && session.replay.length > 1 && <Button icon="replay" onClick={() => { startReplay(session.replay ?? []); onClose(); }}>Ver repetición</Button>}
          <Button icon="reset" onClick={() => { reset(); onClose(); }}>Repetir</Button>
          <Button variant="primary" onClick={onClose}>Cerrar</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SutureLabPage() {
  const mode = useSutureLab((s) => s.mode);
  const setMode = useSutureLab((s) => s.setMode);
  const tool = useSutureLab((s) => s.suture.tool);
  const selectTool = useSutureLab((s) => s.selectTool);
  const reset = useSutureLab((s) => s.reset);
  const cameraMode = useSutureLab((s) => s.cameraMode);
  const setCameraMode = useSutureLab((s) => s.setCameraMode);
  const view = useSutureLab((s) => s.view);
  const setView = useSutureLab((s) => s.setView);
  const finishAndSave = useSutureLab((s) => s.finishAndSave);
  const replayPlaying = useSutureLab((s) => s.replayPlaying);
  const stopReplay = useSutureLab((s) => s.stopReplay);
  const lastFeedback = useSutureLab((s) => s.lastFeedback);
  const finished = useSutureLab((s) =>
    s.mode === 'suture' ? s.suture.phase === 'finished' : s.mode === 'trajectory' ? s.trajectory.endTime !== null : s.precision.endTime !== null,
  );
  const progress = useSutureLab((s) =>
    s.mode === 'suture' ? stepsCompleted(s.suture) / stepsTotal(s.suture) : s.mode === 'trajectory' ? s.trajectory.maxArc / s.trajectory.pathLength : s.precision.index / s.precision.targets.length,
  );
  const [showResults, setShowResults] = useState(false);
  const [panelOpen, setPanelOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768);
  const currentStep = useSutureLab((s) => (s.suture.phase === 'finished' ? null : STEP_LABEL[s.suture.step]));
  const modeInfo = useMemo(() => MODES.find((m) => m.id === mode), [mode]);

  useEffect(() => {
    if (finished) {
      finishAndSave();
      setShowResults(true);
    }
  }, [finished, finishAndSave]);

  useEffect(() => () => useSutureLab.getState().reset(), []);

  // Atajos de teclado: 1/2/3 instrumentos, R reiniciar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === '1') selectTool('forceps');
      if (e.key === '2') selectTool('needleHolder');
      if (e.key === '3') selectTool('scissors');
      if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectTool, reset]);

  const flash = lastFeedback && performance.now() - lastFeedback.at < 600;

  return (
    <div className="scene-bg relative h-full">
      <SceneCanvas label="Laboratorio de suturas: almohadilla sintética virtual con instrumentos manipulables" camera={{ position: [0, 11, 10.5], fov: 40, near: 0.1, far: 80 }}>
        <SutureScene />
      </SceneCanvas>
      <AnimatePresence>
        {flash && (
          <motion.div key={lastFeedback?.at} className={`pointer-events-none absolute inset-0 ring-4 ring-inset ${lastFeedback?.ok ? 'ring-signal-green/40' : 'ring-signal-red/40'}`} initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />
        )}
      </AnimatePresence>

      {/* Cabecera */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-3 p-4 pl-16 lg:pl-5">
        <div className="pointer-events-auto max-w-md">
          <p className="eyebrow hidden md:block">Laboratorio de suturas · Módulo de práctica</p>
          <h1 className="mt-1.5 text-lg font-semibold tracking-tight text-white md:mt-1 md:text-2xl">{modeInfo?.label}</h1>
          <p className="mt-1 hidden text-[12.5px] text-ink-400 sm:block">{modeInfo?.desc}</p>
          <div className="mt-2 w-48"><ProgressBar value={progress} tone={finished ? 'green' : 'blue'} /></div>
        </div>
        <div className="pointer-events-auto glass no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full p-1">
          {MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => setMode(m.id)} className={`h-8 shrink-0 rounded-full px-3 text-[12.5px] font-medium ${mode === m.id ? 'bg-white/[0.12] text-white' : 'text-ink-300 hover:text-white'}`}>
              {m.id === 'suture' ? 'Sutura' : m.id === 'trajectory' ? 'Trayectoria' : 'Precisión'}
            </button>
          ))}
          <Link to="/instrumental?quiz=1" className="flex h-8 shrink-0 items-center rounded-full px-3 text-[12.5px] font-medium text-ink-300 hover:text-white">Reconocimiento</Link>
        </div>
      </div>

      {/* Panel lateral */}
      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="glass-strong absolute bottom-24 left-3 right-3 z-10 max-h-[42%] overflow-y-auto rounded-3xl p-4 md:bottom-auto md:left-4 md:right-auto md:top-36 md:max-h-[calc(100%-13rem)] md:w-[320px]"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow">{mode === 'suture' ? 'Guía de pasos' : 'Métricas'}</p>
              <IconButton icon="close" label="Ocultar panel" onClick={() => setPanelOpen(false)} />
            </div>
            {mode === 'suture' && <StepGuide />}
            <div className={mode === 'suture' ? 'mt-5 border-t hairline pt-4' : ''}>
              <LiveMetrics />
            </div>
            {mode === 'suture' && (
              <div className="mt-5 border-t hairline pt-4">
                <p className="eyebrow mb-2">Registro</p>
                <EventLog />
              </div>
            )}
            <div className="mt-4">
              <Disclaimer compact>Modelo geométrico simplificado, sin fuerzas ni háptica. Ver limitaciones en la documentación.</Disclaimer>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Indicación compacta en móvil cuando el panel está oculto */}
      {!panelOpen && mode === 'suture' && currentStep && (
        <button type="button" onClick={() => setPanelOpen(true)} className="glass absolute inset-x-3 bottom-[4.25rem] z-10 flex items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-left text-[12.5px] text-ink-100 md:hidden">
          <span><span className="text-ink-400">Paso actual · </span>{currentStep}</span>
          <Icon name="info" size={16} className="shrink-0 text-clinical-400" />
        </button>
      )}
      {/* Barra inferior: instrumentos y controles */}
      <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
        <div className="glass no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1">
          {mode === 'suture' &&
            TOOLS.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => selectTool(t)}
                aria-pressed={tool === t}
                title={`${TOOL_LABEL[t]} (tecla ${i + 1})`}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-[12.5px] font-medium ${tool === t ? 'bg-clinical-500 text-white' : 'text-ink-200 hover:bg-white/[0.08]'}`}
              >
                <Icon name={TOOL_ICON[t]} size={16} />
                {TOOL_LABEL[t]}
              </button>
            ))}
          {mode === 'suture' && <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />}
          {(['oblicua', 'cenital', 'cercana'] as LabView[]).map((v) => (
            <button key={v} type="button" onClick={() => setView(v)} className={`h-10 shrink-0 rounded-full px-3 text-[12.5px] capitalize ${view === v ? 'bg-white/[0.12] text-white' : 'text-ink-300 hover:text-white'}`}>{v}</button>
          ))}
          <IconButton icon="or" label={cameraMode ? 'Modo cámara activo: pulsa para volver a los instrumentos' : 'Mover cámara con un dedo / clic izquierdo'} active={cameraMode} onClick={() => setCameraMode(!cameraMode)} />
          <IconButton icon="reset" label="Reiniciar ejercicio (R)" onClick={reset} />
          {!panelOpen && <IconButton icon="info" label="Mostrar panel" onClick={() => setPanelOpen(true)} />}
          {replayPlaying ? (
            <Button size="sm" icon="pause" onClick={stopReplay}>Detener repetición</Button>
          ) : (
            <Button size="sm" variant="primary" icon="check" onClick={() => { finishAndSave(); setShowResults(true); }}>Terminar</Button>
          )}
        </div>
      </div>
      {cameraMode && <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 rounded-full bg-clinical-500/90 px-3 py-1 text-[12px] text-white">Modo cámara: arrastra para girar · pellizca para acercar</div>}

      <AnimatePresence>{showResults && <Results onClose={() => setShowResults(false)} />}</AnimatePresence>
    </div>
  );
}
