import React from 'react';
import {AbsoluteFill} from 'remotion';

// Prueba de estilo "monigote": cabeza grande redonda, contorno negro grueso, cuerpo de palitos,
// fondo plano ilustrado y círculo emergente con un dato. Personajes originales.
const INK = '#141414';
const SW = 9;

type Face = 'worried' | 'serious' | 'determined' | 'sad';

const Head: React.FC<{x: number; y: number; r?: number; skin: string; face: Face; helmet?: string}> = ({x, y, r = 95, skin, face, helmet}) => {
	const brows: Record<Face, string> = {
		worried: `M -50 -20 L -16 -34 M 16 -34 L 50 -20`,
		serious: `M -50 -28 L -16 -28 M 16 -28 L 50 -28`,
		determined: `M -50 -40 L -14 -22 M 14 -22 L 50 -40`,
		sad: `M -50 -20 L -18 -36 M 18 -36 L 50 -20`,
	};
	const mouth: Record<Face, string> = {
		worried: `M -22 42 q 6 -8 11 0 q 6 8 11 0 q 6 -8 11 0 q 6 8 11 0`,
		serious: `M -18 40 L 18 40`,
		determined: `M -20 40 L 20 36`,
		sad: `M -22 46 Q 0 26 22 46`,
	};
	return (
		<g transform={`translate(${x} ${y})`}>
			<circle r={r} fill={skin} stroke={INK} strokeWidth={SW} />
			<circle cx={-30} cy={2} r={10} fill={INK} />
			<circle cx={30} cy={2} r={10} fill={INK} />
			<path d={brows[face]} stroke={INK} strokeWidth={8} strokeLinecap="round" fill="none" />
			<path d={mouth[face]} stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
			{helmet && (
				<g>
					<path d={`M ${-r - 4} -58 Q ${-r + 4} ${-r - 62} 0 ${-r - 64} Q ${r - 4} ${-r - 62} ${r + 4} -58 Z`} fill={helmet} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
					<rect x={-r - 22} y={-70} width={2 * r + 44} height={20} rx={10} fill={helmet} stroke={INK} strokeWidth={SW} />
					<rect x={-24} y={-r - 56} width={48} height={34} rx={8} fill="#fff6c9" stroke={INK} strokeWidth={7} />
				</g>
			)}
		</g>
	);
};

const Body: React.FC<{x: number; y: number; arms?: 'down' | 'point' | 'head' | 'cross'}> = ({x, y, arms = 'down'}) => {
	const armPath = {
		down: 'M 0 40 L -55 190 M 0 40 L 55 190',
		point: 'M 0 40 L -55 190 M 0 40 L 190 20',
		head: 'M 0 40 L -55 190 M 0 40 L 70 -30 L 40 -95',
		cross: 'M 0 40 L -50 110 L 45 120 M 0 40 L 50 105 L -40 125',
	}[arms];
	return (
		<g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
			<path d="M 0 0 L 0 260" />
			<path d={armPath} />
			<path d="M 0 260 L -50 470 M 0 260 L 50 470" />
		</g>
	);
};

const Badge: React.FC<{x: number; y: number; r: number; text: string; size: number}> = ({x, y, r, text, size}) => (
	<g transform={`translate(${x} ${y})`}>
		<circle r={r} fill="#fbfaf6" stroke={INK} strokeWidth={10} />
		<text y={size * 0.35} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={size} fill={INK}>
			{text}
		</text>
	</g>
);

const Refuge: React.FC = () => (
	<g stroke={INK} strokeWidth={7} strokeLinejoin="round">
		<rect x={0} y={0} width={1080} height={1920} fill="#6e5a48" stroke="none" />
		{/* back wall of rock */}
		<path d="M 0 300 L 140 250 L 300 290 L 470 230 L 640 280 L 820 220 L 1080 270 L 1080 1180 L 0 1180 Z" fill="#9a7f63" />
		{[
			'M 90 420 L 210 380 L 260 470 L 150 520 Z',
			'M 640 380 L 780 350 L 820 450 L 690 480 Z',
			'M 860 640 L 990 610 L 1020 720 L 900 740 Z',
			
		].map((d, i) => (
			<path key={i} d={d} fill="#b0937a" />
		))}
		<path d="M 420 520 l 30 60 l -20 50 M 720 820 l -25 50 l 20 40" fill="none" strokeWidth={5} />
		{/* floor */}
		<path d="M 0 1180 L 1080 1180 L 1080 1920 L 0 1920 Z" fill="#c9ad8c" />
		<path d="M 120 1320 l 90 0 M 760 1420 l 120 0 M 300 1640 l 70 0 M 820 1760 l 90 0" fill="none" strokeWidth={5} />
		{/* lamp + jugs */}
		<rect x={470} y={1080} width={140} height={110} rx={14} fill="#e9d38a" />
		<rect x={500} y={1050} width={80} height={36} rx={8} fill="#7d6a52" />
		<rect x={960} y={1060} width={90} height={130} rx={16} fill="#8fb6c9" />
		{/* hand-drawn tally on the wall */}
		<g fill="none" strokeWidth={6}>
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M ${470 + i * 22} 700 l 0 70`} />
			))}
			<path d="M 456 760 L 550 710" />
		</g>
	</g>
);

export const StickDemo: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
			<Refuge />
			{/* left miner: worried, hand on head */}
			<Body x={290} y={985} arms="head" />
			<Head x={290} y={880} skin="#e7b98f" face="worried" helmet="#f2b632" />
			{/* right miner: the shift boss, determined, pointing */}
			<Body x={790} y={985} arms="cross" />
			<Head x={790} y={880} skin="#c98d62" face="determined" helmet="#f2f2ee" />
			<Badge x={540} y={470} r={190} text="17 días" size={84} />
		</svg>
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				top: 1580,
				textAlign: 'center',
				fontFamily: 'Inter',
				fontWeight: 800,
				fontSize: 74,
				color: '#fff',
				WebkitTextStroke: '10px #141414',
				paintOrder: 'stroke fill',
			}}
		>
			arriba nadie <span style={{color: '#f2b632'}}>supo</span>
		</div>
	</AbsoluteFill>
);
