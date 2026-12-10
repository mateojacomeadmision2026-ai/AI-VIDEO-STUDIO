import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bounds, ContactShadows, OrbitControls, PresentationControls } from '@react-three/drei';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { InstrumentModel } from '@/scenes/instruments/models';
import { MODEL_LENGTH } from '@/scenes/instruments/dimensions';
import { CATEGORY_LABEL, INSTRUMENTS, INSTRUMENT_BY_ID, type InstrumentModelKind } from '@/educational-content/instruments';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Panel';
import { Disclaimer } from '@/components/ui/Disclaimer';
import { useProgress } from '@/stores/progressStore';
import { useSettings } from '@/stores/settingsStore';
import { seededRandom } from '@/simulations/geometry/vec';

type Mode = 'inspect' | 'compare' | 'quiz';

function Viewer({ kinds, autoRotate }: { kinds: InstrumentModelKind[]; autoRotate: boolean }) {
  const reduced = useSettings((s) => s.prefs.reducedMotion);
  return (
    <>
      <color attach="background" args={['#0a0d12']} />
      <hemisphereLight args={['#eef4ff', '#1a1e25', 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={2} castShadow />
      <directionalLight position={[-8, 4, -6]} intensity={0.6} color="#9cc7ff" />
      <Bounds fit clip observe margin={1.15} key={kinds.join('|')}>
        <group>
          {kinds.map((k, i) => (
            <group key={k} position={[-MODEL_LENGTH[k] / 2, 0, (i - (kinds.length - 1) / 2) * 5]}>
              <InstrumentModel kind={k} open={k.includes('Scissors') || k === 'metzenbaum' ? 0.25 : 0} />
            </group>
          ))}
        </group>
      </Bounds>
      <ContactShadows position={[0, -1.2, 0]} opacity={0.5} scale={40} blur={2.4} far={6} />
      <OrbitControls makeDefault enablePan={false} autoRotate={autoRotate && !reduced} autoRotateSpeed={0.8} minDistance={4} maxDistance={60} />
    </>
  );
}

function QuizViewer({ kind }: { kind: InstrumentModelKind }) {
  return (
    <>
      <color attach="background" args={['#0a0d12']} />
      <hemisphereLight args={['#eef4ff', '#1a1e25', 0.7]} />
      <directionalLight position={[6, 12, 8]} intensity={2} />
      <PresentationControls global polar={[-0.6, 0.6]} azimuth={[-1.2, 1.2]}>
        <Bounds fit clip observe margin={1.2} key={kind}>
          <group position={[-MODEL_LENGTH[kind] / 2, 0, 0]} rotation={[0.5, 0, 0]}>
            <InstrumentModel kind={kind} />
          </group>
        </Bounds>
      </PresentationControls>
    </>
  );
}

const QUIZ_LEN = 6;

function makeQuiz(seed: number) {
  const rnd = seededRandom(seed);
  const pool = [...INSTRUMENTS].sort(() => rnd() - 0.5).slice(0, QUIZ_LEN);
  return pool.map((target) => {
    const distractors = INSTRUMENTS.filter((i) => i.id !== target.id).sort(() => rnd() - 0.5).slice(0, 3);
    const options = [target, ...distractors].sort(() => rnd() - 0.5).map((o) => o.id);
    return { target: target.id, options };
  });
}

function Quiz({ onExit }: { onExit: () => void }) {
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const quiz = useMemo(() => makeQuiz(seed), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<InstrumentModelKind | null>(null);
  const [correct, setCorrect] = useState(0);
  const addQuizResult = useProgress((s) => s.addQuizResult);
  const q = quiz[i];
  const done = i >= quiz.length;

  const choose = (id: InstrumentModelKind) => {
    if (!q || picked) return;
    setPicked(id);
    const ok = id === q.target;
    const nc = correct + (ok ? 1 : 0);
    setCorrect(nc);
    if (i === quiz.length - 1) addQuizResult({ source: 'instrument-id', topic: 'instrumental', correct: nc, total: quiz.length });
  };

  return (
    <div className="grid h-full grid-rows-[1fr_auto] lg:grid-cols-[1fr_380px] lg:grid-rows-1">
      <div className="relative min-h-[260px]">
        {q && !done ? (
          <SceneCanvas label="Instrumento a identificar" camera={{ position: [0, 14, 10], fov: 35 }}>
            <QuizViewer kind={q.target} />
          </SceneCanvas>
        ) : (
          <div className="grid h-full place-items-center">
            <div className="text-center">
              <p className="eyebrow">Resultado</p>
              <p className="mt-2 text-6xl font-semibold text-white">{correct}/{quiz.length}</p>
              <div className="mt-5 flex justify-center gap-2">
                <Button icon="reset" onClick={() => { setSeed((s) => s + 1); setI(0); setPicked(null); setCorrect(0); }}>Otra ronda</Button>
                <Button variant="primary" onClick={onExit}>Volver a la colección</Button>
              </div>
            </div>
          </div>
        )}
        <p className="pointer-events-none absolute left-5 top-4 eyebrow">Reconocimiento visual · arrastra para girar</p>
      </div>
      {q && !done && (
        <div className="glass-strong space-y-3 p-5 lg:border-l lg:hairline">
          <p className="eyebrow">Pregunta {i + 1} de {quiz.length}</p>
          <p className="text-lg font-semibold text-white">¿Qué instrumento es?</p>
          <div className="grid gap-2">
            {q.options.map((id) => {
              const info = INSTRUMENT_BY_ID[id];
              const tone = !picked ? 'border-white/[0.08] hover:bg-white/[0.05]' : id === q.target ? 'border-signal-green/50 bg-signal-green/10' : id === picked ? 'border-signal-red/50 bg-signal-red/10' : 'border-white/[0.05] opacity-60';
              return (
                <button key={id} type="button" disabled={!!picked} onClick={() => choose(id)} className={`rounded-2xl border px-4 py-3 text-left text-[14px] text-ink-100 ${tone}`}>
                  {info.name}
                </button>
              );
            })}
          </div>
          {picked && (
            <div className="text-[13px] leading-relaxed text-ink-300">
              <p>{picked === q.target ? '✓ Correcto.' : `✗ Es: ${INSTRUMENT_BY_ID[q.target].name}.`} {INSTRUMENT_BY_ID[q.target].features[0]}</p>
              <Button className="mt-3" variant="primary" onClick={() => { setI((x) => x + 1); setPicked(null); }}>{i === quiz.length - 1 ? 'Ver resultado' : 'Siguiente'}</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InstrumentsPage() {
  const [params, setParams] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('quiz') ? 'quiz' : 'inspect');
  const [selected, setSelected] = useState<InstrumentModelKind>('needleHolder');
  const [compareWith, setCompareWith] = useState<InstrumentModelKind | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const markInstrumentExplored = useProgress((s) => s.markInstrumentExplored);
  const info = INSTRUMENT_BY_ID[selected];
  const other = compareWith ? INSTRUMENT_BY_ID[compareWith] : null;

  useEffect(() => markInstrumentExplored(selected), [selected, markInstrumentExplored]);

  const startCompare = useCallback(() => {
    const target = info.compareWith[0] ?? INSTRUMENTS.find((i) => i.id !== selected && i.category === info.category)?.id ?? null;
    setCompareWith(target);
    setMode('compare');
  }, [info, selected]);

  if (mode === 'quiz') return <Quiz onExit={() => { setMode('inspect'); setParams({}); }} />;

  return (
    <div className="grid h-full grid-rows-[auto_1fr] lg:grid-cols-[260px_1fr_380px] lg:grid-rows-1">
      <aside className="no-scrollbar flex gap-2 overflow-x-auto border-b hairline p-3 pl-16 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:pl-3">
        <p className="eyebrow hidden px-2 pb-1 pt-2 lg:block">Colección</p>
        {INSTRUMENTS.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => { setSelected(i.id); if (mode === 'compare' && i.id === compareWith) setCompareWith(null); }}
            className={`shrink-0 rounded-2xl px-3 py-2.5 text-left transition-colors lg:w-full ${selected === i.id ? 'bg-white/[0.08] text-white' : 'text-ink-300 hover:bg-white/[0.04]'}`}
          >
            <div className="text-[13.5px] font-medium">{i.name}</div>
            <div className="hidden text-[11.5px] text-ink-500 lg:block">{CATEGORY_LABEL[i.category]}</div>
          </button>
        ))}
      </aside>

      <section className="scene-bg relative min-h-[300px]">
        <SceneCanvas label={`Modelo 3D: ${info.name}${other ? ` comparado con ${other.name}` : ''}`} camera={{ position: [0, 12, 14], fov: 35 }}>
          <Viewer kinds={mode === 'compare' && compareWith ? [selected, compareWith] : [selected]} autoRotate={autoRotate} />
        </SceneCanvas>
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <div>
            <p className="eyebrow">Instrumental quirúrgico · {CATEGORY_LABEL[info.category]}</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">{mode === 'compare' && other ? `${info.name} vs. ${other.name}` : info.name}</h1>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
          <div className="glass no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1 [&>button]:shrink-0">
            <Button size="sm" variant="ghost" active={mode === 'inspect'} onClick={() => { setMode('inspect'); setCompareWith(null); }}>Inspeccionar</Button>
            <Button size="sm" variant="ghost" icon="compare" active={mode === 'compare'} onClick={startCompare}>Comparar</Button>
            <Button size="sm" variant="ghost" icon="quiz" onClick={() => setMode('quiz')}>Cuestionario</Button>
            <Button size="sm" variant="ghost" icon={autoRotate ? 'pause' : 'play'} onClick={() => setAutoRotate((a) => !a)}>{autoRotate ? 'Pausar giro' : 'Girar'}</Button>
          </div>
        </div>
      </section>

      <aside className="glass-strong overflow-y-auto p-5 text-[13.5px] leading-relaxed text-ink-200 lg:border-l lg:hairline">
        <div className="flex flex-wrap gap-1.5">
          <Pill tone="blue">{CATEGORY_LABEL[info.category]}</Pill>
          <Pill>{info.aka}</Pill>
        </div>
        <h2 className="mt-3 text-lg font-semibold text-white">{info.name}</h2>
        <p className="mt-1">{info.function}</p>
        <h3 className="eyebrow mb-1 mt-5">Características</h3>
        <ul className="list-disc space-y-1 pl-4 marker:text-ink-500">{info.features.map((f) => <li key={f}>{f}</li>)}</ul>
        <h3 className="eyebrow mb-1 mt-5">Manejo</h3>
        <p>{info.handling}</p>
        <h3 className="eyebrow mb-1 mt-5">Seguridad</h3>
        <p>{info.safety}</p>
        {mode === 'compare' && (
          <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
            <p className="eyebrow mb-2">Comparar con</p>
            <select
              className="h-10 w-full rounded-xl border border-white/10 bg-ink-800 px-3 text-[13.5px] text-white"
              value={compareWith ?? ''}
              onChange={(e) => setCompareWith((e.target.value || null) as InstrumentModelKind | null)}
              aria-label="Instrumento para comparar"
            >
              <option value="">— Ninguno —</option>
              {INSTRUMENTS.filter((i) => i.id !== selected).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
            {other && (
              <div className="mt-3 space-y-2">
                <p><span className="font-medium text-white">{info.name}:</span> {info.differences}</p>
                <p><span className="font-medium text-white">{other.name}:</span> {other.differences}</p>
              </div>
            )}
          </div>
        )}
        <div className="mt-6"><Disclaimer compact>Modelos 3D originales y simplificados con fines de reconocimiento. Los nombres epónimos designan patrones genéricos, no marcas comerciales.</Disclaimer></div>
      </aside>
    </div>
  );
}
