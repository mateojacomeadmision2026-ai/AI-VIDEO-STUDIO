import React from 'react';
import {interpolate} from 'remotion';
import {FONT} from './kit/ink';
import {TL, Word} from './engine';

type Chunk = {words: Word[]; start: number; end: number};

/** Short readable chunks: max 6 words / ~34 chars, never across a line, break after punctuation. */
const chunks: Chunk[] = (() => {
	const out: Chunk[] = [];
	let cur: Word[] = [];
	const flush = () => {
		if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
		cur = [];
	};
	TL.words.forEach((w) => {
		const prev = cur[cur.length - 1];
		const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
		if (prev && (prev.line !== w.line || cur.length >= 6 || len + w.w.length > 34 || /[.,:;?!…]$/.test(prev.w) || w.start - prev.end > 0.55)) flush();
		cur.push(w);
	});
	flush();
	return out;
})();

export const Subtitles: React.FC<{t: number}> = ({t}) => {
	const idx = chunks.findIndex((c, i) => {
		const next = chunks[i + 1];
		const until = next ? Math.min(next.start - 0.02, c.end + 0.7) : c.end + 1.0;
		return t >= c.start - 0.06 && t < until;
	});
	if (idx < 0) return null;
	const c = chunks[idx];
	const pop = interpolate(t - c.start, [-0.06, 0.1], [0.92, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 120, right: 120, bottom: 44, display: 'flex', justifyContent: 'center'}}>
			<div style={{transform: `scale(${pop})`, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 66, lineHeight: 1.05}}>
				{c.words.map((w, i) => {
					const active = t >= w.start - 0.03 && t < (c.words[i + 1]?.start ?? w.end + 0.5);
					return (
						<span
							key={i}
							style={{
								display: 'inline-block',
								margin: '0 11px',
								color: active ? '#ffd23f' : '#ffffff',
								transform: active ? 'translateY(-4px) scale(1.08)' : undefined,
								WebkitTextStroke: '11px #141414',
								paintOrder: 'stroke fill',
								textShadow: '0 6px 0 rgba(0,0,0,0.55)',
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
