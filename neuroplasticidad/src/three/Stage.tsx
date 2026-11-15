import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { H, W } from "../theme";
import { GlowPoints, setColor } from "./GlowPoints";
import { mulberry32 } from "./random";

export type Cam = { pos: [number, number, number]; target: [number, number, number]; fov?: number };

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...cam.pos);
  camera.lookAt(new THREE.Vector3(...cam.target));
  if (cam.fov && camera.fov !== cam.fov) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
  return null;
};

/** Partículas de polvo flotante para dar profundidad. */
export const Dust: React.FC<{ count?: number; radius?: number; color?: string; opacity?: number; center?: [number, number, number] }> = ({
  count = 260,
  radius = 9,
  color = "#7fb8ff",
  opacity = 0.5,
  center = [0, 0, 0],
}) => {
  const frame = useCurrentFrame();
  const seeds = useMemo(() => {
    const r = mulberry32(99);
    return Array.from({ length: count }, () => [r(), r(), r(), r(), r()]);
  }, [count]);
  return (
    <GlowPoints
      count={count}
      renderOrder={1}
      fill={(b) => {
        const t = frame / 30;
        seeds.forEach((s, i) => {
          b.pos[i * 3] = center[0] + (s[0] - 0.5) * 2 * radius + Math.sin(t * 0.1 + s[3] * 9) * 0.3;
          b.pos[i * 3 + 1] = center[1] + (s[1] - 0.5) * 2 * radius * 0.6 + Math.cos(t * 0.08 + s[4] * 7) * 0.3;
          b.pos[i * 3 + 2] = center[2] + (s[2] - 0.5) * 2 * radius;
          b.size[i] = 0.025 + s[3] * 0.05;
          b.alpha[i] = opacity * (0.25 + 0.75 * s[4]) * (0.6 + 0.4 * Math.sin(t * 0.7 + s[0] * 20));
          setColor(b, i, s[4] > 0.8 ? "#ffd59a" : color, 0.6);
        });
      }}
    />
  );
};

/** Lienzo 3D a pantalla completa con cámara controlada por frame. */
export const Stage: React.FC<{
  cam: Cam;
  children: React.ReactNode;
  fog?: { color: string; near: number; far: number };
  style?: React.CSSProperties;
}> = ({ cam, children, fog, style }) => (
  <ThreeCanvas
    width={W}
    height={H}
    style={{ position: "absolute", left: 0, top: 0, ...style }}
    camera={{ fov: cam.fov ?? 35, near: 0.01, far: 200, position: cam.pos }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    dpr={1}
    flat
  >
    <Rig cam={cam} />
    {fog ? <fog attach="fog" args={[fog.color, fog.near, fog.far]} /> : null}
    {children}
  </ThreeCanvas>
);

/** Proyecta un punto 3D a coordenadas de pantalla (px) con la misma cámara. */
export const project = (p: [number, number, number], cam: Cam): [number, number] => {
  const c = new THREE.PerspectiveCamera(cam.fov ?? 35, W / H, 0.01, 200);
  c.position.set(...cam.pos);
  c.lookAt(new THREE.Vector3(...cam.target));
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
};

/**
 * Órbita alrededor de un objetivo. `pan` desplaza el encuadre en el plano de la
 * cámara: pan[0] > 0 mueve el objeto hacia la derecha de la pantalla, pan[1] > 0 hacia arriba.
 */
export const orbit = (
  target: [number, number, number],
  dist: number,
  azimuth: number,
  elevation: number,
  fov = 35,
  pan: [number, number] = [0, 0]
): Cam => {
  const pos = new THREE.Vector3(
    target[0] + dist * Math.cos(elevation) * Math.sin(azimuth),
    target[1] + dist * Math.sin(elevation),
    target[2] + dist * Math.cos(elevation) * Math.cos(azimuth)
  );
  const tgt = new THREE.Vector3(...target);
  if (pan[0] !== 0 || pan[1] !== 0) {
    const fwd = tgt.clone().sub(pos).normalize();
    const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    const up = right.clone().cross(fwd).normalize();
    const off = right.multiplyScalar(-pan[0]).add(up.multiplyScalar(-pan[1]));
    pos.add(off);
    tgt.add(off);
  }
  return { pos: [pos.x, pos.y, pos.z], target: [tgt.x, tgt.y, tgt.z], fov };
};
