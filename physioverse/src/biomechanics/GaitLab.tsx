import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GAIT_PHASES, PATTERNS, angularVelocity, gaitPoseAngles, gaitSeries, phaseAt, type GaitPattern } from './gait';
import { applyGround } from '@/simulation-engine/animation';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { PlaybackBar, usePlayback } from '@/components/Playback';
import { LineChart, type Series } from '@/components/LineChart';
import { Callout, Card, ModelTag, Segmented, Slider, Toggle } from '@/design-system/components';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import type { Pose } from '@/simulation-engine/rig';

const CAVEAT = 'Fuente: curvas didácticas construidas por interpolación de valores aproximados descritos por Perry y Burnfield (2010) para adultos sin patología a velocidad libre. Población: adultos (no estratificado). Unidades: grados frente a % del ciclo. No son datos experimentales ni una norma clínica.';

export function GaitLab() {
  const [pattern, setPattern] = useState<GaitPattern>('referencia');
  const [compare, setCompare] = useState(true);
  const [cadence, setCadence] = useState(110);
  const [view, setView] = useState<'lateral' | 'anterior' | 'posterior'>('lateral');
  const pb = usePlayback(true);
  const cycleSec = 120 / cadence;
  const poseFn = useMemo(() => (t: number): Pose => applyGround({ angles: gaitPoseAngles(t * 100, pattern) }, 'auto-y'), [pattern]);
  const pat = PATTERNS.find((p) => p.id === pattern)!;
  const x = pb.phase * 100;
  const ph = phaseAt(x);
  const highlight = useMemo(() => Object.fromEntries(pat.affected.map((a) => [a, '#ff6b6b'])), [pat]);

  const series = (j: 'hip' | 'knee' | 'ankle'): Series[] => {
    const main: Series = { id: pattern, label: pattern === 'referencia' ? 'Referencia didáctica' : `${pat.name} (simulación)`, points: gaitSeries(j, pattern), slot: pattern === 'referencia' ? 1 : 2 };
    if (pattern !== 'referencia' && compare) return [{ id: 'ref', label: 'Referencia didáctica', points: gaitSeries(j, 'referencia'), slot: 1, dashed: true }, main];
    return [main];
  };
  const bands = GAIT_PHASES.map((p) => ({ from: p.start, to: p.end, label: p.name }));
  const scrub = (v: number) => { pb.setPlaying(false); pb.setPhase(v / 100); };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <div className="card relative h-[52vh] min-h-[360px] overflow-hidden p-0">
            <BodyViewer label="Simulación del ciclo de marcha" poseFn={poseFn} durationSec={cycleSec} playbackRef={pb.ref} onPhase={pb.onPhase} focus={{ target: [0, 0.88, 0], distance: 3.6, view }} highlight={highlight} interactive={false} />
            <div className="absolute inset-x-0 top-0 flex flex-wrap justify-between gap-2 p-3">
              <Segmented label="Vista" value={view} onChange={setView} options={[{ id: 'lateral', label: 'Lateral' }, { id: 'anterior', label: 'Frontal' }, { id: 'posterior', label: 'Posterior' }]} />
              <div className="glass rounded-2xl px-3 py-1.5 text-right"><p className="text-[11px] text-fg-3">Fase del pie izquierdo</p><p className="text-sm font-semibold">{ph.name}</p></div>
            </div>
            <div className="absolute bottom-3 left-3 flex gap-1.5"><ModelTag kind="simulacion-didactica" /></div>
          </div>
          <PlaybackBar pb={pb} label="% del ciclo" format={(p) => `${Math.round(p * 100)} %`} />
          <div className="flex overflow-hidden rounded-xl border border-line text-[10.5px]" role="list" aria-label="Fases del ciclo de marcha">
            {GAIT_PHASES.map((p) => (
              <button key={p.id} role="listitem" onClick={() => scrub(p.start + 0.5)} style={{ width: `${p.end - p.start}%` }} className={`truncate px-1 py-2 ${ph.id === p.id ? 'bg-accent text-accent-fg' : p.period === 'apoyo' ? 'bg-surface-2' : 'bg-bg-2'}`} title={p.name}>{p.name}</button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <Card>
            <label className="text-sm font-medium" htmlFor="gait-pat">Patrón</label>
            <select id="gait-pat" className="field mt-1 w-full" value={pattern} onChange={(e) => setPattern(e.target.value as GaitPattern)}>{PATTERNS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <p className="mt-2 text-sm text-fg-2">{pat.description}</p>
            {pat.affected.length > 0 && <p className="mt-1 text-xs text-fg-3">Músculos relacionados (rojo): {pat.affected.map((a) => <Link key={a} to={`/atlas/${a}`} className="mr-1 text-accent">{STRUCTURE_BY_ID[a]?.name}</Link>)}</p>}
            {pattern !== 'referencia' && <Toggle label="Comparar con la referencia" checked={compare} onChange={setCompare} />}
            {pattern !== 'referencia' && <Callout tone="warn">Simulación educativa: no es un diagnóstico ni representa a una persona concreta.</Callout>}
          </Card>
          <Card>
            <p className="eyebrow mb-1">{ph.name} · {ph.start}–{ph.end} % · {ph.period}</p>
            <p className="text-sm text-fg-2">{ph.description}</p>
            <p className="mt-1 text-xs text-fg-3">{ph.keyEvents}</p>
          </Card>
          <Card>
            <Slider label="Cadencia (supuesto del usuario)" value={cadence} min={70} max={140} unit=" pasos/min" onChange={setCadence} />
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              <div><p className="tabular text-lg font-semibold">{cycleSec.toFixed(2)} s</p><p className="text-[11px] text-fg-3">Duración del ciclo</p></div>
              <div><p className="tabular text-lg font-semibold">{(cycleSec * 0.62).toFixed(2)} s</p><p className="text-[11px] text-fg-3">Apoyo (≈62 %)</p></div>
              <div><p className="tabular text-lg font-semibold">{(cycleSec * 0.38).toFixed(2)} s</p><p className="text-[11px] text-fg-3">Oscilación (≈38 %)</p></div>
            </div>
            <p className="mt-2 text-[11px] text-fg-3">Cálculo: ciclo = 120 / cadencia (dos pasos por ciclo). Las proporciones de apoyo y oscilación son las descritas para velocidad libre; cambian con la velocidad.</p>
          </Card>
        </div>
      </div>
      <div className="grid gap-3 xl:grid-cols-3">
        <LineChart title="Cadera: flexión (+) / extensión (−)" series={series('hip')} xLabel="Ciclo de marcha" xUnit="%" yLabel="Ángulo" yUnit="°" cursorX={x} bands={bands} xDomain={[0, 100]} onScrub={scrub} csvName="marcha-cadera" caveat={CAVEAT} />
        <LineChart title="Rodilla: flexión" series={series('knee')} xLabel="Ciclo de marcha" xUnit="%" yLabel="Ángulo" yUnit="°" cursorX={x} bands={bands} xDomain={[0, 100]} onScrub={scrub} csvName="marcha-rodilla" caveat={CAVEAT} />
        <LineChart title="Tobillo: flexión dorsal (+) / plantar (−)" series={series('ankle')} xLabel="Ciclo de marcha" xUnit="%" yLabel="Ángulo" yUnit="°" cursorX={x} bands={bands} xDomain={[0, 100]} onScrub={scrub} csvName="marcha-tobillo" caveat={CAVEAT} />
      </div>
      <LineChart title={`Rodilla: velocidad angular derivada de la curva didáctica (cadencia ${cadence} pasos/min)`} series={[{ id: 'v', label: 'Velocidad angular', points: angularVelocity('knee', pattern, cadence) }]} xLabel="Ciclo de marcha" xUnit="%" yLabel="Velocidad angular" yUnit="°/s" cursorX={x} bands={bands} xDomain={[0, 100]} onScrub={scrub} height={190} csvName="marcha-velocidad-rodilla" caveat="Derivada numérica (diferencias centrales) de la curva didáctica para la cadencia elegida; hereda todas sus limitaciones." />
    </div>
  );
}
