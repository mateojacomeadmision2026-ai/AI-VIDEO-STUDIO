import { useMemo, useState } from 'react';
import { JOINTS, JOINT_BY_ID } from '@/data/anatomy/joints';
import { DOF_BY_ID, type Pose } from '@/simulation-engine/rig';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { Card, Slider } from '@/design-system/components';
import { isWebGLAvailable } from '@/graphics/scene/webgl';

function Panel({ label, defaultJoint, defaultAngle }: { label: string; defaultJoint: string; defaultAngle: number }) {
  const [jointId, setJointId] = useState(defaultJoint);
  const joint = JOINT_BY_ID[jointId]!;
  const [mvIdx, setMvIdx] = useState(0);
  const mv = joint.movements[Math.min(mvIdx, joint.movements.length - 1)]!;
  const d = DOF_BY_ID[mv.dof]!;
  const [angle, setAngle] = useState(defaultAngle);
  const pose: Pose = useMemo(() => ({ angles: { 'shoulder_r.abd': 6, [mv.dof]: Math.max(d.min, Math.min(d.max, angle)) } }), [mv.dof, angle, d]);
  return (
    <Card className="space-y-2 p-3">
      <p className="eyebrow">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        <select className="field text-sm" value={jointId} onChange={(e) => { setJointId(e.target.value); setMvIdx(0); setAngle(0); }} aria-label={`${label}: articulación`}>{JOINTS.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select>
        <select className="field text-sm" value={mvIdx} onChange={(e) => { setMvIdx(Number(e.target.value)); setAngle(0); }} aria-label={`${label}: movimiento`}>{joint.movements.map((m, i) => <option key={m.dof} value={i}>{m.name.split('(')[0]}</option>)}</select>
      </div>
      <div className="h-72 overflow-hidden rounded-2xl">
        <BodyViewer label={`${label}: ${joint.name}`} pose={pose} focus={joint.camera} preset="muscular" interactive={false} />
      </div>
      <Slider label={mv.name.split('(')[0]!} value={angle} min={Math.max(d.min, mv.rom[0])} max={Math.min(d.max, mv.rom[1])} unit="°" onChange={setAngle} />
      <p className="text-xs text-fg-3">Plano {mv.plane} · rango de referencia {mv.rom[0]}° a {mv.rom[1]}° · {joint.type}</p>
    </Card>
  );
}

/** Comparador en paneles paralelos (p. ej., hombro frente a cadera). */
export function Comparator() {
  return (
    <div className="space-y-4">
      {isWebGLAvailable() && (
        <div className="grid gap-4 md:grid-cols-2">
          <Panel label="Panel A" defaultJoint="hombro" defaultAngle={90} />
          <Panel label="Panel B" defaultJoint="cadera" defaultAngle={90} />
        </div>
      )}
      <Card className="overflow-x-auto">
        <p className="eyebrow mb-2">Tabla comparativa de rangos de referencia (AAOS en Norkin y White, 2016)</p>
        <table className="w-full text-sm tabular">
          <thead><tr className="text-left text-fg-3"><th className="p-2">Articulación</th><th className="p-2">Tipo</th><th className="p-2">Movimientos (rango del modelo)</th></tr></thead>
          <tbody>
            {JOINTS.map((j) => (
              <tr key={j.id} className="border-t border-line align-top">
                <td className="p-2 font-medium">{j.name}</td>
                <td className="p-2 text-fg-2">{j.type}</td>
                <td className="p-2 text-fg-2">{j.movements.map((m) => `${m.name.split('(')[0]!.trim()}: ${m.rom[0]}° a ${m.rom[1]}°`).join(' · ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-fg-3">Valores de referencia de una fuente; otras fuentes ofrecen cifras distintas y el rango varía entre personas.</p>
      </Card>
    </div>
  );
}
