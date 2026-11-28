import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { sarcomereGeometry, type SarcomereParams } from '../lib/physio';
import { useUser } from '../lib/store';

/** Esquema 3D generado proceduralmente (cilindros): NO es una malla anatómica. Escala: 1 unidad = 1 µm. */
export default function Sarcomere3D({ L, params, attached, blocked }: { L: number; params: SarcomereParams; attached: number; blocked: boolean }) {
  const { settings } = useUser();
  const g = sarcomereGeometry(L, params);
  const half = L / 2;
  const thick: [number, number][] = [];
  const thin: [number, number][] = [];
  // red hexagonal simplificada: gruesos en una rejilla, finos en posiciones intermedias
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) thick.push([i * 0.12, j * 0.12]);
  for (let i = -1; i <= 2; i++) for (let j = -1; j <= 2; j++) thin.push([(i - 0.5) * 0.12, (j - 0.5) * 0.12]);
  const dpr: [number, number] = settings.quality3D === 'alta' ? [1, 2] : settings.quality3D === 'media' ? [1, 1.5] : [1, 1];
  return (
    <div className="canvas3d" style={{ height: 360 }}>
      <Canvas dpr={dpr} camera={{ position: [0.6, 0.5, 2.6], fov: 45 }} aria-label="Esquema 3D del sarcómero">
        <ambientLight intensity={0.7} />
        <directionalLight position={[2, 3, 2]} intensity={1.2} />
        {[-half, half].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.03, 32]} />
            <meshStandardMaterial color="#8e8e93" transparent opacity={0.6} />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.26, 0.26, 0.01, 32]} /><meshStandardMaterial color="#c59bff" transparent opacity={0.35} /></mesh>
        {thick.map(([y, z], k) => (
          <mesh key={'g' + k} position={[0, y, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, params.thick, 12]} />
            <meshStandardMaterial color={attached > 0 ? '#e5484d' : '#6d58c9'} />
          </mesh>
        ))}
        {thin.map(([y, z], k) => [-1, 1].map((s) => (
          <mesh key={`f${k}${s}`} position={[s * (half - params.thin / 2), y, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.01, 0.01, params.thin, 8]} />
            <meshStandardMaterial color={blocked ? '#ffd60a' : '#ff7a6e'} />
          </mesh>
        )))}
        <OrbitControls enablePan={false} minDistance={0.8} maxDistance={6} />
      </Canvas>
      <div className="overlay small"><span className="label3d">Esquema 3D procedural · A {g.aBand.toFixed(2)} µm · H {g.hZone.toFixed(2)} µm</span></div>
    </div>
  );
}
