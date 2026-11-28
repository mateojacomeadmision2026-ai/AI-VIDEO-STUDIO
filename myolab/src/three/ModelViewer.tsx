import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { matchMuscle } from './meshNames';
import { useUser } from '../lib/store';
import { Segmented } from '../components/ui';

export interface MeshInfo { uuid: string; name: string; group: string; muscleId?: string; muscleName?: string; side: string | null; center: THREE.Vector3 }

const HL = new THREE.Color('#ff3b30');

function loadGLB(url: string, onProgress: (p: number) => void): Promise<THREE.Group> {
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(new URL('./draco/', document.baseURI).href);
  loader.setDRACOLoader(draco);
  loader.setMeshoptDecoder(MeshoptDecoder);
  return new Promise((resolve, reject) => loader.load(url, (g) => resolve(g.scene), (e) => e.total && onProgress(e.loaded / e.total), reject));
}

function Fit({ object }: { object: THREE.Object3D }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null };
  useEffect(() => {
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3()).length() || 1;
    const c = box.getCenter(new THREE.Vector3());
    camera.near = size / 1000; camera.far = size * 100;
    camera.position.set(c.x, c.y, c.z + size * 1.6);
    camera.updateProjectionMatrix();
    if (controls) { controls.target.copy(c); controls.update(); }
  }, [object, camera, controls]);
  return null;
}

function ClipSetup({ enabled }: { enabled: boolean }) {
  const { gl } = useThree();
  useEffect(() => { gl.localClippingEnabled = enabled; }, [gl, enabled]);
  return null;
}

export function ModelViewer({ url, onMeshes, onSelect, selectedUuid }: { url: string; onMeshes?: (m: MeshInfo[]) => void; onSelect?: (m: MeshInfo | null) => void; selectedUuid?: string | null }) {
  const { settings } = useUser();
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [meshes, setMeshes] = useState<MeshInfo[]>([]);
  const [selected, setSelected] = useState<string | null>(selectedUuid ?? null);
  const [isolate, setIsolate] = useState(false);
  const [opacity, setOpacity] = useState(1);
  const [labels, setLabels] = useState(true);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [clipAxis, setClipAxis] = useState<'no' | 'x' | 'y' | 'z'>('no');
  const [clipPos, setClipPos] = useState(50);
  const bounds = useRef(new THREE.Box3());
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);

  useEffect(() => {
    let alive = true;
    setScene(null); setError(null); setProgress(0); setSelected(null);
    loadGLB(url, setProgress).then((s) => {
      if (!alive) return;
      const infos: MeshInfo[] = [];
      s.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) => { const c = (m as THREE.MeshStandardMaterial).clone(); c.userData.base = (c as THREE.MeshStandardMaterial).color?.clone(); return c; });
        mesh.material = Array.isArray(mesh.material) ? mats : mats[0];
        let top: THREE.Object3D = mesh; while (top.parent && top.parent !== s) top = top.parent;
        const center = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
        const nameOf = (o?: THREE.Object3D | null) => (o ? (o.userData?.name as string | undefined) ?? o.name : '');
        const label = nameOf(mesh) || nameOf(mesh.parent) || 'sin nombre';
        const { muscle, side } = matchMuscle(label);
        infos.push({ uuid: mesh.uuid, name: label, group: top === mesh ? 'Raíz' : nameOf(top) || 'Grupo', muscleId: muscle?.id, muscleName: muscle?.es, side, center });
      });
      bounds.current.setFromObject(s);
      setScene(s); setMeshes(infos); onMeshes?.(infos);
    }).catch((e) => alive && setError(e instanceof Error ? e.message : String(e)));
    return () => { alive = false; };
  }, [url]);

  const groups = useMemo(() => Array.from(new Set(meshes.map((m) => m.group))), [meshes]);

  // aplicar estado visual
  useEffect(() => {
    if (!scene) return;
    const b = bounds.current;
    if (clipAxis !== 'no') {
      const axis = { x: 0, y: 1, z: 2 }[clipAxis];
      const min = b.min.getComponent(axis), max = b.max.getComponent(axis);
      const n = new THREE.Vector3(); n.setComponent(axis, -1);
      plane.set(n, min + ((max - min) * clipPos) / 100);
    }
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const info = meshes.find((m) => m.uuid === mesh.uuid);
      const isSel = mesh.uuid === selected;
      mesh.visible = !hidden[info?.group ?? ''] && (!isolate || !selected || isSel);
      for (const mat of (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[]) {
        if (mat.color && mat.userData.base) mat.color.copy(isSel ? HL : mat.userData.base);
        const op = isSel || !selected ? (selected ? 1 : opacity) : opacity;
        mat.transparent = op < 1; mat.opacity = op; mat.depthWrite = op >= 1;
        mat.clippingPlanes = clipAxis === 'no' ? null : [plane];
        mat.needsUpdate = true;
      }
    });
  }, [scene, meshes, selected, isolate, opacity, hidden, clipAxis, clipPos, plane]);

  const sel = meshes.find((m) => m.uuid === selected) ?? null;
  const pick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const uuid = e.object.uuid;
    const next = uuid === selected ? null : uuid;
    setSelected(next);
    onSelect?.(meshes.find((m) => m.uuid === next) ?? null);
  };
  const dpr: [number, number] = settings.quality3D === 'alta' ? [1, 2] : settings.quality3D === 'media' ? [1, 1.5] : [1, 1];

  if (error) return <div className="notice" role="alert">No se pudo cargar el modelo: {error}</div>;
  return (
    <div className="stack">
      <div className="canvas3d" data-testid="viewer3d">
        {!scene && <p role="status" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0 }}>Cargando modelo… {Math.round(progress * 100)} %</p>}
        <Canvas dpr={dpr} gl={{ antialias: settings.quality3D !== 'baja' }} camera={{ fov: 40 }} onPointerMissed={() => { setSelected(null); onSelect?.(null); }}>
          <ClipSetup enabled={clipAxis !== 'no'} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[1, 2, 3]} intensity={1.1} />
          <directionalLight position={[-2, -1, -2]} intensity={0.4} />
          {scene && <primitive object={scene} onClick={pick} />}
          {scene && <Fit object={scene} />}
          {scene && labels && sel && <Html position={sel.center} center><div className="label3d">{sel.muscleName ?? sel.name}{sel.side ? ` (${sel.side})` : ''}</div></Html>}
          <OrbitControls makeDefault enableDamping />
        </Canvas>
      </div>
      <div className="card stack">
        <div className="hstack">
          <strong>Selección:</strong> {sel ? <span data-testid="sel-name">{sel.name}</span> : <span className="muted">toca o haz clic en una estructura</span>}
          {sel?.muscleId && <a className="pill" href={`#/musculo/${sel.muscleId}`}>Ficha: {sel.muscleName}{sel.side ? ` · lado ${sel.side}` : ''}</a>}
          {sel && !sel.muscleId && <span className="badge warn">Sin ficha asociada</span>}
        </div>
        <div className="hstack">
          <label className="hstack"><input type="checkbox" checked={isolate} onChange={(e) => setIsolate(e.target.checked)} disabled={!sel} /> Aislar selección</label>
          <label className="hstack"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} /> Etiqueta</label>
          <button className="btn small" onClick={() => { setSelected(null); setIsolate(false); setOpacity(1); setHidden({}); setClipAxis('no'); }}>Restablecer</button>
        </div>
        <label className="lbl" htmlFor="op">Transparencia del resto: {Math.round((1 - opacity) * 100)} %</label>
        <input id="op" type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
        <div className="hstack"><span className="lbl">Corte</span><Segmented label="Plano de corte" value={clipAxis} onChange={setClipAxis} options={[{ value: 'no', label: 'Sin corte' }, { value: 'x', label: 'Sagital (X)' }, { value: 'y', label: 'Transversal (Y)' }, { value: 'z', label: 'Frontal (Z)' }]} /></div>
        {clipAxis !== 'no' && <><label className="lbl" htmlFor="cp">Posición del corte: {clipPos} %</label><input id="cp" type="range" min={0} max={100} value={clipPos} onChange={(e) => setClipPos(Number(e.target.value))} /></>}
        {groups.length > 0 && <>
          <span className="lbl">Capas / grupos del modelo ({groups.length})</span>
          <div className="pill-list">{groups.map((g) => <label key={g} className="pill"><input type="checkbox" checked={!hidden[g]} onChange={(e) => setHidden((h) => ({ ...h, [g]: !e.target.checked }))} style={{ marginRight: 6 }} />{g}</label>)}</div>
        </>}
        <details><summary className="small">Estructuras del modelo ({meshes.length})</summary>
          <ul className="list" style={{ maxHeight: 260, overflow: 'auto' }}>{meshes.map((m) => <li key={m.uuid}><button className="row" aria-current={m.uuid === selected ? 'true' : undefined} onClick={() => { setSelected(m.uuid); onSelect?.(m); }}><span className="grow">{m.name}<div className="sub">{m.muscleName ? `→ ${m.muscleName}` : 'sin ficha'}{m.side ? ` · ${m.side}` : ''}</div></span></button></li>)}</ul>
        </details>
      </div>
    </div>
  );
}
