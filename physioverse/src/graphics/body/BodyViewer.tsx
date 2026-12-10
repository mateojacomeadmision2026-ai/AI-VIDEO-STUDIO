import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { Plane, Vector3 } from 'three';
import { SceneCanvas } from '@/graphics/scene/SceneCanvas';
import { CameraRig, type CameraTarget } from '@/graphics/scene/CameraRig';
import { BodyModel } from './BodyModel';
import { attachPoint, forwardKinematics, type Pose, type V3, type WorldMatrices } from '@/simulation-engine/rig';
import { defaultLayers, LAYER_PRESETS, type LayerState } from '@/anatomy/registry';
import { prefersReducedMotion, useSettings } from '@/stores/settingsStore';

export interface PlaybackState {
  playing: boolean;
  speed: number;
  /** Fase actual 0–1 (escrita por el visor; puede fijarse para "scrub"). */
  phase: number;
}

export interface Marker {
  seg: string;
  p: V3;
  label: string;
  tone?: 'origin' | 'insertion' | 'info';
}

export interface BodyViewerProps {
  label: string;
  poseFn?: (phase: number) => Pose;
  pose?: Pose;
  durationSec?: number;
  playbackRef?: MutableRefObject<PlaybackState>;
  /** Llamado ~15 veces por segundo con la fase actual (para sincronizar gráficas). */
  onPhase?: (phase: number) => void;
  focus: CameraTarget;
  layers?: LayerState;
  preset?: string;
  highlight?: Record<string, string>;
  isolate?: string[] | null;
  selected?: string | null;
  onSelect?: (id: string) => void;
  activationFn?: (phase: number) => Record<string, number>;
  track?: { seg: string; p: V3; label: string } | null;
  markers?: Marker[];
  clip?: Plane | null;
  autoRotate?: boolean;
  floorY?: number;
  children?: ReactNode;
  worldRef?: MutableRefObject<WorldMatrices | null>;
  className?: string;
  interactive?: boolean;
}

export function layersFromPreset(id: string): LayerState {
  const l = defaultLayers();
  const p = LAYER_PRESETS.find((x) => x.id === id);
  if (p) for (const [k, v] of Object.entries(p.layers)) l[k as keyof LayerState].visible = !!v;
  return l;
}

function Driver({ poseFn, pose, poseRef, durationSec, playbackRef, onPhase, activationFn, activationRef }: {
  poseFn?: (t: number) => Pose; pose?: Pose; poseRef: MutableRefObject<Pose>; durationSec: number;
  playbackRef?: MutableRefObject<PlaybackState>; onPhase?: (t: number) => void;
  activationFn?: (t: number) => Record<string, number>; activationRef: MutableRefObject<Record<string, number>>;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const last = useRef({ phase: -1, emit: 0 });
  useEffect(() => {
    if (pose && !poseFn) { poseRef.current = pose; invalidate(); }
  }, [pose, poseFn, poseRef, invalidate]);
  useFrame((_, dt) => {
    if (!poseFn) return;
    const pb = playbackRef?.current;
    let phase = pb ? pb.phase : 0;
    if (pb?.playing) {
      phase = (phase + (Math.min(dt, 0.05) * pb.speed) / durationSec) % 1;
      pb.phase = phase;
    }
    if (phase !== last.current.phase) {
      last.current.phase = phase;
      poseRef.current = poseFn(phase);
      if (activationFn) activationRef.current = activationFn(phase);
      const now = performance.now();
      if (onPhase && now - last.current.emit > 66) { last.current.emit = now; onPhase(phase); }
    }
    if (pb?.playing) invalidate();
  });
  // Primer fotograma
  useEffect(() => {
    if (poseFn) { poseRef.current = poseFn(playbackRef?.current.phase ?? 0); invalidate(); }
  }, [poseFn, poseRef, playbackRef, invalidate]);
  return null;
}

function Trajectory({ poseFn, track }: { poseFn: (t: number) => Pose; track: { seg: string; p: V3 } }) {
  const pts = useMemo(() => {
    const w: WorldMatrices = {};
    const out: Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      forwardKinematics(poseFn(i / 60), w);
      out.push(attachPoint(w, track.seg, track.p, new Vector3()));
    }
    return out;
  }, [poseFn, track]);
  return <Line points={pts} color="#4cc3ff" lineWidth={2.5} dashed={false} transparent opacity={0.9} />;
}

function Markers({ markers, worldRef }: { markers: Marker[]; worldRef: MutableRefObject<WorldMatrices | null> }) {
  const [, force] = useState(0);
  const pos = useRef<Vector3[]>([]);
  useFrame(() => {
    const w = worldRef.current;
    if (!w) return;
    let changed = false;
    markers.forEach((m, i) => {
      const p = attachPoint(w, m.seg, m.p, new Vector3());
      if (!pos.current[i] || pos.current[i]!.distanceToSquared(p) > 1e-8) { pos.current[i] = p; changed = true; }
    });
    if (changed) force((n) => n + 1);
  });
  return (
    <>
      {markers.map((m, i) => pos.current[i] && (
        <group key={`${m.label}-${i}`} position={pos.current[i]}>
          <mesh>
            <sphereGeometry args={[0.007, 16, 12]} />
            <meshBasicMaterial color={m.tone === 'origin' ? '#ff6b6b' : m.tone === 'insertion' ? '#4cc3ff' : '#ffc24b'} depthTest={false} />
          </mesh>
          <Html distanceFactor={1.2} style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
            <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold text-white shadow" style={{ background: m.tone === 'origin' ? '#c8312fdd' : m.tone === 'insertion' ? '#0a72d1dd' : '#a86400dd', transform: 'translate(8px,-50%)', display: 'inline-block' }}>
              {m.label}
            </span>
          </Html>
        </group>
      ))}
    </>
  );
}

/** Visor 3D del cuerpo con reproducción, resaltado y superposiciones. */
export function BodyViewer(props: BodyViewerProps) {
  const { label, poseFn, pose, durationSec = 3, playbackRef, onPhase, focus, layers, preset = 'muscular', highlight, isolate, selected, onSelect, activationFn, track, markers, clip, autoRotate, floorY = 0, children, worldRef: extWorld, className = '', interactive = true } = props;
  const settings = useSettings((s) => s.settings);
  const reduced = prefersReducedMotion(settings);
  const poseRef = useRef<Pose>(pose ?? { angles: {} });
  const activationRef = useRef<Record<string, number>>({});
  const localWorld = useRef<WorldMatrices | null>(null);
  const worldRef = extWorld ?? localWorld;
  const [hovered, setHovered] = useState<string | null>(null);
  const lay = useMemo(() => layers ?? layersFromPreset(preset), [layers, preset]);

  return (
    <div className={`scene-bg relative h-full w-full overflow-hidden ${className}`}>
      <SceneCanvas label={label} floorY={floorY}>
        <CameraRig focus={focus} autoRotate={autoRotate && !reduced} reducedMotion={reduced} />
        <Driver poseFn={poseFn} pose={pose} poseRef={poseRef} durationSec={durationSec} playbackRef={playbackRef} onPhase={onPhase} activationFn={activationFn} activationRef={activationRef} />
        <BodyModel
          poseRef={poseRef}
          layers={lay}
          highlight={highlight}
          isolate={isolate}
          selected={selected}
          hovered={hovered}
          onHover={interactive ? setHovered : undefined}
          onSelect={onSelect}
          activationRef={activationFn ? activationRef : undefined}
          clip={clip}
          worldRef={worldRef}
          interactive={interactive}
        />
        {poseFn && track && <Trajectory poseFn={poseFn} track={track} />}
        {markers && markers.length > 0 && <Markers markers={markers} worldRef={worldRef} />}
        {children}
      </SceneCanvas>
    </div>
  );
}
