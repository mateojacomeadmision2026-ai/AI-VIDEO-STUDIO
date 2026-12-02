import React from 'react';
import {INK, FONT} from './ink';

// Small hand-held objects, drawn around the hand position (0,0).
const s = {stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};

export const Phone: React.FC<{glow?: boolean}> = ({glow}) => (
	<g {...s}>
		<rect x={-16} y={-58} width={34} height={62} rx={7} fill="#2a2a2e" />
		<rect x={-11} y={-52} width={24} height={46} rx={3} fill={glow ? '#bfe6ff' : '#54708a'} strokeWidth={0} />
	</g>
);
export const Mug: React.FC<{color?: string}> = ({color = '#f4efe6'}) => (
	<g {...s}>
		<path d="M -8 -34 L 34 -34 L 30 8 L -4 8 Z" fill={color} />
		<path d="M 33 -24 Q 50 -22 46 -8 Q 42 2 31 -2" fill="none" />
		<path d="M 6 -44 q 5 -8 0 -16 M 18 -44 q 5 -8 0 -16" fill="none" stroke="#9a9a9a" strokeWidth={4} strokeLinecap="round" />
	</g>
);
export const Ticket: React.FC = () => (
	<g {...s} transform="rotate(-12)">
		<rect x={-10} y={-40} width={80} height={44} rx={4} fill="#fbe78a" />
		<path d="M 4 -28 L 54 -28 M 4 -16 L 40 -16" stroke={INK} strokeWidth={4} />
		<circle cx={58} cy={-12} r={6} fill="#e4583c" strokeWidth={3} />
	</g>
);
export const Envelope: React.FC<{open?: boolean}> = ({open}) => (
	<g {...s} transform="rotate(-6)">
		<rect x={-20} y={-50} width={110} height={70} rx={4} fill="#f5f1e6" />
		<path d={open ? 'M -20 -50 L 35 -90 L 90 -50' : 'M -20 -50 L 35 -10 L 90 -50'} fill="none" />
		<rect x={58} y={2} width={24} height={12} fill="#2f6fd6" strokeWidth={3} />
	</g>
);
export const Card: React.FC = () => (
	<g {...s}>
		<rect x={-8} y={-30} width={70} height={44} rx={6} fill="#3e7bd8" />
		<rect x={0} y={-20} width={16} height={12} rx={2} fill="#f2c230" strokeWidth={3} />
	</g>
);
export const Glass: React.FC<{color?: string}> = ({color = '#f39a2a'}) => (
	<g {...s}>
		<path d="M -6 -50 L 36 -50 L 30 6 L 0 6 Z" fill="#e9f4f8" />
		<path d="M -3 -32 L 33 -32 L 30 6 L 0 6 Z" fill={color} strokeWidth={0} />
		<path d="M -6 -50 L 36 -50 L 30 6 L 0 6 Z" fill="none" />
		<path d="M 22 -50 L 34 -78" strokeWidth={4} />
	</g>
);
export const Bottle: React.FC<{t: number}> = ({t}) => (
	<g {...s}>
		<path d="M 4 -80 L 16 -80 L 16 -60 Q 30 -50 30 -30 L 30 10 L -10 10 L -10 -30 Q -10 -50 4 -60 Z" fill="#2c3a2e" />
		<rect x={-6} y={-30} width={32} height={22} fill="#e9d38a" strokeWidth={3} />
		{/* sparkler */}
		<path d="M 10 -80 L 10 -110" strokeWidth={4} />
		{[0, 1, 2, 3, 4, 5].map((i) => {
			const a = (i / 6) * Math.PI * 2 + t * 9;
			return <path key={i} d={`M 10 -112 L ${10 + Math.cos(a) * 22} ${-112 + Math.sin(a) * 22}`} stroke={i % 2 ? '#ffe66b' : '#ff9e3d'} strokeWidth={4} strokeLinecap="round" />;
		})}
	</g>
);
export const Letter: React.FC = () => (
	<g {...s} transform="rotate(-8)">
		<rect x={-14} y={-70} width={74} height={92} rx={3} fill="#fdfcf7" />
		<path d="M -2 -54 L 46 -54 M -2 -40 L 46 -40 M -2 -26 L 36 -26 M -2 -12 L 42 -12" stroke="#8a8a8a" strokeWidth={4} />
		<rect x={28} y={-6} width={22} height={18} fill="#d7302b" strokeWidth={3} />
	</g>
);
export const Bills: React.FC<{n?: number}> = ({n = 20}) => (
	<g {...s} transform="rotate(-10)">
		<rect x={-6} y={-30} width={74} height={38} rx={4} fill="#8fd18a" />
		<circle cx={31} cy={-11} r={11} fill="#c9ecc4" strokeWidth={3} />
		<text x={31} y={-4} fontFamily={FONT} fontWeight={800} fontSize={18} textAnchor="middle" fill={INK} stroke="none">
			{n}
		</text>
	</g>
);
export const Papers: React.FC = () => (
	<g {...s}>
		<rect x={-6} y={-60} width={64} height={80} rx={3} fill="#fdfcf7" />
		<path d="M 4 -44 L 46 -44 M 4 -30 L 46 -30 M 4 -16 L 32 -16" stroke="#8a8a8a" strokeWidth={4} />
		<path d="M 8 4 q 8 -10 14 0 q 6 8 14 -2" stroke="#2f6fd6" strokeWidth={3} fill="none" />
	</g>
);

export const Newspaper: React.FC = () => (
	// held upside down on purpose (the script's gag)
	<g {...s} transform="rotate(180 40 -60)">
		<rect x={-30} y={-130} width={150} height={120} fill="#f4f1e6" />
		<text x={45} y={-102} fontFamily={FONT} fontWeight={800} fontSize={22} textAnchor="middle" fill={INK} stroke="none">EL DIARIO</text>
		<path d="M -18 -88 L 108 -88 M -18 -70 L 40 -70 M -18 -54 L 40 -54 M -18 -38 L 40 -38" stroke="#8a8a8a" strokeWidth={4} />
		<rect x={52} y={-76} width={56} height={46} fill="#c9ccd1" strokeWidth={3} />
	</g>
);
export const Passport: React.FC = () => (
	<g {...s} transform="rotate(-10)">
		<rect x={-6} y={-58} width={52} height={70} rx={5} fill="#24407a" />
		<circle cx={20} cy={-28} r={12} fill="none" stroke="#e6b422" strokeWidth={3} />
		<path d="M 6 0 L 34 0" stroke="#e6b422" strokeWidth={3} />
	</g>
);
export const Folder: React.FC = () => (
	<g {...s}>
		<path d="M -10 -70 L 30 -70 L 40 -60 L 110 -60 L 110 10 L -10 10 Z" fill="#d9b26a" />
		<rect x={4} y={-40} width={92} height={26} rx={3} fill="none" stroke="#c0282d" strokeWidth={4} transform="rotate(-8 50 -27)" />
		<text x={50} y={-20} fontFamily={FONT} fontWeight={800} fontSize={13} textAnchor="middle" fill="#c0282d" stroke="none" transform="rotate(-8 50 -27)">CONFIDENCIAL</text>
	</g>
);
