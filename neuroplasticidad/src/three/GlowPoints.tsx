import React, { useMemo } from "react";
import * as THREE from "three";
import { makeGlowPointsMaterial } from "./materials";

export type GlowBuffers = {
  count: number;
  pos: Float32Array;
  col: Float32Array;
  size: Float32Array;
  alpha: Float32Array;
};

export const makeGlowBuffers = (count: number): GlowBuffers => ({
  count,
  pos: new Float32Array(count * 3),
  col: new Float32Array(count * 3).fill(1),
  size: new Float32Array(count).fill(0.05),
  alpha: new Float32Array(count),
});

/**
 * Nube de puntos luminosos (aditivos). `fill` se llama en cada render con los
 * buffers para escribir posiciones/colores/tamaños/alfas del frame actual.
 */
export const GlowPoints: React.FC<{
  count: number;
  fill: (b: GlowBuffers) => void;
  scale?: number;
  renderOrder?: number;
}> = ({ count, fill, scale = 540, renderOrder = 10 }) => {
  const { geom, mat, buf } = useMemo(() => {
    const buf = makeGlowBuffers(count);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(buf.pos, 3));
    geom.setAttribute("aColor", new THREE.BufferAttribute(buf.col, 3));
    geom.setAttribute("aSize", new THREE.BufferAttribute(buf.size, 1));
    geom.setAttribute("aAlpha", new THREE.BufferAttribute(buf.alpha, 1));
    const mat = makeGlowPointsMaterial();
    return { geom, mat, buf };
  }, [count]);
  fill(buf);
  mat.uniforms.uScale.value = scale;
  for (const k of ["position", "aColor", "aSize", "aAlpha"]) {
    (geom.attributes[k] as THREE.BufferAttribute).needsUpdate = true;
  }
  geom.computeBoundingSphere();
  return <points geometry={geom} material={mat} frustumCulled={false} renderOrder={renderOrder} />;
};

const tmpColor = new THREE.Color();
export const setColor = (b: GlowBuffers, i: number, hex: string, mul = 1) => {
  tmpColor.set(hex);
  b.col[i * 3] = tmpColor.r * mul;
  b.col[i * 3 + 1] = tmpColor.g * mul;
  b.col[i * 3 + 2] = tmpColor.b * mul;
};
