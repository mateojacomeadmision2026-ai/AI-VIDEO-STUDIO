import React from 'react';

// One palette for the whole video: blacks and ochres, warm light at the end.
export const C = {
	black: '#07050a',
	night: '#0d0a10',
	rock0: '#120c08',
	rock1: '#1b130c',
	rock2: '#271a10',
	rock3: '#352314',
	rock4: '#4a3019',
	ochre: '#8c5a2a',
	amber: '#d08f3e',
	gold: '#f4c66a',
	cream: '#fbe9c6',
	sil: '#050304',
	chileRed: '#c8372d',
	chileBlue: '#24418f',
};

export const W = 1080;
export const H = 1920;

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => {
	const x = clamp(t);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const smooth = (t: number) => {
	const x = clamp(t);
	return x * x * (3 - 2 * x);
};
/** progress of t inside [a, b] */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

export const rng = (seed: number) => {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let r = Math.imul(s ^ (s >>> 15), 1 | s);
		r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
		return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
	};
};

/** A jagged horizontal edge at y, filled down to `bottom`. */
export const ridgePath = (
	seed: number,
	y: number,
	amp: number,
	step = 40,
	bottom = H + 400,
	x0 = -300,
	x1 = W + 300,
) => {
	const r = rng(seed);
	let d = `M ${x0} ${bottom} L ${x0} ${y}`;
	for (let x = x0; x <= x1; x += step) {
		const yy = y + (r() - 0.5) * 2 * amp + Math.sin(x / 210 + seed) * amp * 0.8;
		d += ` L ${x} ${yy.toFixed(1)}`;
	}
	return d + ` L ${x1} ${bottom} Z`;
};

/** Smooth hill line (deserts / mountains). */
export const hillPath = (seed: number, y: number, amp: number, bottom = H + 400) => {
	const r = rng(seed);
	const pts: [number, number][] = [];
	for (let x = -400; x <= W + 400; x += 120) pts.push([x, y + (r() - 0.5) * amp + Math.sin(x / 300 + seed) * amp * 0.6]);
	let d = `M ${pts[0][0]} ${bottom} L ${pts[0][0]} ${pts[0][1]}`;
	for (let i = 1; i < pts.length; i++) {
		const [px, py] = pts[i - 1];
		const [x, y2] = pts[i];
		d += ` Q ${px + 60} ${py} ${(px + x) / 2} ${(py + y2) / 2}`;
	}
	return d + ` L ${pts[pts.length - 1][0]} ${bottom} Z`;
};

/** Rock strata from y down to the bottom, darker with depth. */
export const Strata: React.FC<{y: number; seed?: number; bands?: number; gap?: number; colors?: string[]}> = ({
	y,
	seed = 1,
	bands = 9,
	gap = 190,
	colors = [C.rock4, C.rock3, C.rock2, C.rock3, C.rock2, C.rock1, C.rock2, C.rock1, C.rock0, C.rock1, C.rock0],
}) => (
	<g>
		{Array.from({length: bands}).map((_, i) => (
			<path key={i} d={ridgePath(seed * 31 + i * 7, y + i * gap, 10 + i * 2, 36)} fill={colors[i % colors.length]} />
		))}
		{/* cracks */}
		{Array.from({length: 26}).map((_, i) => {
			const r = rng(seed * 101 + i);
			const x = r() * W;
			const yy = y + 60 + r() * (H - y);
			return (
				<path
					key={'c' + i}
					d={`M ${x} ${yy} l ${(r() - 0.5) * 60} ${20 + r() * 40} l ${(r() - 0.5) * 50} ${20 + r() * 30}`}
					stroke={C.rock0}
					strokeWidth={2 + r() * 2}
					fill="none"
					opacity={0.6}
				/>
			);
		})}
	</g>
);

export type Pose = 'stand' | 'sit' | 'walk';

/** Miner silhouette, feet at (x, y), ~210 units tall at s=1. No face. */
export const Miner: React.FC<{
	x: number;
	y: number;
	s?: number;
	pose?: Pose;
	raise?: number; // 0..1 right arm raised
	lamp?: number; // 0..1 lamp brightness
	flip?: boolean;
	fill?: string;
	rim?: string;
	step?: number; // walking phase
}> = ({x, y, s = 1, pose = 'stand', raise = 0, lamp = 1, flip = false, fill = C.sil, rim, step = 0}) => {
	const sit = pose === 'sit';
	const dy = sit ? 62 : 0;
	const hipY = -95 + dy;
	const sh = -160 + dy;
	// right arm: down -> raised straight up
	const a = lerp(Math.PI * 0.53, -Math.PI * 0.45, ease(raise));
	const armLen = 72;
	const hand = [22 + Math.cos(a) * armLen, sh + 6 + Math.sin(a) * armLen];
	const sw = pose === 'walk' ? Math.sin(step) * 14 : 0;
	const stroke = rim ?? 'none';
	return (
		<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
			{/* legs */}
			{sit ? (
				<path d={`M -10 ${hipY} L 38 ${hipY + 4} L 44 0 M 8 ${hipY} L 52 ${hipY + 6} L 60 0`} stroke={fill} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			) : (
				<path d={`M -9 ${hipY} L ${-12 - sw} -6 M 9 ${hipY} L ${12 + sw} -6`} stroke={fill} strokeWidth={22} strokeLinecap="round" fill="none" />
			)}
			{/* torso */}
			<path
				d={`M -25 ${sh + 10} Q -25 ${sh - 6} -10 ${sh - 7} L 10 ${sh - 7} Q 25 ${sh - 6} 25 ${sh + 10} L 19 ${hipY + 4} L -19 ${hipY + 4} Z`}
				fill={fill}
				stroke={stroke}
				strokeWidth={2}
			/>
			{/* left arm down (or resting on knee when sitting) */}
			<path d={sit ? `M -20 ${sh + 8} L 6 ${sh + 56} L 34 ${hipY - 2}` : `M -21 ${sh + 8} L ${-30 + sw * 0.6} ${sh + 70}`} stroke={fill} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			{/* right arm */}
			<path d={`M 21 ${sh + 8} L ${hand[0]} ${hand[1]}`} stroke={fill} strokeWidth={13} strokeLinecap="round" fill="none" />
			{/* neck + head */}
			<rect x={-6} y={sh - 16} width={12} height={12} fill={fill} />
			<circle cx={0} cy={sh - 28} r={16} fill={fill} stroke={stroke} strokeWidth={2} />
			{/* helmet */}
			<path d={`M -20 ${sh - 31} Q -20 ${sh - 56} 0 ${sh - 57} Q 20 ${sh - 56} 20 ${sh - 31} Z`} fill={fill} stroke={stroke} strokeWidth={2} />
			<rect x={-25} y={sh - 34} width={50} height={6} rx={3} fill={fill} />
			<rect x={15} y={sh - 49} width={8} height={9} rx={2} fill={lamp > 0 ? C.gold : fill} opacity={lamp > 0 ? 0.4 + 0.6 * lamp : 1} />
		</g>
	);
};

/** Head-lamp light cone. Origin (x,y), angle in degrees (0 = right). */
export const Beam: React.FC<{id: string; x: number; y: number; angle: number; len?: number; spread?: number; o?: number}> = ({
	id,
	x,
	y,
	angle,
	len = 700,
	spread = 22,
	o = 0.5,
}) => {
	const r = (spread * Math.PI) / 180;
	return (
		<g transform={`translate(${x} ${y}) rotate(${angle})`} style={{mixBlendMode: 'screen'}}>
			<defs>
				<linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor={C.gold} stopOpacity={o} />
					<stop offset="1" stopColor={C.amber} stopOpacity={0} />
				</linearGradient>
			</defs>
			<path d={`M 0 0 L ${len} ${-Math.tan(r) * len} L ${len} ${Math.tan(r) * len} Z`} fill={`url(#${id})`} />
		</g>
	);
};

export const Glow: React.FC<{id: string; x: number; y: number; r: number; color?: string; o?: number}> = ({
	id,
	x,
	y,
	r,
	color = C.gold,
	o = 0.6,
}) => (
	<g style={{mixBlendMode: 'screen'}}>
		<defs>
			<radialGradient id={id}>
				<stop offset="0" stopColor={color} stopOpacity={o} />
				<stop offset="0.4" stopColor={color} stopOpacity={o * 0.35} />
				<stop offset="1" stopColor={color} stopOpacity={0} />
			</radialGradient>
		</defs>
		<circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
	</g>
);

/** Floating dust motes lit by warm light. */
export const Dust: React.FC<{seed: number; t: number; n?: number; area?: [number, number, number, number]; color?: string; o?: number}> = ({
	seed,
	t,
	n = 40,
	area = [0, 0, W, H],
	color = C.gold,
	o = 0.5,
}) => {
	const [ax, ay, aw, ah] = area;
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const r = rng(seed * 977 + i);
				const sp = 6 + r() * 18;
				const x = ax + ((r() * aw + Math.sin(t * 0.4 + i) * 20 + t * sp * 0.3) % aw);
				const y = ay + (((r() * ah - t * sp) % ah) + ah) % ah;
				return <circle key={i} cx={x} cy={y} r={1 + r() * 2.6} fill={color} opacity={o * (0.3 + 0.7 * r()) * (0.6 + 0.4 * Math.sin(t * 2 + i))} />;
			})}
		</g>
	);
};

export const Stars: React.FC<{seed: number; t: number; n?: number; maxY?: number; o?: number}> = ({seed, t, n = 90, maxY = 900, o = 1}) => (
	<g opacity={o}>
		{Array.from({length: n}).map((_, i) => {
			const r = rng(seed * 13 + i);
			return <circle key={i} cx={r() * W} cy={r() * maxY} r={0.8 + r() * 1.8} fill={C.cream} opacity={(0.25 + 0.6 * r()) * (0.75 + 0.25 * Math.sin(t * (1 + r() * 2) + i))} />;
		})}
	</g>
);

export const Sky: React.FC<{id: string; stops: [number, string][]}> = ({id, stops}) => (
	<>
		<defs>
			<linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
				{stops.map(([o, c], i) => (
					<stop key={i} offset={o} stopColor={c} />
				))}
			</linearGradient>
		</defs>
		<rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />
	</>
);

/** Slow camera: zoom from s0 to s1 around (cx, cy) plus drift. */
export const Cam: React.FC<{p: number; s0?: number; s1?: number; cx?: number; cy?: number; dx?: number; dy?: number; children: React.ReactNode}> = ({
	p,
	s0 = 1,
	s1 = 1.08,
	cx = W / 2,
	cy = H / 2,
	dx = 0,
	dy = 0,
	children,
}) => {
	const k = smooth(p);
	const s = lerp(s0, s1, k);
	return <g transform={`translate(${cx + dx * k} ${cy + dy * k}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>;
};

/** Parallax layer: shifts by depth * amount over the scene. */
export const Layer: React.FC<{p: number; depth: number; ax?: number; ay?: number; children: React.ReactNode}> = ({p, depth, ax = -40, ay = 0, children}) => (
	<g transform={`translate(${ax * depth * smooth(p)} ${ay * depth * smooth(p)})`}>{children}</g>
);
