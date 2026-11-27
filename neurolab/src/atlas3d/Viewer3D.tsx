// Visor 3D (Three.js + React Three Fiber). Se carga de forma diferida para no penalizar el modo 2D.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FichaSummary } from '../pages/AtlasPage';
import { SchematicNote } from '../components/common';
import { effectiveDetail, useSettings } from '../lib/settings';

interface Part {
  mesh: THREE.Mesh;
  name: string;
  ficha: string;
  layer: string;
  label: string;
  center: THREE.Vector3;
}

const LAYERS: { id: string; label: string }[] = [
  { id: 'corteza', label: 'Corteza (lóbulos)' },
  { id: 'blanca', label: 'Sustancia blanca' },
  { id: 'nucleos', label: 'Núcleos profundos' },
  { id: 'ventriculos', label: 'Ventrículos' },
  { id: 'tronco', label: 'Tronco encefálico' },
  { id: 'cerebelo', label: 'Cerebelo' },
  { id: 'medula', label: 'Médula espinal' },
];

type Cut = 'ninguno' | 'sagital' | 'axial' | 'coronal';

const base = import.meta.env.BASE_URL;
const MODEL_URL = (lod: 0 | 1) => `${base}models/encefalo-esquema-lod${lod}.glb`;

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function Controls({ resetKey }: { resetKey: number }) {
  const { camera, gl, invalidate } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.enableDamping = true;
    c.minDistance = 8;
    c.maxDistance = 60;
    c.target.set(0, -1.5, 0);
    c.update();
    c.addEventListener('change', () => invalidate());
    ref.current = c;
    return () => c.dispose();
  }, [camera, gl, invalidate]);
  useEffect(() => {
    camera.position.set(-28, 8, 10);
    ref.current?.target.set(0, -1.5, 0);
    ref.current?.update();
    invalidate();
  }, [resetKey, camera, invalidate]);
  useFrame(() => {
    if (ref.current?.update()) invalidate();
  });
  return null;
}

function Labels({ parts, show, selected, container }: { parts: Part[]; show: boolean; selected: string | null; container: React.RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const host = container.current;
    if (!host) return;
    for (const p of parts) {
      const el = host.querySelector<HTMLElement>(`[data-label="${p.name}"]`);
      if (!el) continue;
      const visible = p.mesh.visible && (show || selected === p.name);
      if (!visible) {
        el.style.display = 'none';
        continue;
      }
      v.copy(p.center).project(camera);
      if (v.z > 1) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = 'block';
      el.style.left = `${((v.x + 1) / 2) * size.width}px`;
      el.style.top = `${((1 - v.y) / 2) * size.height}px`;
      el.style.outline = selected === p.name ? '2px solid var(--s-select)' : 'none';
    }
  });
  return null;
}

function Model({ root, onPick }: { root: THREE.Group; onPick: (name: string | null) => void }) {
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Solo cuenta la primera intersección visible y no recortada por el plano de corte.
    const hit = e.intersections.find((i) => {
      const m = i.object as THREE.Mesh;
      if (!m.visible) return false;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.opacity < 0.05) return false;
      return !(mat.clippingPlanes ?? []).some((pl) => pl.distanceToPoint(i.point) < 0);
    });
    onPick(hit ? hit.object.name : null);
  };
  return <primitive object={root} onClick={click} />;
}

export default function Viewer3D() {
  const { settings } = useSettings();
  const detail = effectiveDetail(settings.detail);
  const [root, setRoot] = useState<THREE.Group | null>(null);
  const [lod, setLod] = useState<0 | 1 | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [isolate, setIsolate] = useState(false);
  const [cortexOpacity, setCortexOpacity] = useState(1);
  const [cut, setCut] = useState<Cut>('ninguno');
  const [cutPos, setCutPos] = useState(0);
  const [labels, setLabels] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const overlay = useRef<HTMLDivElement>(null);
  const [hasGL] = useState(webglAvailable);

  // Carga progresiva: primero LOD0 (ligero), después LOD1 si el detalle es alto.
  useEffect(() => {
    if (!hasGL) return;
    let cancelled = false;
    const loader = new GLTFLoader();
    const load = async (l: 0 | 1) => {
      const gltf = await loader.loadAsync(MODEL_URL(l));
      if (cancelled) return;
      gltf.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.material = (m.material as THREE.MeshStandardMaterial).clone();
          (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
        }
      });
      setRoot(gltf.scene);
      setLod(l);
    };
    load(0)
      .then(() => (detail === 'alta' ? load(1) : undefined))
      .catch((e) => setError(String(e?.message ?? e)));
    return () => {
      cancelled = true;
    };
  }, [detail, hasGL]);

  const parts: Part[] = useMemo(() => {
    if (!root) return [];
    const out: Part[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const ud = (m.userData ?? {}) as { ficha?: string; layer?: string; label?: string };
      m.geometry.computeBoundingBox();
      const center = new THREE.Vector3();
      m.geometry.boundingBox!.getCenter(center);
      out.push({ mesh: m, name: m.name, ficha: ud.ficha ?? '', layer: ud.layer ?? 'otros', label: ud.label ?? m.name, center });
    });
    return out;
  }, [root]);

  const plane = useMemo(() => {
    if (cut === 'ninguno') return null;
    const normal = cut === 'sagital' ? new THREE.Vector3(-1, 0, 0) : cut === 'axial' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 0, -1);
    return new THREE.Plane(normal, cutPos);
  }, [cut, cutPos]);

  // Aplica visibilidad, aislamiento, transparencia y corte.
  useEffect(() => {
    for (const p of parts) {
      const mat = p.mesh.material as THREE.MeshStandardMaterial;
      p.mesh.visible = !hidden.has(p.layer) && (!isolate || !selected || p.name === selected);
      const op = p.layer === 'corteza' && !(isolate && p.name === selected) ? cortexOpacity : 1;
      mat.opacity = op;
      mat.transparent = op < 1;
      mat.depthWrite = op >= 1;
      mat.clippingPlanes = plane ? [plane] : [];
      mat.emissive = new THREE.Color(p.name === selected ? 0x552233 : 0x000000);
      mat.needsUpdate = true;
    }
  }, [parts, hidden, isolate, selected, cortexOpacity, plane]);

  const sel = parts.find((p) => p.name === selected);
  const range = cut === 'sagital' ? 7 : cut === 'axial' ? 6 : 8;

  if (!hasGL) {
    return <div className="notice bad"><span>Este navegador no ofrece WebGL. Usa el <a href="#/atlas">Atlas 2D</a>.</span></div>;
  }

  return (
    <div className="split">
      <div className="stack">
        <div className="viewer3d" ref={overlay} data-testid="viewer3d" data-lod={lod ?? ''}>
          <Canvas frameloop="demand" dpr={[1, 2]} camera={{ position: [-28, 8, 10], fov: 40, near: 0.1, far: 200 }} gl={{ localClippingEnabled: true, antialias: true, preserveDrawingBuffer: true }} aria-label="Visor 3D del modelo esquemático del encéfalo">
            <ambientLight intensity={0.65} />
            <directionalLight position={[10, 14, 12]} intensity={1.1} />
            <directionalLight position={[-12, -6, -10]} intensity={0.45} />
            {root ? <Model root={root} onPick={setSelected} /> : null}
            <Controls resetKey={resetKey} />
            <Labels parts={parts} show={labels} selected={selected} container={overlay} />
          </Canvas>
          {parts.map((p) => <div key={p.name} className="label3d" data-label={p.name} style={{ display: 'none' }}>{p.label}</div>)}
          <div className="schematic-badge">{lod === null ? 'Cargando modelo…' : `Modelo esquemático · LOD ${lod === 0 ? 'bajo' : 'alto'}`}</div>
          {error ? <div className="notice bad" style={{ position: 'absolute', top: 8, left: 8, right: 8 }}><span>No se pudo cargar el modelo: {error}</span></div> : null}
        </div>
        <div className="row">
          <button className="btn small" onClick={() => setResetKey((k) => k + 1)}>Restablecer vista</button>
          <label className="switch"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Etiquetas</label>
          <span className="tiny">Arrastra para rotar · rueda/pellizco para zoom · clic para seleccionar</span>
        </div>
        <SchematicNote>El modelo 3D está construido con formas geométricas simples generadas por NeuroLab; no procede de mallas anatómicas reales.</SchematicNote>
      </div>
      <div className="stack sticky">
        <div className="card stack">
          <h3>Capas</h3>
          {LAYERS.map((l) => (
            <label key={l.id} className="switch">
              <input type="checkbox" checked={!hidden.has(l.id)} onChange={(e) => { const n = new Set(hidden); if (e.target.checked) n.delete(l.id); else n.add(l.id); setHidden(n); }} />
              {l.label}
            </label>
          ))}
          <label className="field">Opacidad de la corteza: {Math.round(cortexOpacity * 100)} %
            <input type="range" min={0.1} max={1} step={0.05} value={cortexOpacity} onChange={(e) => setCortexOpacity(+e.target.value)} aria-label="Opacidad de la corteza" />
          </label>
          <label className="switch"><input type="checkbox" checked={isolate} disabled={!selected} onChange={(e) => setIsolate(e.target.checked)} /> Aislar selección</label>
          <h3>Corte</h3>
          <div className="seg" role="group" aria-label="Plano de corte">
            {(['ninguno', 'sagital', 'axial', 'coronal'] as Cut[]).map((c) => <button key={c} aria-pressed={cut === c} onClick={() => { setCut(c); setCutPos(0); }}>{c[0].toUpperCase() + c.slice(1)}</button>)}
          </div>
          {cut !== 'ninguno' ? (
            <label className="field">Posición del plano
              <input type="range" min={-range} max={range} step={0.1} value={cutPos} onChange={(e) => setCutPos(+e.target.value)} aria-label="Posición del plano de corte" />
            </label>
          ) : null}
        </div>
        <div className="card">
          <h3>Estructuras</h3>
          <ul className="list" style={{ maxHeight: 260, overflowY: 'auto' }}>
            {parts.map((p) => (
              <li key={p.name}>
                <button className="btn small" style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 8 }} aria-pressed={selected === p.name} onClick={() => setSelected(p.name)} disabled={hidden.has(p.layer)} data-part={p.name}>
                  {p.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="card" aria-live="polite">{sel ? <FichaSummary id={sel.ficha} extra={`Seleccionado: ${sel.label}`} /> : <p className="muted">Selecciona una estructura en el modelo o en la lista.</p>}</div>
      </div>
    </div>
  );
}
