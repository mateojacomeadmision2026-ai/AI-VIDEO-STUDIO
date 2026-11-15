import React from "react";

/** Iconos lineales propios (viewBox 24x24). */
const P: Record<string, React.ReactNode> = {
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <line x1="10.5" y1="18.5" x2="13.5" y2="18.5" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  bellOff: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <line x1="3.5" y1="3.5" x2="20.5" y2="20.5" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line
            key={i}
            x1={12 + Math.cos(a) * 6.8}
            y1={12 + Math.sin(a) * 6.8}
            x2={12 + Math.cos(a) * 9.2}
            y2={12 + Math.sin(a) * 9.2}
          />
        );
      })}
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  book: (
    <>
      <path d="M3.5 5.5c3-1.3 6-1.3 8.5.5v13c-2.5-1.8-5.5-1.8-8.5-.5z" />
      <path d="M20.5 5.5c-3-1.3-6-1.3-8.5.5v13c2.5-1.8 5.5-1.8 8.5-.5z" />
    </>
  ),
  run: (
    <>
      <circle cx="14.5" cy="4.5" r="2" />
      <path d="M8 21l3-6 3 2.5V22" />
      <path d="M6 12.5l3-3.5 4 .5 2.5 3.5 3 .5" />
      <path d="M11 15l2-5.5" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11" />
    </>
  ),
  apple: (
    <>
      <path d="M12 7.5c-1.5-1-5.5-1.5-6.5 2.5s1 9.5 3.5 10.5c1.3.5 2-.3 3-.3s1.7.8 3 .3c2.5-1 4.5-6.5 3.5-10.5s-5-3.5-6.5-2.5z" />
      <path d="M12 7.5c0-2 1-3.5 3-4" />
    </>
  ),
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  wind: (
    <>
      <path d="M3 9h11a3 3 0 1 0-3-3" />
      <path d="M3 13h15a3 3 0 1 1-3 3" />
      <path d="M3 17h7" />
    </>
  ),
  people: (
    <>
      <circle cx="8.5" cy="8" r="3" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M3 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6" />
      <path d="M14.5 14.3c3 0 5.5 2 5.5 5.2" />
    </>
  ),
  tree: (
    <>
      <path d="M12 3l6 8h-3.5l4.5 6H5l4.5-6H6z" />
      <line x1="12" y1="17" x2="12" y2="21.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  check: <path d="M4.5 12.5l5 5 10-11" />,
  x: <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />,
  bolt: <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" />,
  eye: (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  door: (
    <>
      <path d="M5 21V3.5h11V21" />
      <path d="M3 21h16" />
      <circle cx="13" cy="12.5" r="0.9" />
    </>
  ),
  bed: (
    <>
      <path d="M2.5 19V6M2.5 15h19v4M21.5 15v-3a3 3 0 0 0-3-3H10v6" />
      <circle cx="6.5" cy="11" r="2" />
    </>
  ),
  brain: (
    <>
      <path d="M9.5 4.5a3 3 0 0 0-5 2.2 3 3 0 0 0-1 5 3 3 0 0 0 1.5 4.6 3 3 0 0 0 4.5 2.7V4.5z" />
      <path d="M14.5 4.5a3 3 0 0 1 5 2.2 3 3 0 0 1 1 5 3 3 0 0 1-1.5 4.6 3 3 0 0 1-4.5 2.7V4.5z" />
      <path d="M9.5 9H7.5M14.5 9h2M9.5 14H7M14.5 14H17" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 17.5h6M10 21h4" />
      <path d="M8.5 14.5a6 6 0 1 1 7 0c-.8.6-1.5 1.6-1.5 3h-4c0-1.4-.7-2.4-1.5-3z" />
    </>
  ),
  question: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5" />
      <circle cx="12" cy="17" r="0.6" />
    </>
  ),
  pencil: (
    <>
      <path d="M15.5 4.5l4 4L8 20H4v-4z" />
      <path d="M13 7l4 4" />
    </>
  ),
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  star: <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />,
  heart: <path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z" />,
  sofa: (
    <>
      <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
      <path d="M2.5 13a1.5 1.5 0 0 1 3 0v1.5h13V13a1.5 1.5 0 0 1 3 0v5h-19z" />
      <path d="M5 18v2M19 18v2" />
    </>
  ),
  hourglass: (
    <>
      <path d="M6 3h12M6 21h12" />
      <path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9" />
    </>
  ),
  stretch: (
    <>
      <circle cx="12" cy="4" r="2" />
      <path d="M4 7.5l8 2 8-2M12 9.5v5l-4 6.5M12 14.5l4 6.5" />
    </>
  ),
  far: (
    <>
      <path d="M2 18l6-8 4 5 3-3 7 6z" />
      <circle cx="17" cy="6" r="2" />
    </>
  ),
  repeat: (
    <>
      <path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3" />
    </>
  ),
  flame: <path d="M12 21c-3.5 0-6-2.5-6-6 0-4 4-6 4-10 2.5 1.5 4 4 4 6 1-1 1.5-2 1.5-3 2 1.5 2.5 4.5 2.5 7 0 3.5-2.5 6-6 6z" />,
  balls: (
    <>
      <circle cx="6" cy="16" r="2.5" />
      <circle cx="12" cy="6" r="2.5" />
      <circle cx="18" cy="16" r="2.5" />
    </>
  ),
  shield: <path d="M12 3l7.5 3v6c0 4.5-3.3 7.8-7.5 9-4.2-1.2-7.5-4.5-7.5-9V6z" />,
  play: <path d="M8 5l11 7-11 7z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowDown: <path d="M12 5v14M6 13l6 6 6-6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  sparkle: <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />,
  coffee: (
    <>
      <path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
    </>
  ),
};

export type IconName = keyof typeof P;

export const Icon: React.FC<{
  name: IconName | string;
  size?: number;
  color?: string;
  stroke?: number;
  fill?: string;
  style?: React.CSSProperties;
}> = ({ name, size = 48, color = "currentColor", stroke = 1.7, fill = "none", style }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    {P[name] ?? P.question}
  </svg>
);
