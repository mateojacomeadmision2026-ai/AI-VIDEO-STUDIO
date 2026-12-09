import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SceneCanvas } from '@/components/three/SceneCanvas';
import { ORScene } from '@/scenes/operating-room/ORScene';
import { OR_ITEMS, OR_TOUR } from '@/educational-content/operatingRoom';
import { INSTRUMENT_BY_ID, type InstrumentModelKind } from '@/educational-content/instruments';
import { VITAL_EXPLANATIONS, VITAL_SCENARIOS } from '@/simulations/physiology/vitals';
import { VitalsMonitor } from '@/components/vitals/VitalsMonitor';
import { Button, IconButton } from '@/components/ui/Button';
import { Disclaimer } from '@/components/ui/Disclaimer';

type Tab = 'sala' | 'monitor';

export default function OperatingRoomPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);
  const [overviewNonce, setOverviewNonce] = useState(0);
  const [lampsOn, setLampsOn] = useState(true);
  const [tour, setTour] = useState<number | null>(null);
  const [instrument, setInstrument] = useState<InstrumentModelKind | null>(null);
  const [scenarioId, setScenarioId] = useState('basal');
  const [tab, setTab] = useState<Tab>('sala');
  const item = OR_ITEMS.find((i) => i.id === selected);
  const scenario = VITAL_SCENARIOS.find((s) => s.id === scenarioId) ?? VITAL_SCENARIOS[0]!;

  const select = (id: string) => {
    setSelected(id);
    setInstrument(null);
    setFocusNonce((n) => n + 1);
    if (id === 'monitor') setTab('monitor');
  };
  const goTour = (i: number) => {
    const step = OR_TOUR[i];
    if (!step) return;
    setTour(i);
    select(step.itemId);
  };

  return (
    <div className="grid h-full grid-rows-[1fr_auto] lg:grid-cols-[1fr_400px] lg:grid-rows-1">
      <section className="scene-bg relative min-h-[320px]">
        <SceneCanvas label="Quirófano virtual 3D explorable. La lista del panel lateral ofrece una alternativa accesible." camera={{ position: [5.2, 3.6, 5.2], fov: 42, near: 0.05, far: 60 }}>
          <ORScene selected={selected} onSelect={select} onInstrument={(k) => { setInstrument(k); }} lampsOn={lampsOn} scenarioId={scenarioId} focusNonce={focusNonce} overviewNonce={overviewNonce} />
        </SceneCanvas>
        <div className="pointer-events-none absolute left-0 top-0 p-4 pl-16 lg:pl-5">
          <p className="eyebrow">Quirófano virtual</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Sala de operaciones</h1>
          <p className="mt-1 max-w-xs text-[12px] text-ink-400">Toca los elementos para identificarlos. Arrastra para girar, pellizca o usa la rueda para acercarte.</p>
        </div>
        {tour !== null && (
          <div className="glass absolute bottom-20 left-1/2 w-[min(92%,520px)] -translate-x-1/2 rounded-3xl p-4">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Recorrido educativo · {tour + 1}/{OR_TOUR.length}</p>
              <button type="button" className="text-[12px] text-ink-400 hover:text-white" onClick={() => setTour(null)}>Salir</button>
            </div>
            <p className="mt-2 text-[14px] text-ink-100">{OR_TOUR[tour]?.text}</p>
            <div className="mt-3 flex justify-between">
              <Button size="sm" icon="chevronLeft" disabled={tour === 0} onClick={() => goTour(tour - 1)}>Anterior</Button>
              {tour < OR_TOUR.length - 1 ? <Button size="sm" variant="primary" onClick={() => goTour(tour + 1)}>Siguiente</Button> : <Button size="sm" variant="primary" icon="check" onClick={() => { setTour(null); setOverviewNonce((n) => n + 1); }}>Terminar</Button>}
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-3 flex justify-center px-3">
          <div className="glass flex items-center gap-1 rounded-full p-1">
            <Button size="sm" variant="ghost" icon="play" onClick={() => goTour(0)}>Recorrido</Button>
            <Button size="sm" variant="ghost" icon="reset" onClick={() => { setSelected(null); setTour(null); setOverviewNonce((n) => n + 1); }}>Vista general</Button>
            <IconButton icon="light" label={lampsOn ? 'Apagar lámparas' : 'Encender lámparas'} active={lampsOn} onClick={() => setLampsOn((v) => !v)} />
          </div>
        </div>
      </section>

      <aside className="glass-strong flex max-h-[55vh] flex-col overflow-hidden lg:max-h-none lg:border-l lg:hairline">
        <div className="flex gap-1 border-b hairline p-2">
          {(['sala', 'monitor'] as Tab[]).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`h-9 flex-1 rounded-xl text-[13px] font-medium ${tab === t ? 'bg-white/[0.08] text-white' : 'text-ink-400 hover:text-white'}`}>
              {t === 'sala' ? 'Elementos de la sala' : 'Monitor fisiológico'}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 text-[13.5px] leading-relaxed text-ink-200">
          {tab === 'sala' ? (
            <>
              {instrument ? (
                <div className="mb-5 rounded-2xl border border-clinical-500/30 bg-clinical-500/[0.06] p-4">
                  <p className="eyebrow">Instrumento de la mesa de Mayo</p>
                  <p className="mt-1 text-base font-semibold text-white">{INSTRUMENT_BY_ID[instrument].name}</p>
                  <p className="mt-1">{INSTRUMENT_BY_ID[instrument].function}</p>
                  <Link to="/instrumental" className="mt-2 inline-block text-[13px] text-clinical-300 hover:underline">Ver en la colección 3D →</Link>
                </div>
              ) : item ? (
                <div className="mb-5">
                  <p className="eyebrow">Elemento seleccionado</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">{item.name}</h2>
                  <p className="mt-1 text-ink-100">{item.description}</p>
                  <p className="mt-2">{item.detail}</p>
                </div>
              ) : (
                <p className="mb-5 text-ink-300">Selecciona un elemento en la escena o en la lista.</p>
              )}
              <p className="eyebrow mb-2">Todos los elementos</p>
              <ul className="space-y-1">
                {OR_ITEMS.map((i) => (
                  <li key={i.id}>
                    <button type="button" onClick={() => select(i.id)} className={`w-full rounded-xl px-3 py-2 text-left text-[13px] ${selected === i.id ? 'bg-white/[0.08] text-white' : 'text-ink-300 hover:bg-white/[0.04]'}`}>{i.name}</button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <VitalsMonitor targets={scenario.targets} />
              <label className="mt-4 block">
                <span className="eyebrow">Escenario ficticio</span>
                <select value={scenarioId} onChange={(e) => setScenarioId(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-ink-800 px-3 text-[13.5px] text-white">
                  {VITAL_SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <p className="mt-2 text-[12.5px] text-ink-300">{scenario.description}</p>
              <dl className="mt-4 space-y-3">
                {Object.entries(VITAL_EXPLANATIONS).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[13px] font-medium text-white">{v.label} <span className="text-ink-500">({v.unit})</span></dt>
                    <dd className="text-[12.5px] text-ink-300">{v.text}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4"><Disclaimer compact>Curvas matemáticas educativas (sumas de funciones gaussianas y senoidales), no un modelo fisiológico de alta fidelidad. Los valores pertenecen a escenarios ficticios y no sirven para interpretar casos reales.</Disclaimer></div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
