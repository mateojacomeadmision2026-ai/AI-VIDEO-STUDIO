import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Overlays";
import { Network3D } from "../three/Network3D";
import { Neuron3D } from "../three/Neuron3D";
import { Dust, orbit, Stage } from "../three/Stage";
import { Synapse3D } from "../three/Synapse3D";

/** Composición de prueba para revisar los componentes 3D por separado. */
export const BrainTest: React.FC = () => {
  const f = useCurrentFrame();
  const mode = Math.floor(f / 100);
  return (
    <AbsoluteFill>
      <Background color="#4fd8ff" />
      {mode === 0 ? (
        <Stage cam={orbit([3.6, 0, 0], 10.5, 0.25, 0.15)}>
          <Neuron3D pulses={[(f % 100) / 80]} inputs={[(f % 40) / 40, ((f + 13) % 40) / 40, ((f + 25) % 40) / 40]} />
          <Dust />
        </Stage>
      ) : mode === 1 ? (
        <Stage cam={orbit([0, -0.6, 0], 9.5, 0.35, 0.18, 32)}>
          <Synapse3D releases={[110, 130, 150, 170]} ltp={(f - 100) / 100} />
          <Dust />
        </Stage>
      ) : (
        <Stage cam={orbit([0, 0, 0], 14, f / 200, 0.2)}>
          <Network3D growth={(f - 200) / 100} />
        </Stage>
      )}
    </AbsoluteFill>
  );
};
