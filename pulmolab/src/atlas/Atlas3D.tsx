import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getFicha } from '../content';
import { useUser } from '../store';

export type Level = 'segmento' | 'lobulo' | 'pulmon';
export type CutAxis = 'ninguno' | 'coronal' | 'axial' | 'sagital';
const LAYERS = [
  { id: 'pulmones', label: 'Pulmones' },
  { id: 'cisuras', label: 'Cisuras' },
  { id: 'via-aerea', label: 'Vía aérea' },
  { id: 'vasos', label: 'Vasos' },
  { id: 'musculos', label: 'Diafragma' },
] as const;
type LayerId = (typeof LAYERS)[number]['id'];

const VIEWS: Record<string, { label: string; pos: [number, number, number] }> = {
  anterior: { label: 'Anterior', pos: [0, -1, 54] },
  posterior: { label: 'Posterior', pos: [0, -1, -54] },
  derecha: { label: 'Lateral D', pos: [-54, -1, 0] },
  izquierda: { label: 'Lateral I', pos: [54, -1, 0] },
  superior: { label: 'Superior', pos: [0, 54, 0.01] },
};
const TARGET = new THREE.Vector3(0, -1, 0);

function wantHighLOD(pref: 'auto' | 'bajo' | 'alto'): boolean {
  if (pref === 'bajo') return false;
  if (pref === 'alto') return true;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 4) < 4) return false;
  return (navigator.hardwareConcurrency ?? 2) >= 4 && Math.min(screen.width, screen.height) >= 600;
}

const loader = new GLTFLoader();
const cache = new Map<string, Promise<THREE.Group>>();
/**
 * Carga un GLB. Si la URL termina en .json, se espera {"glb": "<base64>"}: el binario se
 * decodifica en memoria (útil en entornos que no sirven .glb ni permiten fetch de data:).
 */
async function fetchModel(url: string): Promise<THREE.Group> {
  if (url.endsWith('.json')) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { glb } = (await res.json()) as { glb: string };
    const bin = atob(glb);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return (await loader.parseAsync(bytes.buffer, '')).scene;
  }
  return (await loader.loadAsync(url)).scene;
}
function loadModel(url: string): Promise<THREE.Group> {
  if (!cache.has(url)) cache.set(url, fetchModel(url));
  return cache.get(url)!;
}

interface ViewState {
  layers: Record<LayerId, boolean>;
  lungOpacity: number;
  isolate: boolean;
  level: Level;
  cut: CutAxis;
  cutOffset: number;
  labels: boolean;
}

/** Devuelve el objeto seleccionable (segmento, lóbulo o pulmón) para una malla. */
function selectable(obj: THREE.Object3D, level: Level): THREE.Object3D {
  if (obj.userData.kind === 'segmento') {
    if (level === 'lobulo' && obj.parent?.userData.kind === 'lobulo') return obj.parent;
    if (level === 'pulmon' && obj.parent?.parent?.userData.kind === 'pulmon') return obj.parent.parent;
  }
  return obj;
}

function isDescendant(obj: THREE.Object3D, ancestor: THREE.Object3D): boolean {
  let o: THREE.Object3D | null = obj;
  while (o) { if (o === ancestor) return true; o = o.parent; }
  return false;
}

function Controls({ view }: { view: string }) {
  const { camera, gl, invalidate } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.target.copy(TARGET);
    c.enableDamping = false;
    c.minDistance = 12;
    c.maxDistance = 120;
    c.addEventListener('change', () => invalidate());
    c.update();
    ref.current = c;
    return () => c.dispose();
  }, [camera, gl, invalidate]);
  useEffect(() => {
    const v = VIEWS[view];
    if (!v || !ref.current) return;
    camera.position.set(...v.pos);
    ref.current.target.copy(TARGET);
    ref.current.update();
    invalidate();
  }, [view, camera, invalidate]);
  return null;
}

function Model({ root, state, selectedId, onPick, plane }: { root: THREE.Group; state: ViewState; selectedId: string | null; onPick: (id: string) => void; plane: THREE.Plane | null }) {
  const { invalidate } = useThree();
  const selectedObj = useMemo(() => (selectedId ? root.getObjectByName(selectedId) ?? null : null), [root, selectedId]);

  useEffect(() => {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const layer = m.userData.layer as LayerId;
      const mat = m.material as THREE.MeshStandardMaterial;
      const inSel = selectedObj ? isDescendant(m, selectedObj) : false;
      m.visible = !!state.layers[layer] && (!state.isolate || !selectedObj || inSel);
      const baseOpacity = layer === 'pulmones' ? state.lungOpacity : layer === 'cisuras' ? 0.55 : 1;
      const opacity = inSel && state.isolate ? Math.max(baseOpacity, 0.85) : baseOpacity;
      mat.transparent = opacity < 1;
      mat.opacity = opacity;
      mat.depthWrite = opacity >= 0.99;
      mat.emissive = new THREE.Color(inSel ? 0x995500 : 0x000000);
      mat.emissiveIntensity = inSel ? 0.55 : 0;
      mat.clippingPlanes = plane ? [plane] : [];
      mat.clipShadows = false;
      mat.needsUpdate = true;
      m.renderOrder = layer === 'pulmones' ? 2 : 1;
    });
    invalidate();
  }, [root, state, selectedObj, plane, invalidate]);

  const handle = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return; // fue un arrastre
    for (const hit of e.intersections) {
      const o = hit.object;
      if (!o.visible) continue;
      if (plane && plane.distanceToPoint(hit.point) < 0) continue; // parte cortada
      const layer = o.userData.layer as LayerId;
      if (layer === 'pulmones' && state.lungOpacity < 0.6 && !state.isolate) continue; // atravesar pulmón translúcido
      if (layer === 'cisuras' && state.lungOpacity >= 0.6) continue;
      const target = selectable(o, state.level);
      if (target.name) { onPick(target.name); return; }
    }
  };
  return <primitive object={root} onClick={handle} />;
}

function Labels({ root, state, containerRef }: { root: THREE.Group; state: ViewState; containerRef: React.RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree();
  const items = useMemo(() => {
    const out: { obj: THREE.Object3D; text: string; pos: THREE.Vector3; el: HTMLDivElement }[] = [];
    const wanted: THREE.Object3D[] = [];
    root.traverse((o) => {
      const k = o.userData.kind;
      if (state.level === 'segmento' && k === 'segmento') wanted.push(o);
      if (state.level === 'lobulo' && k === 'lobulo') wanted.push(o);
      if (state.level === 'pulmon' && k === 'pulmon') wanted.push(o);
      if (['traquea', 'bronq-principal-d', 'bronq-principal-i', 'diafragma', 'tronco-pulmonar', 'laringe', 'arterias-bronquiales'].includes(o.name)) wanted.push(o);
    });
    for (const o of wanted) {
      const box = new THREE.Box3().setFromObject(o);
      const pos = box.getCenter(new THREE.Vector3());
      const f = getFicha(o.name);
      const text = o.userData.kind === 'segmento' ? (f?.codigo ?? o.name) : (f?.nombre ?? o.name);
      const el = document.createElement('div');
      el.className = 'label3d';
      el.textContent = text;
      el.setAttribute('aria-hidden', 'true');
      out.push({ obj: o, text, pos, el });
    }
    return out;
  }, [root, state.level]);

  useEffect(() => {
    const c = containerRef.current;
    if (!c) return;
    for (const it of items) c.appendChild(it.el);
    return () => { for (const it of items) it.el.remove(); };
  }, [items, containerRef]);

  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    for (const it of items) {
      let visible = state.labels;
      if (visible) {
        let anyVisible = false;
        it.obj.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible) anyVisible = true; });
        visible = anyVisible;
      }
      v.copy(it.pos).project(camera);
      if (!visible || v.z > 1) { it.el.style.display = 'none'; continue; }
      it.el.style.display = 'block';
      it.el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    }
  });
  return null;
}

export default function Atlas3D({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string | null) => void }) {
  const { settings, setSettings } = useUser();
  const [root, setRoot] = useState<THREE.Group | null>(null);
  const [lod, setLod] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState('anterior');
  const [viewKey, setViewKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ViewState>({
    layers: { pulmones: true, cisuras: true, 'via-aerea': true, vasos: true, musculos: true },
    lungOpacity: 0.55, isolate: false, level: 'lobulo', cut: 'ninguno', cutOffset: 0, labels: settings.labels,
  });
  const set = (p: Partial<ViewState>) => setState((s) => ({ ...s, ...p }));

  // Carga progresiva: LOD0 (ligero) y, si procede, LOD1 (detallado)
  useEffect(() => {
    let alive = true;
    const base = new URL('./models/', document.baseURI).href;
    loadModel(`${base}pulmones-esquema-lod0.glb`).then((g) => {
      if (!alive) return;
      setRoot(g); setLod(0);
      if (wantHighLOD(settings.lod)) {
        loadModel(`${base}pulmones-esquema-lod1.glb`).then((g1) => { if (alive) { setRoot(g1); setLod(1); } }).catch(() => { /* se mantiene LOD0 */ });
      }
    }).catch((e) => alive && setError(`No se pudo cargar el modelo: ${(e as Error).message}`));
    return () => { alive = false; };
  }, [settings.lod]);

  const plane = useMemo(() => {
    if (state.cut === 'ninguno') return null;
    const n = state.cut === 'coronal' ? new THREE.Vector3(0, 0, -1) : state.cut === 'axial' ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(1, 0, 0);
    return new THREE.Plane(n, state.cutOffset);
  }, [state.cut, state.cutOffset]);

  const ficha = selectedId ? getFicha(selectedId) : undefined;
  const cutRange = state.cut === 'axial' ? [-18, 16] : state.cut === 'sagital' ? [-12, 12] : [-8, 8];

  return (
    <div className="stack">
      <div className="viewer3d" ref={containerRef} aria-label="Visor 3D del modelo esquemático" role="region">
        {error && <div className="loading" role="alert">{error}</div>}
        {!root && !error && <div className="loading">Cargando modelo 3D…</div>}
        {root && (
          <Canvas
            frameloop="demand"
            dpr={[1, Math.min(2, window.devicePixelRatio || 1)]}
            camera={{ position: VIEWS.anterior.pos, fov: 40, near: 0.5, far: 400 }}
            gl={{ antialias: true, powerPreference: 'low-power', localClippingEnabled: true } as never}
            onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
            onPointerMissed={(e) => { if (e.type === 'click') onSelect(null); }}
          >
            <ambientLight intensity={0.75} />
            <directionalLight position={[20, 30, 40]} intensity={1.6} />
            <directionalLight position={[-30, -10, -30]} intensity={0.6} />
            <Controls key={viewKey} view={view} />
            <Model root={root} state={state} selectedId={selectedId} onPick={(id) => onSelect(id)} plane={plane} />
            <Labels root={root} state={state} containerRef={containerRef} />
          </Canvas>
        )}
        <div className="viewer-overlay">
          {lod !== null && <span className="badge">{lod === 0 ? 'Detalle bajo (LOD0)' : 'Detalle alto (LOD1)'}</span>}
          <span className="badge warn">Esquema didáctico</span>
        </div>
      </div>

      <div className="card stack" aria-label="Controles del visor 3D">
        <div className="row">
          <span className="small muted">Vista</span>
          <div className="seg-control" role="group" aria-label="Vista">
            {Object.entries(VIEWS).map(([k, v]) => (
              <button key={k} aria-pressed={view === k} onClick={() => { setView(k); setViewKey((x) => x + (view === k ? 1 : 0)); }}>{v.label}</button>
            ))}
          </div>
        </div>
        <div className="row">
          <span className="small muted">Seleccionar por</span>
          <div className="seg-control" role="group" aria-label="Nivel de selección">
            {(['segmento', 'lobulo', 'pulmon'] as Level[]).map((l) => (
              <button key={l} aria-pressed={state.level === l} onClick={() => set({ level: l })}>{l === 'segmento' ? 'Segmento' : l === 'lobulo' ? 'Lóbulo' : 'Pulmón'}</button>
            ))}
          </div>
        </div>
        <div className="chips" role="group" aria-label="Capas">
          {LAYERS.map((l) => (
            <button key={l.id} className="chip" aria-pressed={state.layers[l.id]} onClick={() => set({ layers: { ...state.layers, [l.id]: !state.layers[l.id] } })}>{l.label}</button>
          ))}
          <button className="chip" aria-pressed={state.labels} onClick={() => { set({ labels: !state.labels }); void setSettings({ labels: !state.labels }); }}>Etiquetas</button>
          <button className="chip" aria-pressed={state.isolate} disabled={!selectedId} onClick={() => set({ isolate: !state.isolate })}>Aislar selección</button>
        </div>
        <label className="field"><span>Transparencia del parénquima: {Math.round((1 - state.lungOpacity) * 100)} %</span>
          <input type="range" min={0.1} max={1} step={0.05} value={state.lungOpacity} onChange={(e) => set({ lungOpacity: Number(e.target.value) })} />
        </label>
        <div className="row">
          <span className="small muted">Corte</span>
          <div className="seg-control" role="group" aria-label="Plano de corte">
            {(['ninguno', 'coronal', 'axial', 'sagital'] as CutAxis[]).map((c) => (
              <button key={c} aria-pressed={state.cut === c} onClick={() => set({ cut: c, cutOffset: 0 })}>{c[0].toUpperCase() + c.slice(1)}</button>
            ))}
          </div>
        </div>
        {state.cut !== 'ninguno' && (
          <label className="field"><span>Posición del corte ({state.cutOffset.toFixed(1)} cm)</span>
            <input type="range" min={cutRange[0]} max={cutRange[1]} step={0.5} value={state.cutOffset} onChange={(e) => set({ cutOffset: Number(e.target.value) })} />
          </label>
        )}
        {ficha && (
          <div className="notice info">
            <strong>{ficha.nombre}</strong>{ficha.latin && <span className="muted"> · {ficha.latin}</span>}
            <div className="row" style={{ marginTop: 8 }}>
              <a className="btn small" href={`#/ficha/${ficha.id}`}>Abrir ficha</a>
              <button className="btn small secondary" onClick={() => onSelect(null)}>Quitar selección</button>
            </div>
          </div>
        )}
        <p className="small muted" style={{ margin: 0 }}>
          Arrastra para rotar, pellizca o usa la rueda para hacer zoom. Con el parénquima translúcido, un toque selecciona bronquios y vasos interiores.
          Modelo procedural esquemático: respeta la organización (lóbulos, cisuras, segmentos y relaciones hiliares básicas), no la forma real.
        </p>
      </div>
    </div>
  );
}
