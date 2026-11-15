import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { inOut, prog } from "../anim";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Icon } from "./Icons";

export const Reveal: React.FC<{
  at: number;
  until?: number;
  dy?: number;
  dx?: number;
  scaleFrom?: number;
  dur?: number;
  fill?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, until, dy = 28, dx = 0, scaleFrom = 1, dur = 16, fill = false, style, children }) => {
  const f = useCurrentFrame();
  const o = inOut(f, at, until ?? Infinity, dur, 12);
  const p = prog(f, at, dur + 6);
  if (o <= 0.001) return null;
  const s = scaleFrom + (1 - scaleFrom) * p;
  return (
    <div
      style={{
        ...(fill ? { position: "absolute", inset: 0 } : {}),
        opacity: o,
        transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${s})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Panel: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  accent?: string;
  pad?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x, y, w, h, accent = C.cyan, pad = 32, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      padding: pad,
      boxSizing: "border-box",
      borderRadius: 22,
      background: "linear-gradient(160deg, rgba(16,30,64,0.82), rgba(6,12,30,0.78))",
      border: `1.5px solid ${C.panelBorder}`,
      boxShadow: `0 20px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06), 0 0 0 1px ${accent}10`,
      color: C.text,
      fontFamily: FONT_BODY,
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 24,
        right: 24,
        top: -1.5,
        height: 3,
        borderRadius: 3,
        background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        opacity: 0.9,
      }}
    />
    {children}
  </div>
);

export const Kicker: React.FC<{ color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  color = C.cyan,
  children,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT_HEAD,
      fontWeight: 700,
      fontSize: 22,
      letterSpacing: 4,
      textTransform: "uppercase",
      color,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Title: React.FC<{ size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size = 56,
  children,
  style,
}) => (
  <div
    style={{
      fontFamily: FONT_HEAD,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.08,
      color: C.text,
      letterSpacing: -0.5,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Body: React.FC<{ size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size = 30,
  color = C.text,
  children,
  style,
}) => (
  <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: size, lineHeight: 1.35, color, ...style }}>
    {children}
  </div>
);

export const Chip: React.FC<{
  icon?: string;
  text: React.ReactNode;
  color?: string;
  size?: number;
  style?: React.CSSProperties;
}> = ({ icon, text, color = C.cyan, size = 28, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: `${size * 0.42}px ${size * 0.8}px`,
      borderRadius: 999,
      background: `${color}1c`,
      border: `1.5px solid ${color}66`,
      color: C.text,
      fontFamily: FONT_BODY,
      fontWeight: 600,
      fontSize: size,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {icon ? <Icon name={icon} size={size * 1.25} color={color} stroke={2} /> : null}
    <span>{text}</span>
  </div>
);

export const IconCircle: React.FC<{ icon: string; color?: string; size?: number; style?: React.CSSProperties }> = ({
  icon,
  color = C.cyan,
  size = 96,
  style,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: `radial-gradient(circle at 35% 30%, ${color}40, ${color}12 70%)`,
      border: `2px solid ${color}88`,
      boxShadow: `0 0 30px ${color}33`,
      flexShrink: 0,
      ...style,
    }}
  >
    <Icon name={icon} size={size * 0.52} color={color} stroke={1.8} />
  </div>
);

/** Barra de medición animada (valor cualitativo 0..1). */
export const Meter: React.FC<{
  label: string;
  value: number;
  at: number;
  color?: string;
  width?: number;
  height?: number;
  dur?: number;
  showValue?: string;
  labelSize?: number;
}> = ({ label, value, at, color = C.cyan, width = 520, height = 22, dur = 30, showValue, labelSize = 26 }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, dur, Easing.out(Easing.cubic));
  return (
    <div style={{ width, fontFamily: FONT_BODY }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: C.text,
          fontSize: labelSize,
          fontWeight: 600,
          marginBottom: 10,
          whiteSpace: "nowrap",
        }}
      >
        <span>{label}</span>
        {showValue ? <span style={{ color, opacity: p }}>{showValue}</span> : null}
      </div>
      <div
        style={{
          width: "100%",
          height,
          borderRadius: height,
          background: "rgba(255,255,255,0.08)",
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width: `${value * p * 100}%`,
            height: "100%",
            borderRadius: height,
            background: `linear-gradient(90deg, ${color}aa, ${color})`,
            boxShadow: `0 0 18px ${color}88`,
          }}
        />
      </div>
    </div>
  );
};

/** Texto tachado con animación. */
export const Strike: React.FC<{ at: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at,
  color = C.red,
  children,
  style,
}) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 14);
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span style={{ opacity: 1 - p * 0.45 }}>{children}</span>
      <span
        style={{
          position: "absolute",
          left: -6,
          top: "52%",
          height: 5,
          width: `calc(${p * 100}% + 12px)`,
          background: color,
          borderRadius: 4,
          boxShadow: `0 0 12px ${color}`,
          transform: "rotate(-2deg)",
        }}
      />
    </span>
  );
};

/** Etiqueta con punto, línea guía y texto, en coordenadas de pantalla. */
export const Callout: React.FC<{
  x: number;
  y: number;
  tx: number;
  ty: number;
  at: number;
  until?: number;
  color?: string;
  title: string;
  sub?: string;
  align?: "left" | "right";
}> = ({ x, y, tx, ty, at, until, color = C.cyan, title, sub, align = "left" }) => {
  const f = useCurrentFrame();
  const o = inOut(f, at, until ?? Infinity, 12, 10);
  const p = prog(f, at, 18);
  if (o <= 0.001) return null;
  const ex = x + (tx - x) * p;
  const ey = y + (ty - y) * p;
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={x} cy={y} r={9} fill={color} opacity={0.35} />
        <circle cx={x} cy={y} r={4.5} fill={color} />
        <line x1={x} y1={y} x2={ex} y2={ey} stroke={color} strokeWidth={2} opacity={0.85} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: align === "left" ? tx + 14 : undefined,
          right: align === "right" ? 1920 - tx + 14 : undefined,
          top: ty - 24,
          opacity: p,
          textAlign: align,
          fontFamily: FONT_BODY,
          maxWidth: 560,
        }}
      >
        <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 34, color, textShadow: "0 2px 12px #000a" }}>
          {title}
        </div>
        {sub ? (
          <div style={{ fontSize: 24, color: C.text, opacity: 0.9, marginTop: 4, textShadow: "0 2px 10px #000c" }}>
            {sub}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Pequeña nota al pie dentro de un gráfico. */
export const Note: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: FONT_BODY, fontSize: 19, color: C.muted, fontStyle: "italic", ...style }}>{children}</div>
);

export const useFlash = (at: number, dur = 10) => {
  const f = useCurrentFrame();
  return interpolate(f, [at, at + 2, at + dur], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};
