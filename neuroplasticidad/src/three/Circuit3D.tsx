import React from "react";
import { useCurrentFrame } from "remotion";
import { Neuron3D } from "./Neuron3D";
import { mulberry32 } from "./random";

/**
 * Cadena de neuronas que representa un circuito usado con frecuencia.
 * `practice` (0..1): con más práctica la señal viaja más rápido, se propaga con
 * más fiabilidad y los axones ganan mielina (representación simplificada).
 */
export const Circuit3D: React.FC<{ practice: number; n?: number; spacing?: number }> = ({ practice, n = 5, spacing = 2.75 }) => {
  const f = useCurrentFrame();
  const hop = 30 - 18 * practice; // frames por neurona
  const period = 34 - 8 * practice;
  const pReach = 0.5 + 0.5 * practice;
  // Pulsos activos por neurona
  const pulses: number[][] = Array.from({ length: n }, () => []);
  const glow = new Array(n).fill(0);
  const first = Math.floor((f - 200) / period);
  for (let k = Math.max(0, first); k * period <= f; k++) {
    const T = k * period;
    const r = mulberry32(k * 131 + 7);
    for (let i = 0; i < n; i++) {
      if (i > 0 && r() > pReach) break;
      const u = (f - T - i * hop) / hop;
      if (u >= 0 && u <= 1.1) pulses[i].push(u);
      const g = f - T - i * hop;
      if (g >= -4 && g < 10) glow[i] = Math.max(glow[i], 1 - Math.abs(g - 2) / 8);
    }
  }
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => (
        <Neuron3D
          key={i}
          seed={40 + i}
          axonLength={spacing - 0.75}
          position={[i * spacing, Math.sin(i * 1.3) * 0.25, Math.cos(i * 0.9) * 0.2]}
          scale={1}
          pulses={pulses[i]}
          glow={glow[i] * (0.5 + 0.5 * practice)}
          myelinAmount={practice}
          pulseColor={practice > 0.5 ? "#9ffcff" : "#7fd8ff"}
        />
      ))}
    </group>
  );
};
