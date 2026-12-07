import { Canvas, useFrame, useThree } from "@react-three/fiber";
import CameraControls from "camera-controls";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { catalog } from "@/core/catalog";
import { useApp } from "@/state/appStore";
import { useAtlas, type ViewPreset } from "@/state/atlasStore";
import { sceneManager } from "./sceneManager";
import { viewerApi } from "./viewerApi";

CameraControls.install({ THREE });

const BODY_CENTER = new THREE.Vector3(0, 0.84, 0.06);
const HOME_DISTANCE = 4.3;

const VIEW_DIRS: Record<ViewPreset, THREE.Vector3> = {
  anterior: new THREE.Vector3(0, 0, 1),
  posterior: new THREE.Vector3(0, 0, -1),
  // vista lateral derecha: la cámara mira el lado derecho del sujeto (-X en el modelo)
  right: new THREE.Vector3(-1, 0, 0),
  left: new THREE.Vector3(1, 0, 0),
  superior: new THREE.Vector3(0, 1, 0.0001),
  inferior: new THREE.Vector3(0, -1, 0.0001),
};

function Rig() {
  const { camera, gl, invalidate, scene } = useThree();
  const reduceMotion = useApp((s) => s.settings.reduceMotion);
  const controls = useMemo(() => new CameraControls(camera as THREE.PerspectiveCamera, gl.domElement), [camera, gl]);

  useEffect(() => {
    controls.smoothTime = reduceMotion ? 0.02 : 0.28;
    controls.draggingSmoothTime = reduceMotion ? 0.01 : 0.08;
    controls.minDistance = 0.08;
    controls.maxDistance = 9;
    controls.dollyToCursor = true;
    controls.infinityDolly = false;
    controls.mouseButtons.right = CameraControls.ACTION.TRUCK;
    controls.mouseButtons.middle = CameraControls.ACTION.DOLLY;
    controls.touches.two = CameraControls.ACTION.TOUCH_DOLLY_TRUCK;
    const onChange = () => invalidate();
    controls.addEventListener("update", onChange);
    controls.addEventListener("control", onChange);
    return () => {
      controls.removeEventListener("update", onChange);
      controls.removeEventListener("control", onChange);
    };
  }, [controls, invalidate, reduceMotion]);

  useEffect(() => {
    const p = BODY_CENTER.clone().add(new THREE.Vector3(0, 0, HOME_DISTANCE));
    void controls.setLookAt(p.x, p.y, p.z, BODY_CENTER.x, BODY_CENTER.y, BODY_CENTER.z, false);
    return () => controls.dispose();
  }, [controls]);

  // Órdenes de cámara desde el estado global
  const cmd = useAtlas((s) => s.camera);
  useEffect(() => {
    if (!cmd) return;
    const target = new THREE.Vector3();
    controls.getTarget(target);
    if (cmd.kind === "reset") {
      const p = BODY_CENTER.clone().add(new THREE.Vector3(0, 0, HOME_DISTANCE));
      void controls.setLookAt(p.x, p.y, p.z, BODY_CENTER.x, BODY_CENTER.y, BODY_CENTER.z, true);
    } else if (cmd.kind === "view") {
      const dist = Math.max(controls.distance, 0.4);
      const p = target.clone().add(VIEW_DIRS[cmd.view].clone().multiplyScalar(dist));
      void controls.setLookAt(p.x, p.y, p.z, target.x, target.y, target.z, true);
    } else if (cmd.kind === "focus") {
      const box = sceneManager.boxOf(cmd.ids);
      if (box) {
        const size = box.getSize(new THREE.Vector3());
        // márgenes mínimos para estructuras muy pequeñas (huesecillos, falanges)
        const min = 0.06;
        if (size.length() < min) box.expandByScalar((min - size.length()) / 2);
        void controls.fitToBox(box, true, { paddingTop: 0.04, paddingBottom: 0.04, paddingLeft: 0.04, paddingRight: 0.04 });
      }
    }
    invalidate();
  }, [cmd, controls, invalidate]);

  useFrame((_, delta) => {
    if (controls.update(delta)) invalidate();
  });

  // API imperativa para capturas y vistas desde fuera del Canvas
  useEffect(() => {
    viewerApi.capture = () => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/png");
    };
    viewerApi.rotate = (azimuthDeg: number, polarDeg: number) => {
      void controls.rotate(THREE.MathUtils.degToRad(azimuthDeg), THREE.MathUtils.degToRad(polarDeg), true);
    };
    viewerApi.zoom = (factor: number) => {
      void controls.dolly(controls.distance * (1 - 1 / factor), true);
    };
    return () => {
      viewerApi.capture = null;
      viewerApi.rotate = null;
      viewerApi.zoom = null;
    };
  }, [gl, scene, camera, controls]);

  return null;
}

function AnatomyRoot() {
  const { invalidate, scene } = useThree();
  useEffect(() => {
    scene.add(sceneManager.root);
    sceneManager.attach(invalidate);
    return () => {
      sceneManager.detach();
      scene.remove(sceneManager.root);
    };
  }, [scene, invalidate]);
  return null;
}

function Environment({ enabled }: { enabled: boolean }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    if (!enabled) {
      scene.environment = null;
      return;
    }
    // Iluminación de entorno procedimental (sin texturas externas ni CDN)
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    invalidate();
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [enabled, gl, scene, invalidate]);
  return null;
}

/** Interacción: clic para seleccionar (o responder en modo identificación) y hover. */
function Interaction() {
  const { gl, camera } = useThree();
  useEffect(() => {
    const el = gl.domElement;
    let down: { x: number; y: number } | null = null;
    let raf = 0;
    let lastMove: PointerEvent | null = null;
    const ndc = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down || e.button !== 0) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 5) return; // fue un arrastre de cámara
      const id = sceneManager.pick(ndc(e), camera);
      const st = useAtlas.getState();
      if (st.pickHandler) {
        if (id) st.pickHandler(id);
        return;
      }
      st.select(id);
    };
    const onMove = (e: PointerEvent) => {
      lastMove = e;
      if (raf || e.buttons) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!lastMove) return;
        useAtlas.getState().hover(sceneManager.pick(ndc(lastMove), camera));
      });
    };
    const onLeave = () => useAtlas.getState().hover(null);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [gl, camera]);
  return null;
}

/** Limita la cadencia de render a ~30 FPS si el usuario lo pide (ahorro de batería). */
function FpsCap({ on }: { on: boolean }) {
  const { gl } = useThree();
  const last = useRef(0);
  useEffect(() => {
    if (!on) return;
    const orig = gl.render.bind(gl);
    gl.render = (s, c) => {
      const now = performance.now();
      if (now - last.current < 30) return;
      last.current = now;
      orig(s, c);
    };
    return () => {
      gl.render = orig;
    };
  }, [on, gl]);
  return null;
}

export function Viewer() {
  const quality = useApp((s) => s.settings.quality);
  const fpsCap = useApp((s) => s.settings.fpsCap);
  const theme = useApp((s) => s.settings.theme);
  const dpr: [number, number] = quality === "low" ? [0.75, 1] : quality === "medium" ? [1, 1.5] : [1, 2];
  void theme;

  return (
    <Canvas
      key={quality}
      className="viewer-canvas"
      frameloop="demand"
      dpr={dpr}
      gl={{ antialias: quality !== "low", powerPreference: "high-performance", preserveDrawingBuffer: false, alpha: true }}
      camera={{ fov: 30, near: 0.01, far: 40, position: [0, 0.84, 4.3] }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      aria-label="Visor anatómico 3D"
    >
      <hemisphereLight args={["#ffffff", "#3b4250", quality === "high" ? 0.55 : 0.95]} />
      <directionalLight position={[2, 4, 5]} intensity={quality === "high" ? 1.3 : 1.7} />
      <directionalLight position={[-3, 2, -4]} intensity={0.6} />
      <directionalLight position={[0, -3, 2]} intensity={0.25} />
      <Environment enabled={quality === "high"} />
      <AnatomyRoot />
      <Rig />
      <Interaction />
      <FpsCap on={fpsCap} />
    </Canvas>
  );
}

/** Nombre de la estructura bajo el cursor (o null). */
export function hoveredName(): string | null {
  const id = useAtlas.getState().hoveredId;
  return catalog.get(id)?.nameEs ?? null;
}
