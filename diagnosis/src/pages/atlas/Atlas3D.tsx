import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Mesh } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { ORGANS, SYSTEMS, type BodySystem, type Organ } from '@/data/anatomy';

interface Props {
  visible: Set<BodySystem>;
  selected: string | null;
  onSelect: (id: string | null) => void;
  animate: boolean;
  quality: 'alta' | 'baja';
  resetKey: number;
  onContextLost: () => void;
}

function Geometry({ shape, q }: { shape: Organ['shape']; q: number }) {
  switch (shape) {
    case 'sphere': return <sphereGeometry args={[1, 16 * q, 12 * q]} />;
    case 'capsule': return <capsuleGeometry args={[0.6, 0.8, 4 * q, 8 * q]} />;
    case 'cylinder': return <cylinderGeometry args={[1, 1, 1, 8 * q]} />;
    case 'box': return <boxGeometry args={[1, 1, 1]} />;
    case 'torus': return <torusGeometry args={[0.8, 0.28, 6 * q, 16 * q]} />;
  }
}

function OrganMesh({ organ, x, color, selected, dim, onSelect, animate, q }: { organ: Organ; x: number; color: string; selected: boolean; dim: boolean; onSelect: (id: string) => void; animate: boolean; q: number }) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const [sx, sy, sz] = organ.scale;
    let k = 1;
    if (animate && organ.animation === 'latido') {
      const t = (clock.elapsedTime * 1.2) % 1;
      k = 1 + (t < 0.15 ? Math.sin((t / 0.15) * Math.PI) * 0.08 : 0);
    } else if (animate && organ.animation === 'respiracion') {
      k = 1 + Math.sin(clock.elapsedTime * 1.4) * 0.05;
    }
    ref.current.scale.set(sx * k, sy * k, sz * k);
  });
  const isSkin = organ.id === 'piel';
  return (
    <mesh
      ref={ref}
      position={[x, organ.position[1], organ.position[2]]}
      rotation={organ.rotation ?? [0, 0, 0]}
      onClick={(e) => { e.stopPropagation(); onSelect(organ.id); }}
      onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      <Geometry shape={organ.shape} q={q} />
      <meshStandardMaterial
        color={selected ? '#ffffff' : color}
        emissive={selected ? color : '#000000'}
        emissiveIntensity={selected ? 0.6 : 0}
        transparent
        opacity={isSkin ? (selected ? 0.25 : 0.08) : dim ? 0.25 : 0.95}
        depthWrite={!isSkin}
        roughness={0.55}
      />
    </mesh>
  );
}

export default function Atlas3D({ visible, selected, onSelect, animate, quality, resetKey, onContextLost }: Props) {
  const controls = useRef<OrbitControlsImpl>(null);
  const q = quality === 'alta' ? 2 : 1;
  useEffect(() => {
    controls.current?.reset();
  }, [resetKey]);
  const color = (s: BodySystem) => SYSTEMS.find((x) => x.id === s)!.color;
  return (
    <Canvas
      dpr={quality === 'alta' ? [1, 2] : 1}
      camera={{ position: [0, 1.1, 1.7], fov: 40 }}
      onPointerMissed={() => onSelect(null)}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onContextLost(); }, { once: true });
      }}
      frameloop={animate ? 'always' : 'demand'}
      gl={{ antialias: quality === 'alta', powerPreference: 'low-power' }}
    >
      <color attach="background" args={['#0b0f16']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 2]} intensity={1.2} />
      <directionalLight position={[-2, 1, -2]} intensity={0.4} />
      {ORGANS.filter((o) => visible.has(o.system)).flatMap((o) => {
        const xs = o.mirrored ? [o.position[0], -o.position[0]] : [o.position[0]];
        return xs.map((x, i) => (
          <OrganMesh key={`${o.id}-${i}`} organ={o} x={x} color={color(o.system)} selected={selected === o.id} dim={selected !== null && selected !== o.id} onSelect={onSelect} animate={animate} q={q} />
        ));
      })}
      <OrbitControls ref={controls} target={[0, 1.05, 0]} enablePan={false} minDistance={0.9} maxDistance={4} />
    </Canvas>
  );
}
