import React from 'react';
import {interpolate} from 'remotion';
import {C} from './art/kit';

export type Word = {w: string; scene: number; start: number; end: number};
type Chunk = {words: Word[]; start: number; end: number};

/** Group words into short readable chunks (max 4 words / ~20 chars, break at punctuation & scene). */
export const chunkWords = (words: Word[]): Chunk[] => {
	const chunks: Chunk[] = [];
	let cur: Word[] = [];
	const flush = () => {
		if (cur.length) chunks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
		cur = [];
	};
	words.forEach((w, i) => {
		const prev = cur[cur.length - 1];
		const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
		if (prev && (prev.scene !== w.scene || cur.length >= 4 || len + w.w.length > 20 || /[.,:…]$/.test(prev.w) || w.start - prev.end > 0.6)) flush();
		cur.push(w);
		if (i === words.length - 1) flush();
	});
	return chunks;
};

export const Subtitles: React.FC<{words: Word[]; time: number}> = ({words, time}) => {
	const chunks = React.useMemo(() => chunkWords(words), [words]);
	const idx = chunks.findIndex((c, i) => {
		const next = chunks[i + 1];
		const until = next ? Math.min(next.start - 0.02, c.end + 0.8) : c.end + 1.2;
		return time >= c.start - 0.08 && time < until;
	});
	if (idx < 0) return null;
	const c = chunks[idx];
	const pop = interpolate(time - c.start, [-0.08, 0.12], [0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 90, right: 90, top: 1440, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					transform: `scale(${pop})`,
					textAlign: 'center',
					fontFamily: 'Inter',
					fontWeight: 800,
					fontSize: 76,
					lineHeight: 1.12,
					letterSpacing: -0.5,
				}}
			>
				{c.words.map((w, i) => {
					const active = time >= w.start - 0.03 && time < (c.words[i + 1]?.start ?? w.end + 0.6);
					const said = time >= w.start - 0.03;
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								margin: '0 10px',
								color: active ? C.gold : said ? '#fffaf0' : 'rgba(255,250,240,0.55)',
								transform: active ? 'translateY(-3px) scale(1.06)' : undefined,
								textShadow: '0 4px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,1)',
								WebkitTextStroke: '2px rgba(10,6,4,0.9)',
								paintOrder: 'stroke fill',
							}}
						>
							{w.w}
						</span>
					);
				})}
			</div>
		</div>
	);
};
