import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { prog } from "../anim";
import { Icon } from "../components/Icons";
import { Body, Chip, Kicker, Meter, Panel, Reveal, Title } from "../components/ui";
import { C, FONT_HEAD } from "../theme";
import { Brain3D } from "../three/Brain3D";
import { Dust, Stage } from "../three/Stage";
import { useCues } from "../timeline";

const Avatar: React.FC<{ color: string; tired?: boolean }> = ({ color, tired }) => (
  <svg width={84} height={84} viewBox="0 0 84 84">
    <circle cx={42} cy={42} r={40} fill={`${color}22`} stroke={color} strokeWidth={2.5} />
    <circle cx={42} cy={33} r={13} fill={color} opacity={0.9} />
    <path d="M18 70c4-13 14-19 24-19s20 6 24 19" fill={color} opacity={0.9} />
    {tired ? <path d="M35 33h4M45 33h4" stroke="#1a1020" strokeWidth={2.5} strokeLinecap="round" /> : <><circle cx={37} cy={32} r={1.8} fill="#0b1530" /><circle cx={47} cy={32} r={1.8} fill="#0b1530" /></>}
  </svg>
);

const Routine: React.FC<{ items: { icon: string; t: string }[]; at: number; step: number; color: string }> = ({ items, at, step, color }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {items.map((it, i) => (
      <Reveal key={it.t} at={at + i * step} dx={-20} dy={0} dur={12}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Icon name={it.icon} size={34} color={color} />
          <Body size={27}>{it.t}</Body>
        </div>
      </Reveal>
    ))}
  </div>
);

export const S5Compare: React.FC = () => {
  const f = useCurrentFrame();
  const c = useCues();
  const t = f / 30;
  const aAct = prog(f, c.a, 30);
  const bAct = prog(f, c.b, 30);
  const caveat = prog(f, c.caveat, 18);
  const sides = [
    {
      key: "A",
      x: 60,
      color: C.orange,
      title: "Estudiante A",
      tired: true,
      at: c.a,
      resAt: c.aResult,
      items: [
        { icon: "clock", t: "Duerme 5 horas" },
        { icon: "phone", t: "Revisa TikTok cada pocos minutos" },
        { icon: "bell", t: "Estudia entre notificaciones" },
        { icon: "moon", t: "Memoriza todo la noche anterior" },
      ],
      res: [0.35, 0.6, 0.2],
    },
    {
      key: "B",
      x: 980,
      color: C.teal,
      title: "Estudiante B",
      tired: false,
      at: c.b,
      resAt: c.bResult,
      items: [
        { icon: "bed", t: "Duerme lo suficiente" },
        { icon: "run", t: "Hace ejercicio" },
        { icon: "bellOff", t: "Celular lejos del escritorio" },
        { icon: "question", t: "Preguntas de práctica en varios días" },
      ],
      res: [0.8, 0.75, 0.65],
    },
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 958, top: 120, width: 4, height: 820, background: "linear-gradient(transparent, rgba(255,255,255,0.15), transparent)" }} />
      <Stage cam={{ pos: [0, 0.35, 8.6], target: [0, 0.35, 0], fov: 35 }}>
        <Brain3D
          position={[-2.15, 1.25, 0]}
          rotation={[0.1, 0.9 + t * 0.15, 0]}
          scale={0.62}
          activity={0.15 + 0.25 * aAct}
          dim={0.35 * aAct}
          opacity={1}
        />
        <Brain3D position={[2.15, 1.25, 0]} rotation={[0.1, -0.9 - t * 0.15, 0]} scale={0.62} activity={0.25 + 0.75 * bAct} />
        <Dust radius={8} opacity={0.35} />
      </Stage>

      {sides.map((s) => (
        <div key={s.key} style={{ position: "absolute", left: s.x, top: 0, width: 880, height: 1080, opacity: 1 - 0.75 * caveat }}>
          <Reveal at={c.intro + (s.key === "A" ? 10 : 30)} dy={20}>
            <div style={{ position: "absolute", left: 30, top: 130, display: "flex", alignItems: "center", gap: 16 }}>
              <Avatar color={s.color} tired={s.tired} />
              <div>
                <Kicker color={s.color}>Rutina {s.key}</Kicker>
                <Title size={44}>{s.title}</Title>
              </div>
            </div>
          </Reveal>
          <div style={{ position: "absolute", left: 40, top: 470, width: 820 }}>
            <Routine items={s.items} at={s.at + 10} step={40} color={s.color} />
          </div>
          <Reveal at={s.resAt} dy={20}>
            <Panel x={30} y={700} w={820} pad={26} accent={s.color} style={{ display: "flex", gap: 26 }}>
              <Meter label="Atención" value={s.res[0]} at={s.resAt + 10} color={s.color} width={240} height={16} labelSize={22} />
              <Meter label="Recuerdo: examen" value={s.res[1]} at={s.resAt + 40} color={s.color} width={240} height={16} labelSize={22} />
              <Meter label="Recuerdo: 1 semana" value={s.res[2]} at={s.resAt + 70} color={s.color} width={240} height={16} labelSize={22} />
            </Panel>
          </Reveal>
        </div>
      ))}

      {caveat > 0.01 ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: caveat }}>
          <Panel x={360} y={300} w={1200} accent={C.violet} pad={46}>
            <Kicker color={C.violet}>Ojo</Kicker>
            <Title size={56} style={{ marginTop: 8 }}>
              Cada persona es distinta
            </Title>
            <div style={{ display: "flex", gap: 16, marginTop: 26, flexWrap: "wrap" }}>
              {[
                { icon: "heart", t: "Salud" },
                { icon: "tree", t: "Contexto" },
                { icon: "people", t: "Apoyo" },
                { icon: "plus", t: "Muchos otros factores" },
              ].map((it, i) => (
                <Reveal key={it.t} at={c.caveat + 40 + i * 14} dy={14}>
                  <Chip icon={it.icon} text={it.t} color={C.violet} size={28} />
                </Reveal>
              ))}
            </div>
            <Reveal at={c.caveat + 140} dy={16}>
              <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 18 }}>
                <Icon name="target" size={50} color={C.green} />
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 36 }}>
                  Las rutinas no garantizan resultados: <span style={{ color: C.green }}>aumentan las probabilidades</span>.
                </div>
              </div>
            </Reveal>
          </Panel>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
