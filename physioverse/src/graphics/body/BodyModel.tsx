import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Color, Group, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, Vector3, type Material, type Plane } from 'three';
import { getBodyDefinition } from '@/anatomy/model';
import type { DynamicPart, Strand } from '@/anatomy/model';
import { colorAlong, createSweep, updateSweep, type SweepGeometry, type SweepOptions } from '@/graphics/geometry/sweep';
import { createTissueMaterial, TISSUE_COLORS, type TissueKind } from '@/graphics/materials';
import { attachPoint, forwardKinematics, type Pose, type WorldMatrices } from '@/simulation-engine/rig';
import type { LayerId } from '@/types/content';
import type { LayerState } from '@/anatomy/registry';
import { qualityProfile, useSettings } from '@/stores/settingsStore';

export interface BodyModelProps {
  poseRef: MutableRefObject<Pose>;
  layers: LayerState;
  selected?: string | null;
  hovered?: string | null;
  /** Estructuras resaltadas con un color (p. ej., las implicadas en un ejercicio o una lesión). */
  highlight?: Record<string, string>;
  /** Si se indica, solo se muestran estas estructuras (y el esqueleto tenue como contexto). */
  isolate?: string[] | null;
  /** Activación ilustrativa 0–1 por músculo (no es EMG). */
  activationRef?: MutableRefObject<Record<string, number>>;
  clip?: Plane | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  worldRef?: MutableRefObject<WorldMatrices | null>;
  /** Oculta estas capas por completo independientemente del estado. */
  interactive?: boolean;
}

interface DynMesh {
  mesh: Mesh;
  strand: Strand;
  part: DynamicPart;
  opts: SweepOptions;
  pts: Vector3[];
}

const muscleColor = new Color(TISSUE_COLORS.muscle);
const tendonColor = new Color(TISSUE_COLORS.tendon);
const _q = new Quaternion();
const _tmp = new Vector3();
const _m = new Matrix4();

function tendonColorFn(t0: number, t1: number) {
  return (t: number): [number, number, number] => {
    const k = t < t0 ? 1 - t / t0 : t > 1 - t1 ? (t - (1 - t1)) / t1 : 0;
    const s = Math.min(1, Math.max(0, k * 1.4 - 0.15));
    const c = muscleColor.clone().lerp(tendonColor, s);
    return [c.r, c.g, c.b];
  };
}

export function BodyModel({ poseRef, layers, selected, hovered, highlight, isolate, activationRef, clip, onSelect, onHover, worldRef, interactive = true }: BodyModelProps) {
  const settings = useSettings((s) => s.settings);
  const prof = qualityProfile(settings);
  const invalidate = useThree((s) => s.invalidate);
  const q = prof.ringsScale;

  const built = useMemo(() => {
    const def = getBodyDefinition(q);
    const root = new Group();
    root.name = 'cuerpo';
    const materials = new Map<string, Material>();
    const matFor = (id: string, tissue: TissueKind, vc: boolean) => {
      const key = `${id}|${tissue}|${vc}`;
      let m = materials.get(key);
      if (!m) {
        m = createTissueMaterial(tissue, { quality: settings.quality, vertexColors: vc });
        m.userData.baseOpacity = (m as MeshStandardMaterial).opacity;
        materials.set(key, m);
      }
      return m;
    };
    const statics: { mesh: Mesh; segment: string; layer: LayerId; id: string }[] = [];
    for (const s of def.statics) {
      const mesh = new Mesh(s.geometry, matFor(s.structureId, s.tissue, false));
      mesh.matrixAutoUpdate = false;
      mesh.userData = { structureId: s.structureId, layer: s.layer };
      mesh.castShadow = s.tissue !== 'skin';
      mesh.receiveShadow = true;
      if (s.tissue === 'skin') mesh.renderOrder = 2;
      root.add(mesh);
      statics.push({ mesh, segment: s.segment, layer: s.layer, id: s.structureId });
    }
    const dyn: DynMesh[] = [];
    const ownedGeo: SweepGeometry[] = [];
    for (const part of def.dynamics) {
      const isMuscle = part.tissue === 'muscle';
      for (const strand of part.strands) {
        const pts = strand.anchors.map((a) => new Vector3(...a.p));
        const opts: SweepOptions = {
          rings: Math.max(6, Math.round((strand.rings ?? 18) * Math.min(1.2, q))),
          radial: Math.max(6, Math.round((strand.radial ?? 10) * Math.min(1.2, q))),
          radius: strand.radius,
          flatten: strand.flatten,
          flattenDir: strand.flattenDir ? new Vector3(...strand.flattenDir).normalize() : undefined,
          caps: part.tissue !== 'skin',
          uvRepeat: isMuscle ? 1 : 2,
        };
        const g = createSweep(pts, opts);
        if (isMuscle) colorAlong(g, tendonColorFn(strand.tendon?.[0] ?? 0.1, strand.tendon?.[1] ?? 0.15));
        ownedGeo.push(g);
        const mesh = new Mesh(g, matFor(part.structureId, part.tissue, isMuscle));
        mesh.userData = { structureId: part.structureId, layer: part.layer };
        mesh.frustumCulled = false;
        mesh.castShadow = part.tissue !== 'skin';
        mesh.receiveShadow = true;
        if (part.tissue === 'skin') mesh.renderOrder = 2;
        root.add(mesh);
        dyn.push({ mesh, strand, part, opts, pts });
      }
    }
    return { root, statics, dyn, materials, ownedGeo };
    // La calidad gráfica reconstruye materiales y geometrías.
  }, [q, settings.quality]);

  useEffect(() => () => {
    for (const m of built.materials.values()) m.dispose();
    for (const g of built.ownedGeo) g.dispose();
  }, [built]);

  // Fuerza la actualización cuando cambia la construcción.
  const lastPose = useRef<Pose | null>(null);
  useEffect(() => {
    lastPose.current = null;
    invalidate();
  }, [built, invalidate]);

  const world = useRef<WorldMatrices>({});
  const restDir = useRef(new Vector3());

  useFrame(() => {
    const pose = poseRef.current;
    if (pose !== lastPose.current) {
      lastPose.current = pose;
      forwardKinematics(pose, world.current);
      if (worldRef) worldRef.current = world.current;
      for (const s of built.statics) s.mesh.matrix.copy(world.current[s.segment]!);
      for (const d of built.dyn) {
        if (!d.mesh.visible) continue;
        d.strand.anchors.forEach((a, i) => attachPoint(world.current, a.seg, a.p, d.pts[i]));
        if (d.strand.flattenDir && d.opts.flattenDir) {
          const segM = world.current[d.strand.anchors[0]!.seg]!;
          _m.extractRotation(segM);
          _q.setFromRotationMatrix(_m);
          restDir.current.set(...d.strand.flattenDir).normalize().applyQuaternion(_q);
          d.opts.flattenDir.copy(restDir.current);
        }
        updateSweep(d.mesh.geometry as SweepGeometry, d.pts, d.opts);
      }
    }
    if (activationRef) {
      const act = activationRef.current;
      for (const d of built.dyn) {
        if (d.part.tissue !== 'muscle') continue;
        const mat = d.mesh.material as MeshStandardMaterial;
        const a = act[d.part.structureId] ?? 0;
        if (mat.userData.act !== a && !mat.userData.highlighted) {
          mat.userData.act = a;
          mat.emissive.setRGB(0.75 * a, 0.2 * a, 0.06 * a);
          mat.emissiveIntensity = a > 0 ? 0.55 : 0;
        }
      }
    }
  });

  // Visibilidad, opacidad, resaltado y recorte
  useEffect(() => {
    const iso = isolate && isolate.length ? new Set(isolate) : null;
    const apply = (mesh: Mesh, id: string, layer: LayerId) => {
      const st = layers[layer];
      const mat = mesh.material as MeshPhysicalMaterial;
      let visible = st.visible;
      let opacity = st.opacity;
      if (iso) {
        if (iso.has(id)) { visible = true; opacity = 1; }
        else if (layer === 'huesos') { visible = true; opacity = 0.22; }
        else visible = false;
      }
      mesh.visible = visible;
      const base = (mat.userData.baseOpacity as number) ?? 1;
      const o = Math.min(base, opacity);
      mat.opacity = o;
      mat.transparent = o < 0.999 || layer === 'piel';
      mat.depthWrite = o > 0.6 && layer !== 'piel';
      mat.clippingPlanes = clip ? [clip] : null;
      mat.clipShadows = !!clip;
      const hl = highlight?.[id];
      const isSel = selected === id;
      const isHov = hovered === id;
      mat.userData.highlighted = !!(hl || isSel || isHov);
      if (isSel) { mat.emissive.set('#4cc3ff'); mat.emissiveIntensity = 0.38; }
      else if (hl) { mat.emissive.set(hl); mat.emissiveIntensity = 0.42; }
      else if (isHov) { mat.emissive.set('#ffffff'); mat.emissiveIntensity = 0.12; }
      else { mat.emissive.set('#000000'); mat.emissiveIntensity = 0; mat.userData.act = -1; }
      mat.needsUpdate = true;
    };
    for (const s of built.statics) apply(s.mesh, s.id, s.layer);
    for (const d of built.dyn) apply(d.mesh, d.part.structureId, d.part.layer);
    lastPose.current = null; // recalcula geometría de hebras que pasan a ser visibles
    invalidate();
  }, [built, layers, selected, hovered, highlight, isolate, clip, invalidate]);

  const handlers = interactive
    ? {
        onClick: (e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 6) return;
          const id = e.object.userData.structureId as string | undefined;
          if (!id) return;
          e.stopPropagation();
          onSelect?.(id);
        },
        onPointerMove: (e: ThreeEvent<PointerEvent>) => {
          if (!onHover || e.pointerType === 'touch') return;
          e.stopPropagation();
          const id = (e.object.userData.structureId as string | undefined) ?? null;
          if (id !== hovered) onHover(id);
        },
        onPointerOut: () => onHover?.(null),
      }
    : {};

  return <primitive object={built.root} {...handlers} />;
}

/** Punto mundial actual de un anclaje (para etiquetas de origen e inserción). */
export function anchorWorld(world: WorldMatrices, seg: string, p: readonly [number, number, number]) {
  return attachPoint(world, seg, p, _tmp.clone());
}
