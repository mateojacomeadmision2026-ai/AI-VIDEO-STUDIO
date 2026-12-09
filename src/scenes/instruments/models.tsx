/**
 * Modelos 3D ORIGINALES y simplificados de instrumental quirúrgico genérico.
 * Unidades: cm. Convención: la punta funcional está en el origen y el instrumento
 * se extiende a lo largo de +X, apoyado en el plano XZ (Y hacia arriba).
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import { CatmullRomCurve3, ExtrudeGeometry, Shape, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three';
import type { InstrumentModelKind } from '@/educational-content/instruments';

export const STEEL = { color: '#cfd5dc', metalness: 1, roughness: 0.24 } as const;
const STEEL_DARK = { color: '#9aa3ad', metalness: 1, roughness: 0.32 } as const;
const GOLD = { color: '#d6b46a', metalness: 1, roughness: 0.28 } as const;

function useGeos<T extends Record<string, BufferGeometry>>(factory: () => T, deps: unknown[]): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(factory, deps);
  useEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g]);
  return g;
}

/** Contorno 2D (x a lo largo, y = ancho) extruido con un grosor, y colocado en el plano XZ. */
function flat(points: [number, number][], thickness: number, bevel = 0.02): ExtrudeGeometry {
  const s = new Shape();
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: thickness, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -thickness / 2);
  g.rotateX(Math.PI / 2); // y del contorno → −z del mundo; extrusión → y
  return g;
}

function tube(points: [number, number, number][], radius: number, seg = 24, radial = 10): TubeGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), seg, radius, radial, false);
}

function Steel({ geometry, dark = false, gold = false }: { geometry: BufferGeometry; dark?: boolean; gold?: boolean }) {
  const m = gold ? GOLD : dark ? STEEL_DARK : STEEL;
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial {...m} />
    </mesh>
  );
}

// ---------------- Instrumentos con anillos (pinzas hemostáticas, portaagujas, tijeras) ----------------

interface RingedSpec {
  length: number;
  jaw: number;
  jawWidth: number;
  curve: number;
  blades: boolean;
  goldRings?: boolean;
  open: number; // 0..1
}

function RingedInstrument({ spec }: { spec: RingedSpec }) {
  const { length: L, jaw, jawWidth, curve, blades, goldRings, open } = spec;
  const g = useGeos(() => {
    const ringR = 0.95;
    const ringX = L - ringR;
    const shankEnd: [number, number, number] = [ringX - ringR * 0.9, 0, 1.05];
    const arm = tube([[jaw, 0, 0], [jaw + (L - jaw) * 0.35, 0, 0.18], [jaw + (L - jaw) * 0.7, 0, 0.62], shankEnd], 0.13, 32, 10);
    const ring = new TorusGeometry(ringR, 0.13, 10, 28);
    ring.rotateX(Math.PI / 2);
    ring.translate(ringX, 0, 1.25);
    let jawGeo: BufferGeometry;
    if (blades) {
      // Hoja de tijera: contorno afilado, con curvatura opcional.
      const pts: [number, number][] = [];
      const n = 10;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = t * jaw;
        pts.push([x, -curve * (1 - t) ** 2 + jawWidth * 0.15 * (1 - t) - jawWidth * 0.2]);
      }
      for (let i = n; i >= 0; i--) {
        const t = i / n;
        const x = t * jaw;
        pts.push([x, -curve * (1 - t) ** 2 + jawWidth * (0.15 + 0.85 * t) - jawWidth * 0.2 + 0.03]);
      }
      jawGeo = flat(pts, 0.1, 0.01);
    } else {
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        pts.push([t * jaw, 0, curve * (1 - t) ** 2]);
      }
      jawGeo = new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 16, jawWidth * 0.5, 10, false);
      // Afilado de la punta.
      const pos = jawGeo.attributes.position;
      if (pos) {
        const v = new Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i);
          const t = Math.min(1, Math.max(0, v.x / jaw));
          const c = new Vector3(v.x, 0, curve * (1 - t) ** 2);
          const k = 0.45 + 0.55 * t;
          v.sub(c).multiplyScalar(k).add(c);
          pos.setXYZ(i, v.x, v.y * 0.75, v.z);
        }
        jawGeo.computeVertexNormals();
      }
    }
    const ratchet = flat([[0, 0], [0.9, 0], [0.9, 0.22], [0, 0.22]], 0.12, 0.01);
    ratchet.translate(ringX - 2.4, 0, -0.55);
    const joint = new TorusGeometry(0.22, 0.09, 8, 16);
    joint.rotateX(Math.PI / 2);
    joint.translate(jaw, 0.1, 0);
    return { arm, ring, jawGeo, ratchet, joint };
  }, [L, jaw, jawWidth, curve, blades]);

  const angle = open * 0.18;
  const half = (side: 1 | -1, y: number) => (
    <group position={[jaw, y, 0]} rotation={[0, side * angle, 0]}>
      <group position={[-jaw, 0, 0]} scale={[1, 1, side]}>
        <Steel geometry={g.arm} />
        <Steel geometry={g.ring} gold={goldRings} />
        <group position={[0, 0, blades ? 0 : 0]}>
          <Steel geometry={g.jawGeo} dark={!blades} gold={!blades && goldRings} />
        </group>
        {!blades && <Steel geometry={g.ratchet} dark />}
      </group>
    </group>
  );
  return (
    <group>
      {half(1, 0.06)}
      {half(-1, -0.06)}
      <Steel geometry={g.joint} dark />
    </group>
  );
}

// ---------------- Pinzas de disección ----------------

function Forceps({ teeth, length = 14.5, open = 0 }: { teeth: boolean; length?: number; open?: number }) {
  const g = useGeos(() => {
    const L = length;
    const tine = flat([[0, 0.02], [0.5, -0.1], [L * 0.3, -0.3], [L * 0.55, -0.42], [L, -0.42], [L, 0.0], [L * 0.45, 0.0], [0.4, 0.0], [0, 0.04]], 0.14, 0.015);
    const grip = flat(Array.from({ length: 8 }, (_, i) => [[L * 0.5 + i * 0.35, -0.4], [L * 0.5 + i * 0.35 + 0.15, -0.4], [L * 0.5 + i * 0.35 + 0.15, 0.02], [L * 0.5 + i * 0.35, 0.02]] as [number, number][]).flat(), 0.135, 0);
    const back = flat([[L - 0.1, -0.5], [L + 0.5, -0.5], [L + 0.5, 0.5], [L - 0.1, 0.5]], 0.14, 0.03);
    const tooth = flat([[0, 0], [0.18, 0.06], [0.18, 0.12], [0, 0.1]], 0.06, 0);
    return { tine, grip, back, tooth };
  }, [length]);
  const spread = 0.04 + open * 0.5;
  const tineAt = (side: 1 | -1) => (
    <group position={[0, 0, 0]} rotation={[0, side * Math.atan2(spread, length), 0]}>
      <group scale={[1, 1, side]} position={[0, 0, side * 0.02]}>
        <Steel geometry={g.tine} />
        {teeth && <Steel geometry={g.tooth} dark />}
      </group>
    </group>
  );
  return (
    <group>
      {tineAt(1)}
      {tineAt(-1)}
      <Steel geometry={g.back} />
    </group>
  );
}

// ---------------- Bisturí ----------------

function Scalpel() {
  const g = useGeos(() => {
    const blade = flat([[0, 0], [0.5, -0.28], [1.5, -0.42], [2.6, -0.36], [3.3, -0.12], [3.3, 0.18], [1.8, 0.2], [0.3, 0.06]], 0.025, 0.004);
    const handle = flat([[3.2, -0.42], [13.5, -0.46], [13.7, -0.3], [13.7, 0.3], [13.5, 0.46], [3.2, 0.32]], 0.22, 0.05);
    const ridges = flat(Array.from({ length: 10 }, (_, i) => [[8 + i * 0.4, -0.35], [8.15 + i * 0.4, -0.35], [8.15 + i * 0.4, 0.35], [8 + i * 0.4, 0.35]] as [number, number][]).flat(), 0.26, 0);
    return { blade, handle, ridges };
  }, []);
  return (
    <group>
      <mesh geometry={g.blade} castShadow>
        <meshStandardMaterial color="#e8edf2" metalness={1} roughness={0.12} />
      </mesh>
      <Steel geometry={g.handle} />
      <Steel geometry={g.ridges} dark />
    </group>
  );
}

// ---------------- Separador de Farabeuf ----------------

function Farabeuf() {
  const g = useGeos(() => {
    const bar = flat([[0, -0.7], [12, -0.6], [12, 0.6], [0, 0.7]], 0.12, 0.02);
    const bladeA = flat([[0, -0.7], [2.4, -0.7], [2.4, 0.7], [0, 0.7]], 0.12, 0.02);
    bladeA.rotateZ(-Math.PI / 2);
    const bladeB = flat([[0, -0.6], [1.6, -0.6], [1.6, 0.6], [0, 0.6]], 0.12, 0.02);
    bladeB.rotateZ(-Math.PI / 2);
    bladeB.translate(12, 0, 0);
    const slot = flat([[4, -0.15], [8, -0.15], [8, 0.15], [4, 0.15]], 0.14, 0);
    return { bar, bladeA, bladeB, slot };
  }, []);
  return (
    <group position={[0, 2.4, 0]}>
      <Steel geometry={g.bar} />
      <Steel geometry={g.bladeA} />
      <Steel geometry={g.bladeB} />
      <Steel geometry={g.slot} dark />
    </group>
  );
}

// ---------------- Aguja curva ----------------

export function CurvedNeedle({ radius = 0.9, threadLength = 6 }: { radius?: number; threadLength?: number }) {
  const g = useGeos(() => {
    // 3/8 de círculo = 135°.
    const pts: [number, number, number][] = [];
    const span = (3 / 8) * Math.PI * 2;
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI / 2 + span / 2 - (span * i) / 24;
      pts.push([Math.cos(a) * radius, Math.sin(a) * radius - radius, 0]);
    }
    const needle = tube(pts, 0.035, 48, 8);
    const start = pts[pts.length - 1] as [number, number, number];
    const thread = tube([start, [start[0] + 1, start[1] + 0.4, 0.2], [start[0] + 3, start[1] + 0.2, 0.6], [start[0] + threadLength, start[1] - 0.3, 0.4]], 0.025, 40, 6);
    return { needle, thread };
  }, [radius, threadLength]);
  return (
    <group>
      <Steel geometry={g.needle} />
      <mesh geometry={g.thread}>
        <meshStandardMaterial color="#5b3fd6" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function InstrumentModel({ kind, open = 0 }: { kind: InstrumentModelKind; open?: number }): ReactNode {
  switch (kind) {
    case 'scalpel':
      return <Scalpel />;
    case 'needleHolder':
      return <RingedInstrument spec={{ length: 15, jaw: 1.6, jawWidth: 0.42, curve: 0, blades: false, goldRings: true, open }} />;
    case 'forcepsSmooth':
      return <Forceps teeth={false} open={open} />;
    case 'forcepsToothed':
      return <Forceps teeth length={12} open={open} />;
    case 'kelly':
      return <RingedInstrument spec={{ length: 14, jaw: 3.2, jawWidth: 0.26, curve: 0.45, blades: false, open }} />;
    case 'mosquito':
      return <RingedInstrument spec={{ length: 12.5, jaw: 2.6, jawWidth: 0.18, curve: 0.35, blades: false, open }} />;
    case 'mayoScissors':
      return <RingedInstrument spec={{ length: 15, jaw: 5.2, jawWidth: 0.55, curve: 0.25, blades: true, open }} />;
    case 'metzenbaum':
      return <RingedInstrument spec={{ length: 18, jaw: 4.4, jawWidth: 0.4, curve: 0.3, blades: true, open }} />;
    case 'farabeuf':
      return <Farabeuf />;
    case 'needle':
      return <CurvedNeedle />;
  }
}

/** Longitud aproximada (cm) para encuadrar cada modelo. */
export const MODEL_LENGTH: Record<InstrumentModelKind, number> = {
  scalpel: 13.7, needleHolder: 15, forcepsSmooth: 15, forcepsToothed: 12.5, kelly: 14, mosquito: 12.5,
  mayoScissors: 15, metzenbaum: 18, farabeuf: 12, needle: 7,
};
