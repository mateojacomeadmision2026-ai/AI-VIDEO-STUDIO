import React from "react";
import { HIP_AMP, LEG } from "./walk";

type P = { x: number; y: number };
const rad = (d: number) => (d * Math.PI) / 180;
// Angle measured from straight down; positive swings toward +x (forward / facing right).
const limb = (o: P, angle: number, len: number): P => ({
  x: o.x + Math.sin(rad(angle)) * len,
  y: o.y + Math.cos(rad(angle)) * len,
});

type Props = {
  phase: number;
  amount: number;
  /** 0 = slumped / introspective, 1 = upright / decided. */
  resolve: number;
  breath: number;
  color: string;
};

/**
 * Side-profile human silhouette facing right, built from simple forward kinematics.
 * Origin (0,0) is the ground contact point under the hips.
 */
export const Silhouette: React.FC<Props> = ({ phase, amount, resolve, breath, color }) => {
  const TAU = Math.PI * 2;

  const leg = (p: number) => {
    const s = Math.sin(TAU * p);
    const c = Math.cos(TAU * p);
    // Standing: feet slightly apart so the legs read as two.
    const hipA = HIP_AMP * amount * s + (1 - Math.min(1, amount)) * 6 * Math.sign(Math.sin(TAU * (p + 0.25)) || 1);
    // Knee flexes mostly during swing (hip moving forward), a little at heel strike.
    const knee = amount * (6 + 42 * Math.pow(Math.max(0, c), 1.6) + 6 * Math.max(0, s));
    const shinA = hipA - knee;
    // Toe-off: foot pitches when the leg trails behind, otherwise roughly flat.
    const footPitch = amount * (22 * Math.max(0, -s) * Math.max(0, -c) * 1.6) + 0;
    return { hipA, shinA, footPitch };
  };

  const L1 = leg(phase);
  const L2 = leg(phase + 0.5);

  const hip0: P = { x: 0, y: -(LEG.thigh + LEG.shin + 14) };
  const build = (l: ReturnType<typeof leg>, hip: P) => {
    const knee = limb(hip, l.hipA, LEG.thigh);
    const ankle = limb(knee, l.shinA, LEG.shin);
    const fp = rad(l.footPitch);
    const heel = { x: ankle.x - 12, y: ankle.y + 12 };
    const toe = { x: ankle.x + Math.cos(fp) * 48, y: ankle.y + 10 + Math.sin(fp) * 30 };
    return { hip, knee, ankle, heel, toe };
  };

  // Ground the figure: lowest foot point sits on y = 0 (produces the natural bob).
  let a = build(L1, hip0);
  let b = build(L2, hip0);
  const lowest = Math.max(a.heel.y, a.toe.y, b.heel.y, b.toe.y) + 4;
  const hip: P = { x: 0, y: hip0.y - lowest };
  a = build(L1, hip);
  b = build(L2, hip);

  // Torso & head, described in a spine frame: u = up the spine from the hip, v = forward.
  const lean = -4 + 9 * resolve + 2 * amount; // degrees forward
  const up = { x: Math.sin(rad(lean)), y: -Math.cos(rad(lean)) };
  const fwd = { x: Math.cos(rad(lean)), y: Math.sin(rad(lean)) };
  const sp = (u: number, v: number): P => ({ x: hip.x + up.x * u + fwd.x * v, y: hip.y + up.y * u + fwd.y * v });
  const b1 = breath * 2;
  const shoulder = sp(178, -6);
  const outline: P[] = [
    sp(-24, -40), sp(30, -36), sp(80, -34), sp(140, -44 - b1 * 0.5), sp(190, -30), // back
    sp(206, -6), sp(196, 22), // shoulder top / collar
    sp(150, 40 + b1), sp(95, 34), sp(40, 36), sp(-24, 40), // chest, belly, hem
  ];
  // Smooth closed path through midpoints.
  const mp = (a: P, c: P) => ({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 });
  let torso = "";
  outline.forEach((pt, i) => {
    const nx = outline[(i + 1) % outline.length];
    const m = mp(pt, nx);
    torso += i === 0 ? `M ${m.x} ${m.y} ` : `Q ${pt.x} ${pt.y} ${m.x} ${m.y} `;
  });
  const p0 = outline[0], m0 = mp(p0, outline[1]);
  torso += `Q ${p0.x} ${p0.y} ${m0.x} ${m0.y} Z`;

  const headTilt = 16 * (1 - resolve) - 6 * resolve; // + = looking down
  const neckBase = sp(200, 4);
  const neckTop = { x: neckBase.x + 6 + headTilt * 0.5, y: neckBase.y - 20 };
  const head = { x: neckTop.x + 2 + headTilt * 0.6, y: neckTop.y - 26 };
  // Arms swing opposite to legs.
  const arm = (p: number) => {
    const s = Math.sin(TAU * p);
    const upper = lean - 20 * amount * s + (1 - Math.min(1, amount)) * 5;
    const elbowBend = 10 + amount * (14 + 12 * Math.max(0, -s));
    const elbow = limb(shoulder, upper, 112);
    const wrist = limb(elbow, upper + elbowBend, 100);
    return { elbow, wrist };
  };
  const armFar = arm(phase); // far arm moves with near leg
  const armNear = arm(phase + 0.5);

  const line = (p: P, q: P, w: number, key: string) => (
    <line key={key} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={w} strokeLinecap="round" />
  );
  const legEls = (g: ReturnType<typeof build>, k: string) => [
    line(g.hip, g.knee, 58, k + "t"),
    line(g.knee, g.ankle, 40, k + "s"),
    <path
      key={k + "f"}
      d={`M ${g.heel.x} ${g.heel.y} L ${g.ankle.x - 6} ${g.ankle.y - 10} L ${g.toe.x - 4} ${g.toe.y - 14} L ${g.toe.x} ${g.toe.y} Z`}
      fill={color}
      stroke={color}
      strokeWidth={10}
      strokeLinejoin="round"
    />,
  ];

  return (
    <g>
      {/* far side limbs first */}
      {line(shoulder, armFar.elbow, 32, "fa1")}
      {line(armFar.elbow, armFar.wrist, 27, "fa2")}
      {legEls(b, "b")}
      {legEls(a, "a")}
      <path d={torso} fill={color} />
      {line(sp(-6, -4), sp(6, 4), 70, "pelvis")}
      {line(neckBase, neckTop, 40, "neck")}
      {/* head in profile, facing right: skull, jaw, nose */}
      <g transform={`rotate(${headTilt} ${head.x} ${head.y + 20})`}>
        <ellipse cx={head.x - 4} cy={head.y} rx={31} ry={37} fill={color} />
        <path
          d={`M ${head.x - 18} ${head.y + 20} Q ${head.x + 6} ${head.y + 44} ${head.x + 22} ${head.y + 30}
              L ${head.x + 28} ${head.y + 8} L ${head.x + 36} ${head.y + 2} L ${head.x + 28} ${head.y - 8}
              L ${head.x + 24} ${head.y - 18} Z`}
          fill={color}
        />
        {/* short hair volume at the back */}
        <ellipse cx={head.x - 12} cy={head.y - 10} rx={26} ry={28} fill={color} />
      </g>
      {line(shoulder, armNear.elbow, 34, "na1")}
      {line(armNear.elbow, armNear.wrist, 28, "na2")}
      <circle cx={armNear.wrist.x + 2} cy={armNear.wrist.y + 6} r={15} fill={color} />
      <circle cx={armFar.wrist.x + 2} cy={armFar.wrist.y + 6} r={14} fill={color} />
    </g>
  );
};
