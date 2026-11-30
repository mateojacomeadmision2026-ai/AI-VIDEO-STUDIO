import React from 'react';
import {INK} from '../kit/ink';

export const W = 1920;
export const H = 1080;
export const st = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

/** Floor with perspective tiles (like the reference frames). */
export const Floor: React.FC<{y: number; color: string; line?: string; vx?: number; rows?: number; cols?: number; x0?: number; x1?: number}> = ({
	y, color, line = 'rgba(20,20,20,0.35)', vx = W / 2, rows = 6, cols = 14, x0 = -200, x1 = W + 200,
}) => {
	const lines: string[] = [];
	for (let i = 1; i <= rows; i++) {
		const f = Math.pow(i / rows, 1.7);
		const yy = y + (H - y) * f;
		lines.push(`M ${x0} ${yy} L ${x1} ${yy}`);
	}
	const vy = y - 900;
	for (let i = 0; i <= cols; i++) {
		const xb = x0 + ((x1 - x0) * i) / cols;
		// intersect the ray from the vanishing point with the floor top line
		const tt = (y - vy) / (H + 200 - vy);
		const xt = vx + (xb - vx) * tt;
		lines.push(`M ${xt} ${y} L ${xb} ${H + 200}`);
	}
	return (
		<g>
			<rect x={-50} y={y} width={W + 100} height={H - y + 50} fill={color} />
			<path d={lines.join(' ')} stroke={line} strokeWidth={3} fill="none" />
			<path d={`M -50 ${y} L ${W + 50} ${y}`} {...st(6)} />
		</g>
	);
};

export const Wall: React.FC<{color: string; y1: number; trim?: string; trimY?: number}> = ({color, y1, trim, trimY}) => (
	<g>
		<rect x={-50} y={-50} width={W + 100} height={y1 + 50} fill={color} />
		{trim && trimY !== undefined && <rect x={-50} y={trimY} width={W + 100} height={y1 - trimY} fill={trim} />}
		{trim && trimY !== undefined && <path d={`M -50 ${trimY} L ${W + 50} ${trimY}`} {...st(5)} />}
	</g>
);

export const Window: React.FC<{x: number; y: number; w: number; h: number; sky: string; frame?: string; bars?: number; children?: React.ReactNode}> = ({
	x, y, w, h, sky, frame = '#f3efe6', bars = 1, children,
}) => (
	<g>
		<rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill={frame} {...st(6)} />
		<svg x={x} y={y} width={w} height={h} overflow="hidden">
			<rect width={w} height={h} fill={sky} />
			{children}
		</svg>
		<rect x={x} y={y} width={w} height={h} fill="none" {...st(6)} />
		{bars >= 1 && <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h}`} {...st(8)} stroke={frame} />}
		{bars >= 1 && <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h}`} {...st(3)} />}
		{bars >= 2 && <path d={`M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} {...st(4)} />}
	</g>
);

export const Door: React.FC<{x: number; y: number; w?: number; h?: number; color?: string}> = ({x, y, w = 220, h = 470, color = '#8a5a3c'}) => (
	<g>
		<rect x={x - 12} y={y - 12} width={w + 24} height={h + 12} fill="#e9e2d4" {...st(6)} />
		<rect x={x} y={y} width={w} height={h} fill={color} {...st(6)} />
		<rect x={x + 28} y={y + 30} width={w - 56} height={h * 0.38} fill="rgba(0,0,0,0.12)" {...st(4)} />
		<rect x={x + 28} y={y + 60 + h * 0.38} width={w - 56} height={h * 0.38} fill="rgba(0,0,0,0.12)" {...st(4)} />
		<circle cx={x + w - 32} cy={y + h * 0.52} r={11} fill="#d9d4c8" {...st(4)} />
	</g>
);

export const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[-60, -30, 0, 30, 60].map((a, i) => (
			<path key={i} d={`M 0 -60 Q ${a * 1.2} -140 ${a * 1.6} ${-190 + Math.abs(a)} Q ${a * 0.4} -120 0 -60 Z`} fill={i % 2 ? '#4f9a4a' : '#3d8440'} {...st(5)} />
		))}
		<path d="M -50 -70 L 50 -70 L 38 0 L -38 0 Z" fill="#c9693f" {...st(6)} />
		<rect x={-58} y={-82} width={116} height={20} rx={6} fill="#b65a33" {...st(6)} />
	</g>
);

export const Frame: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; fill?: string}> = ({x, y, w, h, children, fill = '#f3efe6'}) => (
	<g>
		<rect x={x} y={y} width={w} height={h} fill="#6d4a33" {...st(6)} />
		<svg x={x + 14} y={y + 14} width={w - 28} height={h - 28}>
			<rect width={w} height={h} fill={fill} />
			{children}
		</svg>
		<rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} fill="none" {...st(4)} />
	</g>
);

export const Bulb: React.FC<{x: number; y: number; t: number; on?: boolean}> = ({x, y, t, on = true}) => {
	const sw = Math.sin(t * 1.3) * 3;
	return (
		<g transform={`rotate(${sw} ${x} -20)`}>
			<path d={`M ${x} -20 L ${x} ${y - 26}`} {...st(5)} />
			<rect x={x - 14} y={y - 30} width={28} height={20} fill="#555" {...st(5)} />
			{on && <circle cx={x} cy={y + 8} r={90} fill="#fff3b0" opacity={0.22} />}
			<circle cx={x} cy={y + 8} r={22} fill={on ? '#fff3b0' : '#ddd'} {...st(5)} />
		</g>
	);
};

export const Shadow: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 90}) => <ellipse cx={x} cy={y + 4} rx={w} ry={16} fill="rgba(0,0,0,0.16)" />;
