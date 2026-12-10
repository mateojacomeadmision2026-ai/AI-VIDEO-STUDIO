/**
 * Quirófano virtual procedural (unidades: metros). Distribución basada en la disposición
 * habitual: anestesia en la cabecera, mesa de Mayo sobre los pies, mesa auxiliar lateral.
 * Todos los equipos son representaciones genéricas originales, sin marcas.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { CameraControls, Html, RoundedBox } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace, type Mesh } from 'three';
import { OR_ITEMS } from '@/educational-content/operatingRoom';
import { VITAL_SCENARIOS, type VitalTargets } from '@/simulations/physiology/vitals';
import { MonitorEngine, drawMonitor } from '@/components/vitals/monitorEngine';
import { useSettings } from '@/stores/settingsStore';
import { InstrumentModel } from '../instruments/models';
import type { InstrumentModelKind } from '@/educational-content/instruments';

const M = {
  floor: '#1a2029',
  wall: '#26303c',
  steel: { color: '#b8c0c9', metalness: 0.85, roughness: 0.35 },
  darkSteel: { color: '#5a6470', metalness: 0.7, roughness: 0.45 },
  drape: '#2f6f8f',
  drapeDark: '#245a75',
  white: '#dfe4ea',
};

function Selectable({ id, children, onSelect, hovered, setHovered, labelPos }: { id: string; children: ReactNode; onSelect: (id: string) => void; hovered: string | null; setHovered: (id: string | null) => void; labelPos: [number, number, number] }) {
  const item = OR_ITEMS.find((i) => i.id === id);
  return (
    <group
      onPointerOver={(e) => { e.stopPropagation(); setHovered(id); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(null); document.body.style.cursor = ''; }}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta <= 6) onSelect(id); }}
    >
      {children}
      {hovered === id && item && (
        <Html position={labelPos} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-full bg-ink-900/85 px-3 py-1 text-[12px] font-medium text-white ring-1 ring-white/10 backdrop-blur">{item.name}</div>
        </Html>
      )}
    </group>
  );
}

function Room() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial color={M.floor} roughness={0.55} metalness={0.1} />
      </mesh>
      {/* Marcas del suelo bajo la mesa */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
        <ringGeometry args={[1.9, 1.94, 64]} />
        <meshBasicMaterial color="#3d8bff" transparent opacity={0.25} />
      </mesh>
      {([[0, 1.6, -4.5, 0], [-4.5, 1.6, 0, Math.PI / 2], [4.5, 1.6, 0, -Math.PI / 2]] as const).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation-y={r} receiveShadow>
          <planeGeometry args={[9, 3.2]} />
          <meshStandardMaterial color={M.wall} roughness={0.8} />
        </mesh>
      ))}
      {/* Armarios empotrados */}
      {[-2.6, -0.9, 0.8, 2.5].map((x) => (
        <RoundedBox key={x} args={[1.5, 2.1, 0.3]} radius={0.03} position={[x, 1.15, -4.33]}>
          <meshStandardMaterial color="#334051" roughness={0.4} metalness={0.3} />
        </RoundedBox>
      ))}
    </group>
  );
}

function Table() {
  return (
    <group>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.12, 0.6]} />
        <meshStandardMaterial {...M.darkSteel} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.7, 24]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      <RoundedBox args={[2.05, 0.08, 0.56]} radius={0.02} position={[0, 0.84, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...M.steel} />
      </RoundedBox>
      <RoundedBox args={[2.0, 0.08, 0.52]} radius={0.03} position={[0, 0.92, 0]} receiveShadow>
        <meshStandardMaterial color="#1f2a3a" roughness={0.7} />
      </RoundedBox>
    </group>
  );
}

function Mannequin() {
  return (
    <group position={[0, 0.96, 0]}>
      {/* Cabeza en la cabecera (−X), hacia la anestesia */}
      <mesh position={[-0.86, 0.1, 0]} castShadow>
        <sphereGeometry args={[0.1, 24, 24]} />
        <meshStandardMaterial color="#c9b2a3" roughness={0.7} />
      </mesh>
      {/* Paños quirúrgicos */}
      <RoundedBox args={[1.6, 0.18, 0.62]} radius={0.06} position={[0.12, 0.08, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={M.drape} roughness={0.85} />
      </RoundedBox>
      {/* Campo abdominal expuesto (ventana del paño) */}
      <mesh position={[-0.18, 0.172, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.32, 0.22]} />
        <meshStandardMaterial color="#b98763" roughness={0.6} />
      </mesh>
      {/* Arco de anestesia con paño (separa el campo de la cabecera) */}
      <mesh position={[-0.62, 0.26, 0]} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.36, 0.012, 8, 32, Math.PI]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      <mesh position={[-0.62, 0.36, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[0.7, 0.32]} />
        <meshStandardMaterial color={M.drapeDark} side={2} roughness={0.9} />
      </mesh>
    </group>
  );
}

function SurgicalLamps({ on }: { on: boolean }) {
  const heads: [number, number, number][] = [[0.35, 2.2, 0.35], [-0.45, 2.3, -0.3]];
  return (
    <group>
      <mesh position={[0, 3.15, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 24]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      <mesh position={[0, 2.85, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 12]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      {heads.map((h, i) => (
        <group key={i}>
          <mesh position={[h[0] / 2, 2.62, h[2] / 2]} rotation={[0, Math.atan2(-h[2], h[0]), Math.PI / 2 - 0.4]}>
            <cylinderGeometry args={[0.025, 0.025, Math.hypot(h[0], h[2]) + 0.3, 12]} />
            <meshStandardMaterial {...M.steel} />
          </mesh>
          <group position={h} rotation={[h[2] * 0.6, 0, -h[0] * 0.6]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.34, 0.3, 0.1, 40]} />
              <meshStandardMaterial color={M.white} roughness={0.35} metalness={0.2} />
            </mesh>
            <mesh position={[0, -0.052, 0]} rotation-x={Math.PI / 2}>
              <circleGeometry args={[0.28, 40]} />
              <meshStandardMaterial color="#ffffff" emissive="#fffaf0" emissiveIntensity={on ? 2.2 : 0.05} toneMapped={false} />
            </mesh>
            {on && <spotLight position={[0, -0.1, 0]} target-position={[0, -1.4, 0]} angle={0.42} penumbra={0.6} intensity={18} distance={4} color="#fff8ef" castShadow={i === 0} />}
          </group>
        </group>
      ))}
    </group>
  );
}

function PatientMonitor({ targets }: { targets: VitalTargets }) {
  const engine = useMemo(() => new MonitorEngine(targets), [targets]);
  useEffect(() => engine.setTargets(targets), [engine, targets]);
  const { tex, ctx, canvas } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return { tex, ctx, canvas };
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const acc = useRef(0);
  useFrame((_, dt) => {
    engine.advance(dt);
    acc.current += dt;
    if (acc.current > 1 / 30 && ctx) {
      acc.current = 0;
      drawMonitor(ctx, canvas.width, canvas.height, engine);
      tex.needsUpdate = true;
    }
  });
  return (
    <group>
      {/* Brazo y monitor */}
      <mesh position={[-2.25, 1.45, -1.35]}>
        <cylinderGeometry args={[0.025, 0.025, 0.4, 10]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      <group position={[-2.1, 1.62, -1.35]} rotation-y={0.65}>
        <RoundedBox args={[0.62, 0.38, 0.05]} radius={0.015} castShadow>
          <meshStandardMaterial color="#1c222b" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.027]}>
          <planeGeometry args={[0.57, 0.32]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function AnesthesiaCart() {
  return (
    <group>
      {/* Carro de anestesia */}
      <RoundedBox args={[0.75, 1.15, 0.6]} radius={0.04} position={[-2.1, 0.62, -1.0]} castShadow>
        <meshStandardMaterial color="#d5dbe2" roughness={0.45} metalness={0.15} />
      </RoundedBox>
      {[0.3, 0.52, 0.74].map((y) => (
        <mesh key={y} position={[-1.8, y, -0.7]}>
          <boxGeometry args={[0.6, 0.16, 0.01]} />
          <meshStandardMaterial color="#aeb7c2" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-2.1, 1.28, -1.0]}>
        <boxGeometry args={[0.7, 0.08, 0.55]} />
        <meshStandardMaterial {...M.darkSteel} />
      </mesh>
      {/* Bolsa reservorio y tubos (esquemáticos) */}
      <mesh position={[-1.75, 1.45, -0.85]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#2b3a4f" roughness={0.8} />
      </mesh>
    </group>
  );
}

function MayoStand({ onInstrument }: { onInstrument: (k: InstrumentModelKind) => void }) {
  const kinds: InstrumentModelKind[] = ['scalpel', 'forcepsToothed', 'needleHolder', 'kelly', 'mayoScissors'];
  return (
    <group position={[1.1, 0, 0.62]}>
      <mesh position={[0.25, 0.58, 0.15]}>
        <cylinderGeometry args={[0.02, 0.02, 1.15, 10]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      <mesh position={[0.25, 0.02, 0.15]}>
        <boxGeometry args={[0.55, 0.04, 0.4]} />
        <meshStandardMaterial {...M.darkSteel} />
      </mesh>
      <RoundedBox args={[0.55, 0.03, 0.4]} radius={0.01} position={[0, 1.16, 0]} castShadow>
        <meshStandardMaterial color={M.drape} roughness={0.85} />
      </RoundedBox>
      {kinds.map((k, i) => (
        <group
          key={k}
          position={[-0.12, 1.185, -0.15 + i * 0.075]}
          scale={0.016}
          rotation-y={0}
          onClick={(e) => { e.stopPropagation(); if (e.delta <= 6) onInstrument(k); }}
        >
          <InstrumentModel kind={k} />
        </group>
      ))}
    </group>
  );
}

function BackTable() {
  return (
    <group position={[2.4, 0, -1.4]}>
      {[[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x as number, 0.42, z as number]}>
          <cylinderGeometry args={[0.02, 0.02, 0.84, 8]} />
          <meshStandardMaterial {...M.steel} />
        </mesh>
      ))}
      <RoundedBox args={[1.6, 0.05, 0.8]} radius={0.01} position={[0, 0.86, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={M.drape} roughness={0.85} />
      </RoundedBox>
      <mesh position={[0, 0.7, 0.41]}>
        <planeGeometry args={[1.6, 0.32]} />
        <meshStandardMaterial color={M.drapeDark} roughness={0.9} side={2} />
      </mesh>
      {(['metzenbaum', 'mosquito', 'forcepsSmooth', 'farabeuf'] as InstrumentModelKind[]).map((k, i) => (
        <group key={k} position={[-0.6 + i * 0.32, 0.89, -0.2]} rotation-y={-Math.PI / 2} scale={0.016}>
          <InstrumentModel kind={k} />
        </group>
      ))}
      {/* Bandeja y cuenco */}
      <mesh position={[0.45, 0.92, 0.18]}>
        <cylinderGeometry args={[0.12, 0.09, 0.07, 24, 1, true]} />
        <meshStandardMaterial {...M.steel} side={2} />
      </mesh>
    </group>
  );
}

function ESU() {
  return (
    <group position={[2.6, 0, 1.4]}>
      <RoundedBox args={[0.5, 0.6, 0.45]} radius={0.03} position={[0, 0.35, 0]} castShadow>
        <meshStandardMaterial color="#3a4553" roughness={0.5} metalness={0.2} />
      </RoundedBox>
      <RoundedBox args={[0.44, 0.16, 0.38]} radius={0.02} position={[0, 0.74, 0]} castShadow>
        <meshStandardMaterial color="#dfe4ea" roughness={0.4} />
      </RoundedBox>
      <mesh position={[-0.08, 0.76, 0.192]}>
        <planeGeometry args={[0.2, 0.08]} />
        <meshBasicMaterial color="#4fe0e6" toneMapped={false} />
      </mesh>
      <mesh position={[0.12, 0.76, 0.192]}>
        <circleGeometry args={[0.025, 16]} />
        <meshBasicMaterial color="#ff5a5f" toneMapped={false} />
      </mesh>
    </group>
  );
}

function IVPole() {
  return (
    <group position={[-1.2, 0, 0.9]}>
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.0, 8]} />
        <meshStandardMaterial {...M.steel} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.18, 0.03, Math.sin((i / 5) * Math.PI * 2) * 0.18]} rotation-y={-(i / 5) * Math.PI * 2}>
          <boxGeometry args={[0.36, 0.02, 0.03]} />
          <meshStandardMaterial {...M.darkSteel} />
        </mesh>
      ))}
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 1.75, 0]}>
          <boxGeometry args={[0.1, 0.18, 0.03]} />
          <meshPhysicalMaterial color="#e8f4ff" transmission={0.6} roughness={0.2} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Waste() {
  return (
    <group position={[3.2, 0, -2.6]}>
      <RoundedBox args={[0.3, 0.36, 0.25]} radius={0.02} position={[0, 0.18, 0]} castShadow>
        <meshStandardMaterial color="#ffbf4d" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.37, 0]}>
        <boxGeometry args={[0.31, 0.03, 0.26]} />
        <meshStandardMaterial color="#d23a3a" roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.16, 0.6, 24]} />
        <meshStandardMaterial color="#8b97ab" roughness={0.4} metalness={0.4} />
      </mesh>
    </group>
  );
}

export interface ORSceneProps {
  selected: string | null;
  onSelect: (id: string) => void;
  onInstrument: (k: InstrumentModelKind) => void;
  lampsOn: boolean;
  scenarioId: string;
  focusNonce: number;
  overviewNonce: number;
}

export function ORScene({ selected, onSelect, onInstrument, lampsOn, scenarioId, focusNonce, overviewNonce }: ORSceneProps) {
  const ref = useRef<CameraControls>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const reduced = useSettings((s) => s.prefs.reducedMotion);
  const targets = (VITAL_SCENARIOS.find((s) => s.id === scenarioId) ?? VITAL_SCENARIOS[0])!.targets;

  useEffect(() => {
    const item = OR_ITEMS.find((i) => i.id === selected);
    if (item && focusNonce > 0) void ref.current?.setLookAt(...item.camera, ...item.target, !reduced);
  }, [focusNonce, selected, reduced]);
  useEffect(() => {
    void ref.current?.setLookAt(5.2, 3.6, 5.2, 0, 0.9, 0, !reduced);
  }, [overviewNonce, reduced]);

  const sp = { onSelect, hovered, setHovered };
  const pulse = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (pulse.current) pulse.current.scale.setScalar(1 + 0.08 * Math.sin(clock.elapsedTime * 3));
  });

  return (
    <>
      <color attach="background" args={['#0c1016']} />
      <fog attach="fog" args={['#0c1016', 9, 18]} />
      <hemisphereLight args={['#dbe7ff', '#141820', lampsOn ? 0.35 : 0.55]} />
      <directionalLight position={[3, 6, 4]} intensity={lampsOn ? 0.6 : 1.1} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      <Room />
      <Selectable id="table" labelPos={[0, 0.75, 0.4]} {...sp}><Table /></Selectable>
      <Selectable id="mannequin" labelPos={[0, 1.35, 0]} {...sp}><Mannequin /></Selectable>
      <Selectable id="lamps" labelPos={[0, 2.65, 0.4]} {...sp}><SurgicalLamps on={lampsOn} /></Selectable>
      <Selectable id="monitor" labelPos={[-2.1, 1.95, -1.35]} {...sp}><PatientMonitor targets={targets} /></Selectable>
      <Selectable id="anesthesia" labelPos={[-2.1, 0.2, -0.6]} {...sp}><AnesthesiaCart /></Selectable>
      <Selectable id="mayo" labelPos={[1.1, 1.45, 0.62]} {...sp}><MayoStand onInstrument={onInstrument} /></Selectable>
      <Selectable id="back-table" labelPos={[2.4, 1.25, -1.4]} {...sp}><BackTable /></Selectable>
      <Selectable id="esu" labelPos={[2.6, 1.05, 1.4]} {...sp}><ESU /></Selectable>
      <Selectable id="iv" labelPos={[-1.2, 2.1, 0.9]} {...sp}><IVPole /></Selectable>
      <Selectable id="sharps" labelPos={[3.3, 0.8, -2.6]} {...sp}><Waste /></Selectable>
      {selected && (() => {
        const it = OR_ITEMS.find((i) => i.id === selected);
        return it ? (
          <mesh ref={pulse} position={[it.target[0], 0.01, it.target[2]]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.42, 0.46, 48]} />
            <meshBasicMaterial color="#4fe0e6" transparent opacity={0.7} toneMapped={false} />
          </mesh>
        ) : null;
      })()}
      <CameraControls ref={ref} makeDefault minDistance={0.8} maxDistance={10} maxPolarAngle={Math.PI * 0.49} smoothTime={reduced ? 0 : 0.5} />
    </>
  );
}
