import { useMemo, useState } from 'react';
import { DoubleSide } from 'three';
import { Line } from '@react-three/drei';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { Card, Segmented, Toggle } from '@/design-system/components';
import type { Pose } from '@/simulation-engine/rig';

const PLANES = {
  sagital: { color: '#4cc3ff', axis: 'mediolateral', example: 'Flexión y extensión (p. ej., flexión de cadera)', dof: 'hip_l.flex', range: [0, 90] as [number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], axisLine: [[-0.4, 0.91, 0], [0.4, 0.91, 0]] },
  frontal: { color: '#ffc24b', axis: 'anteroposterior', example: 'Abducción y aducción (p. ej., abducción de hombro)', dof: 'shoulder_l.abd', range: [0, 150] as [number, number], rot: [0, 0, 0] as [number, number, number], axisLine: [[0.188, 1.415, -0.4], [0.188, 1.415, 0.4]] },
  transversal: { color: '#8b6cff', axis: 'vertical (longitudinal)', example: 'Rotaciones (p. ej., rotación del cuello)', dof: 'neck.rot', range: [-60, 60] as [number, number], rot: [-Math.PI / 2, 0, 0] as [number, number, number], axisLine: [[0, 1.3, -0.02], [0, 1.85, -0.02]] },
} as const;
type PlaneId = keyof typeof PLANES;

/** Planos anatómicos y ejes de movimiento sobre el modelo, con un movimiento de ejemplo en cada plano. */
export function PlanesAxes() {
  const [plane, setPlane] = useState<PlaneId>('sagital');
  const [showAll, setShowAll] = useState(false);
  const p = PLANES[plane];
  const poseFn = useMemo(() => (t: number): Pose => ({ angles: { 'shoulder_r.abd': 6, [p.dof]: p.range[0] + (p.range[1] - p.range[0]) * (0.5 - 0.5 * Math.cos(t * Math.PI * 2)) } }), [p]);
  const planeMesh = (id: PlaneId) => {
    const q = PLANES[id];
    const pos: [number, number, number] = id === 'transversal' ? [0, 1.0, 0] : id === 'sagital' ? [0, 0.9, 0] : [0, 0.9, 0];
    return (
      <mesh key={id} position={pos} rotation={q.rot}>
        <planeGeometry args={[id === 'transversal' ? 1.2 : 1.1, id === 'transversal' ? 1.0 : 1.9]} />
        <meshBasicMaterial color={q.color} transparent opacity={0.13} side={DoubleSide} depthWrite={false} />
      </mesh>
    );
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card relative h-[56vh] min-h-[380px] overflow-hidden p-0">
        <BodyViewer label={`Plano ${plane} y eje ${p.axis}`} poseFn={poseFn} durationSec={4} focus={{ target: [0, 1.0, 0], distance: 3.2, view: 'anterior' }} preset="muscular" interactive={false}>
          {(showAll ? (Object.keys(PLANES) as PlaneId[]) : [plane]).map(planeMesh)}
          <Line points={p.axisLine.map((v) => [...v] as [number, number, number])} color={p.color} lineWidth={4} />
        </BodyViewer>
      </div>
      <div className="space-y-3">
        <Card>
          <Segmented label="Plano" value={plane} onChange={setPlane} options={[{ id: 'sagital', label: 'Sagital' }, { id: 'frontal', label: 'Frontal' }, { id: 'transversal', label: 'Transversal' }]} />
          <Toggle label="Mostrar los tres planos" checked={showAll} onChange={setShowAll} />
          <div className="mt-3 rounded-2xl border border-line p-3">
            <p className="flex items-center gap-2 font-semibold"><span className="size-3 rounded-full" style={{ background: p.color }} />Plano {plane}</p>
            <p className="mt-1 text-sm text-fg-2">Eje perpendicular: <b>{p.axis}</b> (línea de color en el modelo).</p>
            <p className="mt-1 text-sm text-fg-2">Movimientos típicos: {p.example}.</p>
          </div>
        </Card>
        <Card>
          <p className="eyebrow mb-2">Regla práctica</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-fg-2">
            <li>El movimiento ocurre en un plano y alrededor de un eje perpendicular a él.</li>
            <li>Sagital ↔ eje mediolateral · Frontal ↔ eje anteroposterior · Transversal ↔ eje vertical.</li>
            <li>Los movimientos reales suelen combinar planos (p. ej., la elevación del brazo en el plano de la escápula, unos 30–40° por delante del frontal).</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
