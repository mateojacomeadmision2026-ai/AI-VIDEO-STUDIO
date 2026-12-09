import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { AtlasScene } from '@/scenes/anatomy/AtlasScene';
import { VIEW_LABEL } from '@/scenes/anatomy/views';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Pill } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { GUIDED_TOUR, LAYERS, ORGANS, ORGAN_BY_ID, type OrganInfo } from '@/educational-content/organs';
import { useAtlas, type AtlasView } from '@/stores/atlasStore';
import { useProgress } from '@/stores/progressStore';
import { qualityProfile, useSettings } from '@/stores/settingsStore';
import { seededRandom } from '@/simulations/geometry/vec';

type Mode = 'explore' | 'tour' | 'identify';

function OrganQuizBlock({ organ }: { organ: OrganInfo }) {
  const [choice, setChoice] = useState<number | null>(null);
  const addQuizResult = useProgress((s) => s.addQuizResult);
  useEffect(() => setChoice(null), [organ.id]);
  const q = organ.quiz;
  return (
    <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <p className="eyebrow mb-2">Comprueba lo aprendido</p>
      <p className="text-[14px] font-medium text-white">{q.question}</p>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, i) => {
          const answered = choice !== null;
          const correct = i === q.answer;
          const tone = !answered ? 'border-white/[0.08] hover:bg-white/[0.05]' : correct ? 'border-signal-green/50 bg-signal-green/10' : i === choice ? 'border-signal-red/50 bg-signal-red/10' : 'border-white/[0.05] opacity-60';
          return (
            <button
              key={o}
              type="button"
              disabled={answered}
              onClick={() => {
                setChoice(i);
                addQuizResult({ source: 'organ-card', topic: organ.id, correct: i === q.answer ? 1 : 0, total: 1 });
              }}
              className={`rounded-xl border px-3 py-2 text-left text-[13px] text-ink-100 transition-colors ${tone}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {choice !== null && <p className="mt-3 text-[13px] leading-relaxed text-ink-300">{choice === q.answer ? '✓ Correcto. ' : '✗ No es correcto. '}{q.explanation}</p>}
    </div>
  );
}

function OrganCard({ organ, onClose }: { organ: OrganInfo; onClose: () => void }) {
  const isolated = useAtlas((s) => s.isolated);
  const toggleIsolate = useAtlas((s) => s.toggleIsolate);
  const focusSelected = useAtlas((s) => s.focusSelected);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 border-b hairline px-5 pb-4 pt-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: organ.color }} />
            <Pill tone="blue">{LAYERS.find((l) => l.id === organ.layer)?.label}</Pill>
          </div>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">{organ.name}</h2>
          <p className="text-[13px] italic text-ink-400">{organ.latin}</p>
        </div>
        <IconButton icon="close" label="Cerrar ficha" onClick={onClose} />
      </div>
      <div className="flex gap-2 px-5 py-3">
        <Button size="sm" icon="focus" active={isolated} onClick={toggleIsolate}>{isolated ? 'Mostrar todo' : 'Aislar'}</Button>
        <Button size="sm" icon="eye" onClick={focusSelected}>Enfocar</Button>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-6 text-[13.5px] leading-relaxed text-ink-200">
        <section>
          <h3 className="eyebrow mb-1">Ubicación</h3>
          <p>{organ.location}</p>
        </section>
        <section>
          <h3 className="eyebrow mb-1">Relaciones anatómicas</h3>
          <ul className="list-disc space-y-1 pl-4 marker:text-ink-500">{organ.relations.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>
        <section>
          <h3 className="eyebrow mb-1">Función principal</h3>
          <p>{organ.function}</p>
        </section>
        {organ.bloodSupply && (
          <section>
            <h3 className="eyebrow mb-1">Irrigación general</h3>
            <p>{organ.bloodSupply}</p>
          </section>
        )}
        <section>
          <h3 className="eyebrow mb-1">Relevancia en educación quirúrgica</h3>
          <p>{organ.surgicalRelevance}</p>
        </section>
        <section>
          <h3 className="eyebrow mb-1">Curiosidades</h3>
          <ul className="list-disc space-y-1 pl-4 marker:text-ink-500">{organ.curiosities.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>
        {organ.advancedNote && (
          <div className="rounded-2xl border border-signal-amber/25 bg-signal-amber/[0.06] p-3 text-[12.5px] text-ink-200">
            <span className="font-medium text-signal-amber">Requiere formación clínica especializada · </span>
            {organ.advancedNote}
          </div>
        )}
        <OrganQuizBlock organ={organ} />
      </div>
    </div>
  );
}

function LayerPanel() {
  const hiddenLayers = useAtlas((s) => s.hiddenLayers);
  const toggleLayer = useAtlas((s) => s.toggleLayer);
  const select = useAtlas((s) => s.select);
  const selectedId = useAtlas((s) => s.selectedId);
  return (
    <div>
      <p className="eyebrow mb-2 px-1">Capas</p>
      <ul className="space-y-0.5">
        {LAYERS.map((l) => {
          const hidden = hiddenLayers.includes(l.id);
          return (
            <li key={l.id}>
              <button type="button" onClick={() => toggleLayer(l.id)} aria-pressed={!hidden} className="flex h-9 w-full items-center justify-between rounded-xl px-2.5 text-[13px] text-ink-200 hover:bg-white/[0.05]">
                <span className={hidden ? 'text-ink-500 line-through' : ''}>{l.label}</span>
                <Icon name={hidden ? 'eyeOff' : 'eye'} size={16} className={hidden ? 'text-ink-500' : 'text-clinical-400'} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="eyebrow mb-2 mt-5 px-1">Estructuras</p>
      <ul className="space-y-0.5">
        {ORGANS.map((o) => (
          <li key={o.id}>
            <button type="button" onClick={() => select(o.id)} className={`flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-[13px] ${selectedId === o.id ? 'bg-clinical-500/15 text-white' : 'text-ink-300 hover:bg-white/[0.05]'}`}>
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: o.color }} />
              <span className="truncate">{o.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ID_TARGETS = ORGANS.filter((o) => o.layer === 'viscera' || o.layer === 'vessels').map((o) => o.id);

export default function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('tour') ? 'tour' : 'explore');
  const [tourIndex, setTourIndex] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [idRound, setIdRound] = useState<{ order: string[]; i: number; correct: number; feedback: string | null }>({ order: [], i: 0, correct: 0, feedback: null });
  const selectedId = useAtlas((s) => s.selectedId);
  const select = useAtlas((s) => s.select);
  const view = useAtlas((s) => s.view);
  const setView = useAtlas((s) => s.setView);
  const transparent = useAtlas((s) => s.transparent);
  const toggleTransparent = useAtlas((s) => s.toggleTransparent);
  const cutaway = useAtlas((s) => s.cutaway);
  const toggleCutaway = useAtlas((s) => s.toggleCutaway);
  const reset = useAtlas((s) => s.reset);
  const focusSelected = useAtlas((s) => s.focusSelected);
  const markOrganExplored = useProgress((s) => s.markOrganExplored);
  const addQuizResult = useProgress((s) => s.addQuizResult);
  const showLabels = useSettings((s) => s.prefs.showLabels);
  const updatePrefs = useSettings((s) => s.update);
  const quality = useSettings((s) => s.prefs.quality);
  const detail = qualityProfile(quality).segments;

  useEffect(() => () => reset(), [reset]);

  useEffect(() => {
    if (selectedId && mode !== 'identify') {
      markOrganExplored(selectedId);
      setPanelOpen(true);
    }
  }, [selectedId, mode, markOrganExplored]);

  // Recorrido guiado: selecciona y enfoca cada estructura.
  useEffect(() => {
    if (mode !== 'tour') return;
    const step = GUIDED_TOUR[tourIndex];
    if (!step) return;
    select(step.organId);
    const t = setTimeout(focusSelected, 30);
    return () => clearTimeout(t);
  }, [mode, tourIndex, select, focusSelected]);

  const startIdentify = useCallback(() => {
    const rnd = seededRandom(Date.now() % 100000);
    const order = [...ID_TARGETS].sort(() => rnd() - 0.5).slice(0, 5);
    reset();
    setIdRound({ order, i: 0, correct: 0, feedback: null });
    setMode('identify');
  }, [reset]);

  const onPick = useCallback(
    (id: string) => {
      if (mode === 'identify') {
        setIdRound((r) => {
          const target = r.order[r.i];
          if (!target || r.i >= r.order.length) return r;
          const ok = id === target;
          const correct = r.correct + (ok ? 1 : 0);
          const i = r.i + 1;
          const feedback = ok ? `✓ Correcto: ${ORGAN_BY_ID[target]?.name}.` : `✗ Tocaste ${ORGAN_BY_ID[id]?.name ?? 'otra estructura'}; buscábamos ${ORGAN_BY_ID[target]?.name}.`;
          if (i >= r.order.length) addQuizResult({ source: 'organ-id-3d', topic: 'abdomen', correct, total: r.order.length });
          return { ...r, i, correct, feedback };
        });
        return;
      }
      select(id);
      setPanelOpen(true);
    },
    [mode, select, addQuizResult],
  );

  const organ = selectedId ? ORGAN_BY_ID[selectedId] : undefined;
  const views = useMemo(() => Object.keys(VIEW_LABEL) as AtlasView[], []);
  const currentTarget = idRound.order[idRound.i];

  return (
    <div className="relative flex h-full">
      {/* Panel izquierdo (escritorio) */}
      <aside className="glass-strong z-10 hidden w-[230px] shrink-0 flex-col overflow-y-auto border-r hairline p-3 md:flex">
        <LayerPanel />
      </aside>

      <section className="scene-bg relative min-w-0 flex-1">
        <SceneCanvas
          label="Modelo 3D esquemático del abdomen. Usa la lista de estructuras como alternativa accesible."
          camera={{ position: [0, 0.3, 8.6], fov: 38, near: 0.05, far: 60 }}
          onPointerMissed={() => mode === 'explore' && select(null)}
        >
          <AtlasScene onPick={onPick} detail={detail} labels={showLabels && mode !== 'identify'} />
        </SceneCanvas>

        {/* Cabecera flotante */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4 pl-16 lg:pl-5">
          <div className="pointer-events-auto">
            <p className="eyebrow hidden md:block">Atlas anatómico 3D · Región abdominal</p>
            <h1 className="mt-1.5 text-lg font-semibold tracking-tight text-white md:mt-1 md:text-2xl">Abdomen</h1>
            <p className="mt-1 hidden max-w-sm text-[12px] text-ink-400 md:block">Representación esquemática original: respeta la topografía general, no la forma exacta de los órganos.</p>
          </div>
          <div className="pointer-events-auto flex gap-1.5 rounded-full p-1 glass">
            {(['explore', 'tour', 'identify'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => (m === 'identify' ? startIdentify() : (setMode(m), m === 'tour' ? setTourIndex(0) : setParams({})))}
                className={`h-8 rounded-full px-2.5 text-[12px] font-medium md:px-3 md:text-[12.5px] ${mode === m ? 'bg-white/[0.12] text-white' : 'text-ink-300 hover:text-white'}`}
              >
                {m === 'explore' ? 'Explorar' : m === 'tour' ? 'Recorrido' : 'Identificar'}
              </button>
            ))}
          </div>
        </div>

        {/* Recorrido guiado */}
        <AnimatePresence>
          {mode === 'tour' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="glass absolute bottom-24 left-1/2 w-[min(92%,520px)] -translate-x-1/2 rounded-3xl p-4 md:bottom-20">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Recorrido guiado · {tourIndex + 1}/{GUIDED_TOUR.length}</p>
                <button type="button" className="text-[12px] text-ink-400 hover:text-white" onClick={() => setMode('explore')}>Salir</button>
              </div>
              <p className="mt-2 text-[14px] text-ink-100">{GUIDED_TOUR[tourIndex]?.text}</p>
              <div className="mt-3 flex justify-between">
                <Button size="sm" icon="chevronLeft" disabled={tourIndex === 0} onClick={() => setTourIndex((i) => i - 1)}>Anterior</Button>
                <Button size="sm" variant="ghost" onClick={() => setPanelOpen(true)}>Ver ficha</Button>
                {tourIndex < GUIDED_TOUR.length - 1 ? (
                  <Button size="sm" variant="primary" onClick={() => setTourIndex((i) => i + 1)}>Siguiente</Button>
                ) : (
                  <Button size="sm" variant="primary" icon="check" onClick={() => setMode('explore')}>Terminar</Button>
                )}
              </div>
            </motion.div>
          )}
          {mode === 'identify' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass absolute bottom-24 left-1/2 w-[min(92%,480px)] -translate-x-1/2 rounded-3xl p-4 text-center md:bottom-20" aria-live="polite">
              {currentTarget ? (
                <>
                  <p className="eyebrow">Identificación 3D · {idRound.i + 1}/{idRound.order.length}</p>
                  <p className="mt-2 text-[15px] text-white">
                    Toca en el modelo: <span className="font-semibold text-clinical-300">{ORGAN_BY_ID[currentTarget]?.name}</span>
                  </p>
                  <p className="mt-1 text-[12px] text-ink-400">Puedes ocultar capas o girar el modelo para encontrarla. Las etiquetas están ocultas.</p>
                </>
              ) : (
                <>
                  <p className="eyebrow">Resultado</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{idRound.correct}/{idRound.order.length}</p>
                  <div className="mt-3 flex justify-center gap-2">
                    <Button size="sm" onClick={startIdentify} icon="reset">Repetir</Button>
                    <Button size="sm" variant="primary" onClick={() => setMode('explore')}>Volver a explorar</Button>
                  </div>
                </>
              )}
              {idRound.feedback && <p className="mt-2 text-[13px] text-ink-200">{idRound.feedback}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Barra de herramientas */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
          <div className="glass no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1">
            {views.map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} className={`h-9 shrink-0 rounded-full px-3 text-[12.5px] ${view === v ? 'bg-white/[0.12] text-white' : 'text-ink-300 hover:text-white'}`}>
                {VIEW_LABEL[v]}
              </button>
            ))}
            <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
            <IconButton icon="transparency" label="Transparencia de capas superficiales" active={transparent} onClick={toggleTransparent} />
            <IconButton icon="layers" label="Corte anterior escalonado" active={cutaway} onClick={toggleCutaway} />
            <IconButton icon="tag" label="Etiquetas" active={showLabels && mode !== 'identify'} onClick={() => updatePrefs({ showLabels: !showLabels })} />
            <IconButton icon="reset" label="Restablecer vista" onClick={reset} />
            <IconButton icon="layers" label="Capas y estructuras" className="md:hidden" onClick={() => { select(null); setPanelOpen(true); }} />
          </div>
        </div>
      </section>

      {/* Ficha (escritorio: lateral; móvil: hoja inferior) */}
      <AnimatePresence>
        {panelOpen && (organ || mode === 'explore') && (
          <motion.aside
            key="sheet"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="glass-strong absolute inset-x-2 bottom-2 top-[38%] z-20 overflow-hidden rounded-3xl md:inset-auto md:bottom-4 md:right-4 md:top-4 md:w-[360px]"
            aria-label={organ ? `Ficha: ${organ.name}` : 'Capas y estructuras'}
          >
            {organ ? (
              <OrganCard organ={organ} onClose={() => { setPanelOpen(false); select(null); }} />
            ) : (
              <div className="h-full overflow-y-auto p-4">
                <div className="mb-2 flex justify-end"><IconButton icon="close" label="Cerrar" onClick={() => setPanelOpen(false)} /></div>
                <LayerPanel />
                <div className="mt-4"><Disclaimer compact /></div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
