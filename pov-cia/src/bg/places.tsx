import React from 'react';
import {INK, FONT, rnd} from '../kit/ink';
import {W, H, st, Floor, Wall, Window, Door, Plant, Frame, Bulb} from './common';
import {cocina, plano, Place} from './base';

const Txt: React.FC<{x: number; y: number; s: number; c?: string; rot?: number; children: React.ReactNode}> = ({x, y, s, c = INK, rot = 0, children}) => (
	<text x={x} y={y} fontFamily={FONT} fontWeight={800} fontSize={s} fill={c} textAnchor="middle" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
		{children}
	</text>
);

/* ------------------------------------------------ 1. sala gris sin ventanas ------------------------------------------------ */
export const sala: Place = {
	back: (t) => (
		<g>
			<Wall color="#7d838c" y1={690} trim="#6b7179" trimY={560} />
			{/* concrete panel seams */}
			{[320, 640, 960, 1280, 1600].map((x) => (
				<path key={x} d={`M ${x} 0 L ${x} 560`} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
			))}
			{/* one-way mirror */}
			<rect x={1220} y={170} width={520} height={300} fill="#2c3138" {...st(8)} />
			<path d="M 1270 200 L 1360 300 M 1300 200 L 1460 360" stroke="#5b6470" strokeWidth={10} opacity={0.7} />
			{/* door with no sign */}
			<Door x={180} y={220} w={220} h={470} color="#59606a" />
			<Floor y={690} color="#5d6168" line="rgba(0,0,0,0.25)" rows={5} cols={12} />
			{/* lamp cone */}
			<path d="M 900 170 L 640 1000 L 1280 1000 L 1020 170 Z" fill="#fff6c8" opacity={0.1} />
			<Bulb x={960} y={150} t={t} />
		</g>
	),
	front: () => (
		<g>
			{/* metal table */}
			<rect x={560} y={760} width={800} height={30} rx={6} fill="#a9b0b9" {...st(7)} />
			<path d="M 600 790 L 600 1080 M 1320 790 L 1320 1080" {...st(10)} />
			<path d="M 900 760 L 906 728 L 1010 728 L 1016 760 Z" fill="#f4f1e6" {...st(5)} />
		</g>
	),
};

/* ------------------------------------------------ 2. campo de entrenamiento ------------------------------------------------ */
export const campo: Place = {
	back: (t) => (
		<g>
			<rect x={-50} y={-50} width={W + 100} height={720} fill="#a9d4ef" />
			{[[260, 160], [1100, 110], [1650, 200]].map(([x, y], i) => (
				<path key={i} transform={`translate(${(t * 6 + i * 40) % 80} 0)`} d={`M ${x - 110} ${y} Q ${x - 100} ${y - 50} ${x - 40} ${y - 40} Q ${x - 10} ${y - 90} ${x + 50} ${y - 60} Q ${x + 120} ${y - 70} ${x + 120} ${y} Z`} fill="#fdfcf7" {...st(4)} />
			))}
			{/* distant fence */}
			<rect x={-50} y={600} width={W + 100} height={70} fill="#9bb07a" />
			{Array.from({length: 26}).map((_, i) => (
				<path key={i} d={`M ${i * 80} 560 L ${i * 80} 670`} {...st(5)} stroke="#6b5446" />
			))}
			<path d="M -50 580 L 1970 580 M -50 620 L 1970 620" {...st(5)} stroke="#6b5446" />
			<rect x={-50} y={670} width={W + 100} height={420} fill="#7fb35a" />
			<path d="M -50 670 L 1970 670" {...st(6)} />
			{Array.from({length: 40}).map((_, i) => (
				<path key={i} d={`M ${rnd(i) * W} ${700 + rnd(i + 3) * 360} l 6 -16 l 6 16`} stroke="#5d8f40" strokeWidth={4} fill="none" />
			))}
			{/* brick training wall */}
			<rect x={1260} y={430} width={440} height={300} fill="#b5603f" {...st(7)} />
			{Array.from({length: 6}).map((_, r) => (
				<g key={r}>
					<path d={`M 1260 ${480 + r * 50} L 1700 ${480 + r * 50}`} stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
					{Array.from({length: 5}).map((__, k) => (
						<path key={k} d={`M ${1300 + k * 90 + (r % 2) * 45} ${430 + r * 50} L ${1300 + k * 90 + (r % 2) * 45} ${480 + r * 50}`} stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
					))}
				</g>
			))}
			{/* cones + dummy */}
			{[220, 420, 620].map((x) => (
				<path key={x} d={`M ${x - 34} 900 L ${x} 800 L ${x + 34} 900 Z`} fill="#f08a3a" {...st(6)} />
			))}
			<g>
				<path d="M 1000 920 L 1000 640" {...st(10)} stroke="#8a6a4a" />
				<rect x={950} y={640} width={100} height={150} rx={30} fill="#e9d38a" {...st(7)} />
				<circle cx={1000} cy={600} r={50} fill="#e9d38a" {...st(7)} />
				<circle cx={1000} cy={600} r={18} fill="none" stroke="#e3342f" strokeWidth={8} />
			</g>
		</g>
	),
};

/* ------------------------------------------------ 3. café de esquina ------------------------------------------------ */
export const cafe: Place = {
	back: () => (
		<g>
			<Wall color="#e9dcc4" y1={700} trim="#8a5a3c" trimY={600} />
			{/* striped awning */}
			{Array.from({length: 14}).map((_, i) => (
				<path key={i} d={`M ${i * 150 - 40} 0 L ${i * 150 + 110} 0 L ${i * 150 + 110} 120 Q ${i * 150 + 35} 160 ${i * 150 - 40} 120 Z`} fill={i % 2 ? '#fdfcf7' : '#2f7a5a'} {...st(5)} />
			))}
			<Txt x={960} y={230} s={86} c="#2f7a5a">CAFÉ</Txt>
			{/* shop window with cakes + street reflection */}
			<Window x={260} y={290} w={560} h={290} sky="#cfe7f5" frame="#8a5a3c" bars={1}>
				{[80, 210, 340, 470].map((x) => (
					<g key={x}>
						<rect x={x - 40} y={200} width={80} height={60} rx={8} fill="#f2c7d8" stroke={INK} strokeWidth={4} />
						<rect x={x - 40} y={190} width={80} height={16} rx={6} fill="#fdfcf7" stroke={INK} strokeWidth={4} />
					</g>
				))}
			</Window>
			{/* wall clock (hands spin fast during the 6-hour wait, driven by shots via the "clockFast" extra) */}
			<circle cx={1500} cy={400} r={80} fill="#fdfcf7" {...st(7)} />
			<Plant x={1780} y={700} s={1.1} />
			<Floor y={700} color="#b59a78" line="rgba(0,0,0,0.2)" rows={5} cols={12} />
		</g>
	),
	front: () => (
		<g>
			{/* round café table */}
			<ellipse cx={980} cy={800} rx={260} ry={34} fill="#fdfcf7" {...st(7)} />
			<path d="M 980 834 L 980 1040 M 900 1050 L 1060 1050" {...st(10)} />
		</g>
	),
};

/* ------------------------------------------------ 4. oficina del Director ------------------------------------------------ */
export const direccion: Place = {
	back: () => (
		<g>
			<Wall color="#4d5a6b" y1={700} trim="#3b4553" trimY={560} />
			{/* window with blinds */}
			<rect x={1180} y={130} width={560} height={360} fill="#cfe2ef" {...st(7)} />
			{Array.from({length: 11}).map((_, i) => (
				<rect key={i} x={1190} y={140 + i * 32} width={540} height={18} fill="#e8edf1" stroke={INK} strokeWidth={3} />
			))}
			{/* generic flag on a pole */}
			<path d="M 1000 700 L 1000 170" {...st(10)} stroke="#c9a14a" />
			<path d="M 1000 180 Q 1080 160 1160 190 Q 1150 260 1160 330 Q 1080 300 1000 320 Z" fill="#2f4a78" {...st(6)} />
			<path d="M 1050 230 L 1062 258 L 1092 258 L 1068 274 L 1078 302 L 1050 286 L 1022 302 L 1032 274 L 1008 258 L 1038 258 Z" fill="#fdfcf7" stroke={INK} strokeWidth={3} transform="translate(30 -4) scale(0.8)" />
			{/* filing cabinets */}
			{[160, 380].map((x) => (
				<g key={x}>
					<rect x={x} y={300} width={190} height={400} fill="#8f949b" {...st(7)} />
					{[0, 1, 2].map((k) => (
						<g key={k}>
							<rect x={x + 18} y={320 + k * 125} width={154} height={105} fill="#a9aeb5" {...st(5)} />
							<rect x={x + 70} y={360 + k * 125} width={50} height={14} rx={6} fill="#d9dde2" {...st(4)} />
						</g>
					))}
				</g>
			))}
			<Frame x={620} y={180} w={220} h={170} fill="#e8e2d4">
				<rect x={30} y={30} width={130} height={12} fill="#aaa" />
				<rect x={30} y={60} width={90} height={12} fill="#aaa" />
				<circle cx={150} cy={100} r={16} fill="#c9a14a" />
			</Frame>
			<Floor y={700} color="#5a4636" line="rgba(0,0,0,0.25)" rows={5} cols={12} />
		</g>
	),
	front: () => (
		<g>
			<rect x={600} y={760} width={760} height={260} fill="#3a2a20" {...st(7)} />
			<rect x={570} y={730} width={820} height={40} rx={8} fill="#5a4030" {...st(7)} />
			<path d="M 1180 730 L 1190 694 L 1270 694 L 1280 730 Z" fill="#c9a14a" {...st(5)} />
			<rect x={700} y={690} width={130} height={42} rx={4} fill="#d9b26a" {...st(5)} />
			<text x={765} y={718} fontFamily={FONT} fontWeight={800} fontSize={16} textAnchor="middle" fill="#c0282d">CONFIDENCIAL</text>
		</g>
	),
};

export const PLACES: Record<string, Place> = {
	sala,
	campo,
	cafe,
	cocina,
	direccion,
	montaje: plano('#f6d58a', '#d98a3a'),
	cierre: plano('#9fc0e8', '#2f4a78'),
};
