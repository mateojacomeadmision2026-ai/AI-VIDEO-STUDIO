import React from 'react';
import {INK, FONT, rnd} from '../kit/ink';
import {W, H, st, Floor, Wall, Window, Door, Plant, Frame, Bulb} from './common';

/* Each place: back(t) drawn behind the characters, front(t) drawn over them (counters, desks, tables). */
export type Place = {back: (t: number) => React.ReactNode; front?: (t: number) => React.ReactNode};

const Txt: React.FC<{x: number; y: number; s: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: number; rot?: number; children: React.ReactNode}> = ({x, y, s, c = INK, a = 'middle', w = 800, rot = 0, children}) => (
	<text x={x} y={y} fontFamily={FONT} fontWeight={w} fontSize={s} fill={c} textAnchor={a} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
		{children}
	</text>
);

const NightCity: React.FC<{w: number; h: number; seed?: number}> = ({w, h, seed = 1}) => (
	<g>
		<rect width={w} height={h} fill="#1c2340" />
		{Array.from({length: 18}).map((_, i) => (
			<circle key={i} cx={rnd(seed + i) * w} cy={rnd(seed + i * 3) * h * 0.4} r={2 + rnd(i) * 2} fill="#e9e6c8" />
		))}
		{Array.from({length: 9}).map((_, i) => {
			const bw = w / 7;
			const bh = h * (0.35 + rnd(seed + i * 7) * 0.4);
			const x = i * bw * 0.8 - 20;
			return (
				<g key={i}>
					<rect x={x} y={h - bh} width={bw} height={bh} fill={i % 2 ? '#2b3358' : '#323b63'} {...st(4)} />
					{Array.from({length: 6}).map((__, j) => (
						<rect key={j} x={x + 14 + (j % 2) * (bw / 2 - 6)} y={h - bh + 20 + Math.floor(j / 2) * 46} width={bw / 2 - 28} height={24} fill={rnd(i * 13 + j) > 0.45 ? '#f3d77a' : '#262c4a'} />
					))}
				</g>
			);
		})}
	</g>
);

const Shelf: React.FC<{x: number; y: number; w: number; seed: number}> = ({x, y, w, seed}) => {
	const cols = ['#e4583c', '#f2c230', '#3e7bd8', '#4f9a4a', '#f08a3a', '#b05fc1', '#f4efe6'];
	const items = [];
	let cx = x + 10;
	let k = 0;
	while (cx < x + w - 50) {
		const iw = 34 + rnd(seed + k) * 30;
		const ih = 50 + rnd(seed + k * 2) * 50;
		items.push(<rect key={k} x={cx} y={y - ih} width={iw} height={ih} rx={4} fill={cols[Math.floor(rnd(seed * 3 + k) * cols.length)]} {...st(4)} />);
		cx += iw + 8;
		k++;
	}
	return (
		<g>
			{items}
			<rect x={x - 10} y={y} width={w + 20} height={18} fill="#a8774f" {...st(5)} />
		</g>
	);
};

/* ------------------------------------------------ 1. tienda de barrio (noche) ------------------------------------------------ */
export const tienda: Place = {
	back: (t) => (
		<g>
			<Wall color="#e9c98a" y1={700} trim="#c99a5c" trimY={560} />
			{/* open door to the night street */}
			<rect x={70} y={170} width={330} height={530} fill="#e9e2d4" {...st(6)} />
			<svg x={86} y={186} width={298} height={514}>
				<NightCity w={298} h={514} seed={4} />
			</svg>
			<rect x={86} y={186} width={298} height={514} fill="none" {...st(5)} />
			{/* shelves */}
			<rect x={560} y={140} width={1260} height={430} fill="#c49766" {...st(6)} />
			<Shelf x={590} y={260} w={1200} seed={2} />
			<Shelf x={590} y={400} w={1200} seed={9} />
			<Shelf x={590} y={540} w={1200} seed={17} />
			{/* sign */}
			<rect x={860} y={40} width={640} height={86} rx={12} fill="#e4583c" {...st(7)} />
			<Txt x={1180} y={102} s={62} c="#fff8e6">VÍVERES LA ESQUINA</Txt>
			<Floor y={700} color="#b98f62" line="rgba(40,25,10,0.3)" vx={1100} />
			<Bulb x={1180} y={180} t={t} />
		</g>
	),
	front: () => (
		<g>
			{/* counter */}
			<rect x={760} y={690} width={1200} height={300} fill="#a0643c" {...st(7)} />
			<rect x={740} y={668} width={1240} height={34} rx={8} fill="#c48455" {...st(7)} />
			<rect x={800} y={740} width={380} height={190} rx={8} fill="rgba(255,255,255,0.18)" {...st(5)} />
			{/* bread basket + register */}
			<path d="M 1300 668 L 1320 610 L 1480 610 L 1500 668 Z" fill="#d79a52" {...st(6)} />
			{[1340, 1390, 1440].map((x) => (
				<ellipse key={x} cx={x} cy={604} rx={34} ry={20} fill="#e9b36a" {...st(5)} />
			))}
			<rect x={1600} y={560} width={170} height={110} rx={10} fill="#7d8a96" {...st(6)} />
			<rect x={1620} y={575} width={130} height={40} fill="#bfe6c8" {...st(4)} />
			{/* tickets display */}
			<rect x={1040} y={560} width={150} height={110} rx={6} fill="#fbe78a" {...st(6)} />
			<Txt x={1115} y={612} s={30}>LOTERÍA</Txt>
			<Txt x={1115} y={648} s={24} c="#e4583c">$1</Txt>
		</g>
	),
};

/* ------------------------------------------------ 2. cuarto alquilado ------------------------------------------------ */
export const cuarto: (night?: boolean) => Place = (night = false) => ({
	back: (t) => (
		<g>
			<Wall color={night ? '#5d6a8c' : '#a9b6c9'} y1={690} />
			{/* cracks + stains */}
			<path d="M 1460 160 l 30 50 l -18 40 l 26 52 M 300 380 l -22 36 l 16 30" fill="none" {...st(4)} />
			<ellipse cx={560} cy={170} rx={90} ry={40} fill="rgba(0,0,0,0.07)" />
			<Window x={1260} y={210} w={320} h={250} sky={night ? '#1c2340' : '#a7d8f2'} bars={2}>
				{night ? <circle cx={240} cy={70} r={34} fill="#f3eec8" /> : <circle cx={240} cy={70} r={40} fill="#fff2a8" />}
			</Window>
			{/* poster */}
			<rect x={330} y={190} width={190} height={250} fill="#f2c230" transform="rotate(-4 425 315)" {...st(6)} />
			<Txt x={425} y={310} s={44} rot={-4}>SUEÑA</Txt>
			<Txt x={425} y={360} s={44} rot={-4}>EN</Txt>
			<Txt x={425} y={410} s={44} rot={-4}>GRANDE</Txt>
			<Floor y={690} color={night ? '#6e5a4a' : '#9b7c60'} line="rgba(30,20,10,0.25)" rows={4} cols={10} />
			{/* mattress on the floor */}
			<rect x={260} y={790} width={760} height={110} rx={26} fill="#e7e2d6" {...st(7)} />
			<rect x={260} y={770} width={760} height={60} rx={26} fill="#f4f0e6" {...st(7)} />
			<path d="M 380 790 l 0 40 M 520 790 l 0 40 M 660 790 l 0 40 M 800 790 l 0 40" stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
			<rect x={290} y={736} width={170} height={64} rx={24} fill="#fdfcf7" {...st(6)} />
			<path d="M 640 770 Q 760 742 900 770 L 1010 780 L 1010 830 L 640 830 Z" fill="#7a9cc6" {...st(6)} />
			{/* clothes pile + box */}
			<path d="M 1450 900 Q 1500 820 1580 850 Q 1650 810 1700 880 Q 1720 910 1690 920 L 1460 920 Z" fill="#c45a5a" {...st(6)} />
			<rect x={1220} y={790} width={160} height={120} fill="#c49766" {...st(6)} />
			<path d="M 1220 820 L 1380 820" {...st(4)} />
			<Bulb x={960} y={170} t={t} on />
		</g>
	),
});

/* ------------------------------------------------ 3. oficina del asesor ------------------------------------------------ */
export const oficina: Place = {
	back: () => (
		<g>
			<Wall color="#c9ccd1" y1={700} trim="#a9adb4" trimY={600} />
			{/* panoramic window with skyline */}
			<Window x={980} y={130} w={760} h={410} sky="#bcd9ec" bars={2}>
				{Array.from({length: 9}).map((_, i) => (
					<rect key={i} x={i * 90 - 10} y={160 + rnd(i + 40) * 160} width={80} height={400} fill={i % 2 ? '#8ea3b8' : '#a4b6c8'} stroke={INK} strokeWidth={3} />
				))}
			</Window>
			{/* diplomas */}
			<Frame x={200} y={170} w={200} h={150}>
				<rect x={30} y={30} width={110} height={10} fill="#aaa" />
				<rect x={30} y={60} width={80} height={10} fill="#aaa" />
				<circle cx={130} cy={90} r={14} fill="#d7302b" />
			</Frame>
			<Frame x={460} y={200} w={200} h={150}>
				<rect x={30} y={30} width={110} height={10} fill="#aaa" />
				<rect x={30} y={60} width={80} height={10} fill="#aaa" />
				<circle cx={130} cy={90} r={14} fill="#2f6fd6" />
			</Frame>
			{/* bookshelf */}
			<rect x={190} y={400} width={420} height={300} fill="#6b5446" {...st(6)} />
			{[440, 540, 640].map((y, r) => (
				<g key={y}>
					{Array.from({length: 9}).map((_, i) => (
						<rect key={i} x={208 + i * 44} y={y - 60 - rnd(r * 9 + i) * 20} width={36} height={60 + rnd(r * 9 + i) * 20} fill={['#8f949b', '#3d4752', '#a24b3c', '#c9a14a'][(i + r) % 4]} {...st(3)} />
					))}
					<rect x={190} y={y} width={420} height={14} fill="#55433a" {...st(4)} />
				</g>
			))}
			<Plant x={820} y={700} s={1.1} />
			<Floor y={700} color="#8f8a86" line="rgba(0,0,0,0.18)" rows={5} cols={12} />
		</g>
	),
	front: () => (
		<g>
			{/* desk */}
			<rect x={560} y={740} width={800} height={260} fill="#4b3a30" {...st(7)} />
			<rect x={530} y={712} width={860} height={40} rx={8} fill="#6b5446" {...st(7)} />
			<rect x={700} y={650} width={150} height={64} rx={4} fill="#f4f0e6" {...st(5)} transform="rotate(-4 775 680)" />
			<path d="M 720 668 L 820 664 M 720 686 L 800 684" stroke="#999" strokeWidth={4} />
			<rect x={1220} y={600} width={140} height={112} rx={6} fill="#2a2a2e" {...st(5)} />
			<rect x={1266} y={700} width={50} height={14} fill="#555" {...st(4)} />
		</g>
	),
};

/* ------------------------------------------------ 4. call center ------------------------------------------------ */
const Cubicle: React.FC<{x: number; y: number; s: number; seed: number}> = ({x, y, s, seed}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-160} y={-170} width={320} height={170} fill="#8ea3b8" {...st(6 / s)} />
		<rect x={-110} y={-250} width={120} height={84} rx={6} fill="#2a2a2e" {...st(6 / s)} />
		<rect x={-98} y={-238} width={96} height={60} fill={rnd(seed) > 0.5 ? '#6fb6e8' : '#8fd18a'} />
		<circle cx={60} cy={-212} r={34} fill={['#e9b48a', '#c98d62', '#b97a50', '#f1c8a0'][seed % 4]} {...st(6 / s)} />
		<path d="M 26 -230 Q 60 -270 94 -230" stroke="#2b2b2b" strokeWidth={8 / s} fill="none" />
	</g>
);

export const callcenter: Place = {
	back: (t) => (
		<g>
			<Wall color="#d4dbe4" y1={600} />
			{/* ceiling lights */}
			{[300, 760, 1220, 1680].map((x) => (
				<rect key={x} x={x - 120} y={20} width={240} height={30} rx={6} fill="#f7f6ee" {...st(5)} />
			))}
			{/* clock + poster */}
			<circle cx={1500} cy={210} r={70} fill="#fdfcf7" {...st(7)} />
			<path d={`M 1500 210 L ${1500 + Math.sin(t * 0.2) * 44} ${210 - Math.cos(t * 0.2) * 44} M 1500 210 L 1530 230`} {...st(6)} />
			<rect x={240} y={140} width={420} height={170} rx={8} fill="#e4583c" {...st(6)} />
			<Txt x={450} y={210} s={50} c="#fff8e6">META DEL DÍA</Txt>
			<Txt x={450} y={278} s={62} c="#fff8e6">120 LLAMADAS</Txt>
			<Floor y={600} color="#6f7f94" line="rgba(0,0,0,0.22)" rows={6} cols={16} />
			{/* rows of cubicles in perspective */}
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Cubicle key={`a${i}`} x={180 + i * 300} y={640} s={0.62} seed={i} />
			))}
			{[0, 1, 2, 3, 4].map((i) => (
				<Cubicle key={`b${i}`} x={120 + i * 420} y={740} s={0.8} seed={i + 7} />
			))}
		</g>
	),
	front: () => (
		<g>
			{/* own desk in the foreground */}
			<rect x={-40} y={900} width={W + 80} height={200} fill="#8ea3b8" {...st(7)} />
			<rect x={-40} y={884} width={W + 80} height={28} fill="#a9b9c9" {...st(7)} />
		</g>
	),
};

/* ------------------------------------------------ 5. cocina de mamá ------------------------------------------------ */
export const cocina: Place = {
	back: () => (
		<g>
			<Wall color="#f3dc9a" y1={680} />
			{/* tiles band */}
			<rect x={-50} y={380} width={W + 100} height={300} fill="#f8f3e6" />
			{Array.from({length: 26}).map((_, i) => (
				<path key={i} d={`M ${i * 80} 380 L ${i * 80} 680`} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
			))}
			{[460, 540, 620].map((y) => (
				<path key={y} d={`M -50 ${y} L ${W + 50} ${y}`} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
			))}
			<path d="M -50 380 L 1970 380" {...st(5)} />
			<Window x={760} y={130} w={400} h={230} sky="#a7d8f2" bars={2} />
			<path d="M 730 110 Q 800 250 760 380 L 730 380 Z M 1190 110 Q 1120 250 1160 380 L 1190 380 Z" fill="#e4583c" {...st(5)} />
			{/* stove + pot */}
			<rect x={1380} y={430} width={300} height={250} fill="#e9e9e9" {...st(7)} />
			<rect x={1380} y={410} width={300} height={30} fill="#cfcfcf" {...st(6)} />
			<path d="M 1450 410 L 1450 330 L 1610 330 L 1610 410" fill="#9aa5ad" {...st(6)} />
			<rect x={1440} y={318} width={180} height={22} rx={8} fill="#7d8890" {...st(5)} />
			{/* fridge */}
			<rect x={1730} y={200} width={200} height={480} rx={18} fill="#f4f6f8" {...st(7)} />
			<path d="M 1730 360 L 1930 360 M 1760 250 L 1760 320 M 1760 400 L 1760 480" {...st(6)} />
			{/* picture */}
			<Frame x={260} y={150} w={180} h={220} fill="#bfe0f2">
				<circle cx={76} cy={80} r={36} fill="#f2c230" />
				<path d="M 0 192 Q 76 110 152 192 Z" fill="#4f9a4a" />
			</Frame>
			<Floor y={680} color="#c9693f" line="rgba(0,0,0,0.2)" rows={5} cols={12} />
		</g>
	),
	front: () => (
		<g>
			{/* table with tablecloth */}
			<path d="M 380 760 L 1540 760 L 1580 1000 L 340 1000 Z" fill="#f6f2ea" {...st(7)} />
			{Array.from({length: 8}).map((_, i) => (
				<path key={i} d={`M ${400 + i * 150} 760 L ${380 + i * 160} 1000`} stroke="#e4583c" strokeWidth={14} opacity={0.5} />
			))}
			<path d="M 380 760 L 1540 760 L 1580 1000 L 340 1000 Z" fill="none" {...st(7)} />
		</g>
	),
};

/* ------------------------------------------------ 6. calle de noche ------------------------------------------------ */
export const CarSport: React.FC<{color?: string; x?: number; y?: number; s?: number; t?: number}> = ({color = '#e3342f', x = 0, y = 0, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={6} rx={420} ry={28} fill="rgba(0,0,0,0.25)" />
		<path d="M -420 -20 Q -430 -110 -330 -120 L -180 -130 Q -100 -230 60 -226 Q 180 -222 260 -140 L 380 -120 Q 440 -110 430 -20 Z" fill={color} {...st(8)} />
		<path d="M -150 -136 Q -80 -210 40 -208 L 40 -138 Z M 70 -208 Q 170 -204 230 -140 L 70 -138 Z" fill="#9fd6f5" {...st(6)} />
		<path d="M -400 -70 L 410 -70" stroke="rgba(255,255,255,0.35)" strokeWidth={8} />
		<rect x={360} y={-104} width={60} height={24} rx={8} fill="#fff3b0" {...st(5)} />
		<rect x={-424} y={-100} width={46} height={22} rx={8} fill="#ff6b5b" {...st(5)} />
		{[-250, 250].map((wx) => (
			<g key={wx}>
				<circle cx={wx} cy={-20} r={72} fill="#222" {...st(8)} />
				<circle cx={wx} cy={-20} r={36} fill="#c9ccd1" {...st(6)} />
			</g>
		))}
	</g>
);

export const calleNoche: Place = {
	back: (t) => (
		<g>
			<svg width={W} height={760}>
				<NightCity w={W} h={760} seed={11} />
			</svg>
			<rect x={-50} y={700} width={W + 100} height={80} fill="#7d7f86" {...st(6)} />
			<rect x={-50} y={780} width={W + 100} height={320} fill="#3c3f47" />
			{Array.from({length: 8}).map((_, i) => (
				<rect key={i} x={i * 280 - ((t * 0) % 280)} y={960} width={150} height={16} fill="#e9e6c8" />
			))}
			{/* street lamp */}
			<path d="M 1650 720 L 1650 180 Q 1650 130 1600 130 L 1540 130" fill="none" {...st(12)} stroke="#2b2b2b" />
			<path d="M 1650 720 L 1650 180 Q 1650 130 1600 130 L 1540 130" fill="none" stroke="#596070" strokeWidth={6} />
			<path d="M 1500 128 L 1580 128 L 1560 158 L 1520 158 Z" fill="#fff3b0" {...st(5)} />
			<path d="M 1520 160 L 1360 760 L 1740 760 L 1560 160 Z" fill="#fff3b0" opacity={0.12} />
		</g>
	),
};

/* ------------------------------------------------ 7. discoteca ------------------------------------------------ */
export const disco: Place = {
	back: (t) => {
		const cols = ['#ff4fa3', '#45d4ff', '#b45cff', '#ffd23f'];
		return (
			<g>
				<rect x={-50} y={-50} width={W + 100} height={H + 100} fill="#1b1230" />
				{/* light beams */}
				{[0, 1, 2, 3].map((i) => {
					const a = Math.sin(t * 0.9 + i * 1.7) * 28;
					return <path key={i} d="M 0 0 L -120 1100 L 120 1100 Z" fill={cols[i]} opacity={0.16} transform={`translate(${300 + i * 440} -20) rotate(${a})`} />;
				})}
				{/* mirror ball */}
				<path d="M 960 -10 L 960 90" {...st(5)} stroke="#aaa" />
				<circle cx={960} cy={150} r={64} fill="#c9ccd1" {...st(6)} />
				{Array.from({length: 5}).map((_, i) => (
					<path key={i} d={`M ${900 + i * 30} 96 L ${900 + i * 30} 204`} stroke="#8a8f98" strokeWidth={3} />
				))}
				{/* bar shelves with bottles */}
				<rect x={120} y={300} width={600} height={260} fill="#2c1f45" {...st(6)} />
				{Array.from({length: 10}).map((_, i) => (
					<rect key={i} x={140 + i * 56} y={380 - (i % 3) * 20} width={30} height={90 + (i % 3) * 20} rx={6} fill={cols[i % 4]} opacity={0.85} {...st(4)} />
				))}
				{/* dance floor */}
				<rect x={-50} y={700} width={W + 100} height={400} fill="#120b22" />
				{Array.from({length: 10}).map((_, i) =>
					Array.from({length: 3}).map((__, j) => {
						const on = rnd(i * 7 + j * 13 + Math.floor(t * 2.5)) > 0.5;
						return <rect key={`${i}-${j}`} x={i * 200 - 40} y={710 + j * 130} width={190} height={120} fill={on ? cols[(i + j) % 4] : '#24183c'} opacity={on ? 0.55 : 1} stroke="#0b0716" strokeWidth={6} />;
					}),
				)}
				{/* VIP couch */}
				<path d="M 1100 640 Q 1100 520 1220 520 L 1780 520 Q 1880 520 1880 640 L 1880 760 L 1100 760 Z" fill="#7a1f4a" {...st(7)} />
				<Txt x={1490} y={480} s={56} c="#ffd23f">VIP</Txt>
			</g>
		);
	},
	front: (t) => (
		<g>
			<rect x={1080} y={790} width={640} height={40} rx={10} fill="#d9d4e8" {...st(7)} />
			<path d="M 1140 830 L 1120 1000 M 1660 830 L 1680 1000" {...st(8)} />
			{/* bottles with sparklers on the table */}
			{[1220, 1400, 1580].map((x, i) => (
				<g key={x} transform={`translate(${x} 790)`}>
					<path d="M -6 -100 L 6 -100 L 6 -80 Q 20 -70 20 -50 L 20 0 L -20 0 L -20 -50 Q -20 -70 -6 -80 Z" fill="#2c3a2e" {...st(5)} />
					<path d="M 0 -100 L 0 -126" {...st(4)} />
					{[0, 1, 2, 3, 4, 5].map((k) => {
						const a = (k / 6) * Math.PI * 2 + t * 10 + i;
						return <path key={k} d={`M 0 -128 L ${Math.cos(a) * 26} ${-128 + Math.sin(a) * 26}`} stroke={k % 2 ? '#ffe66b' : '#ff9e3d'} strokeWidth={5} strokeLinecap="round" />;
					})}
				</g>
			))}
		</g>
	),
};

/* ------------------------------------------------ 8. concesionario ------------------------------------------------ */
export const CarSedan: React.FC<{color: string; x: number; y: number; s?: number; flip?: boolean}> = ({color, x, y, s = 1, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<ellipse cx={0} cy={6} rx={400} ry={26} fill="rgba(0,0,0,0.2)" />
		<path d="M -400 -30 Q -410 -130 -300 -140 L -200 -150 Q -120 -270 40 -270 Q 190 -270 250 -160 L 360 -140 Q 420 -126 410 -30 Z" fill={color} {...st(8)} />
		<path d="M -170 -156 Q -100 -246 0 -246 L 0 -158 Z M 30 -246 Q 170 -246 214 -160 L 30 -158 Z" fill="#cfe9f7" {...st(6)} />
		<path d="M -60 -100 L -20 -100 M 60 -100 L 100 -100" {...st(6)} />
		<rect x={340} y={-120} width={60} height={24} rx={8} fill="#fff3b0" {...st(5)} />
		<path d="M -390 -80 L 400 -80" stroke="rgba(255,255,255,0.45)" strokeWidth={10} />
		{[-230, 230].map((wx) => (
			<g key={wx}>
				<circle cx={wx} cy={-30} r={70} fill="#222" {...st(8)} />
				<circle cx={wx} cy={-30} r={34} fill="#dfe3e8" {...st(6)} />
			</g>
		))}
	</g>
);

export const concesionario: Place = {
	back: () => (
		<g>
			<Wall color="#eef1f4" y1={660} />
			{/* glass façade */}
			{[0, 1, 2, 3, 4].map((i) => (
				<rect key={i} x={60 + i * 370} y={110} width={340} height={480} fill="#cfe7f5" {...st(6)} />
			))}
			{[0, 1, 2, 3, 4].map((i) => (
				<path key={i} d={`M ${120 + i * 370} 140 L ${200 + i * 370} 260 M ${150 + i * 370} 140 L ${290 + i * 370} 340`} stroke="#fff" strokeWidth={10} opacity={0.7} />
			))}
			<rect x={560} y={30} width={800} height={70} rx={10} fill="#2f4a78" {...st(6)} />
			<Txt x={960} y={84} s={52} c="#fff">AUTOS PREMIUM · OFERTA</Txt>
			<Floor y={660} color="#dfe3e8" line="rgba(0,0,0,0.12)" rows={5} cols={12} />
			{/* reflections */}
			<path d="M 200 760 L 600 760 M 1300 820 L 1800 820" stroke="#fff" strokeWidth={14} opacity={0.6} />
			<CarSedan color="#2f6fd6" x={320} y={720} s={0.7} />
		</g>
	),
};

/* ------------------------------------------------ 9. comedor de Doña Rosa ------------------------------------------------ */
export const comedor: Place = {
	back: () => (
		<g>
			<Wall color="#f5e1b8" y1={690} trim="#7fb7a4" trimY={500} />
			{/* menu board */}
			<rect x={140} y={110} width={560} height={330} rx={10} fill="#2e3b32" {...st(8)} />
			<Txt x={420} y={180} s={50} c="#fdfcf7">MENÚ DEL DÍA</Txt>
			<Txt x={420} y={250} s={40} c="#f2c230" w={700}>Almuerzo completo</Txt>
			<Txt x={420} y={318} s={70} c="#fdfcf7">$2.50</Txt>
			<Txt x={420} y={390} s={38} c="#9fd6f5" w={700}>¡con jugo!</Txt>
			{/* kitchen pass window */}
			<rect x={1040} y={170} width={620} height={300} fill="#3b2f29" {...st(7)} />
			<rect x={1060} y={190} width={580} height={260} fill="#d9c7a8" />
			<path d="M 1120 330 L 1120 250 L 1240 250 L 1240 330 M 1320 300 L 1460 300 L 1460 330" fill="#9aa5ad" {...st(5)} />
			<path d="M 1170 236 q 8 -16 0 -30 M 1200 236 q 8 -16 0 -30" fill="none" stroke="#fff" strokeWidth={5} />
			<rect x={1020} y={460} width={660} height={30} fill="#a8774f" {...st(6)} />
			{/* bunting */}
			<path d="M -20 40 Q 480 110 960 40 Q 1440 110 1940 40" fill="none" {...st(4)} />
			{Array.from({length: 16}).map((_, i) => {
				const x = i * 125 + 20;
				const y = 40 + Math.sin((i / 15) * Math.PI * 2) * -2 + (i % 8 < 4 ? (i % 4) * 14 : (4 - (i % 4)) * 14);
				return <path key={i} d={`M ${x} ${y} L ${x + 60} ${y} L ${x + 30} ${y + 50} Z`} fill={['#e4583c', '#f2c230', '#3e7bd8', '#4f9a4a'][i % 4]} {...st(4)} />;
			})}
			<Floor y={690} color="#d8c9a8" line="rgba(0,0,0,0.18)" rows={5} cols={14} />
			{/* plastic table in the back */}
			<rect x={1500} y={640} width={300} height={24} fill="#e4583c" {...st(6)} />
			<path d="M 1520 664 L 1510 780 M 1780 664 L 1790 780" {...st(7)} />
		</g>
	),
	front: () => (
		<g>
			{/* plastic table + juice */}
			<rect x={560} y={780} width={800} height={36} rx={6} fill="#e4583c" {...st(7)} />
			<path d="M 610 816 L 580 1080 M 1310 816 L 1340 1080" {...st(9)} />
			{[[760, 780], [1150, 780]].map(([x, y], i) => (
				<g key={i}>
					<ellipse cx={x - 60} cy={y - 10} rx={80} ry={18} fill="#fdfcf7" {...st(5)} />
					<ellipse cx={x - 60} cy={y - 18} rx={50} ry={12} fill="#f2c230" {...st(4)} />
					<path d={`M ${x + 40} ${y - 80} L ${x + 80} ${y - 80} L ${x + 76} ${y} L ${x + 44} ${y} Z`} fill="#f39a2a" {...st(5)} />
				</g>
			))}
		</g>
	),
};

/* ------------------------------------------------ 10. banco ------------------------------------------------ */
export const bancoSala: Place = {
	back: () => (
		<g>
			<Wall color="#3f4b5e" y1={690} trim="#2e3746" trimY={560} />
			{Array.from({length: 7}).map((_, i) => (
				<rect key={i} x={120 + i * 260} y={120} width={200} height={400} fill="#4a586e" {...st(5)} />
			))}
			<rect x={760} y={60} width={400} height={80} rx={8} fill="#c9a14a" {...st(6)} />
			<Txt x={960} y={118} s={46} c="#1e2633">SALA PRIVADA</Txt>
			<Floor y={690} color="#d9d2c2" line="rgba(0,0,0,0.15)" rows={4} cols={10} />
			{/* leather armchairs */}
			{[380, 1540].map((x) => (
				<g key={x}>
					<path d={`M ${x - 170} 860 L ${x - 170} 650 Q ${x - 170} 560 ${x - 80} 560 L ${x + 80} 560 Q ${x + 170} 560 ${x + 170} 650 L ${x + 170} 860 Z`} fill="#7a3f22" {...st(7)} />
					<rect x={x - 200} y={700} width={60} height={170} rx={24} fill="#8c4a28" {...st(7)} />
					<rect x={x + 140} y={700} width={60} height={170} rx={24} fill="#8c4a28" {...st(7)} />
					<rect x={x - 150} y={760} width={300} height={70} rx={20} fill="#9a5530" {...st(6)} />
				</g>
			))}
			{/* coffee table */}
			<rect x={820} y={800} width={280} height={24} rx={8} fill="#c9a14a" {...st(6)} />
			<path d="M 850 824 L 850 900 M 1070 824 L 1070 900" {...st(7)} />
			<path d="M 920 800 L 926 770 L 964 770 L 970 800 Z" fill="#fdfcf7" {...st(5)} />
		</g>
	),
};

export const bancoFila: Place = {
	back: () => (
		<g>
			<Wall color="#e8e2d4" y1={680} trim="#c9bfa8" trimY={540} />
			{/* tellers */}
			{[0, 1, 2].map((i) => (
				<g key={i}>
					<rect x={980 + i * 300} y={300} width={260} height={240} fill="#bcd9ec" opacity={0.6} {...st(6)} />
					<Txt x={1110 + i * 300} y={280} s={36}>{`CAJA ${i + 1}`}</Txt>
				</g>
			))}
			<rect x={950} y={540} width={920} height={140} fill="#8a6a4a" {...st(7)} />
			{/* private room door, ajar */}
			<rect x={160} y={190} width={300} height={490} fill="#e9e2d4" {...st(6)} />
			<rect x={176} y={206} width={268} height={474} fill="#3f4b5e" />
			<path d="M 176 206 L 330 236 L 330 680 L 176 680 Z" fill="#7a3f22" {...st(5)} />
			<rect x={190} y={130} width={240} height={50} rx={8} fill="#c9a14a" {...st(5)} />
			<Txt x={310} y={166} s={30} c="#1e2633">PRIVADO</Txt>
			<Floor y={680} color="#cfc6b2" line="rgba(0,0,0,0.15)" rows={5} cols={12} />
			{/* queue rope */}
			{[620, 900, 1180, 1460].map((x) => (
				<g key={x}>
					<rect x={x - 8} y={760} width={16} height={130} fill="#c9a14a" {...st(5)} />
					<circle cx={x} cy={752} r={14} fill="#c9a14a" {...st(5)} />
				</g>
			))}
			<path d="M 620 770 Q 760 830 900 770 Q 1040 830 1180 770 Q 1320 830 1460 770" fill="none" stroke="#a3262a" strokeWidth={14} />
			<path d="M 620 770 Q 760 830 900 770 Q 1040 830 1180 770 Q 1320 830 1460 770" fill="none" {...st(4)} />
		</g>
	),
};

/* ------------------------------------------------ 11. parada de bus (atardecer) ------------------------------------------------ */
export const parada: Place = {
	back: (t) => (
		<g>
			<defs>
				<linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#f6a56b" />
					<stop offset="1" stopColor="#fbd69a" />
				</linearGradient>
			</defs>
			<rect x={-50} y={-50} width={W + 100} height={800} fill="url(#sunsetSky)" />
			<circle cx={1500} cy={420} r={110} fill="#ffe8a8" opacity={0.9} />
			{Array.from({length: 8}).map((_, i) => (
				<rect key={i} x={i * 260 - 40} y={380 - rnd(i + 70) * 220} width={220} height={400} fill={i % 2 ? '#c98a6a' : '#b77a5f'} {...st(5)} />
			))}
			<rect x={-50} y={700} width={W + 100} height={90} fill="#b9b2a6" {...st(6)} />
			<rect x={-50} y={790} width={W + 100} height={320} fill="#6e6a66" />
			{/* bus stop shelter */}
			<rect x={1180} y={360} width={560} height={30} fill="#2f6fd6" {...st(6)} />
			<path d="M 1210 390 L 1210 740 M 1710 390 L 1710 740" {...st(10)} />
			<rect x={1230} y={400} width={460} height={240} fill="#cfe7f5" opacity={0.55} {...st(5)} />
			<rect x={1300} y={650} width={320} height={22} fill="#8a6a4a" {...st(5)} />
			<circle cx={1840} cy={300} r={44} fill="#2f6fd6" {...st(6)} />
			<Txt x={1840} y={318} s={52} c="#fff">B</Txt>
			<path d="M 1840 344 L 1840 740" {...st(8)} />
			{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
				<rect key={i} x={i * 280 + 40} y={950} width={150} height={14} fill="#e9e6c8" />
			))}
		</g>
	),
};

/* ------------------------------------------------ 12. playa al atardecer ------------------------------------------------ */
export const playa: Place = {
	back: (t) => (
		<g>
			<defs>
				<linearGradient id="beachSky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7d5ba6" />
					<stop offset="0.55" stopColor="#f08a6a" />
					<stop offset="1" stopColor="#ffd59a" />
				</linearGradient>
			</defs>
			<rect x={-50} y={-50} width={W + 100} height={640} fill="url(#beachSky)" />
			<circle cx={960} cy={560} r={150} fill="#ffe08a" />
			<circle cx={960} cy={560} r={230} fill="#ffe08a" opacity={0.25} />
			{/* clouds */}
			{[[300, 180], [1500, 140], [1180, 260]].map(([x, y], i) => (
				<path key={i} d={`M ${x - 120} ${y} Q ${x - 110} ${y - 50} ${x - 50} ${y - 40} Q ${x - 20} ${y - 90} ${x + 40} ${y - 60} Q ${x + 110} ${y - 70} ${x + 120} ${y} Z`} fill="#f9c9b0" opacity={0.85} {...st(4)} />
			))}
			{/* sea */}
			<rect x={-50} y={560} width={W + 100} height={380} fill="#3b6fa8" />
			<path d={`M -50 560 L ${W + 50} 560`} {...st(6)} />
			<path d="M 760 600 L 1160 600 M 820 640 L 1100 640 M 880 680 L 1040 680" stroke="#ffe08a" strokeWidth={10} opacity={0.7} />
			{[0, 1, 2].map((r) => (
				<path
					key={r}
					d={Array.from({length: 14})
						.map((_, i) => {
							const x = i * 150 - 100 + ((t * 30 + r * 50) % 150);
							const y = 610 + r * 70;
							return `M ${x} ${y} q 30 -16 60 0`;
						})
						.join(' ')}
					stroke="#e8f4fb"
					strokeWidth={5}
					fill="none"
					strokeLinecap="round"
					opacity={0.8}
				/>
			))}
			{/* foam line moving in and out */}
			<path d={`M -50 ${820 + Math.sin(t * 0.8) * 14} Q 480 ${790 + Math.sin(t * 0.8 + 1) * 14} 960 ${820 + Math.sin(t * 0.8) * 14} T ${W + 50} ${815 + Math.sin(t * 0.8) * 14} L ${W + 50} 1100 L -50 1100 Z`} fill="#f0d49a" />
			<path d={`M -50 ${820 + Math.sin(t * 0.8) * 14} Q 480 ${790 + Math.sin(t * 0.8 + 1) * 14} 960 ${820 + Math.sin(t * 0.8) * 14} T ${W + 50} ${815 + Math.sin(t * 0.8) * 14}`} fill="none" stroke="#fdfcf7" strokeWidth={14} />
			{/* palm */}
			<path d="M 1700 1000 Q 1690 700 1760 440" fill="none" stroke="#8a5a3c" strokeWidth={30} />
			<path d="M 1700 1000 Q 1690 700 1760 440" fill="none" {...st(5)} />
			{[-150, -90, -30, 30, 90].map((a, i) => (
				<path key={i} d={`M 1760 440 Q ${1760 + Math.cos((a * Math.PI) / 180) * 150} ${440 + Math.sin((a * Math.PI) / 180) * 80 - 60} ${1760 + Math.cos((a * Math.PI) / 180) * 260} ${440 + Math.sin((a * Math.PI) / 180) * 160}`} stroke="#3d8440" strokeWidth={26} fill="none" strokeLinecap="round" />
			))}
		</g>
	),
};

/* plain backdrop with soft radial light, for close-ups (closing to camera) */
export const plano: (c1: string, c2: string) => Place = (c1, c2) => ({
	back: () => (
		<g>
			<defs>
				<radialGradient id={`pl${c1.slice(1)}`} cx="0.5" cy="0.45" r="0.7">
					<stop offset="0" stopColor={c1} />
					<stop offset="1" stopColor={c2} />
				</radialGradient>
			</defs>
			<rect x={-50} y={-50} width={W + 100} height={H + 100} fill={`url(#pl${c1.slice(1)})`} />
		</g>
	),
});

export const PLACES: Record<string, Place> = {
	tienda,
	cuarto: cuarto(false),
	cuartoNoche: cuarto(true),
	oficina,
	callcenter,
	cocina,
	calleNoche,
	disco,
	concesionario,
	comedor,
	bancoSala,
	bancoFila,
	parada,
	playa,
	cierre: plano('#9fd3c7', '#3f7f8f'),
};
