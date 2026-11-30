import React from 'react';
import {INK, SW, rnd} from './ink';

/* ------------------------------------------------------------------------------------------------
 * Stick figure ("monigote"): big round head with a thick outline, dot eyes, expressive brows and
 * mouth, stick body. All characters are original designs built from the same skeleton.
 * Local origin = between the feet on the ground; y grows downwards (SVG).
 * ---------------------------------------------------------------------------------------------- */

export type Face =
	| 'neutral' | 'happy' | 'grin' | 'worried' | 'sad' | 'angry' | 'shocked' | 'serious'
	| 'smug' | 'cry' | 'calm' | 'surprised' | 'nervous' | 'love';
export type Pose =
	| 'down' | 'point' | 'head' | 'cross' | 'hips' | 'wave' | 'shrug' | 'phone' | 'hold' | 'mug'
	| 'think' | 'cheer' | 'type' | 'hit' | 'give' | 'pockets' | 'present';
export type Legs = 'stand' | 'walk' | 'sit' | 'lie';

export type Look = {
	skin: string;
	hat?: 'beanie';
	hatColor?: string;
	hair?: 'short' | 'spiky' | 'bun' | 'ponytail' | 'bald' | 'slick' | 'curly' | 'parted' | 'quiff';
	hairColor?: string;
	mustache?: boolean;
	glasses?: 'sun' | 'round';
	tie?: string;
	shirt?: string; // torso fill (jacket / shirt / apron colour)
	torso?: 'jacket' | 'apron' | 'cardigan' | 'shirt';
	apronColor?: string;
	backpack?: string;
	headphones?: boolean;
	chain?: boolean;
	earrings?: boolean;
	headset?: boolean;
};

export type CharProps = {
	look: Look;
	face?: Face;
	pose?: Pose;
	legs?: Legs;
	talk?: number; // 0..1 mouth opening (from the voice envelope)
	t: number; // seconds, for idle motion / blink / walk
	seed?: number;
	flip?: boolean; // face left
	lookX?: number; // -1..1 pupil direction
	lookY?: number;
	prop?: React.ReactNode; // drawn at the right hand
	propL?: React.ReactNode; // drawn at the left hand
	walkSpeed?: number;
};

const R = 76; // head radius
const HIP = 228; // hip height
const SHOULDER = 418; // neck base height
const UP = 98; // upper arm length
const LO = 96; // forearm length

// arm angles in degrees: 0 = straight down, +90 = towards the front (+x), 180 = up
const POSES: Record<Pose, {r: [number, number]; l: [number, number]}> = {
	down: {r: [16, 8], l: [-16, -8]},
	point: {r: [92, 90], l: [-14, -6]},
	head: {r: [112, -152], l: [-16, -8]},
	cross: {r: [30, -82], l: [-30, 82]},
	hips: {r: [48, -28], l: [-48, 28]},
	wave: {r: [118, 176], l: [-14, -6]},
	shrug: {r: [62, 150], l: [-62, -150]},
	phone: {r: [18, 158], l: [-14, -6]},
	hold: {r: [30, 100], l: [-14, -6]},
	mug: {r: [14, 118], l: [-16, -8]},
	think: {r: [22, 174], l: [-30, 82]},
	cheer: {r: [122, 160], l: [-122, -160]},
	type: {r: [40, 112], l: [-8, 100]},
	hit: {r: [80, 84], l: [-14, -6]},
	give: {r: [70, 84], l: [-16, -8]},
	pockets: {r: [10, -12], l: [-10, 12]},
	present: {r: [60, 120], l: [-60, -120]},
};

const vec = (a: number, len: number) => {
	const r = (a * Math.PI) / 180;
	return [Math.sin(r) * len, Math.cos(r) * len];
};

const Arm: React.FC<{sx: number; sy: number; a: [number, number]; side: 1 | -1; children?: React.ReactNode}> = ({sx, sy, a, children}) => {
	const [ex, ey] = vec(a[0], UP);
	const [hx, hy] = vec(a[1], LO);
	const elbow = [sx + ex, sy + ey];
	const hand = [elbow[0] + hx, elbow[1] + hy];
	return (
		<g>
			<path d={`M ${sx} ${sy} L ${elbow[0]} ${elbow[1]} L ${hand[0]} ${hand[1]}`} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			{children && <g transform={`translate(${hand[0]} ${hand[1]})`}>{children}</g>}
		</g>
	);
};

/* ---------------------------------------------- face ---------------------------------------------- */
const Brows: React.FC<{face: Face}> = ({face}) => {
	const d: Partial<Record<Face, string>> = {
		neutral: 'M -42 -30 L -14 -32 M 14 -32 L 42 -30',
		happy: 'M -42 -34 Q -28 -42 -14 -36 M 14 -36 Q 28 -42 42 -34',
		grin: 'M -42 -36 Q -28 -46 -14 -38 M 14 -38 Q 28 -46 42 -36',
		worried: 'M -42 -26 L -14 -40 M 14 -40 L 42 -26',
		nervous: 'M -42 -26 L -14 -40 M 14 -40 L 42 -26',
		sad: 'M -42 -24 L -14 -38 M 14 -38 L 42 -24',
		cry: 'M -42 -24 L -14 -40 M 14 -40 L 42 -24',
		angry: 'M -44 -42 L -12 -24 M 12 -24 L 44 -42',
		serious: 'M -42 -32 L -14 -28 M 14 -28 L 42 -32',
		smug: 'M -42 -30 L -14 -30 M 14 -38 L 42 -32',
		calm: 'M -42 -32 Q -28 -36 -14 -32 M 14 -32 Q 28 -36 42 -32',
		shocked: 'M -42 -46 Q -28 -54 -14 -46 M 14 -46 Q 28 -54 42 -46',
		surprised: 'M -42 -44 Q -28 -52 -14 -44 M 14 -44 Q 28 -52 42 -44',
		love: 'M -42 -36 Q -28 -44 -14 -38 M 14 -38 Q 28 -44 42 -36',
	};
	return <path d={d[face] ?? d.neutral} stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />;
};

const Mouth: React.FC<{face: Face; talk: number}> = ({face, talk}) => {
	if (talk > 0.06) {
		// open talking mouth, sized by the voice envelope
		const h = 6 + talk * 26;
		const w = 18 + talk * 6;
		const y = 30;
		const angry = face === 'angry';
		return (
			<g>
				<path
					d={`M ${-w} ${y} Q 0 ${y - (angry ? -4 : 6)} ${w} ${y} Q ${w * 0.7} ${y + h} 0 ${y + h} Q ${-w * 0.7} ${y + h} ${-w} ${y} Z`}
					fill="#5a1f1f"
					stroke={INK}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
				{talk > 0.35 && <path d={`M ${-w * 0.45} ${y + h - 3} Q 0 ${y + h - 10} ${w * 0.45} ${y + h - 3}`} fill="#d9686b" stroke="none" />}
			</g>
		);
	}
	const shapes: Partial<Record<Face, React.ReactNode>> = {
		neutral: <path d="M -16 34 L 16 34" />,
		serious: <path d="M -18 36 L 18 34" />,
		happy: <path d="M -22 28 Q 0 48 22 28" />,
		calm: <path d="M -16 32 Q 0 40 16 32" />,
		grin: <path d="M -28 24 Q 0 26 28 24 Q 24 54 0 54 Q -24 54 -28 24 Z" fill="#fff" />,
		love: <path d="M -24 26 Q 0 50 24 26" />,
		worried: <path d="M -22 38 q 5.5 -7 11 0 q 5.5 7 11 0 q 5.5 -7 11 0 q 5.5 7 11 0" />,
		nervous: <path d="M -22 38 q 5.5 -7 11 0 q 5.5 7 11 0 q 5.5 -7 11 0 q 5.5 7 11 0" />,
		sad: <path d="M -20 42 Q 0 26 20 42" />,
		cry: <path d="M -22 44 Q 0 24 22 44" />,
		angry: <path d="M -22 42 Q 0 30 22 42" />,
		smug: <path d="M -18 36 Q 6 38 22 26" />,
		shocked: <ellipse cx={0} cy={38} rx={12} ry={15} fill="#5a1f1f" />,
		surprised: <ellipse cx={0} cy={36} rx={9} ry={11} fill="#5a1f1f" />,
	};
	return (
		<g stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
			{shapes[face] ?? shapes.neutral}
		</g>
	);
};

const Eyes: React.FC<{face: Face; blink: boolean; lx: number; ly: number; glasses?: Look['glasses']}> = ({face, blink, lx, ly, glasses}) => {
	if (glasses === 'sun') {
		return (
			<g stroke={INK} strokeWidth={6} strokeLinejoin="round">
				<path d="M -58 -12 L -6 -12 L -10 14 Q -32 24 -54 12 Z" fill="#111" />
				<path d="M 6 -12 L 58 -12 L 54 12 Q 32 24 10 14 Z" fill="#111" />
				<path d="M -6 -8 L 6 -8" fill="none" />
				<path d="M -48 -6 L -38 -6 M 16 -6 L 26 -6" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
			</g>
		);
	}
	const px = lx * 6;
	const py = ly * 5;
	const big = face === 'shocked' || face === 'surprised';
	const r = big ? 7 : 9.5;
	const eye = (cx: number) =>
		blink ? (
			<path key={cx} d={`M ${cx - 11} 2 Q ${cx} 8 ${cx + 11} 2`} stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
		) : face === 'happy' || face === 'grin' || face === 'love' ? (
			<path key={cx} d={`M ${cx - 11} 4 Q ${cx} -10 ${cx + 11} 4`} stroke={INK} strokeWidth={6.5} strokeLinecap="round" fill="none" />
		) : face === 'calm' ? (
			<path key={cx} d={`M ${cx - 11} 0 Q ${cx} 7 ${cx + 11} 0`} stroke={INK} strokeWidth={6.5} strokeLinecap="round" fill="none" />
		) : big ? (
			<g key={cx}>
				<circle cx={cx} cy={-2} r={15} fill="#fff" stroke={INK} strokeWidth={5} />
				<circle cx={cx + px} cy={-2 + py} r={r} fill={INK} />
			</g>
		) : (
			<circle key={cx} cx={cx + px} cy={py} r={r} fill={INK} />
		);
	return (
		<g>
			{eye(-27)}
			{eye(27)}
			{glasses === 'round' && (
				<g stroke={INK} strokeWidth={5} fill="none">
					<circle cx={-27} cy={0} r={20} />
					<circle cx={27} cy={0} r={20} />
					<path d="M -7 -2 L 7 -2" />
				</g>
			)}
		</g>
	);
};

/* ---------------------------------------------- hair / hats ---------------------------------------------- */
const HairBack: React.FC<{look: Look}> = ({look}) => {
	const c = look.hairColor ?? '#2a1d17';
	if (look.hair === 'ponytail')
		return <path d={`M -40 -60 Q -120 -70 -112 10 Q -106 60 -70 86 Q -88 20 -40 -20 Z`} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
	if (look.hair === 'bun') return <circle cx={0} cy={-R - 16} r={30} fill={c} stroke={INK} strokeWidth={SW} />;
	if (look.hair === 'curly')
		return (
			<g fill={c} stroke={INK} strokeWidth={SW}>
				{[-70, -40, 0, 40, 70].map((x, i) => (
					<circle key={i} cx={x} cy={-48 - Math.cos((x / 70) * 1.2) * 28} r={30} />
				))}
			</g>
		);
	return null;
};

const HairFront: React.FC<{look: Look}> = ({look}) => {
	const c = look.hairColor ?? '#2a1d17';
	const p = {fill: c, stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' as const};
	switch (look.hair) {
		case 'short':
			return <path {...p} d={`M -74 -18 Q -82 -78 -24 -82 Q 30 -98 70 -50 Q 80 -30 76 -14 Q 52 -52 0 -48 Q -40 -48 -74 -18 Z`} />;
		case 'spiky':
			return <path {...p} d={`M -76 -16 L -80 -54 L -56 -62 L -50 -96 L -20 -78 L 0 -108 L 18 -80 L 50 -96 L 52 -62 L 80 -52 L 76 -14 Q 40 -46 0 -46 Q -40 -46 -76 -16 Z`} />;
		case 'bun':
		case 'ponytail':
			return <path {...p} d={`M -76 -10 Q -80 -86 0 -80 Q 80 -86 76 -10 Q 60 -54 10 -56 Q -10 -36 -40 -44 Q -64 -40 -76 -10 Z`} />;
		case 'curly':
			return <path {...p} d={`M -76 -12 Q -70 -70 0 -70 Q 70 -70 76 -12 Q 50 -44 0 -42 Q -50 -44 -76 -12 Z`} />;
		case 'bald':
			return (
				<g {...p}>
					<path d="M -76 -2 Q -80 -40 -62 -46 Q -54 -22 -64 4 Z" />
					<path d="M 76 -2 Q 80 -40 62 -46 Q 54 -22 64 4 Z" />
				</g>
			);
		case 'slick':
			return <path {...p} d={`M -76 -14 Q -78 -82 -10 -84 Q 64 -86 78 -24 Q 40 -60 -20 -54 Q -54 -48 -76 -14 Z`} />;
		case 'quiff':
			return <path {...p} d={`M -76 -18 Q -84 -76 -30 -84 Q 10 -120 70 -96 Q 40 -88 60 -70 Q 80 -50 76 -18 Q 40 -50 -10 -50 Q -50 -48 -76 -18 Z`} />;
		case 'parted':
			return <path {...p} d={`M -76 -14 Q -82 -82 -6 -84 Q 70 -84 78 -16 Q 66 -52 20 -58 L 12 -48 Q -40 -52 -76 -14 Z`} />;
		default:
			return null;
	}
};

const Beanie: React.FC<{color: string}> = ({color}) => (
	<g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
		<path d={`M -78 -26 Q -82 -112 0 -116 Q 82 -112 78 -26 Z`} fill={color} />
		<rect x={-84} y={-40} width={168} height={30} rx={13} fill={color} />
		<path d="M -60 -38 L -60 -14 M -36 -38 L -36 -12 M -12 -38 L -12 -12 M 12 -38 L 12 -12 M 36 -38 L 36 -12 M 60 -38 L 60 -14" stroke="rgba(0,0,0,0.28)" strokeWidth={4} />
		<circle cx={0} cy={-122} r={14} fill={color} />
	</g>
);

/* ---------------------------------------------- body ---------------------------------------------- */
export const Character: React.FC<CharProps> = ({
	look, face = 'neutral', pose = 'down', legs = 'stand', talk = 0, t, seed = 1, flip, lookX = 0, lookY = 0, prop, propL, walkSpeed = 1,
}) => {
	const sit = legs === 'sit';
	const hipY = sit ? -150 : -HIP;
	const shY = hipY - (SHOULDER - HIP);
	const breathe = Math.sin(t * 2.1 + seed) * 2.2;
	const headY = shY - R + 6 + breathe * 0.4;
	const walking = legs === 'walk';
	const ph = t * 7.5 * walkSpeed + seed;
	const bob = walking ? Math.abs(Math.sin(ph)) * -7 : 0;

	// blink: 120 ms roughly every 3-5 s, deterministic per character
	const period = 3.2 + rnd(seed) * 1.8;
	const blink = (t + rnd(seed + 3) * period) % period < 0.12;

	// idle sway of the arms + walking swing
	const sway = Math.sin(t * 1.7 + seed * 2) * 3;
	const base = POSES[pose];
	const swing = walking && (pose === 'down' || pose === 'pockets') ? Math.sin(ph) * 22 : 0;
	const ra: [number, number] = [base.r[0] + sway + swing, base.r[1] + sway + swing];
	const la: [number, number] = [base.l[0] - sway - swing, base.l[1] - sway - swing];

	// legs
	let legPath: string;
	if (sit) {
		legPath = `M 0 ${hipY} L 92 ${hipY + 4} L 96 0 M 0 ${hipY} L 70 ${hipY + 10} L 64 0`;
	} else if (walking) {
		const a = Math.sin(ph) * 24;
		const [x1, y1] = vec(a, HIP);
		const [x2, y2] = vec(-a, HIP);
		legPath = `M 0 ${hipY} L ${x1} ${hipY + y1} M 0 ${hipY} L ${x2} ${hipY + y2}`;
	} else if (legs === 'lie') {
		legPath = `M 0 ${hipY} L -16 0 M 0 ${hipY} L 16 0`;
	} else {
		legPath = `M 0 ${hipY} L -46 0 M 0 ${hipY} L 46 0`;
	}

	const torsoW = 34;
	const torso = look.torso ? (
		look.torso === 'apron' ? (
			<path d={`M -30 ${shY + 50} L 30 ${shY + 50} L 46 ${hipY + 60} L -46 ${hipY + 60} Z`} fill={look.apronColor ?? '#fff'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		) : (
			<path
				d={`M ${-torsoW} ${shY + 8} Q 0 ${shY - 4} ${torsoW} ${shY + 8} L ${torsoW + 6} ${hipY + 14} L ${-torsoW - 6} ${hipY + 14} Z`}
				fill={look.shirt ?? '#888'}
				stroke={INK}
				strokeWidth={6}
				strokeLinejoin="round"
			/>
		)
	) : null;

	return (
		<g transform={`translate(0 ${bob}) scale(${flip ? -1 : 1} 1)`}>
			{/* backpack behind the body */}
			{look.backpack && (
				<g stroke={INK} strokeWidth={6} strokeLinejoin="round">
					<rect x={-62} y={shY + 14} width={56} height={120} rx={16} fill={look.backpack} />
					<path d={`M -58 ${shY + 64} L -10 ${shY + 64}`} stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
					<rect x={-52} y={shY + 84} width={36} height={34} rx={8} fill="rgba(0,0,0,0.12)" strokeWidth={4} />
				</g>
			)}
			{/* back arm */}
			<Arm sx={-4} sy={shY + 12} a={la} side={-1}>
				{propL}
			</Arm>
			<path d={legPath} stroke={INK} strokeWidth={SW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<path d={`M 0 ${shY} L 0 ${hipY}`} stroke={INK} strokeWidth={SW} strokeLinecap="round" />
			{torso}
			{look.torso === 'jacket' && (
				<path d={`M -16 ${shY + 6} L 0 ${shY + 50} L 16 ${shY + 6}`} fill="#f4f1ea" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			)}
			{look.tie && (
				<path d={`M -8 ${shY + 8} L 8 ${shY + 8} L 5 ${shY + 18} L 13 ${shY + 92} L 0 ${shY + 108} L -13 ${shY + 92} L -5 ${shY + 18} Z`} fill={look.tie} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
			)}
			{look.backpack && <path d={`M -14 ${shY + 8} Q -24 ${shY + 60} -12 ${shY + 120}`} stroke="#5b3a22" strokeWidth={9} fill="none" strokeLinecap="round" />}
			{look.chain && <path d={`M -22 ${shY + 6} Q 0 ${shY + 46} 22 ${shY + 6}`} stroke="#e6b422" strokeWidth={6} fill="none" strokeLinecap="round" />}
			{/* head */}
			<g transform={`translate(0 ${headY})`}>
				<HairBack look={look} />
				{look.headphones && (
					<g stroke={INK} strokeWidth={6}>
						<path d="M -60 70 Q 0 118 60 70" fill="none" stroke="#2b2b2b" strokeWidth={10} />
						<rect x={-80} y={52} width={30} height={40} rx={10} fill="#e8473f" />
						<rect x={50} y={52} width={30} height={40} rx={10} fill="#e8473f" />
					</g>
				)}
				<circle r={R} fill={look.skin} stroke={INK} strokeWidth={SW + 1} />
				{look.earrings && <circle cx={-72} cy={26} r={7} fill="#f2c230" stroke={INK} strokeWidth={4} />}
				<HairFront look={look} />
				<Eyes face={face} blink={blink} lx={lookX} ly={lookY} glasses={look.glasses} />
				<Brows face={face} />
				{(face === 'happy' || face === 'grin' || face === 'love') && (
					<g fill="#f08a8a" opacity={0.55}>
						<ellipse cx={-46} cy={22} rx={12} ry={7} />
						<ellipse cx={46} cy={22} rx={12} ry={7} />
					</g>
				)}
				{look.mustache && (
					<path d="M -34 22 Q -18 10 0 18 Q 18 10 34 22 Q 30 34 14 30 Q 0 26 -14 30 Q -30 34 -34 22 Z" fill={look.hairColor ?? '#3b2a20'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
				)}
				<g transform={look.mustache ? 'translate(0 6)' : undefined}>
					<Mouth face={face} talk={talk} />
				</g>
				{face === 'cry' && (
					<g fill="#7ec8f2" stroke={INK} strokeWidth={4}>
						<path d={`M -34 14 Q -40 ${30 + (t * 60) % 30} -34 ${40 + (t * 60) % 30} Q -28 ${30 + (t * 60) % 30} -34 14 Z`} />
						<path d={`M 34 14 Q 28 ${30 + ((t + 0.3) * 60) % 30} 34 ${40 + ((t + 0.3) * 60) % 30} Q 40 ${30 + ((t + 0.3) * 60) % 30} 34 14 Z`} />
					</g>
				)}
				{(face === 'nervous' || face === 'worried') && (
					<path d="M 62 -40 Q 54 -22 62 -16 Q 70 -22 62 -40 Z" fill="#9fd6f5" stroke={INK} strokeWidth={4} opacity={face === 'nervous' ? 1 : 0} />
				)}
				{look.hat === 'beanie' && <Beanie color={look.hatColor ?? '#3fa34d'} />}
				{look.headset && (
					<g stroke={INK} strokeWidth={6} strokeLinecap="round">
						<path d={`M -80 0 Q -84 ${look.hat ? -130 : -100} 0 ${look.hat ? -128 : -98} Q 84 ${look.hat ? -130 : -100} 80 0`} fill="none" stroke="#2b2b2b" strokeWidth={9} />
						<rect x={-94} y={-14} width={26} height={40} rx={9} fill="#3a3a3a" />
						<path d="M -80 22 Q -70 52 -30 50" fill="none" stroke="#2b2b2b" strokeWidth={6} />
						<circle cx={-26} cy={50} r={7} fill="#3a3a3a" strokeWidth={4} />
					</g>
				)}
			</g>
			{/* front arm */}
			<Arm sx={4} sy={shY + 12} a={ra} side={1}>
				{prop}
			</Arm>
		</g>
	);
};

/* ---------------------------------------------- cast ---------------------------------------------- */
export const CAST: Record<string, Look> = {
	tu: {skin: '#e9b48a', hat: 'beanie', hatColor: '#3d9b4a', backpack: '#8a6a4a'},
	mama: {skin: '#c98d62', hair: 'bun', hairColor: '#2b1c16', torso: 'apron', apronColor: '#f6c7c7', earrings: true},
	bryan: {skin: '#e1a679', hair: 'spiky', hairColor: '#24170f', headphones: true},
	ramirez: {skin: '#f1c8a0', hair: 'bald', hairColor: '#4a3426', mustache: true, tie: '#d7302b', torso: 'shirt', shirt: '#eef2f6'},
	kevin: {skin: '#d29b6c', hair: 'quiff', hairColor: '#1d140e', glasses: 'sun', chain: true},
	daniela: {skin: '#b97a50', hair: 'ponytail', hairColor: '#231610'},
	ortega: {skin: '#ebc5a0', hair: 'parted', hairColor: '#8d8d8d', torso: 'jacket', shirt: '#8f949b', tie: '#3d4752', glasses: 'round'},
	rosa: {skin: '#a96f48', hair: 'curly', hairColor: '#c9c6c0', torso: 'apron', apronColor: '#e8574d'},
	senora: {skin: '#d9a07a', hair: 'bun', hairColor: '#6b5446', torso: 'cardigan', shirt: '#9b7bb3'},
	vendedor: {skin: '#f2d0ae', hair: 'slick', hairColor: '#3a2a1e', torso: 'jacket', shirt: '#2f4a78', tie: '#1b2a44'},
};

// speaker name in the script -> cast id
export const SPEAKER: Record<string, string> = {
	'Tú': 'tu', 'Mamá': 'mama', Bryan: 'bryan', 'Ramírez': 'ramirez', Kevin: 'kevin', Daniela: 'daniela',
	Ortega: 'ortega', 'Doña Rosa': 'rosa', 'Señora': 'senora', Vendedor: 'vendedor',
};
