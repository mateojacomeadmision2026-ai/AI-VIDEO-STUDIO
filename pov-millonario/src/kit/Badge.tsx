import React from 'react';
import {INK, FONT, clamp} from './ink';

/** White pop-up circle with a thick black outline and big text (data callouts from the script). */
export const Badge: React.FC<{text: string; x: number; y: number; r?: number; age: number; life: number; color?: string; cross?: boolean}> = ({
	text, x, y, r = 165, age, life, color = INK, cross,
}) => {
	if (age < 0 || age > life) return null;
	// pop: overshoot in, small wobble, quick shrink out
	const inT = clamp(age / 0.28);
	const back = 1.70158 * 1.3;
	const pop = 1 + (back + 1) * Math.pow(inT - 1, 3) + back * Math.pow(inT - 1, 2);
	const outT = clamp((age - (life - 0.22)) / 0.22);
	const scale = Math.max(0, pop * (1 - outT));
	const wob = Math.sin(age * 3.2) * 2.2 * (1 - outT);
	const len = [...text].length;
	const size = len <= 2 ? r * 0.95 : len <= 4 ? r * 0.7 : len <= 6 ? r * 0.52 : len <= 8 ? r * 0.42 : len <= 11 ? r * 0.31 : r * 0.24;
	return (
		<g transform={`translate(${x} ${y}) rotate(${wob}) scale(${scale})`}>
			<circle r={r + 6} fill="rgba(0,0,0,0.18)" transform="translate(8 10)" />
			<circle r={r} fill="#fbfaf6" stroke={INK} strokeWidth={10} />
			<text y={size * 0.34} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={color} letterSpacing={-1}>
				{text}
			</text>
			{cross && age > 0.6 && (
				<path d={`M ${-r * 0.62} ${-r * 0.62} L ${r * 0.62} ${r * 0.62} M ${r * 0.62} ${-r * 0.62} L ${-r * 0.62} ${r * 0.62}`} stroke="#e3342f" strokeWidth={22} strokeLinecap="round" opacity={clamp((age - 0.6) / 0.15)} />
			)}
		</g>
	);
};
