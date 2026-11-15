import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, prog } from "../anim";
import { LineChart, sample } from "../components/charts";
import { Icon } from "../components/Icons";
import { Body, Callout, Chip, Kicker, Note, Panel, Reveal, Title, useFlash } from "../components/ui";
import { C, FONT_BODY, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Network3D } from "../three/Network3D";
import { Neuron3D } from "../three/Neuron3D";
import { Cam, Dust, orbit, project, Stage } from "../three/Stage";
import { Synapse3D } from "../three/Synapse3D";
import { useCues } from "../timeline";

/* ------------------------------------------------------------------ */
/* 1a. Cerebro → red neuronal                                          */
/* ------------------------------------------------------------------ */

export const S1Brain: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const dive = prog(f, c.count + 20, 120, Easing.inOut(Easing.cubic));
  const brainCam = orbit([0, 0.05, 0.2 * dive], lerp(4.6, 1.5, dive), 0.9 + t * 0.05, lerp(0.25, 0.35, dive), 35, [lerp(0.55, 0.25, dive), 0]);
  const brainO = 1 - prog(f, c.network - 12, 34);
  const netO = prog(f, c.network - 16, 40);
  const netCam = orbit([0, 0, 0], lerp(9, 12.5, prog(f, c.network - 40, 300)), 0.4 + t * 0.06, 0.18);
  const growth = interpolate(f, [c.definition, c.definition + 160], [0.72, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const strength = interpolate(f, [c.definition, c.lifelong], [0.45, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const counter = Math.round(86 * prog(f, c.count, 55, Easing.out(Easing.cubic)));

  return (
    <AbsoluteFill>
      {brainO > 0.01 ? (
        <AbsoluteFill style={{ opacity: brainO }}>
          <Stage cam={brainCam}>
            <Brain3D activity={0.9} />
            <Dust radius={6} />
          </Stage>
        </AbsoluteFill>
      ) : null}
      {netO > 0.01 ? (
        <AbsoluteFill style={{ opacity: netO }}>
          <Stage cam={netCam}>
            <Network3D count={190} radii={[7, 4, 7]} growth={growth} strength={strength} pulses={55} />
            <Neuron3D
              seed={11}
              axonLength={5}
              position={[4.2, -2.4, -1.2]}
              rotation={[0.2, 0.6, 0.3]}
              scale={0.5}
              pulses={[((f + 20) % 70) / 60]}
            />
            <Neuron3D
              seed={23}
              axonLength={5}
              position={[2.5, 1.2, 1.5]}
              rotation={[-0.3, 2.6, -0.4]}
              scale={0.5}
              pulses={[((f + 55) % 80) / 65]}
            />
            <Dust radius={10} />
          </Stage>
        </AbsoluteFill>
      ) : null}

      {/* Contador */}
      <Reveal at={c.count} until={c.definition + 2} dx={-40} dy={0}>
        <div style={{ position: "absolute", left: 110, top: 300 }}>
          <Kicker color={C.cyan}>Tu cerebro</Kicker>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 140,
              lineHeight: 1,
              color: C.text,
              textShadow: `0 0 40px ${C.cyan}55`,
            }}
          >
            ≈{counter} <span style={{ fontSize: 70 }}>000</span>
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 52, color: C.cyan }}>millones de neuronas</div>
          <Reveal at={c.network} dy={20}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 34 }}>
              <Icon name="sparkle" size={44} color={C.amber} />
              <Body size={34}>
                Cada una: <b style={{ color: C.amber }}>miles de conexiones</b>
              </Body>
            </div>
          </Reveal>
        </div>
      </Reveal>

      {/* Definición */}
      <Reveal at={c.definition} until={c.lifelong + 2}>
        <Panel x={260} y={610} w={1400} accent={C.cyan} pad={36}>
          <Kicker color={C.cyan}>Definición</Kicker>
          <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 50, margin: "8px 0 10px" }}>Neuroplasticidad</div>
          <Body size={34}>
            Capacidad del sistema nervioso de <b style={{ color: C.cyan }}>cambiar su estructura y su funcionamiento</b> en
            respuesta a la experiencia, el aprendizaje y el entorno.
          </Body>
        </Panel>
      </Reveal>

      {/* Toda la vida */}
      <Reveal at={c.lifelong} dx={50} dy={0}>
        <Panel x={1000} y={170} w={820} h={600} accent={C.teal} pad={36}>
          <Kicker color={C.teal}>Plasticidad a lo largo de la vida</Kicker>
          <LineChart
            x={70}
            y={120}
            w={690}
            h={300}
            at={c.lifelong + 6}
            yLabel="Plasticidad"
            xTicks={[
              { at: 0.06, label: "Infancia" },
              { at: 0.33, label: "Adolescencia" },
              { at: 0.62, label: "Adultez" },
              { at: 0.92, label: "Vejez" },
            ]}
            series={[
              {
                points: sample((x) => 0.28 + 0.66 * Math.exp(-x * 3.6) - 0.04 * x),
                color: C.teal,
                at: c.lifelong + 8,
                dur: 50,
                label: "",
              },
            ]}
          />
          <div style={{ position: "absolute", left: 36, right: 36, bottom: 30 }}>
            <Body size={28}>
              Disminuye, pero <b style={{ color: C.teal }}>no desaparece</b>.
            </Body>
            <Note>Curva ilustrativa (sin escala real).</Note>
          </div>
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1b. Neurona → sinapsis                                              */
/* ------------------------------------------------------------------ */

const synapseCam = (f: number, base = 0): Cam => orbit([0, 0.25, 0], lerp(12.8, 11.8, prog(f, base, 120)), 0.32 + f * 0.0007, 0.13, 32);

export const S1Synapse: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  // Fase neurona
  const follow = prog(f, c.ap + 25, 110, Easing.inOut(Easing.cubic));
  const neuronCam: Cam = orbit([lerp(3.4, 7.1, follow), lerp(0.2, 0.05, follow), 0], lerp(11.5, 5.2, follow), 0.22, 0.14);
  const inputs = [0, 18, 34, 52].map((d) => (f - 20 - d) / 45);
  const ap = (f - c.ap - 10) / 115;
  const somaGlow = interpolate(f, [c.ap - 10, c.ap + 5, c.ap + 25], [0, 1, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const toSyn = c.synapse - 6;
  const neuronO = 1 - prog(f, toSyn - 6, 10);
  const synO = prog(f, toSyn, 12);
  const flash = useFlash(toSyn, 18);
  const releases = [toSyn + 18, toSyn + 52, toSyn + 88, c.receptors - 10, c.receptors + 30, c.receptors + 70, c.receptors + 110, c.receptors + 150];
  const sCam = synapseCam(f - toSyn);
  const P = (p: [number, number, number]) => project(p, neuronCam);
  const S = (p: [number, number, number]) => project(p, sCam);
  const pulsePos: [number, number, number] = [0.35 + 7 * Math.max(0, Math.min(1, ap)), 0.15, 0];

  return (
    <AbsoluteFill>
      {neuronO > 0.01 ? (
        <AbsoluteFill style={{ opacity: neuronO }}>
          <Stage cam={neuronCam}>
            <Neuron3D seed={3} axonLength={7} pulses={[ap]} inputs={inputs} glow={somaGlow} />
            <Neuron3D seed={8} axonLength={4} position={[9.6, -0.6, -1.2]} rotation={[0.3, -0.9, -0.5]} opacity={0.9} />
            <Dust radius={10} center={[4, 0, 0]} />
          </Stage>
          {(() => {
            const [sx, sy] = P([0, 0, 0]);
            const [dx, dy] = P([-1.5, 1.0, 0.2]);
            const [mx, my] = P([2.6, 0.12, 0.05]);
            const [ax, ay] = P([5.1, 0.05, 0]);
            const lab = c.ap + 18;
            return (
              <>
                <Callout x={sx} y={sy} tx={sx - 60} ty={sy + 230} at={c.neuron + 10} until={lab} color={C.amber} title="Soma" sub="Cuerpo de la neurona" align="right" />
                <Callout x={dx} y={dy} tx={dx + 40} ty={dy - 150} at={c.neuron + 25} until={lab} color={C.amber} title="Dendritas" sub="Reciben señales" />
                <Callout x={mx} y={my} tx={mx + 30} ty={my - 190} at={c.neuron + 45} until={lab} color="#cfe3ff" title="Mielina" sub="Acelera la señal" />
                <Callout x={ax} y={ay} tx={ax + 60} ty={ay + 170} at={c.neuron + 60} until={lab} color={C.amber} title="Axón" sub="Transmite el impulso" />
              </>
            );
          })()}
          {ap > 0.02 && ap < 1 ? (
            (() => {
              const [px, py] = P(pulsePos);
              return (
                <Callout x={px} y={py} tx={px + 40} ty={py - 170} at={c.ap + 12} until={toSyn} color={C.cyan} title="Potencial de acción" sub="Señal eléctrica" />
              );
            })()
          ) : null}
        </AbsoluteFill>
      ) : null}

      {synO > 0.01 ? (
        <AbsoluteFill style={{ opacity: synO }}>
          <Stage cam={sCam}>
            <Synapse3D releases={releases} />
            <Dust radius={9} />
          </Stage>
          {(() => {
            const [bx, by] = S([1.6, 2.2, 0.3]);
            const [vx, vy] = S([0.3, 1.2, 0.6]);
            const [cx, cy] = S([1.35, 0.05, 0.5]);
            const [rx, ry] = S([-0.75, -0.5, 0.5]);
            const [px, py] = S([-1.4, -1.6, 0.4]);
            return (
              <>
                <Callout x={bx} y={by} tx={bx + 190} ty={by + 10} at={c.synapse + 10} color={C.amber} title="Terminal del axón" sub="Neurona presináptica" />
                <Callout x={vx} y={vy} tx={vx - 330} ty={vy + 60} at={c.synapse + 30} color="#ffe3c2" title="Vesículas" sub="Guardan neurotransmisores" align="right" />
                <Callout x={cx} y={cy} tx={cx + 230} ty={cy + 30} at={c.synapse + 70} until={c.receptors + 76} color={C.cyan} title="Sinapsis" sub="Espacio entre dos neuronas" />
                <Callout x={rx} y={ry} tx={rx - 300} ty={ry + 30} at={c.receptors + 15} color={C.teal} title="Receptores" sub="Reconocen al neurotransmisor" align="right" />
                <Callout x={px} y={py} tx={px - 260} ty={py - 30} at={c.receptors + 40} color={C.violet} title="Neurona siguiente" sub="Postsináptica" align="right" />
              </>
            );
          })()}
          <Reveal at={c.receptors + 80} dx={40} dy={0}>
            <Panel x={1300} y={560} w={560} accent={C.teal} pad={28}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                <Icon name="arrowUp" size={40} color={C.green} />
                <Body size={28}>Más probable que se active</Body>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icon name="arrowDown" size={40} color={C.red} />
                <Body size={28}>Menos probable que se active</Body>
              </div>
            </Panel>
          </Reveal>
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ background: "#bff4ff", opacity: flash * 0.55, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1c. Potenciación a largo plazo                                      */
/* ------------------------------------------------------------------ */

export const S1LTP: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const cam = orbit([0, 0.25, 0], 12.6, 0.2 + f * 0.0006, 0.12, 32, [-3.0, 0]);
  // Tren de estimulación repetida y luego estímulos espaciados
  const releases: number[] = [];
  for (let k = 0; k < 9; k++) releases.push(c.repeat + 20 + k * 12);
  for (let T = c.ltp + 10; T < 760; T += 46) releases.push(T);
  const ltp = interpolate(f, [c.grow, c.grow + 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const S = (p: [number, number, number]) => project(p, cam);
  const [rx, ry] = S([0.9, -0.5, 0.6]);
  const [hx, hy] = S([1.6, -1.4, 0.3]);

  // Curva LTP clásica (ilustrativa)
  const stimX = 0.3;
  const ltpCurve = sample((x) => (x < stimX ? 0.32 : 0.32 + 0.33 * (1 - Math.exp(-(x - stimX) * 25)) + 0.12 * Math.exp(-(x - stimX) * 8)), 90);
  const ltdCurve = sample((x) => (x < stimX ? 0.55 : 0.55 - 0.25 * (1 - Math.exp(-(x - stimX) * 18))), 90);

  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Synapse3D releases={releases} ltp={ltp} />
        <Dust radius={10} />
      </Stage>

      <Reveal at={c.repeat + 8} until={c.ltp + 4}>
        <div style={{ position: "absolute", left: 1080, top: 360 }}>
          <Kicker color={C.amber}>Uso repetido</Kicker>
          <Title size={58} style={{ marginTop: 10 }}>
            Se activan juntas
            <br />
            una y otra vez
          </Title>
          <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
            {Array.from({ length: 9 }).map((_, i) => {
              const on = f >= c.repeat + 20 + i * 12;
              return (
                <div
                  key={i}
                  style={{
                    width: 26,
                    height: 70,
                    borderRadius: 8,
                    background: on ? C.amber : "rgba(255,255,255,0.12)",
                    boxShadow: on ? `0 0 18px ${C.amber}` : "none",
                  }}
                />
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal at={c.ltp} until={c.grow + 10} dx={50} dy={0}>
        <Panel x={1040} y={150} w={790} h={600} accent={C.green} pad={34}>
          <Kicker color={C.green}>Potenciación a largo plazo · LTP</Kicker>
          <Body size={26} color={C.muted} style={{ marginTop: 6 }}>
            Respuesta de la neurona receptora ante el mismo estímulo
          </Body>
          <LineChart
            x={70}
            y={190}
            w={660}
            h={290}
            at={c.ltp + 8}
            yLabel="Respuesta"
            xLabel="Tiempo"
            series={[{ points: ltpCurve, color: C.green, at: c.ltp + 12, dur: 70 }]}
          >
            <div
              style={{
                position: "absolute",
                left: stimX * 660 - 2,
                top: -10,
                height: 300,
                width: 3,
                background: C.amber,
                opacity: prog(f, c.ltp + 30, 10),
              }}
            />
            <div
              style={{
                position: "absolute",
                left: stimX * 660 - 130,
                top: -44,
                width: 260,
                textAlign: "center",
                color: C.amber,
                fontFamily: FONT_BODY,
                fontWeight: 700,
                fontSize: 21,
                opacity: prog(f, c.ltp + 30, 10),
              }}
            >
              estimulación repetida
            </div>
            <div
              style={{
                position: "absolute",
                right: 0,
                top: 36,
                color: C.green,
                fontFamily: FONT_HEAD,
                fontWeight: 700,
                fontSize: 30,
                opacity: prog(f, c.ltp + 80, 14),
              }}
            >
              más fuerte y duradera
            </div>
          </LineChart>
          <Note style={{ position: "absolute", bottom: 26, left: 34 }}>Esquema ilustrativo basado en experimentos clásicos de LTP.</Note>
        </Panel>
      </Reveal>

      <Callout x={rx} y={ry} tx={rx + 420} ty={ry - 170} at={c.grow + 30} until={c.ltd + 4} color={C.teal} title="+ receptores" sub="Más sensibilidad al mismo mensaje" />
      <Callout x={hx} y={hy} tx={hx + 520} ty={hy + 60} at={c.grow + 60} until={c.ltd + 4} color={C.violet} title="Espina más grande" sub="Conexión más estable" />

      <Reveal at={c.ltd} dx={50} dy={0}>
        <Panel x={1040} y={150} w={790} h={640} accent={C.violet} pad={34}>
          <Kicker color={C.violet}>Dos direcciones</Kicker>
          <div style={{ display: "flex", gap: 30, marginTop: 24 }}>
            {[
              { title: "LTP", sub: "Fortalece conexiones usadas", color: C.green, curve: ltpCurve, w: 12 },
              { title: "LTD", sub: "Debilita conexiones poco usadas", color: C.red, curve: ltdCurve, w: 3 },
            ].map((it) => (
              <div key={it.title} style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 48, color: it.color }}>{it.title}</div>
                <Body size={25} style={{ minHeight: 70 }}>
                  {it.sub}
                </Body>
                <svg width={330} height={120} style={{ marginTop: 6 }}>
                  <circle cx={30} cy={60} r={22} fill={C.amber} opacity={0.9} />
                  <circle cx={300} cy={60} r={22} fill={C.violet} opacity={0.9} />
                  <line
                    x1={52}
                    y1={60}
                    x2={278}
                    y2={60}
                    stroke={it.color}
                    strokeWidth={interpolate(f, [c.ltd + 10, c.ltd + 60], [6, it.w], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                    strokeLinecap="round"
                    strokeDasharray={it.title === "LTD" ? "10 10" : undefined}
                    opacity={it.title === "LTD" ? interpolate(f, [c.ltd + 10, c.ltd + 60], [1, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1}
                  />
                </svg>
              </div>
            ))}
          </div>
          <Reveal at={c.adjust} dy={20}>
            <div
              style={{
                marginTop: 40,
                padding: "26px 30px",
                borderRadius: 18,
                background: `${C.cyan}14`,
                border: `1.5px solid ${C.cyan}55`,
              }}
            >
              <Title size={44}>
                Aprender = <span style={{ color: C.cyan }}>ajustar</span> conexiones
              </Title>
              <Body size={26} color={C.muted} style={{ marginTop: 8 }}>
                Fortalecer unas, debilitar otras.
              </Body>
            </div>
          </Reveal>
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1d. Hipocampo y corteza prefrontal                                  */
/* ------------------------------------------------------------------ */

export const S1Regions: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const az = -1.15 + Math.sin(t * 0.25) * 0.08;
  const cam = orbit([0, -0.02, 0.05], 4.5, az, 0.16, 35, [lerp(-0.25, -0.62, prog(f, c.pfc, 40, Easing.inOut(Easing.cubic))), 0]);
  const holo = prog(f, 0, 50);
  const hippo = prog(f, c.hippo, 30);
  const pfc = prog(f, c.pfc, 30);
  const P = (p: [number, number, number]) => project(p, cam);
  const [hx, hy] = P([-0.3, -0.25, 0.0]);
  const [px, py] = P([-0.3, 0.22, 0.72]);
  const matureP = prog(f, c.mature + 10, 100, Easing.inOut(Easing.cubic));

  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Brain3D holo={holo} hippo={hippo} regionGlow={[pfc, 0, 0, 0]} activity={0.35} />
        <Dust radius={6} />
      </Stage>
      <Reveal at={c.two} until={c.hippo + 6}>
        <div style={{ position: "absolute", left: 110, top: 220 }}>
          <Kicker color={C.cyan}>Aprender y estudiar</Kicker>
          <Title size={64} style={{ marginTop: 8 }}>
            Dos protagonistas
          </Title>
        </div>
      </Reveal>
      <Callout x={hx} y={hy} tx={hx + 140} ty={hy + 210} at={c.hippo + 10} until={c.mature + 2} color={C.amber} title="Hipocampo" sub="Forma nuevos recuerdos y ayuda a consolidarlos" />
      <Callout x={px} y={py} tx={px + 60} ty={py - 260} at={c.pfc + 8} until={c.mature + 2} color={C.teal} title="Corteza prefrontal" sub="Detrás de la frente" />
      <Reveal at={c.pfc + 40} until={c.mature + 2} dx={40} dy={0}>
        <div style={{ position: "absolute", left: 1240, top: 330, display: "flex", flexDirection: "column", gap: 18 }}>
          {[
            { icon: "eye", text: "Atención", d: 0 },
            { icon: "brain", text: "Memoria de trabajo", d: 22 },
            { icon: "calendar", text: "Planificación", d: 44 },
            { icon: "shield", text: "Control de impulsos", d: 66 },
          ].map((it) => (
            <Reveal key={it.text} at={c.pfc + 40 + it.d} dx={30} dy={0}>
              <Chip icon={it.icon} text={it.text} color={C.teal} size={30} />
            </Reveal>
          ))}
        </div>
      </Reveal>
      <Reveal at={c.mature} dy={40}>
        <Panel x={1040} y={250} w={800} accent={C.teal} pad={36}>
          <Kicker color={C.teal}>Maduración de la corteza prefrontal</Kicker>
          <div style={{ position: "relative", height: 150, marginTop: 34 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 26, borderRadius: 20, background: "rgba(255,255,255,0.08)" }} />
            <div
              style={{
                position: "absolute",
                left: 0,
                width: `${matureP * 100}%`,
                top: 30,
                height: 26,
                borderRadius: 20,
                background: `linear-gradient(90deg, ${C.blue}66, ${C.cyan})`,
                boxShadow: `0 0 20px ${C.cyan}88`,
              }}
            />
            {[
              { x: 0.05, label: "Infancia" },
              { x: 0.42, label: "Adolescencia" },
              { x: 0.82, label: "Primera adultez" },
            ].map((m) => (
              <div key={m.label} style={{ position: "absolute", left: `${m.x * 100}%`, top: 80, transform: "translateX(-20%)" }}>
                <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 26, color: C.text }}>{m.label}</div>
              </div>
            ))}
          </div>
          <Body size={30}>
            Sigue madurando: <b style={{ color: C.cyan }}>una etapa con muchísimo potencial</b>.
          </Body>
          <Note style={{ marginTop: 10 }}>El ritmo de maduración es gradual y varía entre personas.</Note>
        </Panel>
      </Reveal>
    </AbsoluteFill>
  );
};
