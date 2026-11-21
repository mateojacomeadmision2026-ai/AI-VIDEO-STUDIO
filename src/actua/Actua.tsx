import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Silhouette } from "./Silhouette";
import { Subtitles } from "./Subtitles";
import { FADE, HITS, HEIGHT, LIGHT, SHOTS, SKY, WIDTH, curve } from "./timeline";
import { walkStateAt } from "./walk";

const HORIZON = 1240; // y of the horizon line
const GROUND = 1400; // y where the figure stands
const FIG_X = 0.4 * WIDTH;
const FIG_SCALE = 1.0;
const LIGHT_X = 0.68 * WIDTH;

const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const WARM = [255, 228, 196];
const COOL = [168, 182, 200];

/** Deterministic pseudo random. */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const FogLayer: React.FC<{ offset: number; y: number; opacity: number; seed: number; scale: number; tint: string }> = ({
  offset, y, opacity, seed, scale, tint,
}) => {
  const span = 2600;
  const blobs = Array.from({ length: 9 }, (_, i) => i);
  return (
    <>
      {blobs.map((i) => {
        const bx = (((rand(seed + i) * span - offset) % span) + span) % span - 600;
        const by = y + (rand(seed + i * 3.1) - 0.5) * 260;
        const w = (700 + rand(seed + i * 7.7) * 900) * scale;
        const h = w * (0.22 + rand(seed + i * 1.3) * 0.18);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: bx - w / 2,
              top: by - h / 2,
              width: w,
              height: h,
              borderRadius: "50%",
              background: `radial-gradient(closest-side, ${tint}, transparent)`,
              opacity: opacity * (0.55 + 0.45 * rand(seed + i * 5.9)),
              filter: "blur(30px)",
            }}
          />
        );
      })}
    </>
  );
};

/** Small ground silhouettes (stones, grass tufts) that sell the camera tracking. */
const GroundDetails: React.FC<{ offset: number; y: number; scale: number; count: number; seed: number; color: string }> = ({
  offset, y, scale, count, seed, color,
}) => {
  const span = 2400;
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: count }, (_, i) => {
        const x = (((rand(seed + i) * span - offset) % span) + span) % span - 400;
        const k = rand(seed + i * 2.3);
        const yy = y + (rand(seed + i * 4.1) - 0.5) * 14 * scale;
        if (k < 0.55) {
          // grass tuft
          const h = (12 + 30 * rand(seed + i * 9.1)) * scale;
          return (
            <g key={i} stroke={color} strokeWidth={2.2 * scale} strokeLinecap="round" fill="none">
              {[-2, -1, 0, 1, 2].map((j) => (
                <path key={j} d={`M ${x + j * 3 * scale} ${yy} q ${j * 3 * scale} ${-h * 0.6} ${j * 7 * scale} ${-h * (0.7 + 0.3 * rand(i + j))}`} />
              ))}
            </g>
          );
        }
        const r = (5 + 14 * rand(seed + i * 6.7)) * scale;
        return <ellipse key={i} cx={x} cy={yy} rx={r * 1.6} ry={r * 0.7} fill={color} />;
      })}
    </svg>
  );
};

export const Actua: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const walk = walkStateAt(frame);
  const light = curve(LIGHT, t);
  const sky = curve(SKY, t);
  const fade = curve(FADE, t);

  // Camera shot
  const shot = SHOTS.find((s) => t >= s.start && t < s.end) ?? SHOTS[SHOTS.length - 1];
  const sp = (t - shot.start) / (shot.end - shot.start);
  const zoom = shot.from + (shot.to - shot.from) * sp;

  // Impact flash + shake
  let flash = 0;
  let shake = 0;
  for (const h of HITS) {
    const d = t - h;
    if (d >= 0 && d < 1.2) {
      flash = Math.max(flash, Math.exp(-d * 6));
      shake = Math.max(shake, Math.exp(-d * 7));
    }
  }
  const shx = shake * 10 * Math.sin(frame * 2.7);
  const shy = shake * 8 * Math.cos(frame * 3.3);

  // Resolve: how upright/decided the figure looks.
  const resolve = curve([[0, 0], [9, 0.05], [12, 0.4], [18, 0.7], [23.8, 0.85], [24.6, 0.45], [27.6, 0.5], [28.8, 1], [45, 1]], t);
  const breath = Math.sin(t * Math.PI * 0.5);

  // Figure swallowed by the light at the end.
  const engulf = curve([[0, 0], [42, 0], [44.4, 0.92], [45, 1]], t);
  const figColor = rgb(mix([6, 6, 8], [255, 236, 210], engulf * 0.85));

  const ground = walk.groundOffset * FIG_SCALE;
  const figX = FIG_X + walk.figureOffset * FIG_SCALE * 0.85;
  const lightPulse = 1 + 0.03 * Math.sin(t * 1.3);
  const L = light * lightPulse;
  const warmth = Math.min(1, 0.35 + light * 0.5);
  const lc = mix(COOL, WARM, warmth);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Audio src={staticFile("actua-music.wav")} />

      <AbsoluteFill
        style={{
          transformOrigin: `${shot.fx * 100}% ${shot.fy * 100}%`,
          transform: `translate(${shx}px, ${shy}px) scale(${zoom})`,
        }}
      >
        {/* Sky */}
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, ${rgb(mix([4, 5, 7], [70, 66, 62], sky))} 0%, ${rgb(
              mix([12, 13, 16], [150, 140, 128], sky),
            )} 55%, ${rgb(mix([22, 22, 24], [210, 196, 176], sky))} 64.5%, ${rgb(mix([6, 6, 7], [60, 56, 52], sky))} 66%, #020203 100%)`,
          }}
        />
        {/* Light source on the horizon */}
        <div
          style={{
            position: "absolute",
            left: LIGHT_X - 1100,
            top: HORIZON - 1100,
            width: 2200,
            height: 2200,
            borderRadius: "50%",
            background: `radial-gradient(closest-side, ${rgb(lc, Math.min(1, 0.8 * L))}, ${rgb(lc, 0.3 * L)} 30%, ${rgb(
              lc,
              0.06 * L,
            )} 65%, transparent)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: LIGHT_X - 180 * (0.6 + L),
            top: HORIZON - 70 * (0.6 + L),
            width: 360 * (0.6 + L),
            height: 140 * (0.6 + L),
            borderRadius: "50%",
            background: `radial-gradient(closest-side, rgba(255,250,240,${Math.min(1, 0.9 * L)}), ${rgb(WARM, 0.4 * L)} 50%, transparent)`,
            filter: "blur(8px)",
          }}
        />
        {/* Light rays */}
        <div
          style={{
            position: "absolute",
            left: LIGHT_X - 1400,
            top: HORIZON - 1400,
            width: 2800,
            height: 1400,
            overflow: "hidden",
            opacity: Math.min(0.9, 0.25 + 0.55 * L),
            maskImage: "radial-gradient(ellipse 50% 100% at 50% 100%, black 0%, transparent 85%)",
            WebkitMaskImage: "radial-gradient(ellipse 50% 100% at 50% 100%, black 0%, transparent 85%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 2800,
              height: 2800,
              background: `repeating-conic-gradient(from ${t * 1.2}deg at 50% 50%, ${rgb(WARM, 0.07)} 0deg 1.6deg, transparent 2.4deg 7deg, ${rgb(
                WARM,
                0.04,
              )} 8deg 9.5deg, transparent 10.5deg 13deg)`,
              filter: "blur(5px)",
            }}
          />
        </div>
        {/* Horizon light line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: HORIZON - 3,
            height: 6,
            background: `linear-gradient(90deg, transparent 0%, ${rgb(lc, 0.25 * L)} 30%, ${rgb(WARM, Math.min(1, 0.8 * L))} 68%, ${rgb(
              lc,
              0.25 * L,
            )} 95%, transparent)`,
            filter: "blur(3px)",
          }}
        />
        {/* Far fog */}
        <FogLayer offset={ground * 0.15 + t * 12} y={HORIZON - 60} opacity={0.34 + 0.2 * L} seed={11} scale={1.1} tint={rgb(mix([120, 128, 140], WARM, light * 0.5), 0.5)} />
        {/* Ground plane */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: HORIZON,
            bottom: 0,
            background: `linear-gradient(180deg, ${rgb(mix([18, 18, 20], [90, 82, 74], sky), 1)} 0%, #060607 30%, #020202 100%)`,
          }}
        />
        {/* Light reflection on the ground */}
        <div
          style={{
            position: "absolute",
            left: LIGHT_X - 260,
            top: HORIZON,
            width: 520,
            height: 520,
            background: `radial-gradient(ellipse 50% 100% at 50% 0%, ${rgb(WARM, 0.28 * L)}, transparent 70%)`,
            filter: "blur(10px)",
          }}
        />
        <GroundDetails offset={ground * 0.45} y={HORIZON + 40} scale={0.45} count={26} seed={3} color="rgba(3,3,4,0.9)" />
        <GroundDetails offset={ground * 1.0} y={GROUND + 6} scale={1.0} count={18} seed={7} color="#020203" />

        {/* Mid fog behind the figure */}
        <FogLayer offset={ground * 0.4 + t * 18} y={GROUND - 120} opacity={0.26 + 0.14 * L} seed={23} scale={1} tint={rgb(mix([110, 118, 130], WARM, light * 0.4), 0.45)} />

        {/* Figure with back-light rim glow */}
        <svg
          width={WIDTH}
          height={HEIGHT}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            overflow: "visible",
            filter: `drop-shadow(0 0 ${6 + 10 * L}px ${rgb(WARM, Math.min(0.75, 0.22 + 0.3 * L))})`,
          }}
        >
          <g transform={`translate(${figX} ${GROUND}) scale(${FIG_SCALE})`}>
            {/* contact shadow */}
            <ellipse cx={0} cy={2} rx={90 + 30 * walk.amount} ry={9} fill="rgba(0,0,0,0.7)" />
            <Silhouette phase={walk.phase} amount={walk.amount} resolve={resolve} breath={breath} color={figColor} />
          </g>
        </svg>

        {/* Foreground fog drifting in front */}
        <FogLayer offset={ground * 1.25 + t * 30} y={GROUND + 40} opacity={0.16 + 0.08 * L} seed={41} scale={1.3} tint="rgba(150,156,168,0.45)" />

        {/* Final bloom: the light opens up */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${(LIGHT_X / WIDTH) * 100}% ${(HORIZON / HEIGHT) * 100}%, rgba(255,246,232,${Math.min(
              1,
              Math.max(0, (light - 1.1) * 0.9),
            )}) 0%, rgba(255,232,200,${Math.min(0.9, Math.max(0, (light - 1.1) * 0.6))}) ${30 + (light - 1) * 25}%, transparent ${
              55 + (light - 1) * 30
            }%)`,
          }}
        />
      </AbsoluteFill>

      {/* Vignette */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse 85% 70% at 50% 52%, transparent 45%, rgba(0,0,0,0.55) 80%, rgba(0,0,0,0.9) 100%)" }}
      />
      {/* Darken top band so the text always reads, fading as the light takes over */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(0,0,0,${0.35 + 0.25 * sky}) 18%, rgba(0,0,0,${0.25 + 0.25 * sky}) 42%, transparent 58%)`,
        }}
      />

      <Subtitles />

      {/* Flash on musical hits */}
      <AbsoluteFill style={{ backgroundColor: `rgba(255,244,228,${0.42 * flash})` }} />

      {/* Film grain */}
      <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${staticFile("grain.png")})`,
            backgroundRepeat: "repeat",
            backgroundPosition: `${Math.floor(rand(frame) * 512)}px ${Math.floor(rand(frame + 99) * 512)}px`,
          }}
        />
      </AbsoluteFill>

      {/* Letterbox-style fade in/out */}
      <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${1 - fade})` }} />
    </AbsoluteFill>
  );
};
