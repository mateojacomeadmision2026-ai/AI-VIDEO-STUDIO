import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { getBrainGeometries } from "./brainGeometry";
import { makeBrainMaterial, makeCellMaterial } from "./materials";

export type BrainProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  holo?: number;
  opacity?: number;
  activity?: number;
  dim?: number;
  stress?: number;
  regionGlow?: [number, number, number, number]; // prefrontal, temporal, occipital, parietal
  hippo?: number; // brillo del hipocampo (visible sobre todo en modo holograma)
  hippoColor?: string;
  children?: React.ReactNode;
};

export const Brain3D: React.FC<BrainProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  holo = 0,
  opacity = 1,
  activity = 0,
  dim = 0,
  stress = 0,
  regionGlow = [0, 0, 0, 0],
  hippo = 0,
  hippoColor = "#ffb648",
  children,
}) => {
  const frame = useCurrentFrame();
  const g = getBrainGeometries();
  const mat = useMemo(() => makeBrainMaterial(), []);
  const hmat = useMemo(
    () => makeCellMaterial({ base: hippoColor, rim: "#fff1c4", emissive: hippoColor }),
    [hippoColor]
  );
  const t = frame / 30;
  const u = mat.uniforms;
  u.uTime.value = t;
  u.uHolo.value = holo;
  u.uOpacity.value = opacity;
  u.uActivity.value = activity;
  u.uDim.value = dim;
  u.uStress.value = stress;
  u.uRegionGlow.value.set(...regionGlow);
  mat.depthWrite = holo < 0.5;
  hmat.uniforms.uTime.value = t;
  hmat.uniforms.uGlow.value = hippo * (0.75 + 0.25 * Math.sin(t * 3.2));
  hmat.uniforms.uOpacity.value = Math.min(1, hippo * 1.5) * opacity;
  hmat.transparent = true;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {hippo > 0.01 ? (
        <>
          <mesh geometry={g.hippoLeft} material={hmat} renderOrder={1} />
          <mesh geometry={g.hippoRight} material={hmat} renderOrder={1} />
        </>
      ) : null}
      <mesh geometry={g.left} material={mat} renderOrder={2} />
      <mesh geometry={g.right} material={mat} renderOrder={2} />
      <mesh geometry={g.cerebellum} material={mat} renderOrder={2} />
      <mesh geometry={g.stem} material={mat} renderOrder={2} />
      {children}
    </group>
  );
};
