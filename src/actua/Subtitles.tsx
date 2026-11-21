import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "./fonts";
import { BLOCKS, Block, Line } from "./timeline";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

const FADE_IN = 0.55; // soft
const FADE_OUT = 0.22; // quick
const WORD_GAP = 0.22; // stagger between words

type Word = { text: string; emph: boolean };
const parse = (s: string): Word[] => {
  const out: Word[] = [];
  let emph = false;
  for (const raw of s.split(" ")) {
    let w = raw;
    const opens = w.startsWith("*");
    if (opens) { emph = true; w = w.slice(1); }
    const closes = w.endsWith("*");
    if (closes) w = w.slice(0, -1);
    out.push({ text: w, emph });
    if (closes) emph = false;
  }
  return out;
};

const LineView: React.FC<{ line: Line; block: Block; t: number }> = ({ line, block, t }) => {
  const words = parse(line.text);
  const base = line.size ?? 74;
  const lineStart = block.start + (line.delay ?? 0);
  const out = clamp((block.end - t) / FADE_OUT);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: base * 0.28 }}>
      {words.map((w, i) => {
        const ws = lineStart + (line.byWord ? i * WORD_GAP : 0);
        const local = (t - ws) / (block.impact ? 0.35 : FADE_IN);
        const p = easeOut(local);
        const size = w.emph ? base * (block.impact ? 1 : 1.32) : base;
        // Impact words punch in from larger; regular words rise and unblur.
        const scale = block.impact ? 1 + 0.35 * (1 - p) : 1;
        const y = block.impact ? 0 : 18 * (1 - p);
        const blur = (1 - p) * (block.impact ? 6 : 10);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily,
              fontSize: size,
              fontWeight: w.emph ? 800 : 300,
              letterSpacing: w.emph ? "0.01em" : "0.02em",
              color: w.emph ? "#ffffff" : "rgba(236,236,236,0.95)",
              opacity: p * out,
              transform: `translateY(${y}px) scale(${scale})`,
              filter: `blur(${blur}px)`,
              textShadow: w.emph
                ? "0 0 28px rgba(255,236,205,0.55), 0 0 70px rgba(255,220,170,0.25), 0 4px 30px rgba(0,0,0,0.7)"
                : "0 2px 24px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6)",
              lineHeight: 1.12,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const block = BLOCKS.find((b) => t >= b.start && t < b.end);
  if (!block) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        top: 360,
        height: 420,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 14,
        textAlign: "center",
      }}
    >
      {block.lines.map((l, i) => (
        <LineView key={i} line={l} block={block} t={t} />
      ))}
    </div>
  );
};
