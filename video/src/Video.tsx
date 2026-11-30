import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import scenes from './scenes.json';
import {ART} from './art/scenes';
import {C, W, H, rng} from './art/kit';
import {Subtitles, Word} from './Subtitles';

export const FPS = 30;
const FADE = 0.45; // crossfade seconds

type Cap = {at: number; title: string; sub: string};
const words = timeline.words as Word[];

// beat times (absolute seconds) for every caption change in each scene
const sceneWords = scenes.map((_, si) => words.filter((w) => w.scene === si));
const beatsAbs = scenes.map((s, si) => (s.captions as Cap[]).map((c) => (c.at === 0 ? timeline.scenes[si].start : sceneWords[si][c.at].start)));

const Caption: React.FC<{si: number; t: number}> = ({si, t}) => {
	const caps = scenes[si].captions as Cap[];
	const local = beatsAbs[si].map((b) => b - timeline.scenes[si].start);
	let k = 0;
	local.forEach((b, i) => {
		if (t >= b - 0.1) k = i;
	});
	const c = caps[k];
	const since = t - (k === 0 ? 0.15 : local[k] - 0.1);
	const titleChanged = k > 0 && caps[k - 1].title !== c.title;
	const inT = k === 0 || titleChanged ? interpolate(since, [0, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	const subIn = interpolate(since, [0.2, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const hope = scenes[si].id === 'hope';
	return (
		<div style={{position: 'absolute', top: hope ? 520 : 250, left: 70, right: 70, textAlign: 'center'}}>
			<div
				style={{
					fontFamily: 'Oswald',
					fontWeight: 600,
					fontSize: hope ? 150 : c.title.length > 12 ? 104 : 124,
					letterSpacing: hope ? 6 : 2,
					textTransform: 'uppercase',
					color: C.cream,
					lineHeight: 1.02,
					opacity: inT,
					transform: `translateY(${(1 - inT) * 24}px)`,
					textShadow: hope ? '0 0 50px rgba(255,190,90,0.8), 0 4px 18px rgba(60,30,10,0.7)' : '0 4px 30px rgba(0,0,0,0.9)',
				}}
			>
				{c.title}
			</div>
			<div style={{width: 120 * inT, height: 5, background: C.amber, margin: '22px auto 18px', opacity: inT, borderRadius: 3}} />
			{c.sub ? (
				<div
					key={k}
					style={{
						fontFamily: 'Inter',
						fontWeight: 500,
						fontSize: 46,
						color: C.gold,
						letterSpacing: 1,
						opacity: subIn,
						transform: `translateY(${(1 - subIn) * 14}px)`,
						textShadow: '0 2px 18px rgba(0,0,0,0.95)',
					}}
				>
					{c.sub}
				</div>
			) : null}
		</div>
	);
};

const Grain: React.FC<{frame: number}> = ({frame}) => {
	const r = rng(frame);
	return (
		<AbsoluteFill style={{overflow: 'hidden', mixBlendMode: 'overlay', opacity: 0.18, pointerEvents: 'none'}}>
			<Img src={staticFile('grain.png')} style={{position: 'absolute', left: -r() * 256, top: -r() * 256, width: W + 512, height: H + 512, imageRendering: 'pixelated'}} />
		</AbsoluteFill>
	);
};

export const Video: React.FC = () => {
	const frame = useCurrentFrame();
	const time = frame / FPS;
	const last = timeline.scenes.length - 1;
	return (
		<AbsoluteFill style={{background: C.black}}>
			{timeline.scenes.map((s, si) => {
				const end = si === last ? s.end + 1 : s.end + FADE;
				if (time < s.start || time >= end) return null;
				const t = time - s.start;
				const dur = s.end - s.start;
				const Art = ART[s.id];
				const fadeIn = si === 0 ? interpolate(time, [0, 0.6], [0, 1], {extrapolateRight: 'clamp'}) : interpolate(t, [0, FADE], [0, 1], {extrapolateRight: 'clamp'});
				const beats = beatsAbs[si].map((b) => b - s.start);
				return (
					<AbsoluteFill key={s.id} style={{opacity: fadeIn}}>
						<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
							<Art t={t} dur={dur} p={Math.min(1, t / (dur + FADE))} beats={beats} />
						</svg>
						{/* legibility gradients */}
						<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,3,4,0.75) 0%, rgba(5,3,4,0) 32%, rgba(5,3,4,0) 62%, rgba(5,3,4,0.7) 100%)'}} />
						<Caption si={si} t={t} />
					</AbsoluteFill>
				);
			})}
			{/* vignette + grain, same on every scene */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)'}} />
			<Grain frame={frame} />
			<Subtitles words={words} time={time} />
			{/* final fade to black over the last 0.8 s */}
			<AbsoluteFill style={{background: '#000', opacity: interpolate(time, [timeline.duration - 0.8, timeline.duration], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
		</AbsoluteFill>
	);
};
