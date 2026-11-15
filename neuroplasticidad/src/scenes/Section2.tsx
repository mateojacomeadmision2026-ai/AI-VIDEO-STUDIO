import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { inOut, lerp, prog } from "../anim";
import { LineChart, sample } from "../components/charts";
import { Icon } from "../components/Icons";
import { TagBadge } from "../components/Overlays";
import { Body, Callout, Chip, IconCircle, Kicker, Meter, Note, Panel, Reveal, Strike, Title } from "../components/ui";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Cloud, ReplayFlow } from "../three/Flows";
import { Network3D } from "../three/Network3D";
import { Dust, orbit, project, Stage } from "../three/Stage";
import { mulberry32 } from "../three/random";
import { useCues } from "../timeline";

/* ----------------------------- Teléfono ----------------------------- */

const CARD_COLORS = [
  ["#ff5fae", "#7b5cff"],
  ["#35f0c3", "#1f6bff"],
  ["#ffb648", "#ff5a64"],
  ["#a487ff", "#4fd8ff"],
  ["#4be38f", "#0f8f9f"],
  ["#ff8a3d", "#ff3d8a"],
];
// Resultado "recompensa" de cada video (impredecible)
const REWARD = [0, 1, 0, 0, 3, 0, 1, 0, 0, 2, 0, 0, 1, 3, 0, 0, 1, 0, 2, 0];

const Phone: React.FC<{ swipeEvery: number; start: number; x: number; y: number; scale?: number }> = ({
  swipeEvery,
  start,
  x,
  y,
  scale = 1,
}) => {
  const f = useCurrentFrame();
  const local = Math.max(0, f - start);
  const idx = Math.floor(local / swipeEvery);
  const within = (local % swipeEvery) / swipeEvery;
  const swipe = interpolate(within, [0.78, 1], [0, 1], { extrapolateLeft: "clamp", easing: Easing.inOut(Easing.cubic) });
  const W = 330;
  const H = 640;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: W,
        height: H,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
        borderRadius: 46,
        padding: 12,
        background: "linear-gradient(160deg, #222c44, #0b1020)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,255,255,0.08)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 36, overflow: "hidden", background: "#000" }}>
        {[0, 1].map((k) => {
          const i = idx + k;
          const [a, b] = CARD_COLORS[i % CARD_COLORS.length];
          const rw = REWARD[i % REWARD.length];
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                inset: 0,
                transform: `translateY(${(k - swipe) * 100}%)`,
                background: `linear-gradient(170deg, ${a}, ${b})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "18%",
                  top: "22%",
                  width: 150,
                  height: 150,
                  borderRadius: i % 2 ? "50%" : 30,
                  background: "rgba(255,255,255,0.25)",
                  transform: `rotate(${i * 37 + local * 0.6}deg)`,
                }}
              />
              <div style={{ position: "absolute", left: 22, bottom: 70, right: 70 }}>
                <div style={{ height: 14, borderRadius: 7, background: "rgba(255,255,255,0.7)", width: "80%", marginBottom: 10 }} />
                <div style={{ height: 14, borderRadius: 7, background: "rgba(255,255,255,0.45)", width: "55%" }} />
              </div>
              <div style={{ position: "absolute", right: 16, bottom: 90, display: "flex", flexDirection: "column", gap: 18 }}>
                <Icon name="heart" size={40} color="#fff" />
                <Icon name="chat" size={40} color="#fff" />
                <Icon name="play" size={40} color="#fff" />
              </div>
              {rw > 0 ? (
                <div style={{ position: "absolute", left: 0, right: 0, top: "48%", textAlign: "center" }}>
                  {Array.from({ length: rw }).map((_, s) => (
                    <Icon key={s} name="star" size={60} color="#fff6c2" fill="#ffd34d" stroke={1.2} />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "rgba(255,255,255,0.25)" }}>
          <div style={{ width: `${within * 100}%`, height: "100%", background: "#fff" }} />
        </div>
      </div>
    </div>
  );
};

export const S2Phone: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const brainO = 1 - prog(f, c.phone - 10, 20);
  const cam = orbit([0, 0, 0], 4.8, 0.9 + t * 0.05, 0.2, 35, [-0.85, -0.05]);
  const phoneO = inOut(f, c.phone, c.correlation + 6, 18, 14);
  const swipeEvery = 26;
  const rng = mulberry32(5);
  const dots = Array.from({ length: 34 }, () => {
    const use = rng();
    return { x: use, y: Math.max(0.05, Math.min(0.95, 0.78 - 0.45 * use + (rng() - 0.5) * 0.45)) };
  });
  return (
    <AbsoluteFill>
      {brainO > 0.01 ? (
        <AbsoluteFill style={{ opacity: brainO }}>
          <Stage cam={cam}>
            <Brain3D activity={0.7} />
            <Dust radius={6} />
          </Stage>
        </AbsoluteFill>
      ) : null}

      <Reveal at={c.disclaimer} until={c.phone} dx={50} dy={0}>
        <Panel x={1000} y={250} w={820} accent={C.orange} pad={40}>
          <Kicker color={C.orange}>Antes de empezar</Kicker>
          <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 26 }}>
            {[
              { text: "No destruyen neuronas", at: c.disclaimer + 40 },
              { text: "No dañan tu cerebro para siempre", at: c.disclaimer + 90 },
            ].map((it) => (
              <Reveal key={it.text} at={it.at - 20} dx={20} dy={0}>
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <IconCircle icon="x" color={C.red} size={64} />
                  <Body size={36}>
                    <Strike at={it.at + 10} color={C.red}>
                      {it.text}
                    </Strike>
                  </Body>
                </div>
              </Reveal>
            ))}
            <Reveal at={c.conditions} dx={20} dy={0}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
                <IconCircle icon="check" color={C.amber} size={64} />
                <Body size={36}>
                  Dificultan las <b style={{ color: C.amber }}>condiciones para aprender</b>
                </Body>
              </div>
            </Reveal>
          </div>
        </Panel>
      </Reveal>

      {phoneO > 0.01 ? (
        <AbsoluteFill style={{ opacity: phoneO }}>
          <Phone swipeEvery={swipeEvery} start={c.phone} x={300} y={190} />
          <div style={{ position: "absolute", left: 280, top: 860, width: 370, textAlign: "center" }}>
            <Body size={26} color={C.muted}>
              Videos cortos · deslizar, deslizar…
            </Body>
          </div>
          <Reveal at={c.phone + 20} dx={40} dy={0}>
            <div style={{ position: "absolute", left: 800, top: 200, width: 1000 }}>
              <Kicker color={C.orange}>Celular y contenido breve</Kicker>
              <Title size={58} style={{ marginTop: 10 }}>
                Novedad constante + recompensas impredecibles
              </Title>
            </div>
          </Reveal>
          <Reveal at={c.variable} dy={30}>
            <div style={{ position: "absolute", left: 800, top: 430, width: 1020 }}>
              <Body size={28} color={C.muted} style={{ marginBottom: 14 }}>
                ¿Este video valdrá la pena?
              </Body>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", width: 1000 }}>
                {Array.from({ length: 14 }).map((_, i) => {
                  const vid = Math.floor((c.variable - c.phone) / swipeEvery) + i;
                  const showAt = c.phone + (vid + 1) * swipeEvery - 6;
                  const o = prog(f, Math.max(showAt, c.variable + i * 3), 8);
                  const rw = REWARD[vid % REWARD.length];
                  return (
                    <div
                      key={i}
                      style={{
                        width: 62,
                        height: 82,
                        borderRadius: 14,
                        opacity: o,
                        transform: `scale(${0.7 + 0.3 * o})`,
                        background: rw ? `${C.amber}33` : "rgba(255,255,255,0.06)",
                        border: `2px solid ${rw ? C.amber : "rgba(255,255,255,0.15)"}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: FONT_HEAD,
                        fontWeight: 700,
                        fontSize: 26,
                        color: rw ? C.amber : C.muted,
                      }}
                    >
                      {rw ? <Icon name="star" size={34} color={C.amber} fill={C.amber} /> : "–"}
                    </div>
                  );
                })}
              </div>
              <Reveal at={c.variable + 70} dy={20}>
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34 }}>
                  <IconCircle icon="repeat" color={C.orange} size={78} />
                  <div>
                    <Title size={40}>Recompensa variable</Title>
                    <Body size={28} color={C.muted}>
                      Muy eficaz para captar la atención: cuesta detenerse.
                    </Body>
                  </div>
                </div>
              </Reveal>
            </div>
          </Reveal>
        </AbsoluteFill>
      ) : null}

      <Reveal at={c.correlation} dy={40}>
        <Panel x={170} y={170} w={900} h={640} accent={C.amber} pad={36}>
          <Kicker color={C.amber}>Qué dicen muchos estudios</Kicker>
          <div style={{ position: "absolute", left: 120, top: 120, width: 720, height: 380 }}>
            <svg width={720} height={380} style={{ overflow: "visible" }}>
              <line x1={0} y1={380} x2={720} y2={380} stroke="rgba(200,220,255,0.5)" strokeWidth={2} />
              <line x1={0} y1={380} x2={0} y2={0} stroke="rgba(200,220,255,0.5)" strokeWidth={2} />
              {dots.map((d, i) => {
                const o = prog(f, c.correlation + 10 + i * 2, 8);
                return <circle key={i} cx={d.x * 720} cy={(1 - d.y) * 380} r={9 * o} fill={C.amber} opacity={0.75} />;
              })}
              <line
                x1={0}
                y1={(1 - 0.78) * 380}
                x2={720 * prog(f, c.correlation + 90, 30)}
                y2={(1 - (0.78 - 0.45 * prog(f, c.correlation + 90, 30))) * 380}
                stroke={C.text}
                strokeWidth={4}
                strokeDasharray="12 10"
              />
            </svg>
            <div style={{ position: "absolute", top: 395, width: 720, textAlign: "center", color: C.muted, fontFamily: FONT_BODY, fontSize: 24 }}>
              Uso intenso del celular →
            </div>
            <div
              style={{
                position: "absolute",
                left: -40,
                top: 190,
                transform: "translate(-50%, -50%) rotate(-90deg)",
                color: C.muted,
                fontFamily: FONT_BODY,
                fontSize: 24,
                whiteSpace: "nowrap",
              }}
            >
              Rendimiento académico →
            </div>
          </div>
          <Note style={{ position: "absolute", left: 36, bottom: 24 }}>Datos simulados para ilustrar una correlación negativa.</Note>
        </Panel>
      </Reveal>
      <Reveal at={c.correlation + 120} dx={40} dy={0}>
        <div style={{ position: "absolute", left: 1140, top: 230, width: 680 }}>
          <Title size={56}>
            Correlación <span style={{ color: C.amber }}>≠</span> causalidad
          </Title>
          <Body size={30} color={C.muted} style={{ margin: "18px 0 26px" }}>
            Otros factores pueden explicar parte de la relación:
          </Body>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {[
              { icon: "moon", t: "Sueño" },
              { icon: "flame", t: "Estrés" },
              { icon: "target", t: "Motivación" },
              { icon: "people", t: "Contexto" },
            ].map((it, i) => (
              <Reveal key={it.t} at={c.correlation + 150 + i * 12} dy={16}>
                <Chip icon={it.icon} text={it.t} color={C.amber} size={30} />
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ------------------------- Multitarea ------------------------- */

export const S2Multitask: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  // Atención alterna entre A y B
  const period = 46;
  const local = Math.max(0, f - c.switch - 20);
  const phase = Math.floor(local / period) % 2;
  const within = (local % period) / period;
  const move = interpolate(within, [0.7, 1], [0, 1], { extrapolateLeft: "clamp", easing: Easing.inOut(Easing.cubic) });
  const spotX = phase === 0 ? lerp(560, 1360, move) : lerp(1360, 560, move);
  const partO = inOut(f, c.switch, c.notif, 14, 14);
  // Notificaciones
  const pings = [20, 52, 80, 100].map((d) => c.notif + d);
  let focus = 1;
  for (const p of pings) {
    if (f >= p) focus = Math.max(0.15, focus - 0.32 * prog(f, p, 6));
    focus = Math.min(1, focus + Math.max(0, (f - p - 6) / 600));
  }
  const notifO = inOut(f, c.notif, c.wm, 12, 12);
  const wmO = prog(f, c.wm, 14);
  const items = ["Fórmula", "Dato clave", "Paso 2", "Idea"];
  const intr = [c.wm + 90, c.wm + 125, c.wm + 160];

  return (
    <AbsoluteFill>
      {partO > 0.01 ? (
        <AbsoluteFill style={{ opacity: partO }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
            <Kicker color={C.orange}>Multitarea digital</Kicker>
            <Title size={56} style={{ marginTop: 8 }}>
              El cerebro no hace dos tareas complejas a la vez: <span style={{ color: C.orange }}>alterna</span>
            </Title>
          </div>
          {[
            { x: 300, icon: "book", title: "Tarea A", sub: "Ejercicios de física", color: C.cyan },
            { x: 1100, icon: "chat", title: "Tarea B", sub: "Chat y redes", color: C.orange },
          ].map((tk) => (
            <Panel key={tk.title} x={tk.x} y={330} w={520} h={250} accent={tk.color} pad={34}>
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <IconCircle icon={tk.icon} color={tk.color} size={110} />
                <div>
                  <Title size={46}>{tk.title}</Title>
                  <Body size={28} color={C.muted}>
                    {tk.sub}
                  </Body>
                </div>
              </div>
            </Panel>
          ))}
          <div
            style={{
              position: "absolute",
              left: spotX - 170,
              top: 285,
              width: 340,
              height: 340,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${C.gold}38, transparent 65%)`,
              border: `3px solid ${C.gold}88`,
              boxShadow: `0 0 50px ${C.gold}55`,
            }}
          />
          <div style={{ position: "absolute", left: spotX - 80, top: 255, width: 160, textAlign: "center", fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 24, color: C.gold }}>
            ATENCIÓN
          </div>
          {/* Línea temporal con costos de cambio */}
          <div style={{ position: "absolute", left: 300, top: 640, width: 1320 }}>
            <Body size={24} color={C.muted} style={{ marginBottom: 10 }}>
              Línea de tiempo
            </Body>
            <div style={{ display: "flex", height: 40, borderRadius: 10, overflow: "hidden", background: "rgba(255,255,255,0.05)" }}>
              {Array.from({ length: 12 }).map((_, i) => {
                const segStart = c.switch + 20 + i * (period / 2);
                const o = prog(f, segStart, 8);
                const isGap = i % 2 === 1;
                const task = Math.floor(i / 2) % 2;
                return (
                  <div
                    key={i}
                    style={{
                      flex: isGap ? 0.45 : 1,
                      opacity: o,
                      background: isGap
                        ? `repeating-linear-gradient(45deg, ${C.red}cc 0 8px, ${C.red}44 8px 16px)`
                        : task === 0
                        ? C.cyan
                        : C.orange,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 30, marginTop: 14 }}>
              <Chip text="A" color={C.cyan} size={22} />
              <Chip text="B" color={C.orange} size={22} />
              <Chip text="Costo del cambio" color={C.red} size={22} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 300, top: 820, display: "flex", gap: 22 }}>
            {[
              { icon: "clock", t: "+ tiempo", d: 0 },
              { icon: "x", t: "+ errores", d: 30 },
              { icon: "eye", t: "Atención residual", d: 60 },
            ].map((it) => (
              <Reveal key={it.t} at={c.cost + it.d} dy={20}>
                <Chip icon={it.icon} text={it.t} color={C.red} size={32} />
              </Reveal>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}

      {notifO > 0.01 ? (
        <AbsoluteFill style={{ opacity: notifO }}>
          <div style={{ position: "absolute", left: 200, top: 220 }}>
            <Kicker color={C.orange}>Notificaciones</Kicker>
            <Title size={58} style={{ marginTop: 8, width: 760 }}>
              Interrumpen aunque no las abras
            </Title>
          </div>
          {pings.map((p, i) => {
            const o = inOut(f, p, p + 70, 6, 14);
            const s = 0.6 + 0.4 * prog(f, p, 10, Easing.out(Easing.back(2)));
            const pos = [
              [260, 520],
              [620, 600],
              [380, 700],
              [760, 470],
            ][i];
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: pos[0],
                  top: pos[1],
                  opacity: o,
                  transform: `scale(${s})`,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "16px 24px",
                  borderRadius: 20,
                  background: "rgba(30,40,70,0.92)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
                }}
              >
                <Icon name="bell" size={36} color={C.orange} />
                <Body size={26}>{["Nuevo mensaje", "Te mencionaron", "Video nuevo", "¡12 me gusta!"][i]}</Body>
              </div>
            );
          })}
          <Panel x={1160} y={260} w={560} h={480} accent={C.gold} pad={36}>
            <Kicker color={C.gold}>Concentración</Kicker>
            <div style={{ position: "relative", width: 260, height: 260, margin: "34px auto 0" }}>
              <svg width={260} height={260} viewBox="0 0 260 260">
                <circle cx={130} cy={130} r={110} stroke="rgba(255,255,255,0.1)" strokeWidth={22} fill="none" />
                <circle
                  cx={130}
                  cy={130}
                  r={110}
                  stroke={focus > 0.55 ? C.gold : C.red}
                  strokeWidth={22}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 110 * focus} ${2 * Math.PI * 110}`}
                  transform="rotate(-90 130 130)"
                />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="target" size={90} color={focus > 0.55 ? C.gold : C.red} />
              </div>
            </div>
            <Note style={{ textAlign: "center", marginTop: 20 }}>Esquema cualitativo</Note>
          </Panel>
        </AbsoluteFill>
      ) : null}

      {wmO > 0.01 ? (
        <AbsoluteFill style={{ opacity: wmO }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center" }}>
            <Kicker color={C.cyan}>Memoria de trabajo</Kicker>
            <Title size={56} style={{ marginTop: 8 }}>
              Un espacio mental pequeño
            </Title>
            <Body size={28} color={C.muted} style={{ marginTop: 10 }}>
              Solo unos pocos elementos a la vez
            </Body>
          </div>
          <div
            style={{
              position: "absolute",
              left: 460,
              top: 430,
              width: 1000,
              height: 230,
              borderRadius: 28,
              border: `3px dashed ${C.cyan}88`,
              background: `${C.cyan}0c`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            {items.map((it, i) => {
              const kicked = i < intr.length ? prog(f, intr[i], 26, Easing.in(Easing.quad)) : 0;
              const appear = prog(f, c.wm + 20 + i * 12, 12);
              return (
                <div key={it} style={{ width: 200, height: 150, position: "relative" }}>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 20,
                      background: `linear-gradient(160deg, ${C.cyan}40, ${C.blue}30)`,
                      border: `2px solid ${C.cyan}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONT_HEAD,
                      fontWeight: 700,
                      fontSize: 30,
                      color: C.text,
                      opacity: appear * (1 - kicked),
                      transform: `translateY(${kicked * 320}px) rotate(${kicked * (i % 2 ? 25 : -25)}deg)`,
                    }}
                  >
                    {it}
                  </div>
                  {i < intr.length ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 20,
                        background: `${C.orange}30`,
                        border: `2px solid ${C.orange}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 10,
                        opacity: prog(f, intr[i], 10),
                        transform: `translateY(${(1 - prog(f, intr[i], 14)) * -260}px)`,
                      }}
                    >
                      <Icon name="bell" size={40} color={C.orange} />
                      <Body size={26}>Aviso</Body>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <Reveal at={intr[2] + 20}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 720, textAlign: "center" }}>
              <Body size={32}>
                Cada interrupción <b style={{ color: C.orange }}>ocupa espacio</b> y desplaza lo que estabas pensando.
              </Body>
            </div>
          </Reveal>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------------ Sueño ------------------------------ */

export const S2Sleep: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const panel = prog(f, c.deprived - 10, 30, Easing.inOut(Easing.cubic));
  const cam = orbit([0, 0, 0], lerp(5.3, 5.0, panel), -1.25 + t * 0.03, 0.22, 35, [lerp(-0.1, -0.85, panel), lerp(-0.25, 0, panel)]);
  const replay = prog(f, c.replay, 30) * (1 - 0.4 * panel);
  const clocks = [
    { d: "Lun", h: 23, m: 0 },
    { d: "Mar", h: 1, m: 30 },
    { d: "Mié", h: 23, m: 30 },
    { d: "Jue", h: 2, m: 45 },
    { d: "Vie", h: 0, m: 15 },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 40%, rgba(40,50,120,0.35), transparent 70%)" }} />
      <Stage cam={cam}>
        <Brain3D holo={0.85} hippo={0.6 + 0.4 * replay} activity={0.2} />
        <ReplayFlow intensity={replay} />
        <Dust radius={6} color="#9aa8ff" />
      </Stage>
      <Reveal at={c.sleep} until={c.deprived}>
        <div style={{ position: "absolute", left: 110, top: 150, display: "flex", alignItems: "center", gap: 24 }}>
          <IconCircle icon="moon" color={C.violet} size={100} />
          <div>
            <Kicker color={C.violet}>Mientras duermes</Kicker>
            <Title size={56}>El cerebro sigue trabajando</Title>
          </div>
        </div>
      </Reveal>
      <Reveal at={c.replay + 20} until={c.deprived} dx={40} dy={0}>
        <Panel x={1300} y={420} w={540} accent={C.amber} pad={32}>
          <Kicker color={C.amber}>Consolidación</Kicker>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18 }}>
            <Chip text="Hipocampo" color={C.amber} size={26} />
            <Icon name="arrowRight" size={40} color={C.text} />
            <Chip text="Corteza" color={C.cyan} size={26} />
          </div>
          <Body size={28} style={{ marginTop: 20 }}>
            Se reactiva lo aprendido en el día y los recuerdos se vuelven más estables.
          </Body>
          <Note style={{ marginTop: 12 }}>Las partículas representan la reactivación (simplificación).</Note>
        </Panel>
      </Reveal>
      <Reveal at={c.deprived} dx={50} dy={0}>
        <Panel x={980} y={180} w={840} accent={C.violet} pad={36}>
          <Kicker color={C.violet}>Al día siguiente</Kicker>
          <div style={{ display: "flex", gap: 40, marginTop: 24 }}>
            {[
              { title: "Noche completa", icon: "moon", color: C.teal, a: 0.85, m: 0.82 },
              { title: "Noche corta", icon: "clock", color: C.red, a: 0.45, m: 0.48 },
            ].map((col, k) => (
              <div key={col.title} style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
                  <Icon name={col.icon} size={40} color={col.color} />
                  <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 32, color: col.color }}>{col.title}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                  <Meter label="Atención" value={col.a} at={c.deprived + 20 + k * 12} color={col.color} width={340} />
                  <Meter label="Formar recuerdos nuevos" value={col.m} at={c.deprived + 50 + k * 12} color={col.color} width={340} />
                </div>
              </div>
            ))}
          </div>
          <Note style={{ marginTop: 22 }}>Comparación cualitativa; el efecto varía entre personas.</Note>
        </Panel>
      </Reveal>
      <Reveal at={c.irregular} dy={30}>
        <div style={{ position: "absolute", left: 980, top: 690, width: 840 }}>
          <Body size={26} color={C.muted} style={{ marginBottom: 12 }}>
            Hora de dormir esta semana:
          </Body>
          <div style={{ display: "flex", gap: 16 }}>
            {clocks.map((ck, i) => {
              const o = prog(f, c.irregular + 8 + i * 8, 10);
              const ha = ((ck.h % 12) + ck.m / 60) * 30;
              const ma = ck.m * 6;
              return (
                <div key={ck.d} style={{ opacity: o, textAlign: "center", width: 150 }}>
                  <svg width={90} height={90} viewBox="0 0 90 90">
                    <circle cx={45} cy={45} r={40} fill="rgba(20,30,60,0.8)" stroke={C.violet} strokeWidth={3} />
                    <line x1={45} y1={45} x2={45 + 22 * Math.sin((ha * Math.PI) / 180)} y2={45 - 22 * Math.cos((ha * Math.PI) / 180)} stroke={C.text} strokeWidth={4} strokeLinecap="round" />
                    <line x1={45} y1={45} x2={45 + 32 * Math.sin((ma * Math.PI) / 180)} y2={45 - 32 * Math.cos((ma * Math.PI) / 180)} stroke={C.text} strokeWidth={2.5} strokeLinecap="round" />
                  </svg>
                  <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 22, color: C.text }}>
                    {ck.d} {String(ck.h).padStart(2, "0")}:{String(ck.m).padStart(2, "0")}
                  </div>
                </div>
              );
            })}
          </div>
          <Body size={28} style={{ marginTop: 12 }}>
            Horarios irregulares → <b style={{ color: C.violet }}>reloj biológico desajustado</b>
          </Body>
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ---------------------------- Dopamina ---------------------------- */

const SpikeRow: React.FC<{ label: string; kind: "up" | "same" | "down"; at: number; color: string }> = ({ label, kind, at, color }) => {
  const f = useCurrentFrame();
  const o = prog(f, at, 12);
  const W = 520;
  // Raster de espigas: tasa basal + cambio tras la recompensa (x = 0.55)
  const r = mulberry32(kind === "up" ? 3 : kind === "same" ? 7 : 11);
  const spikes: number[] = [];
  let x = 0;
  while (x < 1) {
    const rate = x > 0.55 && x < 0.72 ? (kind === "up" ? 4.5 : kind === "down" ? 0.05 : 1) : 1;
    x += (0.035 + r() * 0.05) / rate;
    if (x < 1) spikes.push(x);
  }
  const reveal = prog(f, at + 6, 50);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: o, marginBottom: 22 }}>
      <div style={{ width: 300, fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, color: C.text }}>{label}</div>
      <svg width={W} height={70}>
        <line x1={0.55 * W} y1={0} x2={0.55 * W} y2={70} stroke={C.gold} strokeWidth={2} strokeDasharray="5 5" />
        {spikes
          .filter((s) => s < reveal)
          .map((s, i) => (
            <line key={i} x1={s * W} y1={14} x2={s * W} y2={58} stroke={color} strokeWidth={3} strokeLinecap="round" />
          ))}
      </svg>
      <Icon name={kind === "up" ? "arrowUp" : kind === "down" ? "arrowDown" : "minus"} size={44} color={color} />
    </div>
  );
};

export const S2Dopamine: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const cam = orbit([0, 0, 0], 14, t * 0.04, 0.2);
  const delay = interpolate(f, [c.discount + 40, c.discount + 150], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const bigVal = 0.92 / (1 + 4 * delay);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.55 }}>
        <Stage cam={cam}>
          <Network3D count={150} radii={[8, 4.5, 8]} color="#ffb648" pulseColor="#ffe08a" strength={0.35} pulses={30} seed={9} />
        </Stage>
      </AbsoluteFill>

      <Reveal at={c.myths} until={c.rpe}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
          <Kicker color={C.gold}>Dopamina</Kicker>
          <Title size={60} style={{ marginTop: 8 }}>
            Dos ideas demasiado simples
          </Title>
        </div>
        <div style={{ position: "absolute", left: 230, top: 420, display: "flex", gap: 60 }}>
          {[
            { t: "“La molécula del placer”", v: "Simplificación excesiva", at: c.myths + 60 },
            { t: "“Un depósito que se vacía”", v: "Mito", at: c.myths + 110 },
          ].map((m) => (
            <Panel key={m.t} x={0} y={0} w={700} accent={C.red} pad={36} style={{ position: "relative" }}>
              <Title size={44}>
                <Strike at={m.at} color={C.red}>
                  {m.t}
                </Strike>
              </Title>
              <Reveal at={m.at + 12} dy={14}>
                <Body size={30} color={C.red} style={{ marginTop: 14, fontWeight: 700 }}>
                  {m.v}
                </Body>
              </Reveal>
            </Panel>
          ))}
        </div>
      </Reveal>

      <Reveal at={c.rpe} until={c.discount}>
        <Panel x={190} y={170} w={1540} h={640} accent={C.gold} pad={40}>
          <Kicker color={C.gold}>Una función bien estudiada</Kicker>
          <Title size={50} style={{ marginTop: 8 }}>
            Error de predicción de recompensa
          </Title>
          <Body size={30} color={C.muted} style={{ marginTop: 6, marginBottom: 34 }}>
            = lo que obtuviste − lo que esperabas
          </Body>
          <div style={{ display: "flex", gap: 40 }}>
            <div>
              <div style={{ display: "flex", gap: 26, marginLeft: 326, marginBottom: 6 }}>
                <Body size={20} color={C.muted}>
                  actividad de neuronas dopaminérgicas · <span style={{ color: C.gold }}>¦ resultado</span>
                </Body>
              </div>
              <SpikeRow label="Mejor de lo esperado" kind="up" at={c.rpe + 50} color={C.green} />
              <SpikeRow label="Igual a lo esperado" kind="same" at={c.rpe + 90} color={C.muted} />
              <SpikeRow label="Peor de lo esperado" kind="down" at={c.rpe + 130} color={C.red} />
            </div>
          </div>
          <Reveal at={c.learn} dx={30} dy={0} fill>
            <div style={{ position: "absolute", right: 50, top: 300, width: 380 }}>
              <IconCircle icon="bulb" color={C.gold} size={96} />
              <Title size={38} style={{ marginTop: 18 }}>
                Aprender qué vale la pena buscar
              </Title>
            </div>
          </Reveal>
          <Note style={{ position: "absolute", left: 40, bottom: 26 }}>Esquema inspirado en Schultz et al. (1997).</Note>
        </Panel>
      </Reveal>

      <Reveal at={c.discount} until={c.hypothesis}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center" }}>
          <Kicker color={C.gold}>Procrastinación</Kicker>
          <Title size={54} style={{ marginTop: 8 }}>
            Lo inmediato pesa más que lo lejano
          </Title>
        </div>
        <div style={{ position: "absolute", left: 420, top: 300, width: 1080, height: 470 }}>
          <div style={{ position: "absolute", left: 40, right: 40, bottom: 0, height: 3, background: "rgba(200,220,255,0.4)" }} />
          {[
            { x: 120, label: "Un video más", sub: "ahora", v: 0.45, color: C.orange, icon: "play" },
            { x: 640, label: "Aprobar · dominar el tema", sub: delay > 0.5 ? "en semanas" : "más adelante", v: bigVal, color: C.teal, icon: "star" },
          ].map((b) => (
            <div key={b.label} style={{ position: "absolute", left: b.x, bottom: -110, width: 300, textAlign: "center" }}>
              <div
                style={{
                  height: 440 * b.v * prog(f, c.discount + 10, 25),
                  borderRadius: "16px 16px 0 0",
                  background: `linear-gradient(180deg, ${b.color}, ${b.color}55)`,
                  boxShadow: `0 0 30px ${b.color}55`,
                  margin: "0 50px",
                }}
              />
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 14 }}>
                <Icon name={b.icon} size={34} color={b.color} />
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 28, color: C.text }}>{b.label}</div>
              </div>
              <Body size={24} color={C.muted}>
                {b.sub}
              </Body>
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, top: 0, color: C.muted, fontFamily: FONT_BODY, fontSize: 24 }}>Valor que percibimos</div>
        </div>
        <Note style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}>
          Descuento temporal: cuanto más lejos está una recompensa, menos valor parece tener (ilustrativo).
        </Note>
      </Reveal>

      <Reveal at={c.hypothesis} dy={30}>
        <Panel x={360} y={250} w={1200} accent={C.magenta} pad={44}>
          <TagBadge type="hipotesis" note="Investigación en curso" />
          <Title size={50} style={{ marginTop: 26 }}>
            ¿El exceso de estímulos cambia la sensibilidad del sistema de recompensa?
          </Title>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30 }}>
            <div style={{ flex: 1, height: 14, borderRadius: 10, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div
                style={{
                  width: "40%",
                  height: "100%",
                  borderRadius: 10,
                  background: `linear-gradient(90deg, transparent, ${C.magenta}, transparent)`,
                  transform: `translateX(${((f * 2.2) % 400) - 100}%)`,
                }}
              />
            </div>
            <Body size={26} color={C.magenta}>
              Aún sin conclusión firme
            </Body>
          </div>
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ----------------------------- Estrés ----------------------------- */

export const S2Stress: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const cam = orbit([0, 0, 0], 4.6, -1.4 + t * 0.015, 0.18, 35, [-0.7, -0.05]);
  const chronic = prog(f, c.chronic, 50);
  const cortisol = interpolate(f, [c.acute, c.acute + 30, c.acute + 70, c.chronic, c.chronic + 40], [0, 0.8, 0.25, 0.25, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const P = (p: [number, number, number]) => project(p, cam);
  const [hx, hy] = P([-0.3, -0.25, 0.0]);
  const [px, py] = P([-0.3, 0.2, 0.72]);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Brain3D activity={0.3 * (1 - chronic)} stress={chronic} dim={chronic * 0.25} holo={0.0} />
        <Cloud intensity={cortisol} color="#ff8a3d" count={160} />
        <Dust radius={6} />
      </Stage>
      <Reveal at={c.intro} until={c.acute + 6}>
        <div style={{ position: "absolute", left: 1000, top: 300, width: 800 }}>
          <Kicker color={C.orange}>Estrés crónico y sedentarismo</Kicker>
          <Title size={58} style={{ marginTop: 8 }}>
            Cuando el cuerpo no recupera el equilibrio
          </Title>
        </div>
      </Reveal>
      <Reveal at={c.acute} dx={40} dy={0}>
        <Panel x={1000} y={170} w={820} h={540} accent={C.orange} pad={34}>
          <Kicker color={C.orange}>Nivel de cortisol en el tiempo</Kicker>
          <LineChart
            x={70}
            y={110}
            w={680}
            h={300}
            at={c.acute + 4}
            yLabel="Cortisol"
            xLabel="Días / semanas"
            series={[
              {
                points: sample((x) => 0.2 + 0.55 * Math.exp(-(((x - 0.18) / 0.06) ** 2)) * (x < 0.18 ? 1 : 1) + (x > 0.18 ? 0 : 0)),
                color: C.green,
                at: c.acute + 10,
                dur: 50,
                label: "Estrés breve",
                labelAt: 22,
              },
              {
                points: sample((x) => (x < 0.45 ? 0.2 : 0.2 + 0.52 * (1 - Math.exp(-(x - 0.45) * 14)) + 0.04 * Math.sin(x * 60))),
                color: C.red,
                at: c.chronic + 6,
                dur: 60,
                label: "Crónico",
                labelAt: 70,
              },
            ]}
          />
          <Note style={{ position: "absolute", left: 34, bottom: 24 }}>Curvas ilustrativas.</Note>
        </Panel>
      </Reveal>
      <Callout x={hx} y={hy} tx={hx - 120} ty={hy + 170} at={c.chronic + 50} color={C.red} title="Hipocampo" align="right" />
      <Callout x={px} y={py} tx={Math.min(px, 940)} ty={190} at={c.chronic + 70} color={C.red} title="Corteza prefrontal" align="right" />
      <Reveal at={c.sedentary} dy={30}>
        <div style={{ position: "absolute", left: 1000, top: 740, display: "flex", gap: 18 }}>
          {[
            { icon: "sofa", t: "Sedentarismo" },
            { icon: "clock", t: "Sin pausas" },
            { icon: "bed", t: "Poco descanso" },
          ].map((it, i) => (
            <Reveal key={it.t} at={c.sedentary + i * 14} dy={16}>
              <Chip icon={it.icon} text={it.t} color={C.red} size={28} />
            </Reveal>
          ))}
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
