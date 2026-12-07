import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";
import { create } from "zustand";
import { catalog } from "@/core/catalog";
import { SYSTEM_BY_ID, structureColor } from "@/core/labels";
import type { SystemId } from "@/core/types";
import { useAtlas } from "@/state/atlasStore";

// Raycasting acelerado con BVH: imprescindible para seleccionar entre ~1 M de triángulos
// con fluidez en GPU integrada.
(THREE.BufferGeometry.prototype as unknown as { computeBoundsTree: unknown }).computeBoundsTree = computeBoundsTree;
(THREE.BufferGeometry.prototype as unknown as { disposeBoundsTree: unknown }).disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const HIGHLIGHT = new THREE.Color("#3d9bff");
const HOVER = new THREE.Color("#9fd2ff");
const WRONG = new THREE.Color("#ff4d4d");
const BLACK = new THREE.Color(0, 0, 0);

interface Entry {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  system: SystemId;
}

/** Estado de carga visible para la interfaz. */
export const useModelStatus = create<{ loading: Set<SystemId>; loaded: Set<SystemId>; errors: Partial<Record<SystemId, string>> }>(
  () => ({ loading: new Set(), loaded: new Set(), errors: {} }),
);

/**
 * Gestor imperativo de la escena anatómica.
 * Mantiene un registro id → malla y aplica visibilidad/material según el estado del
 * atlas, sin re-renderizar componentes React por cada una de las 931 estructuras.
 */
export class SceneManager {
  readonly root = new THREE.Group();
  private entries = new Map<string, Entry>();
  private systemGroups = new Map<SystemId, THREE.Group>();
  private loader = new GLTFLoader();
  private pending = new Map<SystemId, Promise<void>>();
  private invalidate: () => void = () => {};
  private unsub: (() => void) | null = null;
  private raycaster = new THREE.Raycaster();

  constructor() {
    this.loader.setMeshoptDecoder(MeshoptDecoder);
    this.root.name = "corpus-root";
    (this.raycaster as unknown as { firstHitOnly: boolean }).firstHitOnly = true;
  }

  attach(invalidate: () => void) {
    this.invalidate = invalidate;
    this.unsub?.();
    this.unsub = useAtlas.subscribe(() => this.sync());
    this.sync();
  }

  detach() {
    this.unsub?.();
    this.unsub = null;
  }

  isLoaded(s: SystemId) {
    return this.systemGroups.has(s);
  }

  /** Carga (una sola vez) el GLB de un sistema desde los recursos locales. */
  ensureSystem(system: SystemId): Promise<void> {
    if (this.systemGroups.has(system)) return Promise.resolve();
    const existing = this.pending.get(system);
    if (existing) return existing;
    const url = `${import.meta.env.BASE_URL}models/${SYSTEM_BY_ID[system].file}`;
    useModelStatus.setState((s) => ({ loading: new Set(s.loading).add(system) }));
    const p = this.loader
      .loadAsync(url)
      .then((gltf) => {
        const group = new THREE.Group();
        group.name = system;
        const meshes: THREE.Mesh[] = [];
        gltf.scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
        });
        for (const mesh of meshes) {
          // el nombre del nodo es el ID estable; gltfpack puede anidar el nodo de cuantización
          const id = catalog.get(mesh.name) ? mesh.name : mesh.parent?.name ?? mesh.name;
          const st = catalog.get(id);
          if (!st) continue;
          const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(structureColor(st.system, st.nameEn)),
            roughness: st.system === "skeletal" ? 0.72 : 0.55,
            metalness: 0,
            side: st.system === "integumentary" ? THREE.FrontSide : THREE.DoubleSide,
          });
          mesh.material = material;
          mesh.userData.structureId = id;
          mesh.updateWorldMatrix(true, false);
          this.entries.set(id, { mesh, material, system });
        }
        group.add(gltf.scene);
        this.root.add(group);
        this.systemGroups.set(system, group);
        this.sync();
        this.buildBvhIdle(meshes);
        useModelStatus.setState((s) => {
          const loading = new Set(s.loading);
          loading.delete(system);
          return { loading, loaded: new Set(s.loaded).add(system) };
        });
      })
      .catch((err: unknown) => {
        console.error(err);
        useModelStatus.setState((s) => {
          const loading = new Set(s.loading);
          loading.delete(system);
          return { loading, errors: { ...s.errors, [system]: String(err) } };
        });
      })
      .finally(() => this.pending.delete(system));
    this.pending.set(system, p);
    return p;
  }

  /** Construye los árboles BVH en tramos para no bloquear la interfaz. */
  private buildBvhIdle(meshes: THREE.Mesh[]) {
    let i = 0;
    const step = () => {
      const t0 = performance.now();
      while (i < meshes.length && performance.now() - t0 < 12) {
        const g = meshes[i++].geometry as THREE.BufferGeometry & { computeBoundsTree?: () => void; boundsTree?: unknown };
        if (!g.boundsTree) g.computeBoundsTree?.();
      }
      if (i < meshes.length) setTimeout(step, 0);
    };
    setTimeout(step, 50);
  }

  /** Aplica el estado del atlas a la escena (visibilidad, transparencia, resaltado). */
  sync() {
    const st = useAtlas.getState();
    for (const sys of st.visibleSystems) if (!this.systemGroups.has(sys)) void this.ensureSystem(sys);
    for (const [sys, g] of this.systemGroups) g.visible = st.visibleSystems.has(sys);

    const sel = st.selectedId;
    const hl = st.highlighted;
    const ghost = st.ghostOthers && (!!sel || hl.size > 0);
    for (const [id, e] of this.entries) {
      const s = catalog.get(id)!;
      let visible = !st.hidden.has(id);
      if (st.isolated) visible = visible && st.isolated.has(id);
      if (st.regionFilter && s.region !== st.regionFilter) visible = false;
      const marked = id === sel || hl.has(id) || id === st.wrongId;
      if (marked && !st.hidden.has(id)) visible = true;
      e.mesh.visible = visible;

      let opacity = st.systemOpacity[e.system] ?? 1;
      if (ghost && !marked) opacity = Math.min(opacity, 0.12);
      const transparent = opacity < 0.999;
      const m = e.material;
      if (m.transparent !== transparent) {
        m.transparent = transparent;
        m.needsUpdate = true;
      }
      m.opacity = opacity;
      m.depthWrite = !transparent;
      e.mesh.renderOrder = transparent ? 1 : 0;

      if (id === st.wrongId) {
        m.emissive.copy(WRONG);
        m.emissiveIntensity = 0.6;
      } else if (id === sel || hl.has(id)) {
        m.emissive.copy(HIGHLIGHT);
        m.emissiveIntensity = 0.55;
      } else if (id === st.hoveredId) {
        m.emissive.copy(HOVER);
        m.emissiveIntensity = 0.22;
      } else {
        m.emissive.copy(BLACK);
        m.emissiveIntensity = 0;
      }
    }
    this.invalidate();
  }

  /** Raycast contra las mallas visibles; devuelve el ID de la estructura más cercana. */
  pick(ndc: THREE.Vector2, camera: THREE.Camera): string | null {
    this.raycaster.setFromCamera(ndc, camera);
    const targets: THREE.Object3D[] = [];
    const st = useAtlas.getState();
    for (const e of this.entries.values()) {
      if (!e.mesh.visible || !this.systemGroups.get(e.system)?.visible) continue;
      // ignorar capas casi transparentes (p. ej. piel al 10 %) para poder seleccionar lo profundo
      if (e.material.opacity < 0.2 && e.mesh.userData.structureId !== st.selectedId) continue;
      targets.push(e.mesh);
    }
    const hit = this.raycaster.intersectObjects(targets, false)[0];
    return (hit?.object.userData.structureId as string | undefined) ?? null;
  }

  /** Caja envolvente en coordenadas de escena (del catálogo, válida aunque no esté cargada). */
  boxOf(ids: string[]): THREE.Box3 | null {
    const box = new THREE.Box3();
    let any = false;
    for (const id of ids) {
      const s = catalog.get(id);
      if (!s) continue;
      box.expandByPoint(new THREE.Vector3(...s.bbox[0]));
      box.expandByPoint(new THREE.Vector3(...s.bbox[1]));
      any = true;
    }
    return any ? box : null;
  }

  /** Caja de todo lo visible actualmente. */
  visibleBox(): THREE.Box3 | null {
    const ids: string[] = [];
    const st = useAtlas.getState();
    for (const [id, e] of this.entries) if (e.mesh.visible && st.visibleSystems.has(e.system)) ids.push(id);
    return this.boxOf(ids);
  }

  dispose() {
    this.detach();
    for (const e of this.entries.values()) {
      e.material.dispose();
      e.mesh.geometry.dispose();
    }
    this.entries.clear();
    this.systemGroups.clear();
  }
}

/** Instancia única: los modelos se conservan aunque el visor se desmonte (cambio de página). */
export const sceneManager = new SceneManager();
