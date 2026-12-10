import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { JOINTS, JOINT_BY_ID } from '@/data/anatomy/joints';
import { DOF_BY_ID, type Pose } from '@/simulation-engine/rig';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { STRUCTURE_BY_ID } from '@/anatomy/registry';
import { Badge, Button, Card, KeyValue, ModelTag, RefList, Slider } from '@/design-system/components';
import { useVisit } from '@/hooks/useVisit';

const PLANE_COLOR = { sagital: '#4cc3ff', frontal: '#ffc24b', transversal: '#8b6cff' } as const;

/** Aplica un grado de libertad; los dedos 2–5 se mueven juntos desde el deslizador del dedo 2. */
function applyDof(angles: Record<string, number>, dof: string, v: number) {
  const out = { ...angles, [dof]: v };
  if (dof === 'digit2_l.flex') for (const d of [3, 4, 5]) out[`digit${d}_l.flex`] = v;
  return out;
}

export function JointSimulator() {
  const [params, setParams] = useSearchParams();
  const jointId = params.get('joint') && JOINT_BY_ID[params.get('joint')!] ? params.get('joint')! : 'rodilla';
  const joint = JOINT_BY_ID[jointId]!;
  useVisit('articulacion', joint.id, joint.name, `/biomecanica?tab=articular&joint=${joint.id}`);
  const [angles, setAngles] = useState<Record<string, number>>({});
  const [active, setActive] = useState(joint.movements[0]!.dof);
  const [auto, setAuto] = useState(false);
  useEffect(() => { setAngles(jointId === 'radiocubital' ? { 'forearm_l.pron': 80, 'elbow_l.flex': 90 } : {}); setActive(JOINT_BY_ID[jointId]!.movements[0]!.dof); setAuto(false); }, [jointId]);

  const mv = joint.movements.find((m) => m.dof === active) ?? joint.movements[0]!;
  const dof = DOF_BY_ID[mv.dof]!;
  const pose: Pose = useMemo(() => ({ angles: { 'shoulder_r.abd': 6, ...(jointId.startsWith('cadera') || jointId === 'rodilla' ? {} : { 'shoulder_l.abd': 6 }), ...angles } }), [angles, jointId]);
  const poseFn = useMemo(() => (auto ? (t: number): Pose => {
    const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    return { angles: applyDof(pose.angles, mv.dof, mv.rom[0] + (mv.rom[1] - mv.rom[0]) * k) };
  } : undefined), [auto, pose, mv]);
  const highlight = useMemo(() => Object.fromEntries(mv.muscles.map((m) => [m, '#ffc24b'])), [mv]);
  const value = angles[mv.dof] ?? 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="space-y-3">
        <div className="card relative h-[56vh] min-h-[380px] overflow-hidden p-0">
          <BodyViewer label={`Simulador articular: ${joint.name}`} pose={pose} poseFn={poseFn} durationSec={4} focus={{ ...joint.camera }} highlight={highlight} preset="muscular" onSelect={() => undefined} />
          <div className="absolute left-3 top-3 glass rounded-2xl px-3 py-2">
            <p className="text-[11px] text-fg-3">{dof.label}</p>
            <p className="tabular text-2xl font-semibold">{auto ? '—' : `${Math.round(value)}°`}</p>
            <p className="text-[11px] text-fg-3">{auto ? 'Recorrido automático' : value >= 0 ? dof.positive : dof.negative ?? dof.positive}</p>
          </div>
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5"><ModelTag kind="simulacion-didactica" /><Badge tone="warn">Músculos implicados en ámbar</Badge></div>
        </div>
      </div>
      <div className="space-y-3">
        <Card>
          <label className="text-sm font-medium" htmlFor="joint-sel">Articulación</label>
          <select id="joint-sel" className="field mt-1 w-full" value={jointId} onChange={(e) => { const p = new URLSearchParams(params); p.set('joint', e.target.value); setParams(p); }}>
            {JOINTS.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}
          </select>
          <p className="mt-2 text-sm text-fg-2">{joint.description}</p>
          <p className="mt-1 text-xs text-fg-3">Tipo: {joint.type}</p>
        </Card>
        <Card>
          {joint.movements.map((m) => {
            const d = DOF_BY_ID[m.dof]!;
            return (
              <div key={m.dof} className={`rounded-xl px-2 ${active === m.dof ? 'bg-accent-soft' : ''}`} onFocus={() => setActive(m.dof)} onPointerDown={() => setActive(m.dof)}>
                <Slider label={m.name} value={angles[m.dof] ?? 0} min={Math.max(d.min, m.rom[0])} max={Math.min(d.max, m.rom[1])} unit="°" onChange={(v) => { setAuto(false); setAngles((a) => applyDof(a, m.dof, v)); }}
                  hint={`Plano ${m.plane} · eje ${m.axis.toLowerCase()} · límites del modelo ${Math.max(d.min, m.rom[0])}° a ${Math.min(d.max, m.rom[1])}°`} />
              </div>
            );
          })}
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" icon={auto ? 'pause' : 'play'} active={auto} onClick={() => setAuto(!auto)}>Recorrer el rango</Button>
            <Button size="sm" icon="reset" onClick={() => { setAuto(false); setAngles({}); }}>Posición anatómica</Button>
          </div>
        </Card>
        <Card>
          <dl>
            <KeyValue k="Movimiento"><span className="font-medium">{mv.name}</span></KeyValue>
            <KeyValue k="Plano"><span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: PLANE_COLOR[mv.plane] }} />{mv.plane}</span></KeyValue>
            <KeyValue k="Eje">{mv.axis}</KeyValue>
            <KeyValue k="Rango de referencia">{mv.rom[0]}° a {mv.rom[1]}° <span className="text-fg-3">(AAOS en Norkin y White, 2016; varía entre fuentes y personas)</span></KeyValue>
            <KeyValue k="Músculos principales"><span className="flex flex-wrap gap-1">{mv.muscles.map((m) => <Link key={m} className="chip hover:text-fg" to={`/atlas/${m}`}>{STRUCTURE_BY_ID[m]?.name}</Link>)}</span></KeyValue>
            {joint.closePacked && <KeyValue k="Posición de máxima congruencia">{joint.closePacked}</KeyValue>}
          </dl>
          <p className="eyebrow mb-2 mt-4">Consideraciones biomecánicas</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">{joint.biomechanics.map((b) => <li key={b}>{b}</li>)}</ul>
          <p className="mt-3 text-xs text-fg-3">El ángulo mostrado es el valor del modelo, no una medición. Los ejes del rig son simplificaciones cardinales de ejes articulares reales que suelen ser oblicuos o variables.</p>
          <div className="mt-3"><RefList ids={joint.refs} /></div>
        </Card>
      </div>
    </div>
  );
}
