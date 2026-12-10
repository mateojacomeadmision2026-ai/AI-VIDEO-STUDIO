import { useMemo, useState } from 'react';
import { Line } from '@react-three/drei';
import { Vector3 } from 'three';
import { BodyViewer } from '@/graphics/body/BodyViewer';
import { applyGround } from '@/simulation-engine/animation';
import { forwardKinematics, type Pose, type WorldMatrices } from '@/simulation-engine/rig';
import { marginToEdge, supportPolygon, wholeBodyCOM } from './mechanics';
import { Badge, Callout, Card, ModelTag, RefList, Slider, Toggle } from '@/design-system/components';

export function StabilityLab() {
  const [trunk, setTrunk] = useState(0);
  const [hip, setHip] = useState(0);
  const [knee, setKnee] = useState(0);
  const [ankle, setAnkle] = useState(0);
  const [arms, setArms] = useState(0);
  const [width, setWidth] = useState(0);
  const [single, setSingle] = useState(false);
  const [loadKg, setLoadKg] = useState(0);
  const bodyMass = 70;

  const { pose, com, poly, margin, inside } = useMemo(() => {
    const angles: Record<string, number> = {
      'lumbar.flex': trunk * 0.6, 'thorax.flex': trunk * 0.4, 'hip_l.flex': hip, 'hip_r.flex': single ? 60 : hip, 'knee_l.flex': knee, 'knee_r.flex': single ? 80 : knee,
      'ankle_l.df': ankle, 'ankle_r.df': single ? -20 : ankle, 'shoulder_l.flex': arms, 'shoulder_r.flex': arms, 'hip_l.abd': width, 'hip_r.abd': single ? 0 : width, 'ankle_l.inv': -width, 'ankle_r.inv': single ? 0 : -width,
    };
    const p: Pose = applyGround({ angles }, single ? 'l' : 'both');
    const w: WorldMatrices = {};
    const r = wholeBodyCOM(p, w);
    let c = r.com.clone();
    if (loadKg > 0) {
      forwardKinematics(p, w);
      const hands = new Vector3().setFromMatrixPosition(w.hand_l!).add(new Vector3().setFromMatrixPosition(w.hand_r!)).multiplyScalar(0.5);
      c = c.multiplyScalar(bodyMass).addScaledVector(hands, loadKg).divideScalar(bodyMass + loadKg);
    }
    forwardKinematics(p, w);
    const pl = supportPolygon(w, single ? ['l'] : ['l', 'r']);
    const m = marginToEdge({ x: c.x, z: c.z }, pl);
    return { pose: p, com: c, poly: pl, margin: m, inside: m > 0 };
  }, [trunk, hip, knee, ankle, arms, width, single, loadKg]);

  const overlay = (
    <group>
      <mesh position={com}><sphereGeometry args={[0.022, 24, 16]} /><meshBasicMaterial color={inside ? '#3ddc97' : '#ff6b6b'} depthTest={false} transparent opacity={0.95} /></mesh>
      <Line points={[com, new Vector3(com.x, 0.002, com.z)]} color={inside ? '#3ddc97' : '#ff6b6b'} lineWidth={2} dashed dashSize={0.02} gapSize={0.015} />
      <Line points={[...poly.map((p) => new Vector3(p.x, 0.003, p.z)), new Vector3(poly[0]!.x, 0.003, poly[0]!.z)]} color="#4cc3ff" lineWidth={2.5} />
      <mesh position={[com.x, 0.004, com.z]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.012, 24]} /><meshBasicMaterial color={inside ? '#3ddc97' : '#ff6b6b'} /></mesh>
    </group>
  );

  // Vista superior 2D
  const xs = poly.map((p) => p.x), zs = poly.map((p) => p.z);
  const minX = Math.min(...xs, com.x) - 0.1, maxX = Math.max(...xs, com.x) + 0.1, minZ = Math.min(...zs, com.z) - 0.1, maxZ = Math.max(...zs, com.z) + 0.1;
  const s = 200 / Math.max(maxX - minX, maxZ - minZ);
  const tx = (x: number) => (maxX - x) * s + 10, tz = (z: number) => (maxZ - z) * s + 10;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="card relative h-[56vh] min-h-[380px] overflow-hidden p-0">
        <BodyViewer label="Centro de masa y base de sustentación" pose={pose} focus={{ target: [0, 0.85, 0], distance: 3.5, view: 'lateral' }} preset="esqueleto" interactive={false}>{overlay}</BodyViewer>
        <div className="absolute left-3 top-3 glass rounded-2xl px-3 py-2">
          <p className="text-[11px] text-fg-3">Margen de estabilidad (modelo)</p>
          <p className={`tabular text-xl font-semibold ${inside ? 'text-ok' : 'text-danger'}`}>{(margin * 100).toFixed(1)} cm</p>
          <p className="text-[11px] text-fg-3">{inside ? 'Proyección dentro de la base' : 'Proyección fuera de la base: inestable'}</p>
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5"><ModelTag kind="modelo-mecanico" /><Badge>Centro de masa: {(com.y * 100).toFixed(0)} cm de altura</Badge></div>
      </div>
      <div className="space-y-3">
        <Card>
          <Slider label="Flexión del tronco" value={trunk} min={-20} max={70} unit="°" onChange={setTrunk} />
          <Slider label="Flexión de cadera" value={hip} min={-20} max={100} unit="°" onChange={setHip} />
          <Slider label="Flexión de rodilla" value={knee} min={0} max={110} unit="°" onChange={setKnee} />
          <Slider label="Tobillo: flexión dorsal (+) / plantar (−)" value={ankle} min={-40} max={20} unit="°" onChange={setAnkle} />
          <Slider label="Flexión de hombros (brazos al frente)" value={arms} min={0} max={170} unit="°" onChange={setArms} />
          <Slider label="Separación de pies (abducción de cadera)" value={width} min={0} max={20} unit="°" onChange={setWidth} />
          <Slider label="Carga sostenida en las manos" value={loadKg} min={0} max={20} unit=" kg" onChange={setLoadKg} />
          <Toggle label="Apoyo sobre una pierna (izquierda)" checked={single} onChange={setSingle} />
        </Card>
        <Card>
          <p className="eyebrow mb-2">Vista superior de la base de sustentación</p>
          <svg viewBox="0 0 220 220" className="mx-auto w-56" role="img" aria-label={`Polígono de apoyo y proyección del centro de masa, ${inside ? 'dentro' : 'fuera'} de la base`}>
            <polygon points={poly.map((p) => `${tx(p.x)},${tz(p.z)}`).join(' ')} fill="var(--pv-accent-soft)" stroke="var(--series-1)" strokeWidth="2" />
            <circle cx={tx(com.x)} cy={tz(com.z)} r="6" fill={inside ? 'var(--pv-ok)' : 'var(--pv-danger)'} stroke="var(--pv-elevated)" strokeWidth="2" />
            <text x="110" y="214" textAnchor="middle" fontSize="10" fill="var(--pv-fg-3)">Anterior ↓ (dedos de los pies)</text>
          </svg>
        </Card>
        <Callout tone="info">Cálculo: centro de masa como media ponderada de 14 segmentos (fracciones de masa de Winter, 2009) a partir de la postura del modelo de 70 kg y 1,75 m; polígono de apoyo con puntos del talón y el antepié. Modelo estático: no considera la velocidad del centro de masa (relevante en la estabilidad dinámica).</Callout>
        <Card><RefList ids={['winter-biomechanics']} /></Card>
      </div>
    </div>
  );
}
