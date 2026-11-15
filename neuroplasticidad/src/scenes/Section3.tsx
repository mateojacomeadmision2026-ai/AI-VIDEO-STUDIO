import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { inOut, lerp, prog } from "../anim";
import { LineChart, sample } from "../components/charts";
import { Icon } from "../components/Icons";
import { Body, Chip, IconCircle, Kicker, Meter, Note, Panel, Reveal, Strike, Title } from "../components/ui";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Cloud } from "../three/Flows";
import { Dust, orbit, Stage } from "../three/Stage";
import { useCues } from "../timeline";

/* ----------------------- Sueño y ejercicio ----------------------- */

const SleepRange: React.FC<{ label: string; from: number; to: number; at: number; color: string }> = ({ label, from, to, at, color }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 30);
  const W = 640;
  const x = (h: number) => (h / 12) * W;
  return (
    <div style={{ marginBottom: 34 }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 28, color: C.text, marginBottom: 12 }}>{label}</div>
      <div style={{ position: "relative", width: W, height: 44 }}>
        <div style={{ position: "absolute", inset: "16px 0", borderRadius: 8, background: "rgba(255,255,255,0.08)" }} />
        <div
          style={{
            position: "absolute",
            left: x(from),
            width: (x(to) - x(from)) * p,
            top: 4,
            height: 36,
            borderRadius: 10,
            background: `linear-gradient(90deg, ${color}aa, ${color})`,
            boxShadow: `0 0 20px ${color}88`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: x(to) + 14,
            top: 2,
            fontFamily: FONT_HEAD,
            fontWeight: 700,
            fontSize: 32,
            color,
            whiteSpace: "nowrap",
            opacity: prog(f, at + 20, 12),
          }}
        >
          {from}–{to} h
        </div>
      </div>
    </div>
  );
};

export const S3SleepExercise: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const cam = orbit([0, 0, 0], 4.9, 0.7 + t * 0.05, 0.2, 35, [0.9, -0.02]);
  const ex = prog(f, c.exercise, 40);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Brain3D activity={0.45 + 0.5 * ex} holo={0} />
        <Cloud intensity={ex * 0.9} color="#ff5a64" count={150} radius={[0.9, 1.35]} speed={2.2} size={0.05} />
        <Cloud intensity={prog(f, c.exercise + 60, 40)} color="#4be38f" count={120} surface seed={8} size={0.07} />
        <Dust radius={6} />
      </Stage>

      <Reveal at={c.good} until={c.sleep}>
        <div style={{ position: "absolute", left: 120, top: 330, width: 820 }}>
          <Kicker color={C.teal}>La buena noticia</Kicker>
          <Title size={72} style={{ marginTop: 10 }}>
            Muchos factores <span style={{ color: C.teal }}>dependen de ti</span>
          </Title>
        </div>
      </Reveal>

      <Reveal at={c.sleep} until={c.exercise} dx={-40} dy={0}>
        <Panel x={100} y={170} w={900} accent={C.violet} pad={40}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26 }}>
            <IconCircle icon="moon" color={C.violet} size={84} />
            <div>
              <Kicker color={C.violet}>1 · Sueño suficiente</Kicker>
              <Title size={44}>Horas recomendadas por noche</Title>
            </div>
          </div>
          <SleepRange label="Adolescentes (13–18 años)" from={8} to={10} at={c.sleep + 30} color={C.violet} />
          <SleepRange label="Adultos" from={7} to={9} at={c.sleep + 70} color={C.cyan} />
          <div style={{ display: "flex", justifyContent: "space-between", width: 640, color: C.muted, fontFamily: FONT_BODY, fontSize: 20 }}>
            {[0, 3, 6, 9, 12].map((h) => (
              <span key={h}>{h} h</span>
            ))}
          </div>
          <Reveal at={c.sleepPart} dy={20}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 34, flexWrap: "wrap" }}>
              {["Estudiar", "Dormir", "Consolidar", "Recordar"].map((s, i) => (
                <React.Fragment key={s}>
                  <Reveal at={c.sleepPart + i * 16} dy={10}>
                    <Chip text={s} color={i === 1 ? C.violet : C.teal} size={26} />
                  </Reveal>
                  {i < 3 ? <Icon name="arrowRight" size={30} color={C.muted} /> : null}
                </React.Fragment>
              ))}
            </div>
          </Reveal>
        </Panel>
      </Reveal>

      <Reveal at={c.exercise} dx={-40} dy={0}>
        <Panel x={100} y={170} w={880} accent={C.teal} pad={40}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26 }}>
            <IconCircle icon="run" color={C.teal} size={84} />
            <div>
              <Kicker color={C.teal}>2 · Ejercicio físico</Kicker>
              <Title size={44}>Qué se asocia en el cerebro</Title>
            </div>
          </div>
          <Reveal at={c.exercise + 30} dy={16}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 20 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: C.red, boxShadow: `0 0 16px ${C.red}` }} />
              <Body size={30}>
                <b>↑ Flujo sanguíneo</b> cerebral
              </Body>
            </div>
          </Reveal>
          <Reveal at={c.exercise + 70} dy={16}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: C.green, boxShadow: `0 0 16px ${C.green}` }} />
              <Body size={30}>
                <b>↑ BDNF</b>: factor neurotrófico derivado del cerebro
              </Body>
            </div>
            <Body size={24} color={C.muted} style={{ marginLeft: 40, marginTop: 6 }}>
              Proteína que favorece la plasticidad sináptica
            </Body>
          </Reveal>
          <Reveal at={c.acute} dy={20}>
            <div style={{ display: "flex", gap: 20, marginTop: 34 }}>
              {[
                { icon: "bolt", title: "Una sesión breve", sub: "Atención ↑ durante un rato" },
                { icon: "calendar", title: "Práctica regular", sub: "Mejores funciones ejecutivas" },
              ].map((it, i) => (
                <Reveal key={it.title} at={c.acute + i * 40} dy={14}>
                  <div
                    style={{
                      width: 380,
                      padding: "20px 22px",
                      borderRadius: 18,
                      background: `${C.teal}12`,
                      border: `1.5px solid ${C.teal}55`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Icon name={it.icon} size={36} color={C.teal} />
                      <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 30 }}>{it.title}</div>
                    </div>
                    <Body size={26} color={C.muted} style={{ marginTop: 6 }}>
                      {it.sub}
                    </Body>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </Panel>
      </Reveal>
      <Reveal at={c.exercise + 40}>
        <Note style={{ position: "absolute", right: 120, top: 860, textAlign: "right" }}>
          Partículas rojas: flujo sanguíneo · verdes: BDNF (representación simplificada)
        </Note>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ----------------------- Técnicas de estudio ----------------------- */

export const S3Study: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const flip = prog(f, c.retrieval + 80, 20, Easing.inOut(Easing.cubic));
  const part1 = inOut(f, 0, c.spaced, 1, 14);
  const attempts = [c.strength + 10, c.strength + 40, c.strength + 70];
  const thick = attempts.reduce((w, a) => w + 4 * prog(f, a, 12), 3);
  const reviews = [0.14, 0.32, 0.56, 0.86];
  const spacedCurve = sample((x) => {
    let last = 0;
    let k = 0;
    for (let i = 0; i < reviews.length; i++) if (x >= reviews[i]) {
      last = reviews[i];
      k = i + 1;
    }
    if (x < reviews[0]) return 0.95 * Math.exp(-x * 10);
    return 0.95 * Math.exp(-(x - last) * (10 / (1 + k * 1.6)));
  }, 220);
  const cramCurve = sample((x) => (x < 0.1 ? 0.15 + 8 * x : 0.95 * Math.exp(-(x - 0.1) * 6.5)), 120);

  return (
    <AbsoluteFill>
      {part1 > 0.01 ? (
        <AbsoluteFill style={{ opacity: part1 }}>
          <Reveal at={c.reread}>
            <Panel x={110} y={170} w={780} h={560} accent={C.amber} pad={40}>
              <Kicker color={C.amber}>3 · Cómo estudias</Kicker>
              <Title size={46} style={{ marginTop: 8 }}>
                Releer y subrayar
              </Title>
              <div style={{ display: "flex", gap: 16, margin: "24px 0 34px" }}>
                <IconCircle icon="book" color={C.amber} size={80} />
                <IconCircle icon="pencil" color={C.amber} size={80} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
                <Meter label="Sensación de dominio" value={0.85} at={c.reread + 40} color={C.amber} width={680} />
                <Meter label="Aprendizaje duradero" value={0.32} at={c.reread + 70} color={C.red} width={680} />
              </div>
              <Note style={{ marginTop: 24 }}>Comparación cualitativa (Dunlosky et al., 2013).</Note>
            </Panel>
          </Reveal>
          <Reveal at={c.retrieval} dx={40} dy={0}>
            <Panel x={1000} y={170} w={820} h={560} accent={C.teal} pad={40}>
              <Kicker color={C.teal}>Recuperación activa</Kicker>
              <Title size={46} style={{ marginTop: 8 }}>
                Intentar recordar sin mirar
              </Title>
              <div style={{ perspective: 1200, marginTop: 26 }}>
                <div
                  style={{
                    width: 560,
                    height: 170,
                    position: "relative",
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${flip * 180}deg)`,
                  }}
                >
                  {[
                    { text: "¿Qué es la potenciación a largo plazo?", color: C.teal, back: false },
                    { text: "El fortalecimiento duradero de una sinapsis por la actividad repetida.", color: C.green, back: true },
                  ].map((side) => (
                    <div
                      key={side.text}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 18,
                        padding: "22px 26px",
                        boxSizing: "border-box",
                        background: `linear-gradient(160deg, ${side.color}30, rgba(10,20,40,0.9))`,
                        border: `2px solid ${side.color}`,
                        backfaceVisibility: "hidden",
                        transform: side.back ? "rotateY(180deg)" : undefined,
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                      }}
                    >
                      <Icon name={side.back ? "check" : "question"} size={46} color={side.color} />
                      <Body size={28}>{side.text}</Body>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 30, flexWrap: "wrap" }}>
                {[
                  { icon: "question", t: "Hazte preguntas" },
                  { icon: "chat", t: "Explica con tus palabras" },
                  { icon: "pencil", t: "Resuelve ejercicios" },
                ].map((it, i) => (
                  <Reveal key={it.t} at={c.retrieval + 110 + i * 16} dy={14}>
                    <Chip icon={it.icon} text={it.t} color={C.teal} size={24} />
                  </Reveal>
                ))}
              </div>
            </Panel>
          </Reveal>
          <Reveal at={c.strength} dy={30}>
            <div style={{ position: "absolute", left: 110, top: 760, width: 1710, display: "flex", alignItems: "center", gap: 40 }}>
              <svg width={620} height={110}>
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={40 + i * 180} cy={55} r={22} fill={C.teal} opacity={0.9} />
                ))}
                {[0, 1, 2].map((i) => (
                  <line
                    key={i}
                    x1={62 + i * 180}
                    y1={55}
                    x2={198 + i * 180}
                    y2={55}
                    stroke={C.green}
                    strokeWidth={thick}
                    strokeLinecap="round"
                    style={{ filter: `drop-shadow(0 0 ${thick}px ${C.green})` }}
                  />
                ))}
              </svg>
              <div style={{ display: "flex", gap: 16 }}>
                {attempts.map((a, i) => (
                  <div key={i} style={{ opacity: prog(f, a, 10) }}>
                    <Chip text={`Intento ${i + 1}`} color={C.green} size={24} />
                  </div>
                ))}
              </div>
              <Body size={28} style={{ opacity: prog(f, attempts[2] + 10, 12) }}>
                → acceso más fácil
              </Body>
            </div>
          </Reveal>
        </AbsoluteFill>
      ) : null}

      <Reveal at={c.spaced}>
        <Panel x={110} y={160} w={1710} h={660} accent={C.cyan} pad={40}>
          <Kicker color={C.cyan}>Repetición espaciada</Kicker>
          <Title size={46} style={{ marginTop: 8 }}>
            Repasar en varios días, con intervalos crecientes
          </Title>
          <LineChart
            x={120}
            y={190}
            w={1050}
            h={330}
            at={c.spaced + 6}
            yLabel="Cuánto recuerdas"
            xTicks={[
              { at: 0.0, label: "Día 1" },
              { at: 0.14, label: "Día 2" },
              { at: 0.32, label: "Día 4" },
              { at: 0.56, label: "Día 9" },
              { at: 0.86, label: "Día 20" },
            ]}
            series={[
              { points: cramCurve, color: C.red, at: c.spaced + 20, dur: 50, label: "Todo en una noche", labelAt: 30 },
              { points: spacedCurve, color: C.cyan, at: c.spaced + 50, dur: 110, label: "Repaso espaciado", labelAt: 200 },
            ]}
          >
            {reviews.map((r, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: r * 1050 - 16,
                  top: -38,
                  opacity: prog(f, c.spaced + 50 + r * 110, 8),
                }}
              >
                <Icon name="repeat" size={32} color={C.cyan} />
              </div>
            ))}
          </LineChart>
          <div style={{ position: "absolute", right: 60, top: 250, width: 230 }}>
            <Body size={24} color={C.muted}>
              <Icon name="repeat" size={26} color={C.cyan} /> = repaso
            </Body>
          </div>
          <Note style={{ position: "absolute", left: 40, bottom: 26 }}>Curvas ilustrativas del olvido y del repaso (Cepeda et al., 2006).</Note>
        </Panel>
      </Reveal>
      <Reveal at={c.best} dy={30}>
        <div style={{ position: "absolute", right: 130, top: 600, display: "flex", alignItems: "center", gap: 18 }}>
          <IconCircle icon="star" color={C.gold} size={86} />
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 34, color: C.gold, width: 360 }}>
            Entre las técnicas con más respaldo
          </div>
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ----------------- Atención, alimentación y estrés ----------------- */

const Donut: React.FC<{ value: number; label: string; color: string; at: number; big: string }> = ({ value, label, color, at, big }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, 40);
  const R = 90;
  const L = 2 * Math.PI * R;
  return (
    <div style={{ textAlign: "center", width: 280 }}>
      <div style={{ position: "relative", width: 230, height: 230, margin: "0 auto" }}>
        <svg width={230} height={230}>
          <circle cx={115} cy={115} r={R} stroke="rgba(255,255,255,0.1)" strokeWidth={28} fill="none" />
          <circle
            cx={115}
            cy={115}
            r={R}
            stroke={color}
            strokeWidth={28}
            fill="none"
            strokeDasharray={`${L * value * p} ${L}`}
            transform="rotate(-90 115 115)"
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_HEAD,
            fontWeight: 700,
            fontSize: 48,
            color,
          }}
        >
          {big}
        </div>
      </div>
      <Body size={26} style={{ marginTop: 10 }}>
        {label}
      </Body>
    </div>
  );
};

export const S3Focus: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const p1 = inOut(f, c.focus, c.food, 14, 14);
  const timer = prog(f, c.focus + 20, 160, Easing.inOut(Easing.quad));
  const phoneMove = prog(f, c.focus + 90, 40, Easing.inOut(Easing.cubic));
  const breath = 0.5 + 0.5 * Math.sin(((f - c.stress) / 30) * 1.2);
  const mins = Math.round(lerp(0, 50, timer));
  return (
    <AbsoluteFill>
      {p1 > 0.01 ? (
        <AbsoluteFill style={{ opacity: p1 }}>
          <div style={{ position: "absolute", left: 120, top: 170 }}>
            <Kicker color={C.teal}>4 · Protege tu atención</Kicker>
            <Title size={56} style={{ marginTop: 8 }}>
              Bloques de concentración
            </Title>
          </div>
          <div style={{ position: "absolute", left: 160, top: 400, width: 380, height: 380 }}>
            <svg width={380} height={380}>
              <circle cx={190} cy={190} r={160} stroke="rgba(255,255,255,0.08)" strokeWidth={26} fill="none" />
              <circle
                cx={190}
                cy={190}
                r={160}
                stroke={C.teal}
                strokeWidth={26}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 160 * timer} ${2 * Math.PI * 160}`}
                transform="rotate(-90 190 190)"
                style={{ filter: `drop-shadow(0 0 12px ${C.teal})` }}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 96, color: C.text }}>{mins}</div>
              <Body size={28} color={C.muted}>
                minutos
              </Body>
            </div>
          </div>
          <Body size={30} style={{ position: "absolute", left: 140, top: 800, width: 440, textAlign: "center" }}>
            Por ejemplo, <b style={{ color: C.teal }}>25–50 min</b>
          </Body>
          {/* celular a otra habitación */}
          <div style={{ position: "absolute", left: 700, top: 430, width: 560, height: 300 }}>
            <div style={{ position: "absolute", right: 0, top: 10, textAlign: "center" }}>
              <IconCircle icon="door" color={C.muted} size={150} />
              <Body size={24} color={C.muted} style={{ marginTop: 10 }}>
                Otra habitación
              </Body>
            </div>
            <div
              style={{
                position: "absolute",
                left: lerp(0, 380, phoneMove),
                top: lerp(40, 50, phoneMove),
                opacity: 1 - 0.85 * prog(f, c.focus + 125, 12),
                transform: `scale(${1 - 0.4 * phoneMove})`,
              }}
            >
              <Icon name="phone" size={130} color={C.orange} />
            </div>
          </div>
          <Reveal at={c.focus + 140} dy={20}>
            <div style={{ position: "absolute", left: 720, top: 780 }}>
              <Chip icon="bellOff" text="Modo no molestar" color={C.teal} size={28} />
            </div>
          </Reveal>
          <Reveal at={c.break} dx={40} dy={0}>
            <Panel x={1330} y={330} w={500} accent={C.green} pad={34}>
              <Kicker color={C.green}>Después: descanso real</Kicker>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 22 }}>
                {[
                  { icon: "run", t: "Camina" },
                  { icon: "stretch", t: "Estírate" },
                  { icon: "far", t: "Mira a lo lejos" },
                ].map((it, i) => (
                  <Reveal key={it.t} at={c.break + 10 + i * 12} dx={20} dy={0}>
                    <Chip icon={it.icon} text={it.t} color={C.green} size={28} />
                  </Reveal>
                ))}
                <Reveal at={c.break + 55} dx={20} dy={0}>
                  <Body size={28}>
                    <Strike at={c.break + 70}>Entrar a redes</Strike>
                  </Body>
                </Reveal>
              </div>
            </Panel>
          </Reveal>
        </AbsoluteFill>
      ) : null}

      <Reveal at={c.food} until={c.stress}>
        <div style={{ position: "absolute", left: 120, top: 170 }}>
          <Kicker color={C.teal}>5 · Alimentación</Kicker>
          <Title size={56} style={{ marginTop: 8 }}>
            Un órgano pequeño con mucha demanda
          </Title>
        </div>
        <div style={{ position: "absolute", left: 160, top: 400, display: "flex", gap: 80 }}>
          <Donut value={0.02} big="≈2 %" label="del peso corporal" color={C.muted} at={c.food + 30} />
          <Donut value={0.2} big="≈20 %" label="de la energía en reposo" color={C.amber} at={c.food + 60} />
        </div>
        <Reveal at={c.food + 150} dx={40} dy={0}>
          <div style={{ position: "absolute", left: 1000, top: 420, display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              { icon: "apple", t: "Dieta equilibrada" },
              { icon: "drop", t: "Buena hidratación" },
              { icon: "clock", t: "Comidas regulares" },
            ].map((it, i) => (
              <Reveal key={it.t} at={c.food + 150 + i * 18} dx={20} dy={0}>
                <Chip icon={it.icon} text={it.t} color={C.teal} size={34} />
              </Reveal>
            ))}
          </div>
        </Reveal>
      </Reveal>

      <Reveal at={c.stress}>
        <div style={{ position: "absolute", left: 120, top: 170 }}>
          <Kicker color={C.teal}>6 · Regula el estrés y mantén horarios</Kicker>
          <Title size={56} style={{ marginTop: 8 }}>
            Pequeñas prácticas que dan estabilidad
          </Title>
        </div>
        <div style={{ position: "absolute", left: 120, top: 420, display: "flex", gap: 34 }}>
          {[
            { icon: "wind", t: "Respirar lento", color: C.cyan },
            { icon: "people", t: "Tiempo con amigos", color: C.violet },
            { icon: "tree", t: "Aire libre", color: C.green },
            { icon: "clock", t: "Horarios parecidos", color: C.amber },
          ].map((it, i) => (
            <Reveal key={it.t} at={c.stress + 20 + i * 30} dy={30}>
              <div
                style={{
                  width: 390,
                  height: 330,
                  borderRadius: 26,
                  background: `linear-gradient(170deg, ${it.color}22, rgba(8,14,32,0.85))`,
                  border: `1.5px solid ${it.color}66`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 24,
                }}
              >
                <div style={{ transform: i === 0 ? `scale(${0.85 + 0.3 * breath})` : undefined }}>
                  <IconCircle icon={it.icon} color={it.color} size={140} />
                </div>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 34, color: C.text, textAlign: "center" }}>{it.t}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </AbsoluteFill>
  );
};
