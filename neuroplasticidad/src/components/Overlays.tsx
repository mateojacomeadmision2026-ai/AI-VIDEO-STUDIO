import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { inOut, prog } from "../anim";
import { C, FONT_BODY, FONT_HEAD, SECTION_COLORS, SECTION_SHORT } from "../theme";
import { SceneData, TagType, TIMELINE } from "../timeline";
import { Icon } from "./Icons";

export const TAG_STYLE: Record<TagType, { label: string; color: string; icon: string }> = {
  evidencia: { label: "Evidencia sólida", color: C.green, icon: "check" },
  desarrollo: { label: "Evidencia en desarrollo", color: C.amber, icon: "hourglass" },
  hipotesis: { label: "Hipótesis", color: C.magenta, icon: "question" },
  simplificacion: { label: "Simplificación visual", color: C.cyan, icon: "eye" },
  ilustrativo: { label: "Ejemplo ilustrativo", color: C.violet, icon: "pencil" },
  recomendacion: { label: "Recomendación práctica", color: C.teal, icon: "bulb" },
};

export const TagBadge: React.FC<{ type: TagType; note?: string; scale?: number; style?: React.CSSProperties }> = ({
  type,
  note,
  scale = 1,
  style,
}) => {
  const t = TAG_STYLE[type];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 14 * scale,
        padding: `${12 * scale}px ${20 * scale}px ${12 * scale}px ${14 * scale}px`,
        borderRadius: 16 * scale,
        background: "rgba(5,10,26,0.78)",
        border: `1.5px solid ${t.color}88`,
        boxShadow: `0 0 24px ${t.color}22`,
        fontFamily: FONT_BODY,
        ...style,
      }}
    >
      <div
        style={{
          width: 40 * scale,
          height: 40 * scale,
          borderRadius: 12 * scale,
          background: `${t.color}26`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={t.icon} size={26 * scale} color={t.color} stroke={2.2} />
      </div>
      <div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontWeight: 700,
            fontSize: 22 * scale,
            letterSpacing: 1.5 * scale,
            textTransform: "uppercase",
            color: t.color,
          }}
        >
          {t.label}
        </div>
        {note ? (
          <div style={{ fontSize: 18 * scale, color: C.text, opacity: 0.85, marginTop: 2 * scale, maxWidth: 520 * scale }}>
            {note}
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** Muestra la etiqueta de evidencia vigente de la escena (esquina superior derecha). */
export const TagLayer: React.FC<{ scene: SceneData }> = ({ scene }) => {
  const f = useCurrentFrame();
  // Segmentos: cada etiqueta dura desde su frase hasta la siguiente etiqueta o fin de escena
  const segs: { from: number; to: number; type: TagType; note?: string }[] = [];
  scene.lines.forEach((l) => {
    if (!l.tag) return;
    if (segs.length) segs[segs.length - 1].to = l.from;
    segs.push({ from: l.from, to: scene.durationInFrames - 6, type: l.tag.type, note: l.tag.note });
  });
  const seg = segs.find((s) => f >= s.from && f < s.to);
  if (!seg) return null;
  const o = inOut(f, seg.from, seg.to, 10, 8);
  const p = prog(f, seg.from, 16);
  return (
    <div
      style={{
        position: "absolute",
        right: 48,
        top: 40,
        opacity: o,
        transform: `translateX(${(1 - p) * 40}px)`,
      }}
    >
      <TagBadge type={seg.type} note={seg.note} scale={0.9} />
    </div>
  );
};

/** Indicador de capítulo (arriba a la izquierda). */
export const ChapterIndicator: React.FC<{ scene: SceneData; hideUntil: number }> = ({ scene, hideUntil }) => {
  const f = useCurrentFrame();
  if (scene.section === null || scene.section === 0) return null;
  const o = prog(f, hideUntil, 14);
  const color = SECTION_COLORS[scene.section];
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 44,
        opacity: o * 0.95,
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontFamily: FONT_HEAD,
      }}
    >
      <div style={{ display: "flex", gap: 7 }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            style={{
              width: i === scene.section ? 30 : 10,
              height: 10,
              borderRadius: 10,
              background: i === scene.section ? color : i < (scene.section ?? 0) ? `${color}88` : "rgba(255,255,255,0.18)",
            }}
          />
        ))}
      </div>
      <div style={{ color, fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
        {scene.section} · {SECTION_SHORT[scene.section]}
      </div>
    </div>
  );
};

/** Tarjeta de inicio de sección (a pantalla completa). */
export const SectionCard: React.FC<{ scene: SceneData; until: number }> = ({ scene, until }) => {
  const f = useCurrentFrame();
  if (scene.section === null || f > until + 2) return null;
  const color = SECTION_COLORS[scene.section];
  const o = 1 - prog(f, until - 14, 14, Easing.in(Easing.quad));
  const p = prog(f, 2, 26);
  const line = prog(f, 8, 30);
  const bgO = interpolate(f, [0, 6, until - 12, until], [1, 0.82, 0.82, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(4,9,24,0.6), rgba(2,4,12,0.97))`, opacity: bgO }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o }}>
        <div style={{ textAlign: "center", transform: `translateY(${(1 - p) * 30}px)` }}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 150,
              lineHeight: 1,
              color: "transparent",
              WebkitTextStroke: `2px ${color}`,
              opacity: p,
              letterSpacing: 6,
            }}
          >
            {String(scene.section).padStart(2, "0")}
          </div>
          <div
            style={{
              width: 680 * line,
              height: 3,
              margin: "26px auto",
              background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
            }}
          />
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 76,
              color: C.text,
              maxWidth: 1500,
              lineHeight: 1.08,
              opacity: p,
              textShadow: `0 0 40px ${color}55`,
            }}
          >
            {scene.title}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Subtítulos globales (abajo). */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cap = TIMELINE.captions.find((c) => f >= c.from && f < c.to + 4);
  if (!cap) return null;
  const o = Math.min(
    interpolate(f, [cap.from, cap.from + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(f, [cap.to, cap.to + 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 46, pointerEvents: "none" }}>
      <div
        style={{
          opacity: o,
          maxWidth: 1480,
          padding: "12px 30px 14px",
          borderRadius: 14,
          background: "rgba(2,6,18,0.66)",
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 38,
          lineHeight: 1.32,
          color: "#ffffff",
          textAlign: "center",
          textShadow: "0 2px 6px rgba(0,0,0,0.8)",
        }}
      >
        {cap.text}
      </div>
    </AbsoluteFill>
  );
};

/** Barra fina de progreso del video. */
export const ProgressBar: React.FC = () => {
  const f = useCurrentFrame();
  const p = f / TIMELINE.durationInFrames;
  return (
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: "100%", background: "rgba(255,255,255,0.05)" }}>
      <div
        style={{
          height: "100%",
          width: `${p * 100}%`,
          background: `linear-gradient(90deg, ${C.cyan}, ${C.teal}, ${C.violet})`,
          opacity: 0.8,
        }}
      />
    </div>
  );
};

/** Fondo global: degradado profundo con luces suaves que se desplazan. */
export const Background: React.FC<{ color: string }> = ({ color }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const x1 = 30 + Math.sin(t * 0.07) * 12;
  const y1 = 35 + Math.cos(t * 0.05) * 10;
  const x2 = 72 + Math.cos(t * 0.06) * 10;
  const y2 = 70 + Math.sin(t * 0.08) * 8;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 55% at ${x1}% ${y1}%, ${color}1f, transparent 70%),
          radial-gradient(ellipse 55% 50% at ${x2}% ${y2}%, ${C.violet}18, transparent 70%),
          radial-gradient(ellipse 120% 100% at 50% 50%, ${C.bg2}, ${C.bg} 70%)`,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(120,170,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(120,170,255,0.035) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          backgroundPosition: `${(t * 4) % 80}px ${(t * 2) % 80}px`,
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: "radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)",
    }}
  />
);
