import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MUSCLES, MUSCLE_BY_ID } from '@/data/anatomy/muscles';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { PlaybackBar, usePlayback } from '@/components/Playback';
import { LineChart } from '@/components/LineChart';
import { Callout, Card, ModelTag } from '@/design-system/components';
import { structureBounds } from '@/anatomy/model';
import type { Pose } from '@/simulation-engine/rig';
import { DOF_BY_ID } from '@/simulation-engine/rig';

const DEMOABLE = MUSCLES.filter((m) => m.demo?.length);

/**
 * Demostración de la función de un músculo. Se separan explícitamente cuatro tipos de información:
 * movimiento observado (modelo), activación ilustrativa, fuerza modelada y datos experimentales.
 */
export function MuscleSimulator() {
  const [id, setId] = useState('biceps_braquial');
  const m = MUSCLE_BY_ID[id]!;
  const demo = m.demo![0]!;
  const pb = usePlayback(true);
  const angleAt = (t: number) => demo.from + (demo.to - demo.from) * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
  const poseFn = useMemo(() => (t: number): Pose => ({ angles: { 'shoulder_r.abd': 6, 'shoulder_l.abd': demo.dof.startsWith('shoulder') ? 0 : 6, [demo.dof]: angleAt(t) } }), [demo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Activación ilustrativa: mayor cuando el movimiento va en la dirección de la acción (fase concéntrica).
  const actAt = (t: number) => (Math.sin(t * Math.PI * 2) >= 0 ? 0.3 + 0.7 * Math.sin(t * Math.PI * 2) : 0.3 + 0.2 * Math.abs(Math.sin(t * Math.PI * 2)));
  const activationFn = useMemo(() => (t: number) => ({ [m.id]: actAt(t) }), [m.id]);
  const b = structureBounds(m.id);
  const angleSeries = useMemo(() => Array.from({ length: 101 }, (_, i) => ({ x: i, y: angleAt(i / 100) })), [demo]); // eslint-disable-line react-hooks/exhaustive-deps
  const actSeries = useMemo(() => Array.from({ length: 101 }, (_, i) => ({ x: i, y: actAt(i / 100) * 100 })), []);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <div className="card relative h-[52vh] min-h-[360px] overflow-hidden p-0">
          <BodyViewer label={`Demostración de la función del ${m.name}`} poseFn={poseFn} durationSec={3} playbackRef={pb.ref} onPhase={pb.onPhase} focus={b ? { target: b.center, distance: Math.max(0.9, b.radius * 4.5), view: 'lateral' } : { target: [0, 1, 0], distance: 2.5, view: 'lateral' }} highlight={{ [m.id]: '#4cc3ff' }} activationFn={activationFn} />
          <div className="absolute bottom-3 left-3"><ModelTag kind="activacion-ilustrativa" /></div>
        </div>
        <PlaybackBar pb={pb} />
      </div>
      <div className="space-y-3">
        <Card>
          <label htmlFor="mus-sel" className="text-sm font-medium">Músculo</label>
          <select id="mus-sel" className="field mt-1 w-full" value={id} onChange={(e) => setId(e.target.value)}>{DEMOABLE.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          <p className="mt-2 text-sm text-fg-2"><b>Acción demostrada:</b> {demo.label} ({DOF_BY_ID[demo.dof]?.label}). <Link className="text-accent" to={`/atlas/${m.id}`}>Ficha completa</Link></p>
        </Card>
        <div className="grid gap-2 sm:grid-cols-2">
          <Card className="p-3"><ModelTag kind="simulacion-didactica" /><p className="mt-2 text-xs text-fg-2"><b>Movimiento observado:</b> ángulo articular del modelo; reproduce la acción descrita en la ficha.</p></Card>
          <Card className="p-3"><ModelTag kind="activacion-ilustrativa" /><p className="mt-2 text-xs text-fg-2"><b>Activación ilustrativa:</b> curva didáctica (más alta en la fase concéntrica); no procede de electromiografía.</p></Card>
          <Card className="p-3"><ModelTag kind="modelo-mecanico" /><p className="mt-2 text-xs text-fg-2"><b>Fuerza modelada:</b> disponible para codo y rodilla en el <Link className="text-accent" to="/biomecanica?tab=fuerzas">simulador de fuerzas</Link>, con sus ecuaciones y supuestos.</p></Card>
          <Card className="p-3"><ModelTag kind="dato-referencia" /><p className="mt-2 text-xs text-fg-2"><b>Datos experimentales:</b> esta versión no incluye registros EMG ni de fuerza medidos para este músculo.</p></Card>
        </div>
        <LineChart title="Ángulo articular del modelo durante la demostración" series={[{ id: 'a', label: 'Ángulo', points: angleSeries }]} xLabel="Ciclo de la demostración" xUnit="%" yLabel="Ángulo" yUnit="°" cursorX={pb.phase * 100} height={170} onScrub={(x) => { pb.setPlaying(false); pb.setPhase(x / 100); }} csvName={`angulo-${m.id}`} />
        <LineChart title="Activación ilustrativa (no EMG)" series={[{ id: 'act', label: 'Activación ilustrativa', points: actSeries, slot: 2 }]} xLabel="Ciclo de la demostración" xUnit="%" yLabel="Nivel relativo" yUnit="%" yDomain={[0, 100]} cursorX={pb.phase * 100} height={150} caveat="Curva didáctica sin unidades fisiológicas: ilustra que la demanda cambia con la dirección del movimiento." csvName={`activacion-${m.id}`} />
        <Callout tone="info">Las animaciones nunca representan actividad EMG real salvo que se indique expresamente una fuente experimental.</Callout>
      </div>
    </div>
  );
}
