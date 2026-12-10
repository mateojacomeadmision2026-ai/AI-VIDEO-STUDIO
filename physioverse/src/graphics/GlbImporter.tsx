import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bounds, OrbitControls } from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Box3, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three';
import { Link } from 'react-router-dom';
import { ClinicalStudio } from './scene/SceneCanvas';
import { ALL_STRUCTURES } from '@/anatomy/registry';
import { norm } from '@/utils/text';
import { Callout } from '@/design-system/components';

/**
 * Importador de modelos GLB/GLTF locales. El archivo se lee en el navegador (nunca se sube).
 * Si los nombres de las mallas coinciden con el catálogo (p. ej., "femur", "biceps_braquial",
 * o nombres latinos), se enlazan con su ficha. Es la vía para sustituir el modelo procedural
 * por activos profesionales con licencia adecuada (ver docs/ASSETS_AND_LICENSES.md).
 */
function matchStructure(meshName: string) {
  const n = norm(meshName).replace(/[_.\-]+/g, ' ').replace(/\b(l|r|left|right|izq|der)\b/g, '').trim();
  if (!n) return null;
  return ALL_STRUCTURES.find((s) => {
    const cands = [s.id.replace(/_/g, ' '), norm(s.name), s.latin ? norm(s.latin).replace(/^musculus /, '') : ''];
    return cands.some((c) => c && (n === c || n.includes(c) || c.includes(n)));
  }) ?? null;
}

export default function GlbImporter() {
  const [scene, setScene] = useState<Object3D | null>(null);
  const [meshes, setMeshes] = useState<{ name: string; obj: Mesh }[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');

  const onFile = async (f: File) => {
    setError(null);
    setFileName(f.name);
    try {
      const buf = await f.arrayBuffer();
      const loader = new GLTFLoader();
      loader.parse(buf, '', (gltf) => {
        const list: { name: string; obj: Mesh }[] = [];
        gltf.scene.traverse((o) => { if ((o as Mesh).isMesh) list.push({ name: o.name || `malla-${list.length + 1}`, obj: o as Mesh }); });
        const box = new Box3().setFromObject(gltf.scene);
        const size = box.getSize(new Vector3()).length() || 1;
        gltf.scene.scale.setScalar(2 / size);
        setScene(gltf.scene);
        setMeshes(list);
      }, (e) => setError(`No se pudo leer el archivo: ${String((e as unknown as { message?: string }).message ?? e)}`));
    } catch (e) {
      setError(String(e));
    }
  };

  useEffect(() => {
    for (const m of meshes) {
      const mat = m.obj.material as MeshStandardMaterial;
      if (mat && 'emissive' in mat) { mat.emissive?.set(m.name === sel ? '#1a6fb0' : '#000000'); }
    }
  }, [sel, meshes]);

  const matched = useMemo(() => meshes.map((m) => ({ ...m, s: matchStructure(m.name) })), [meshes]);

  return (
    <div className="space-y-3">
      <p className="text-sm text-fg-2">Carga un modelo anatómico <b>.glb</b> o <b>.gltf</b> (autocontenido) desde tu dispositivo. Se procesa localmente y no se envía a ningún servidor.</p>
      <label className="field flex cursor-pointer items-center justify-center text-sm font-medium text-accent">
        <input type="file" accept=".glb,.gltf,model/gltf-binary" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        {fileName ? `Archivo: ${fileName}` : 'Elegir archivo GLB/GLTF'}
      </label>
      {error && <Callout tone="danger">{error}</Callout>}
      {scene && (
        <div className="h-64 overflow-hidden rounded-2xl border border-line scene-bg">
          <Canvas camera={{ position: [0, 0.5, 3], fov: 40 }} onPointerMissed={() => setSel(null)}>
            <ClinicalStudio resolution={64} />
            <directionalLight position={[2, 3, 2]} intensity={1.2} />
            <Bounds fit clip observe margin={1.2}>
              <primitive object={scene} onClick={(e: { stopPropagation: () => void; object: Object3D }) => { e.stopPropagation(); setSel(e.object.name); }} />
            </Bounds>
            <OrbitControls makeDefault />
          </Canvas>
        </div>
      )}
      {matched.length > 0 && (
        <div>
          <p className="eyebrow mb-1">Mallas ({matched.length})</p>
          <ul className="max-h-48 overflow-y-auto text-sm">
            {matched.map((m, i) => (
              <li key={`${m.name}-${i}`} className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 ${sel === m.name ? 'bg-accent-soft' : ''}`}>
                <button className="truncate text-left" onClick={() => setSel(m.name)}>{m.name}</button>
                {m.s ? <Link to={`/atlas/${m.s.id}`} className="shrink-0 text-xs text-accent">{m.s.name}</Link> : <span className="shrink-0 text-xs text-fg-3">sin ficha</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Callout tone="info">Fuentes reutilizables a evaluar: BodyParts3D (CC BY-SA 2.1 JP) y Z-Anatomy (CC BY-SA 4.0). Verifique licencia, atribución y obligaciones de compartir-igual antes de distribuir un modelo.</Callout>
    </div>
  );
}
