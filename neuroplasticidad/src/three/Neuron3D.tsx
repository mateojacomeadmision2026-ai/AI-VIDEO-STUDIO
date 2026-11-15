import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { GlowPoints, setColor } from "./GlowPoints";
import { makeCellMaterial } from "./materials";
import { getNeuron } from "./neuronGeometry";

export type NeuronProps = {
  seed?: number;
  axonLength?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Posición del potencial de acción a lo largo del axón (0..1.15), negativo = sin pulso. */
  pulses?: number[];
  /** Señales que viajan por las dendritas hacia el soma (0..1 cada una). */
  inputs?: number[];
  glow?: number;
  color?: string;
  opacity?: number;
  myelin?: boolean;
  myelinAmount?: number;
  pulseColor?: string;
};

export const Neuron3D: React.FC<NeuronProps> = ({
  seed = 3,
  axonLength = 7,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  pulses = [],
  inputs = [],
  glow = 0,
  color = "#f2a65a",
  opacity = 1,
  myelin = true,
  myelinAmount = 1,
  pulseColor = "#8ff6ff",
}) => {
  const frame = useCurrentFrame();
  const geo = getNeuron(seed, axonLength);
  const bodyMat = useMemo(() => makeCellMaterial({ base: color, rim: "#9fe9ff", emissive: "#ffcf80" }), [color]);
  const myMat = useMemo(() => makeCellMaterial({ base: "#d8e6ff", rim: "#bff1ff", emissive: "#bff1ff" }), []);
  const t = frame / 30;
  const main = pulses.find((p) => p >= 0 && p <= 1.2) ?? -10;
  for (const m of [bodyMat, myMat]) {
    m.uniforms.uTime.value = t;
    m.uniforms.uPulse.value = main;
    m.uniforms.uPulseWidth.value = 0.035;
    m.uniforms.uPulseColor.value.set(pulseColor);
    m.uniforms.uOpacity.value = opacity;
    m.transparent = opacity < 1;
    m.depthWrite = opacity > 0.5;
  }
  bodyMat.uniforms.uGlow.value = glow;
  myMat.uniforms.uOpacity.value = opacity * myelinAmount;
  myMat.transparent = myelinAmount < 1 || opacity < 1;
  myMat.depthWrite = myelinAmount > 0.6;

  const tmp = new THREE.Vector3();
  const nP = pulses.length + inputs.length;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo.body} material={bodyMat} />
      {myelin && myelinAmount > 0.01 ? <mesh geometry={geo.myelin} material={myMat} scale={[1, 0.6 + 0.4 * myelinAmount, 0.6 + 0.4 * myelinAmount]} /> : null}
      {nP > 0 ? (
        <GlowPoints
          count={Math.max(1, nP)}
          fill={(b) => {
            let i = 0;
            for (const p of pulses) {
              if (p >= 0 && p <= 1) {
                geo.axonCurve.getPointAt(Math.min(1, p), tmp);
                b.pos.set([tmp.x, tmp.y, tmp.z], i * 3);
                b.size[i] = 0.9;
                b.alpha[i] = opacity;
              } else b.alpha[i] = 0;
              setColor(b, i, pulseColor, 1);
              i++;
            }
            inputs.forEach((p, k) => {
              const d = geo.dendriteTips[(k * 5) % geo.dendriteTips.length];
              if (p >= 0 && p <= 1) {
                // de la punta al soma
                d.curve.getPointAt(1 - p, tmp);
                b.pos.set([tmp.x, tmp.y, tmp.z], i * 3);
                b.size[i] = 0.45;
                b.alpha[i] = opacity * 0.9;
              } else b.alpha[i] = 0;
              setColor(b, i, "#ffe28a", 1);
              i++;
            });
          }}
        />
      ) : null}
    </group>
  );
};
