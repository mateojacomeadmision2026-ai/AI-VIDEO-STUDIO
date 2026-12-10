import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { CameraControls, Line } from '@react-three/drei';
import CameraControlsImpl from 'camera-controls';
import { BufferAttribute, Color, PlaneGeometry, Vector3, type Group, type Mesh, type BufferGeometry } from 'three';
import { useSutureLab, type LabView } from '@/stores/sutureLabStore';
import { useSettings } from '@/stores/settingsStore';
import {
  currentStitch, entryTarget, exitTarget, gapAt, knotPoint, needleArc, stabilizeTarget, surfaceOffset, tailDirection,
  type SutureState, type Tool,
} from '@/simulations/suture/engine';
import { Rope } from '@/simulations/suture/rope';
import { sampleAt } from '@/simulations/training/replay';
import { v2 } from '@/simulations/geometry/vec';
import { InstrumentModel } from '../instruments/models';

const PAD_COLOR = new Color('#e9c9b8');
const WOUND_COLOR = new Color('#9b3b3b');

// ---------------- Almohadilla deformable ----------------

function Pad({ segX, segZ }: { segX: number; segZ: number }) {
  const ref = useRef<Mesh>(null);
  const geo = useMemo(() => {
    const g = new PlaneGeometry(12, 8, segX, segZ);
    g.rotateX(-Math.PI / 2);
    const colors = new Float32Array((g.attributes.position?.count ?? 0) * 3);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    g.userData.base = (g.attributes.position?.array as Float32Array).slice();
    return g;
  }, [segX, segZ]);
  useEffect(() => () => geo.dispose(), [geo]);
  const cellHalf = 8 / segZ / 2;
  const lastKey = useRef('');

  useFrame(() => {
    const s = useSutureLab.getState();
    const st = s.suture;
    const key = `${s.mode}|${st.stitchIndex}|${st.step}|${st.phase}|${st.liveTension.toFixed(3)}|${st.pointerDown ? `${st.pointer.x.toFixed(2)},${st.pointer.z.toFixed(2)}` : ''}`;
    if (key === lastKey.current) return;
    lastKey.current = key;
    const pos = geo.attributes.position;
    const col = geo.attributes.color;
    if (!pos || !col) return;
    const base = geo.userData.base as Float32Array;
    const showWound = s.mode === 'suture';
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3] as number;
      const z = base[i * 3 + 2] as number;
      let zz = z;
      let y = 0;
      let c = PAD_COLOR;
      if (showWound) {
        const g = gapAt(st, x);
        zz = z + Math.sign(z) * g * Math.exp(-Math.abs(z) / 0.5);
        y = surfaceOffset(st, x, z);
        if (Math.abs(z) < cellHalf * 1.01 && g > 0.01) c = WOUND_COLOR;
      } else if (st.pointerDown) {
        y = -0.12 * Math.exp(-((x - st.pointer.x) ** 2 + (z - st.pointer.z) ** 2) / 0.18);
      }
      pos.setXYZ(i, x, y, zz);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group>
      <mesh ref={ref} geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.75} metalness={0} />
      </mesh>
      {/* Grosor de la almohadilla: núcleo por debajo de la profundidad máxima de la herida y faldones laterales. */}
      <mesh position={[0, -0.68, 0]} receiveShadow>
        <boxGeometry args={[12, 0.56, 8]} />
        <meshStandardMaterial color="#cfa996" roughness={0.85} />
      </mesh>
      {([[0, 4, 12, 0], [0, -4, 12, Math.PI], [6, 0, 8, Math.PI / 2], [-6, 0, 8, -Math.PI / 2]] as const).map(([x, z, w, r], i) => (
        <mesh key={i} position={[x, -0.2, z]} rotation-y={r}>
          <planeGeometry args={[w, 0.4]} />
          <meshStandardMaterial color="#d9b6a4" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, -1.02, 0]} receiveShadow>
        <boxGeometry args={[13.2, 0.12, 9.2]} />
        <meshStandardMaterial color="#2a3342" roughness={0.6} metalness={0.2} />
      </mesh>
    </group>
  );
}

// ---------------- Objetivos ----------------

function Ring({ x, z, r, color, pulse = false }: { x: number; z: number; r: number; color: string; pulse?: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (pulse && ref.current) {
      const k = 1 + 0.12 * Math.sin(clock.elapsedTime * 4);
      ref.current.scale.set(k, k, k);
    }
  });
  return (
    <mesh ref={ref} position={[x, 0.03, z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[r * 0.78, r, 40]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function SutureTargets({ s }: { s: SutureState }) {
  const st = currentStitch(s);
  if (!st || s.phase === 'finished') return null;
  const c = s.config;
  const tol = c.tolerance;
  if (s.step === 'stabilize') {
    const p = stabilizeTarget(c, st.x);
    return <Ring x={p.x} z={p.z} r={tol * 1.4} color="#ffbf4d" pulse />;
  }
  if (s.step === 'pass') {
    const a = entryTarget(c, st.x), b = exitTarget(c, st.x);
    return (
      <group>
        <Ring x={a.x} z={a.z} r={tol} color="#4fe0e6" pulse={s.phase !== 'needleIn'} />
        <Ring x={b.x} z={b.z} r={tol} color="#4fe0e6" pulse={s.phase === 'needleIn'} />
        <Line points={[[a.x, 0.04, a.z], [b.x, 0.04, b.z]]} color="#4fe0e6" lineWidth={1} dashed dashSize={0.12} gapSize={0.1} transparent opacity={0.6} />
      </group>
    );
  }
  if (s.step === 'tie') {
    const k = knotPoint(c, st.x);
    return <Ring x={k.x} z={k.z} r={tol * 1.6} color="#6aa9ff" pulse />;
  }
  const k = knotPoint(c, st.x);
  const [lo, hi] = c.tailRange;
  const p = (d: number): [number, number, number] => [k.x + tailDirection.x * d, 0.06, k.z + tailDirection.z * d];
  return (
    <group>
      <Line points={[p(lo), p(hi)]} color="#4ade9a" lineWidth={6} transparent opacity={0.55} />
      <Line points={[p(0), p(c.tailMaxLength)]} color="#ffbf4d" lineWidth={1} dashed dashSize={0.1} gapSize={0.08} />
    </group>
  );
}

/** Puntos ya realizados: trayecto visible sobre la superficie, nudo y cabos. */
function CompletedStitches({ s }: { s: SutureState }) {
  return (
    <group>
      {s.stitches.map((st, i) => {
        if (!st.entry || !st.exit) return null;
        const tied = st.tension !== undefined;
        const k = knotPoint(s.config, st.x);
        const over = tied ? Math.min(st.tension ?? 1, 1.4) : 0;
        const lift = 0.06 + 0.04 * over;
        const a: [number, number, number] = [st.entry.x, 0.03, st.entry.z * (tied ? 0.85 : 1)];
        const b: [number, number, number] = [st.exit.x, 0.03, st.exit.z * (tied ? 0.85 : 1)];
        const tail = st.tail ?? (tied ? s.config.tailMaxLength : 0);
        const tailEnd: [number, number, number] = [k.x + tailDirection.x * tail, 0.05, k.z + tailDirection.z * tail];
        const tailEnd2: [number, number, number] = [k.x + tailDirection.x * tail * 0.8 - 0.25, 0.05, k.z + tailDirection.z * tail * 0.8];
        const color = st.tension !== undefined && (st.tension < s.config.tensionRange[0] || st.tension > s.config.tensionRange[1]) ? '#ff8a5f' : '#3b2fb0';
        return (
          <group key={i}>
            <Line points={tied ? [a, [k.x, lift, k.z], b] : [a, [(a[0] + b[0]) / 2, 0.25, (a[2] + b[2]) / 2], b]} color={color} lineWidth={3} />
            {tied && (
              <>
                <mesh position={[k.x, lift, k.z]}>
                  <sphereGeometry args={[0.09, 12, 12]} />
                  <meshStandardMaterial color={color} roughness={0.5} />
                </mesh>
                <Line points={[[k.x, lift, k.z], tailEnd]} color={color} lineWidth={2.5} />
                <Line points={[[k.x, lift, k.z], tailEnd2]} color={color} lineWidth={2.5} />
              </>
            )}
          </group>
        );
      })}
    </group>
  );
}

// ---------------- Hilo dinámico (Verlet) ----------------

function LiveThread() {
  const ropeRef = useRef<Rope | null>(null);
  const lineRef = useRef<{ geometry: BufferGeometry & { setPositions: (a: number[]) => void } } | null>(null);
  const N = 36;
  if (!ropeRef.current) {
    ropeRef.current = new Rope([0, 0.6, 2.5], {
      segments: N, segmentLength: 0.22, gravity: 9.8, damping: 0.97, iterations: 12, radius: 0.03,
      floorY: (x, z) => {
        const s = useSutureLab.getState().suture;
        return Math.abs(x) <= 6 && Math.abs(z) <= 4 ? surfaceOffset(s, x, z) : -1;
      },
    });
  }
  useFrame((_, dt) => {
    const rope = ropeRef.current;
    if (!rope) return;
    const s = useSutureLab.getState().suture;
    const st = currentStitch(s);
    const tip = s.pointer;
    const h = s.pointerDown ? 0.05 : 0.7;
    rope.pinned.clear();
    if (s.phase === 'tying' && s.tieStart && st) {
      const k = knotPoint(s.config, st.x);
      rope.pin(0, [k.x, 0.05, k.z]);
      rope.pin(N, [tip.x, 0.25 + s.liveTension * 0.3, tip.z]);
    } else if (s.phase === 'needleIn' && s.needleEntry) {
      rope.pin(0, [tip.x, 0.02, tip.z]);
      rope.pin(Math.round(N * 0.2), [s.needleEntry.x, 0, s.needleEntry.z]);
    } else {
      rope.pin(0, [tip.x, h, tip.z]);
    }
    rope.step(Math.min(dt, 1 / 30));
    const arr: number[] = [];
    for (let i = 0; i <= N; i++) arr.push(...rope.point(i));
    lineRef.current?.geometry.setPositions(arr);
  });
  const init = useMemo(() => Array.from({ length: N + 1 }, (_, i) => [i * 0.22, 0.6, 2.5] as [number, number, number]), []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Line ref={lineRef as any} points={init} color="#5b3fd6" lineWidth={2.2} />;
}

// ---------------- Instrumento activo ----------------

const TOOL_KIND = { needleHolder: 'needleHolder', forceps: 'forcepsToothed', scissors: 'mayoScissors' } as const;

function ActiveInstrument({ tool, handed }: { tool: Tool; handed: 'right' | 'left' }) {
  const ref = useRef<Group>(null);
  const y = useRef(0.8);
  useFrame((_, dt) => {
    const lab = useSutureLab.getState();
    const s = lab.suture;
    let p = s.pointer;
    let down = s.pointerDown || lab.trajectory.down;
    if (lab.replayPlaying && lab.replay) {
      const t = (performance.now() - replayStart.t0) % ((lab.replay[lab.replay.length - 1]?.t ?? 1) + 600);
      const sm = sampleAt(lab.replay, t);
      if (sm) { p = v2(sm.x, sm.z); down = sm.down; }
    }
    const target = down ? 0.04 : 0.75;
    y.current += (target - y.current) * Math.min(1, dt * 14);
    if (ref.current) {
      ref.current.position.set(p.x, y.current, p.z);
    }
  });
  const side = handed === 'right' ? 1 : -1;
  const open = tool === 'scissors' ? 0.6 : tool === 'forceps' ? 0.2 : 0;
  return (
    <group ref={ref}>
      {/* El instrumento se inclina ~35° y se orienta hacia el lado de la mano dominante. */}
      <group rotation={[0, side > 0 ? -0.8 : -2.35, 0]}>
        <group rotation={[0, 0, 0.55]} scale={0.4}>
          <InstrumentModel kind={TOOL_KIND[tool]} open={open} />
        </group>
      </group>
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color="#4fe0e6" toneMapped={false} />
      </mesh>
    </group>
  );
}

const replayStart = { t0: 0 };

function NeedleArcView({ s }: { s: SutureState }) {
  if (s.phase !== 'needleIn' || !s.needleEntry) return null;
  const pts = needleArc(s.needleEntry, s.pointer, s.config.needleRadius);
  return (
    <group>
      <Line points={pts} color="#e3e8ef" lineWidth={3} />
      {/* Vista "rayos X" del tramo bajo la superficie */}
      <Line points={pts} color="#4fe0e6" lineWidth={1.5} transparent opacity={0.5} depthTest={false} />
    </group>
  );
}

// ---------------- Ejercicios de control ----------------

function TrajectoryView() {
  const tr = useSutureLab((s) => s.trajectory);
  const path = useMemo(() => tr.path.map((p) => [p.x, 0.04, p.z] as [number, number, number]), [tr.path]);
  const trail = tr.samples.slice(-1500).map((s) => [s.p.x, 0.06, s.p.z] as [number, number, number]);
  const first = tr.path[0], last = tr.path[tr.path.length - 1];
  return (
    <group>
      <Line points={path} color="#4fe0e6" lineWidth={tr.corridor * 120} transparent opacity={0.12} />
      <Line points={path} color="#4fe0e6" lineWidth={1.5} dashed dashSize={0.15} gapSize={0.1} />
      {trail.length > 1 && <Line points={trail} color="#6aa9ff" lineWidth={2.5} />}
      {first && <Ring x={first.x} z={first.z} r={0.35} color="#4ade9a" pulse={tr.samples.length === 0} />}
      {last && <Ring x={last.x} z={last.z} r={0.35} color="#ffbf4d" />}
    </group>
  );
}

function PrecisionView() {
  const pr = useSutureLab((s) => s.precision);
  return (
    <group>
      {pr.targets.map((t, i) => {
        if (i < pr.index) return <Ring key={i} x={t.x} z={t.z} r={0.12} color="#4ade9a" />;
        if (i === pr.index) {
          return (
            <group key={i}>
              <Ring x={t.x} z={t.z} r={pr.radius} color="#4fe0e6" pulse />
              <Ring x={t.x} z={t.z} r={pr.radius * 0.35} color="#4fe0e6" />
            </group>
          );
        }
        return <Ring key={i} x={t.x} z={t.z} r={0.1} color="#5d6a80" />;
      })}
    </group>
  );
}

function ReplayTrail() {
  const replay = useSutureLab((s) => s.replay);
  const playing = useSutureLab((s) => s.replayPlaying);
  useEffect(() => { if (playing) replayStart.t0 = performance.now(); }, [playing]);
  if (!replay || !playing) return null;
  const pts = replay.filter((r) => r.down).map((r) => [r.x, 0.08, r.z] as [number, number, number]);
  return pts.length > 1 ? <Line points={pts} color="#ffbf4d" lineWidth={1.5} transparent opacity={0.6} /> : null;
}

// ---------------- Escena ----------------

export function SutureScene() {
  const mode = useSutureLab((s) => s.mode);
  const suture = useSutureLab((s) => s.suture);
  const cameraMode = useSutureLab((s) => s.cameraMode);
  const pointer = useSutureLab((s) => s.pointer);
  const prefs = useSettings((s) => s.prefs);
  const controls = useRef<CameraControls>(null);
  const seg = prefs.quality === 'low' ? [72, 49] : prefs.quality === 'high' ? [180, 121] : [120, 81];

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const A = CameraControlsImpl.ACTION;
    c.mouseButtons.left = cameraMode ? A.ROTATE : A.NONE;
    c.mouseButtons.right = A.ROTATE;
    c.mouseButtons.middle = A.TRUCK;
    c.mouseButtons.wheel = A.DOLLY;
    c.touches.one = cameraMode ? A.TOUCH_ROTATE : A.NONE;
    c.touches.two = A.TOUCH_DOLLY_TRUCK;
  }, [cameraMode]);

  const viewNonce = useSutureLab((s) => s.viewNonce);
  const { camera, size } = useThree();
  useEffect(() => {
    const v = [...SUTURE_VIEWS[useSutureLab.getState().view]] as Six;
    // En escritorio el panel lateral ocupa la izquierda: se desplaza el encuadre.
    if (size.width >= 900) { v[0] -= 1.6; v[3] -= 1.6; }
    // En pantallas verticales (móvil) se aleja la cámara para que quepa la almohadilla completa.
    const aspect = size.width / Math.max(1, size.height);
    const k = Math.min(2.2, Math.max(1, 0.95 / aspect));
    if (k > 1) { for (let i = 0; i < 3; i++) v[i] = v[i + 3]! + (v[i]! - v[i + 3]!) * k; }
    void controls.current?.setLookAt(...v, !prefs.reducedMotion);
  }, [viewNonce, prefs.reducedMotion, size.width, size.height]);

  // Gancho de pruebas E2E: proyecta un punto de la almohadilla a coordenadas de pantalla.
  useEffect(() => {
    const w = window as unknown as { __sxProject?: (x: number, z: number) => { x: number; y: number } };
    w.__sxProject = (x, z) => {
      const p = new Vector3(x, 0, z).project(camera);
      return { x: ((p.x + 1) / 2) * size.width, y: ((1 - p.y) / 2) * size.height };
    };
    return () => { delete w.__sxProject; };
  }, [camera, size]);

  const toPad = (e: ThreeEvent<PointerEvent>) => v2(e.point.x, e.point.z);
  const handlers = {
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      if (cameraMode || e.button === 2) return;
      e.stopPropagation();
      (e.target as unknown as Element | null)?.setPointerCapture?.(e.pointerId);
      pointer('down', toPad(e));
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => { if (!cameraMode) pointer('move', toPad(e)); },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      if (cameraMode) return;
      (e.target as unknown as Element | null)?.releasePointerCapture?.(e.pointerId);
      pointer('up', toPad(e));
    },
  };

  return (
    <>
      <color attach="background" args={['#0b0f15']} />
      <hemisphereLight args={['#eef4ff', '#20242c', 0.6]} />
      <directionalLight position={[4, 9, 5]} intensity={1.8} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-normalBias={0.03} />
      <spotLight position={[-3, 8, -2]} angle={0.6} penumbra={0.8} intensity={30} color="#cfe1ff" />
      <Pad segX={seg[0] as number} segZ={seg[1] as number} />
      {/* Plano invisible de interacción (raycasting estable aunque la malla se deforme) */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} {...handlers}>
        <planeGeometry args={[30, 22]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {mode === 'suture' && (
        <>
          <SutureTargets s={suture} />
          <CompletedStitches s={suture} />
          <NeedleArcView s={suture} />
          <LiveThread />
        </>
      )}
      {mode === 'trajectory' && <TrajectoryView />}
      {mode === 'precision' && <PrecisionView />}
      <ReplayTrail />
      <ActiveInstrument tool={mode === 'suture' ? suture.tool : 'needleHolder'} handed={prefs.handedness} />
      <CameraControls ref={controls} makeDefault minDistance={4} maxDistance={20} maxPolarAngle={Math.PI * 0.46} />
    </>
  );
}

type Six = [number, number, number, number, number, number];
const SUTURE_VIEWS: Record<LabView, Six> = {
  cenital: [0, 13, 0.01, 0, 0, 0],
  oblicua: [0, 11, 10.5, 0, 0, 0.6],
  cercana: [0, 5, 4.2, 0, 0, 0],
};
