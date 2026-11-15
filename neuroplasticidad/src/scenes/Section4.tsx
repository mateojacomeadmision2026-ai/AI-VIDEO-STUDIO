import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, prog } from "../anim";
import { LineChart, sample } from "../components/charts";
import { Icon } from "../components/Icons";
import { Body, IconCircle, Kicker, Meter, Note, Panel, Reveal, Title } from "../components/ui";
import { C, FONT_HEAD } from "../theme";
import { Circuit3D } from "../three/Circuit3D";
import { Network3D } from "../three/Network3D";
import { Dust, orbit, Stage } from "../three/Stage";
import { mulberry32 } from "../three/random";
import { useCues } from "../timeline";

/* -------------------- Inmediato · semanas · meses -------------------- */

export const S4Change: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const cam = orbit([0, 0, 0], 15, t * 0.03, 0.2);
  const lallyP = prog(f, c.lally + 20, 60, Easing.inOut(Easing.cubic));
  const mythP = prog(f, c.myth + 10, 14, Easing.out(Easing.back(2)));
  const col = (i: number) => ({
    x: 110 + i * 580,
    active: i === 0 ? prog(f, c.now, 14) : i === 1 ? prog(f, c.weeks, 14) : 0,
  });
  // Escala logarítmica suave para el rango de Lally et al.
  const W = 1000;
  const sx = (d: number) => (Math.log(d) / Math.log(300)) * W;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.45 }}>
        <Stage cam={cam}>
          <Network3D count={140} radii={[9, 4.5, 9]} color="#a487ff" pulseColor="#d9ccff" strength={0.3} pulses={25} seed={21} />
        </Stage>
      </AbsoluteFill>

      <AbsoluteFill style={{ opacity: 1 - prog(f, c.lally - 6, 16) }}>
      <Reveal at={c.q}>
        <div style={{ position: "absolute", left: 110, top: 150 }}>
          <Kicker color={C.violet}>Lo inmediato y lo que toma tiempo</Kicker>
        </div>
        {[
          { title: "Inmediato", sub: "horas o días", icon: "bolt", color: C.amber },
          { title: "Semanas", sub: "de práctica", icon: "calendar", color: C.teal },
          { title: "Meses", sub: "de práctica sostenida", icon: "repeat", color: C.violet },
        ].map((h, i) => {
          const cc = col(i);
          return (
            <Reveal key={h.title} at={c.q + 20 + i * 18} dy={20}>
              <div
                style={{
                  position: "absolute",
                  left: cc.x,
                  top: 210,
                  width: 540,
                  height: 600,
                  borderRadius: 24,
                  background: `linear-gradient(170deg, ${h.color}${cc.active > 0.5 ? "26" : "10"}, rgba(6,12,30,0.8))`,
                  border: `1.5px solid ${h.color}${cc.active > 0.5 ? "aa" : "44"}`,
                  padding: 30,
                  boxSizing: "border-box",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <IconCircle icon={h.icon} color={h.color} size={70} />
                  <div>
                    <Title size={40}>{h.title}</Title>
                    <Body size={22} color={C.muted}>
                      {h.sub}
                    </Body>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </Reveal>

      {/* Columna 1 */}
      <div style={{ position: "absolute", left: 140, top: 340, width: 480, display: "flex", flexDirection: "column", gap: 20 }}>
        {[
          { icon: "moon", t: "Dormir bien", r: "Atención ↑ al día siguiente", d: 30 },
          { icon: "run", t: "Una sesión de ejercicio", r: "Ánimo y atención ↑", d: 90 },
          { icon: "bellOff", t: "Estudiar sin interrupciones", r: "Rinde más desde la 1.ª sesión", d: 190 },
        ].map((it) => (
          <Reveal key={it.t} at={c.now + it.d} dy={20}>
            <div style={{ padding: "16px 18px", borderRadius: 16, background: "rgba(255,255,255,0.05)", border: `1px solid ${C.amber}44` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Icon name={it.icon} size={34} color={C.amber} />
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 28 }}>{it.t}</div>
              </div>
              <Body size={24} color={C.muted} style={{ marginTop: 4, marginLeft: 46 }}>
                {it.r}
              </Body>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Columna 2: automatización */}
      <Reveal at={c.weeks}>
        <LineChart
          x={760}
          y={380}
          w={430}
          h={240}
          at={c.weeks + 6}
          yLabel="Automatización"
          xLabel="Días de repetición"
          series={[{ points: sample((x) => 0.08 + 0.82 * (1 - Math.exp(-x * 4))), color: C.teal, at: c.weeks + 10, dur: 60 }]}
        />
        <Note style={{ position: "absolute", left: 720, top: 700, width: 500 }}>Patrón típico: sube rápido y luego se estabiliza.</Note>
      </Reveal>

      {/* Columna 3: avance */}
      <Reveal at={c.weeks + 40}>
        <div style={{ position: "absolute", left: 1290, top: 420, width: 480, textAlign: "center" }}>
          <Icon name="arrowRight" size={70} color={C.violet} />
          <Body size={28} color={C.muted}>
            Lo vemos a continuación
          </Body>
        </div>
      </Reveal>

      </AbsoluteFill>

      {/* Lally et al. */}
      <Reveal at={c.lally} dy={40}>
        <Panel x={160} y={250} w={1600} h={520} accent={C.teal} pad={44}>
          <Kicker color={C.teal}>¿Cuánto tarda en formarse un hábito?</Kicker>
          <Title size={46} style={{ marginTop: 8 }}>
            Mucha variación entre personas y hábitos
          </Title>
          <div style={{ position: "relative", marginTop: 90, marginLeft: 220, width: W, height: 140 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 40, height: 4, background: "rgba(255,255,255,0.15)" }} />
            <div
              style={{
                position: "absolute",
                left: sx(18),
                width: (sx(254) - sx(18)) * lallyP,
                top: 28,
                height: 28,
                borderRadius: 16,
                background: `linear-gradient(90deg, ${C.teal}55, ${C.teal}, ${C.teal}55)`,
                boxShadow: `0 0 24px ${C.teal}66`,
              }}
            />
            {[
              { d: 18, label: "18 días", sub: "mínimo" },
              { d: 66, label: "≈66 días", sub: "mediana" },
              { d: 254, label: "254 días", sub: "máximo observado" },
            ].map((m, i) => (
              <div key={m.d} style={{ position: "absolute", left: sx(m.d) - 90, top: 0, width: 180, textAlign: "center", opacity: prog(f, c.lally + 30 + i * 25, 12) }}>
                <div style={{ width: 22, height: 22, borderRadius: "50%", background: i === 1 ? C.gold : C.text, margin: "31px auto 0", boxShadow: `0 0 14px ${i === 1 ? C.gold : C.text}` }} />
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 32, color: i === 1 ? C.gold : C.text, marginTop: 14 }}>{m.label}</div>
                <Body size={22} color={C.muted}>
                  {m.sub}
                </Body>
              </div>
            ))}
          </div>
          <Note style={{ position: "absolute", left: 44, bottom: 30 }}>Lally et al. (2010), 96 participantes; escala logarítmica.</Note>
        </Panel>
      </Reveal>

      {mythP > 0.01 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(3,7,20,${0.6 * mythP})` }}>
          <div style={{ position: "relative", transform: `scale(${0.6 + 0.4 * mythP}) rotate(-6deg)`, opacity: mythP }}>
            <div
              style={{
                padding: "30px 70px",
                borderRadius: 26,
                border: `8px solid ${C.red}`,
                color: C.red,
                fontFamily: FONT_HEAD,
                fontWeight: 700,
                fontSize: 120,
                textAlign: "center",
                lineHeight: 1,
                background: "rgba(40,6,12,0.7)",
              }}
            >
              MITO
              <div style={{ fontSize: 44, color: C.text, marginTop: 14 }}>“El cerebro se reinicia en 21 días”</div>
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/* ------------------------ Circuitos eficientes ------------------------ */

export const S4Circuits: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const practice = interpolate(f, [c.months + 20, c.months + 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const shrink = prog(f, c.juggling - 10, 40, Easing.inOut(Easing.cubic));
  const cam = orbit([5.5, 0, 0], lerp(19, 20, shrink), 0.12 + f * 0.0004, 0.18, 35, [0, lerp(0.6, 2.6, shrink)]);
  const stage = practice < 0.33 ? "Al principio" : practice < 0.75 ? "Semanas" : "Meses";
  const r = mulberry32(12);
  const people = Array.from({ length: 12 }, () => ({ k: 1.5 + r() * 9, a: 0.45 + r() * 0.5, d: r() * 0.25 }));
  const vary = prog(f, c.vary, 14);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Circuit3D practice={practice} />
        <Dust radius={12} center={[5.5, 0, 0]} />
      </Stage>

      <Reveal at={c.months} until={c.juggling + 4}>
        <div style={{ position: "absolute", left: 110, top: 140 }}>
          <Kicker color={C.violet}>Meses de práctica</Kicker>
          <Title size={54} style={{ marginTop: 8 }}>
            Circuitos más eficientes
          </Title>
        </div>
        <div style={{ position: "absolute", left: 110, top: 700, display: "flex", gap: 60, alignItems: "flex-end" }}>
          <div>
            <Body size={24} color={C.muted}>
              Etapa
            </Body>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 44, color: C.violet, width: 300 }}>{stage}</div>
          </div>
          <Meter label="Coordinación de la señal" value={0.2 + 0.75 * practice} at={c.months} dur={1} color={C.cyan} width={460} />
          <Meter label="Esfuerzo necesario" value={0.9 - 0.6 * practice} at={c.months} dur={1} color={C.amber} width={460} />
        </div>
      </Reveal>

      <Reveal at={c.juggling} until={c.domains + 4} dy={30}>
        <Panel x={160} y={480} w={1600} h={330} accent={C.violet} pad={36}>
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <div style={{ width: 230, height: 230, position: "relative" }}>
              <svg width={230} height={230} style={{ position: "absolute" }}>
                <path d="M30 200 q20 18 40 0" stroke={C.text} strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d="M160 200 q20 18 40 0" stroke={C.text} strokeWidth={5} fill="none" strokeLinecap="round" />
              </svg>
              {[0, 1, 2].map((i) => {
                const ph = (f / 45 + i / 3) % 1;
                // Cascada: arco alto de izquierda a derecha y arco bajo de vuelta
                const up = ph < 0.62;
                const u = up ? ph / 0.62 : (ph - 0.62) / 0.38;
                const bx = up ? 50 + 130 * u : 180 - 130 * u;
                const by = up ? 190 - 170 * 4 * u * (1 - u) : 190 - 40 * 4 * u * (1 - u);
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: bx - 20,
                      top: by - 22,
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: [C.amber, C.teal, C.magenta][i],
                      boxShadow: `0 0 18px ${[C.amber, C.teal, C.magenta][i]}`,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ flex: 1, maxWidth: 820 }}>
              <Kicker color={C.violet}>Ejemplo: aprender malabares</Kicker>
              <Title size={40} style={{ marginTop: 8 }}>
                3 meses de práctica → cambios medibles en la estructura cerebral
              </Title>
              <Body size={28} color={C.muted} style={{ marginTop: 10 }}>
                Al dejar de practicar, se revirtieron en parte.
              </Body>
            </div>
            <LineChart
              x={1180}
              y={60}
              w={330}
              h={170}
              at={c.juggling + 30}
              xTicks={[
                { at: 0.05, label: "Inicio" },
                { at: 0.5, label: "3 meses" },
                { at: 0.95, label: "Sin práctica" },
              ]}
              series={[
                {
                  points: sample((x) => (x < 0.5 ? 0.2 + 0.6 * (x / 0.5) ** 1.2 : 0.8 - 0.3 * (1 - Math.exp(-(x - 0.5) * 6)))),
                  color: C.violet,
                  at: c.juggling + 40,
                  dur: 80,
                },
              ]}
            />
          </div>
        </Panel>
      </Reveal>

      <Reveal at={c.domains} until={c.vary + 4} dy={30}>
        <div style={{ position: "absolute", left: 160, top: 520, display: "flex", gap: 30 }}>
          {[
            { icon: "brain", t: "Memoria", s: "más estable con el repaso", color: C.cyan, d: 0 },
            { icon: "target", t: "Atención", s: "se sostiene mejor con menos interrupciones", color: C.amber, d: 60 },
            { icon: "shield", t: "Autorregulación", s: "las rutinas reducen la lucha contra las tentaciones", color: C.green, d: 120 },
          ].map((it) => (
            <Reveal key={it.t} at={c.domains + it.d} dy={20}>
              <div
                style={{
                  width: 500,
                  height: 250,
                  padding: 30,
                  boxSizing: "border-box",
                  borderRadius: 24,
                  background: `linear-gradient(170deg, ${it.color}22, rgba(6,12,30,0.85))`,
                  border: `1.5px solid ${it.color}77`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <IconCircle icon={it.icon} color={it.color} size={72} />
                  <Title size={40}>{it.t}</Title>
                </div>
                <Body size={28} style={{ marginTop: 18 }}>
                  {it.s}
                </Body>
              </div>
            </Reveal>
          ))}
        </div>
      </Reveal>

      <Reveal at={c.vary} dy={30}>
        <Panel x={160} y={460} w={1600} h={360} accent={C.amber} pad={36}>
          <div style={{ display: "flex", gap: 40 }}>
            <div style={{ width: 560 }}>
              <Kicker color={C.amber}>Cada persona, su propio ritmo</Kicker>
              <Title size={44} style={{ marginTop: 10 }}>
                No hay un plazo exacto que se cumpla para todos
              </Title>
            </div>
            <svg width={880} height={270}>
              <line x1={0} y1={260} x2={880} y2={260} stroke="rgba(200,220,255,0.4)" strokeWidth={2} />
              {people.map((p, i) => {
                const pts = Array.from({ length: 60 }, (_, k) => {
                  const x = k / 59;
                  const y = p.a * (1 - Math.exp(-Math.max(0, x - p.d) * p.k));
                  return `${k ? "L" : "M"}${(x * 880 * Math.min(1, vary * 1.4)).toFixed(1)},${(260 - y * 240).toFixed(1)}`;
                });
                return <path key={i} d={pts.join(" ")} fill="none" stroke={[C.amber, C.teal, C.violet, C.cyan][i % 4]} strokeWidth={3} opacity={0.75} />;
              })}
            </svg>
          </div>
          <Note style={{ position: "absolute", left: 36, bottom: 24 }}>Cada línea es una persona hipotética (ilustrativo).</Note>
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};
