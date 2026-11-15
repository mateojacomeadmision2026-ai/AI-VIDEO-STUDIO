import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { inOut, lerp, prog } from "../anim";
import { TagBadge } from "../components/Overlays";
import { Chip, Kicker, Panel, Reveal } from "../components/ui";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Dust, orbit, Stage } from "../three/Stage";
import { useCues } from "../timeline";

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const dolly = interpolate(f, [0, 330], [6.2, 4.4], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shift = prog(f, c.legend - 10, 40, Easing.inOut(Easing.cubic));
  const up = 1 - prog(f, c.plan - 20, 40, Easing.inOut(Easing.cubic));
  const cam = orbit([0, 0, 0], lerp(dolly, 4.9, shift), 0.75 + t * 0.05, 0.2, 35, [
    lerp(0, -0.95, shift),
    lerp(0.48 * up + 0.12 * (1 - up), 0, shift),
  ]);
  const activity = interpolate(f, [0, c.hook, c.hook + 60], [0.15, 0.25, 0.9], { extrapolateRight: "clamp" });
  const titleO = inOut(f, 8, c.plan - 6, 24, 18);
  const titleP = prog(f, 8, 40);

  const legendItems: { cue: number; type: "evidencia" | "desarrollo" | "simplificacion"; text: string }[] = [
    { cue: c.legend1, type: "evidencia", text: "Muchos estudios coinciden." },
    { cue: c.legend2, type: "desarrollo", text: "La investigación aún debate (también: hipótesis)." },
    { cue: c.legend3, type: "simplificacion", text: "La animación simplifica la realidad." },
  ];

  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Brain3D rotation={[0, 0, 0]} activity={activity} />
        <Dust radius={7} />
      </Stage>

      {/* Título */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150, opacity: titleO }}>
        <div style={{ textAlign: "center", transform: `translateY(${(1 - titleP) * 40}px)` }}>
          <Kicker color={C.cyan} style={{ fontSize: 26, letterSpacing: 10, marginBottom: 14, opacity: titleP }}>
            Video educativo · Neurociencia del aprendizaje
          </Kicker>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 128,
              letterSpacing: 14 * titleP + 2,
              color: C.text,
              lineHeight: 1,
              textShadow: `0 0 50px ${C.cyan}66, 0 4px 30px #000`,
            }}
          >
            NEUROPLASTICIDAD
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontWeight: 600,
              fontSize: 44,
              color: C.text,
              opacity: 0.9 * prog(f, 30, 30),
              marginTop: 16,
              textShadow: "0 2px 20px #000",
            }}
          >
            y el cerebro del estudiante
          </div>
        </div>
      </AbsoluteFill>

      {/* Lo que veremos */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 190 }}>
        <div style={{ display: "flex", gap: 22 }}>
          {[
            { icon: "brain", text: "Cómo cambia", color: C.cyan, d: 0 },
            { icon: "x", text: "Qué lo frena", color: C.orange, d: 40 },
            { icon: "bolt", text: "Qué lo impulsa", color: C.teal, d: 75 },
            { icon: "repeat", text: "Por qué la constancia", color: C.green, d: 115 },
          ].map((it) => (
            <Reveal key={it.text} at={c.plan + it.d} until={c.legend + 4} dy={30}>
              <Chip icon={it.icon} text={it.text} color={it.color} size={30} />
            </Reveal>
          ))}
        </div>
      </AbsoluteFill>

      {/* Leyenda de etiquetas */}
      <Reveal at={c.legend} dx={60} dy={0}>
        <Panel x={1010} y={190} w={820} accent={C.cyan} pad={40}>
          <Kicker color={C.cyan}>Cómo leer este video</Kicker>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 44, fontWeight: 700, marginTop: 10, marginBottom: 26 }}>
            Tres tipos de etiquetas
          </div>
          {legendItems.map((it) => {
            const o = prog(f, it.cue, 14);
            return (
              <div
                key={it.type}
                style={{
                  opacity: o,
                  transform: `translateX(${(1 - o) * 30}px)`,
                  marginBottom: 24,
                }}
              >
                <TagBadge type={it.type} note={it.text} />
              </div>
            );
          })}
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};
