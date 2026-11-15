import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { inOut, lerp, prog } from "../anim";
import { Icon } from "../components/Icons";
import { Body, IconCircle, Kicker, Reveal, Title } from "../components/ui";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Cloud } from "../three/Flows";
import { Network3D } from "../three/Network3D";
import { Dust, orbit, Stage } from "../three/Stage";
import { useCues } from "../timeline";

/* ------------------------------ Conclusión ------------------------------ */

const HABITS = ["Dormir 8 h", "Ejercicio diario", "Cero redes", "Dieta perfecta", "Estudiar 4 h", "Meditar 1 h"];

export const S6Conclusion: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const pile = inOut(f, c.start, c.one + 6, 14, 12);
  const collapse = prog(f, c.start + 66, 30, Easing.in(Easing.quad));
  const days = 28;
  const missed = 9;
  return (
    <AbsoluteFill>
      {pile > 0.01 ? (
        <AbsoluteFill style={{ opacity: pile }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center" }}>
            <Kicker color={C.green}>¿Por dónde empezar?</Kicker>
            <Title size={60} style={{ marginTop: 8 }}>
              No intentes cambiarlo todo de golpe
            </Title>
          </div>
          <div style={{ position: "absolute", left: 760, top: 330, width: 400, height: 520 }}>
            {HABITS.map((h, i) => {
              const o = prog(f, c.start + i * 5, 8);
              const fall = collapse * (1 + i * 0.25);
              return (
                <div
                  key={h}
                  style={{
                    position: "absolute",
                    left: 40 + (i % 2) * 18,
                    top: 400 - i * 66 + fall * (i * 40 + 120),
                    width: 320,
                    padding: "14px 20px",
                    borderRadius: 14,
                    background: "rgba(20,32,64,0.92)",
                    border: `1.5px solid ${C.orange}77`,
                    opacity: o * (1 - collapse * 0.6),
                    transform: `rotate(${(i % 2 ? 4 : -4) + collapse * (i % 2 ? 30 : -30)}deg)`,
                    fontFamily: FONT_BODY,
                    fontWeight: 600,
                    fontSize: 28,
                    color: C.text,
                    textAlign: "center",
                  }}
                >
                  {h}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : null}

      <Reveal at={c.one} until={c.streak + 4}>
        <div style={{ position: "absolute", left: 120, top: 160 }}>
          <Kicker color={C.green}>Paso 1</Kicker>
          <Title size={56} style={{ marginTop: 8 }}>
            Elige <span style={{ color: C.green }}>un solo</span> hábito
          </Title>
        </div>
        <div style={{ position: "absolute", left: 120, top: 330, display: "flex", gap: 34 }}>
          {[
            { icon: "phone", t: "Celular fuera del cuarto al dormir", at: c.one + 40 },
            { icon: "question", t: "Empezar cada sesión con 5 preguntas de repaso", at: c.one + 100 },
          ].map((it, i) => (
            <Reveal key={it.t} at={it.at} dy={24}>
              <div
                style={{
                  width: 520,
                  height: 230,
                  padding: 30,
                  boxSizing: "border-box",
                  borderRadius: 24,
                  background: `linear-gradient(170deg, ${C.green}22, rgba(6,12,30,0.85))`,
                  border: `2px solid ${C.green}88`,
                  display: "flex",
                  gap: 22,
                  alignItems: "center",
                }}
              >
                <IconCircle icon={it.icon} color={C.green} size={96} />
                <Title size={36}>{it.t}</Title>
              </div>
              {i === 0 ? (
                <Body size={26} color={C.muted} style={{ textAlign: "center", marginTop: 10 }}>
                  por ejemplo…
                </Body>
              ) : (
                <Body size={26} color={C.muted} style={{ textAlign: "center", marginTop: 10 }}>
                  …o este
                </Body>
              )}
            </Reveal>
          ))}
        </div>
        <Reveal at={c.small} dy={30}>
          <div style={{ position: "absolute", left: 1240, top: 300, width: 560, height: 520 }}>
            {["Pequeño", "Fácil", "Misma hora", "Automático", "Suma otro"].map((s, i) => (
              <Reveal key={s} at={c.small + i * 16} dy={14}>
                <div
                  style={{
                    position: "absolute",
                    left: i * 50,
                    top: 400 - i * 92,
                    padding: "14px 22px",
                    borderRadius: 14,
                    background: i === 4 ? `${C.green}44` : "rgba(20,40,60,0.9)",
                    border: `1.5px solid ${C.green}${i === 4 ? "ff" : "77"}`,
                    fontFamily: FONT_HEAD,
                    fontWeight: 700,
                    fontSize: 30,
                    color: C.text,
                    whiteSpace: "nowrap",
                  }}
                >
                  {i + 1}. {s}
                </div>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </Reveal>

      <Reveal at={c.streak}>
        <div style={{ position: "absolute", left: 120, top: 160 }}>
          <Kicker color={C.green}>Si un día fallas…</Kicker>
          <Title size={56} style={{ marginTop: 8 }}>
            …retoma al día siguiente
          </Title>
        </div>
        <div style={{ position: "absolute", left: 120, top: 320, display: "grid", gridTemplateColumns: "repeat(7, 92px)", gap: 14 }}>
          {Array.from({ length: days }).map((_, i) => {
            const at = c.streak + 6 + i * 3;
            const o = prog(f, at, 6);
            const miss = i === missed;
            return (
              <div
                key={i}
                style={{
                  width: 92,
                  height: 80,
                  borderRadius: 14,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: miss ? `${C.red}22` : `${C.green}${o > 0.5 ? "33" : "08"}`,
                  border: `1.5px solid ${miss ? C.red : C.green}${o > 0.5 ? "aa" : "33"}`,
                }}
              >
                <div style={{ opacity: o, transform: `scale(${0.5 + 0.5 * o})` }}>
                  <Icon name={miss ? "x" : "check"} size={44} color={miss ? C.red : C.green} stroke={2.6} />
                </div>
              </div>
            );
          })}
        </div>
        <Reveal at={c.streak + 70} dx={40} dy={0}>
          <div style={{ position: "absolute", left: 1000, top: 380, width: 820 }}>
            <Title size={64}>
              La <span style={{ color: C.green }}>constancia</span> pesa más que la perfección
            </Title>
          </div>
        </Reveal>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ------------------------------ Mensaje final ------------------------------ */

export const Final: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const cam = orbit([0, 0, 0], lerp(5.4, 4.6, prog(f, 0, 400, Easing.inOut(Easing.cubic))), 0.5 + t * 0.08, 0.22, 35, [0, 0.5]);
  const glow = prog(f, c.adapt, 60);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Brain3D activity={0.5 + 0.5 * glow} />
        <Cloud intensity={glow} color="#4fd8ff" count={160} surface seed={44} size={0.06} />
        <Network3D count={110} radii={[4, 2.6, 4]} opacity={0.35 * glow} strength={0.6} pulses={30} seed={77} />
        <Dust radius={7} />
      </Stage>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150 }}>
        <div style={{ textAlign: "center", width: 1500 }}>
          <Reveal at={c.adapt} until={c.message} dy={20}>
            <Title size={60} style={{ textShadow: "0 4px 30px #000" }}>
              Tu cerebro conserva su capacidad de <span style={{ color: C.cyan }}>adaptarse</span>
            </Title>
          </Reveal>
        </div>
      </AbsoluteFill>
      <Reveal at={c.message} until={c.end} dy={20} fill>
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 200 }}>
          <div
            style={{
              width: 1500,
              textAlign: "center",
              padding: "30px 40px",
              borderRadius: 26,
              background: "rgba(3,8,22,0.72)",
              border: `1.5px solid ${C.cyan}44`,
            }}
          >
            <Title size={48}>Tus hábitos no determinan para siempre tu inteligencia.</Title>
            <Body size={36} style={{ marginTop: 14 }}>
              Pero sí pueden <b style={{ color: C.green }}>facilitar</b> o <b style={{ color: C.orange }}>dificultar</b> las condiciones que tu
              cerebro necesita para aprender.
            </Body>
          </div>
        </AbsoluteFill>
      </Reveal>
      <Reveal at={c.end} dy={20} fill>
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 150 }}>
          <div style={{ textAlign: "center" }}>
            <Title size={66} style={{ textShadow: `0 0 40px ${C.cyan}66` }}>
              Cada día de práctica es una nueva oportunidad.
            </Title>
            <div
              style={{
                marginTop: 18,
                fontFamily: FONT_HEAD,
                fontWeight: 700,
                fontSize: 30,
                letterSpacing: 12,
                color: C.cyan,
                opacity: prog(f, c.end + 40, 20),
              }}
            >
              NEUROPLASTICIDAD
            </div>
          </div>
        </AbsoluteFill>
      </Reveal>
    </AbsoluteFill>
  );
};

/* -------------------------------- Créditos -------------------------------- */

const REFS = [
  "Azevedo, F. A. C. et al. (2009). J. Comparative Neurology, 513, 532–541.",
  "Bliss, T. V. P. y Lømo, T. (1973). J. Physiology, 232, 331–356.",
  "Matsuzaki, M. et al. (2004). Nature, 429, 761–766.",
  "Squire, L. R. (1992). Psychological Review, 99, 195–231.",
  "Eichenbaum, H. (2017). Nature Reviews Neuroscience, 18, 547–558.",
  "Miller, E. K. y Cohen, J. D. (2001). Annual Review of Neuroscience, 24, 167–202.",
  "Gogtay, N. et al. (2004). PNAS, 101, 8174–8179.",
  "Monsell, S. (2003). Trends in Cognitive Sciences, 7, 134–140.",
  "Stothart, C. et al. (2015). J. Exp. Psychology: HPP, 41, 893–897.",
  "Cowan, N. (2001). Behavioral and Brain Sciences, 24, 87–114.",
  "Diekelmann, S. y Born, J. (2010). Nature Reviews Neuroscience, 11, 114–126.",
  "Yoo, S.-S. et al. (2007). Nature Neuroscience, 10, 385–392.",
  "Schultz, W., Dayan, P. y Montague, P. R. (1997). Science, 275, 1593–1599.",
  "Steel, P. (2007). Psychological Bulletin, 133, 65–94.",
  "Lupien, S. J. et al. (2009). Nature Reviews Neuroscience, 10, 434–445.",
  "Hirshkowitz, M. et al. (2015). Sleep Health, 1, 40–43.",
  "Paruthi, S. et al. (2016). J. Clinical Sleep Medicine, 12, 785–786.",
  "Szuhany, K. L. et al. (2015). J. Psychiatric Research, 60, 56–64.",
  "Chang, Y. K. et al. (2012). Brain Research, 1453, 87–101.",
  "Dunlosky, J. et al. (2013). Psychological Science in the Public Interest, 14, 4–58.",
  "Roediger, H. L. y Karpicke, J. D. (2006). Psychological Science, 17, 249–255.",
  "Cepeda, N. J. et al. (2006). Psychological Bulletin, 132, 354–380.",
  "Raichle, M. E. y Gusnard, D. A. (2002). PNAS, 99, 10237–10239.",
  "Lally, P. et al. (2010). European J. Social Psychology, 40, 998–1009.",
  "Draganski, B. et al. (2004). Nature, 427, 311–312.",
  "Scholz, J. et al. (2009). Nature Neuroscience, 12, 1370–1371.",
  "Wood, W. y Rünger, D. (2016). Annual Review of Psychology, 67, 289–314.",
];

export const Credits: React.FC = () => {
  const f = useCurrentFrame();
  const half = Math.ceil(REFS.length / 2);
  return (
    <AbsoluteFill style={{ padding: "90px 120px" }}>
      <Reveal at={4}>
        <Kicker color={C.cyan}>Referencias principales</Kicker>
        <Title size={50} style={{ marginTop: 6 }}>
          Fuentes científicas
        </Title>
      </Reveal>
      <div style={{ display: "flex", gap: 60, marginTop: 34 }}>
        {[REFS.slice(0, half), REFS.slice(half)].map((col, k) => (
          <div key={k} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 9 }}>
            {col.map((r, i) => (
              <div
                key={r}
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 21,
                  color: C.text,
                  opacity: 0.88 * prog(f, 10 + (k * half + i) * 2, 10),
                  lineHeight: 1.3,
                }}
              >
                {r}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, bottom: 70, opacity: prog(f, 80, 20) }}>
        <Body size={22} color={C.muted}>
          Las animaciones son representaciones simplificadas. Las comparaciones marcadas como ilustrativas no son datos reales.
          Narración con voz sintética (Kokoro TTS) · Música generada por código · Animación: Remotion + Three.js.
          Este video es educativo y no sustituye la orientación de profesionales de la salud.
        </Body>
      </div>
    </AbsoluteFill>
  );
};
