import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, CAST, SPEAKER} from './kit/Character';
import {Badge} from './kit/Badge';
import {clamp, ease, lerp} from './kit/ink';
import {Phone, Mug, Ticket, Envelope, Card, Glass, Bottle, Letter, Bills, Papers, Newspaper, Passport, Folder} from './kit/props';
import {PLACES} from './bg/places';
import {ExtraView} from './extras';
import {Subtitles} from './Subtitles';
import {SHOTS} from './shots';
import {at, CharSpec, FPS, PropName, Shot, TL} from './engine';
import envelope from './envelope.json';

const ENV = envelope as number[];
const W = 1920;
const H = 1080;

const SHOT_T = SHOTS.map((s) => at(s.at));

const propNode = (p: PropName | undefined, t: number): React.ReactNode => {
	switch (p) {
		case 'newspaper': return <Newspaper />;
		case 'passport': return <Passport />;
		case 'folder': return <Folder />;
		case 'phone': return <Phone />;
		case 'phoneGlow': return <Phone glow />;
		case 'mug': return <Mug />;
		case 'ticket': return <Ticket />;
		case 'envelope': return <Envelope />;
		case 'card': return <Card />;
		case 'glass': return <Glass />;
		case 'bottle': return <Bottle t={t} />;
		case 'letter': return <Letter />;
		case 'bills20': return <Bills n={20} />;
		case 'bills10': return <Bills n={10} />;
		case 'bills50': return <Bills n={50} />;
		case 'papers': return <Papers />;
		case 'bread':
			return (
				<g stroke="#161616" strokeWidth={5}>
					<path d="M -6 -40 Q 10 -70 46 -60 Q 76 -48 66 -16 Q 40 4 4 -6 Q -18 -16 -6 -40 Z" fill="#c98a4a" />
					<path d="M 16 -50 l 10 16 M 34 -54 l 10 16" fill="none" />
				</g>
			);
		default:
			return null;
	}
};

/** Resolve a character's state at time t (changes in order, walking). */
const resolveChar = (c: CharSpec, t: number) => {
	const s = {face: c.face ?? 'neutral', pose: c.pose ?? 'down', legs: c.legs ?? 'stand', prop: c.prop, propL: c.propL, flip: c.flip ?? false,
		lookX: c.lookX ?? 0, lookY: c.lookY ?? 0, x: c.x, shake: c.shake ?? false, hide: false} as any;
	for (const ch of c.changes ?? []) {
		if (t >= at(ch.at)) {
			for (const k of Object.keys(ch)) if (k !== 'at') s[k] = (ch as any)[k];
		}
	}
	let walking = false;
	if (c.walk) {
		const t0 = c.walk.start ? at(c.walk.start) : -Infinity;
		const dur = c.walk.dur ?? 2;
		const start = isFinite(t0) ? t0 : NaN;
		return {s, walk: c.walk, start, dur};
	}
	return {s, walk: undefined, start: NaN, dur: 0, walking};
};

const ShotView: React.FC<{shot: Shot; t: number; t0: number; t1: number; frame: number}> = ({shot, t, t0, t1, frame}) => {
	const place = PLACES[shot.place];
	// camera: eased move from cam.c[0]/z[0] to cam.c[1]/z[1] over the shot
	const k = ease((t - t0) / Math.max(0.5, t1 - t0));
	const z = lerp(shot.cam?.z?.[0] ?? 1, shot.cam?.z?.[1] ?? 1, k);
	let cx = lerp(shot.cam?.c?.[0][0] ?? 960, shot.cam?.c?.[1][0] ?? 960, k);
	let cy = lerp(shot.cam?.c?.[0][1] ?? 540, shot.cam?.c?.[1][1] ?? 540, k);
	cx = Math.min(W - W / 2 / z, Math.max(W / 2 / z, cx));
	cy = Math.min(H - H / 2 / z, Math.max(H / 2 / z, cy));

	const line = TL.lines.find((l) => t >= l.start - 0.02 && t <= l.end + 0.04);
	const speaker = line ? line.speaker : '';
	const env = (ENV[frame] ?? 0) / 100;

	const extras = (layer: string) =>
		(shot.extras ?? []).filter((e) => (e.layer ?? 'back') === layer).map((e, i) => <ExtraView key={layer + i} e={e} t={t} />);

	const chars = shot.chars.map((c, i) => {
		const r = resolveChar(c, t);
		const s = r.s;
		let x = s.x;
		let legs = s.legs;
		if (r.walk) {
			const start = isNaN(r.start) ? t0 : r.start;
			const p = clamp((t - start) / r.dur);
			x = lerp(r.walk.from, r.walk.to, p);
			if (p > 0 && p < 1) legs = 'walk';
			if (p <= 0) x = r.walk.from;
		}
		if (s.hide) return null;
		const id = c.id;
		const talking = (line && SPEAKER[speaker] === id) || (c.talksAsNarrator && speaker === 'Narrador');
		const look = {...CAST[id], ...(c.skin ? {skin: c.skin} : {}), ...(c.headset ? {headset: true} : {}), ...(c.lookPatch ?? {})};
		let y = c.y ?? 960;
		let rot = c.rot ?? 0;
		if (c.move) {
			const p = ease((t - at(c.move.at)) / c.move.dur);
			if (c.move.x) x = lerp(c.move.x[0], c.move.x[1], p);
			if (c.move.y) y = lerp(c.move.y[0], c.move.y[1], p * p);
			if (c.move.rot) rot = lerp(c.move.rot[0], c.move.rot[1], p);
		}
		const jx = s.shake ? Math.sin(t * 47 + i) * 4 : 0;
		const walkingFlip = r.walk && legs === 'walk' ? r.walk.to < r.walk.from : s.flip;
		return (
			<g key={i} transform={`translate(${x + jx} ${y}) rotate(${rot}) scale(${c.s ?? 1})`}>
				{!rot && <ellipse cx={0} cy={4} rx={95} ry={15} fill="rgba(0,0,0,0.16)" />}
				{legs === 'sit' && c.chair !== 'none' && (
					<g transform={`scale(${walkingFlip ? -1 : 1} 1)`} stroke="#161616" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
						<rect x={-48} y={-330} width={22} height={200} rx={8} fill={c.chair ?? '#a0643c'} />
						<rect x={-50} y={-150} width={150} height={24} rx={8} fill={c.chair ?? '#a0643c'} />
						<path d="M -36 -126 L -40 0 M 88 -126 L 92 0" fill="none" />
					</g>
				)}
				<Character
					look={look}
					face={s.face}
					pose={s.pose}
					legs={legs}
					talk={talking ? env : 0}
					t={t}
					seed={i * 7 + id.length * 3}
					flip={walkingFlip}
					lookX={s.lookX}
					lookY={s.lookY}
					prop={propNode(s.prop, t)}
					propL={propNode(s.propL, t)}
				/>
				{legs === 'lie' && (
					<path d="M -78 -300 Q -90 -150 -70 30 L 70 30 Q 90 -150 78 -300 Q 0 -320 -78 -300 Z" fill="#7a9cc6" stroke="#161616" strokeWidth={7} strokeLinejoin="round" />
				)}
			</g>
		);
	});

	return (
		<AbsoluteFill>
			<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
				<g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cx} ${-cy})`}>
					{place.back(t)}
					{extras('back')}
					{chars}
					{place.front?.(t)}
					{extras('front')}
					{extras('top')}
				</g>
				{extras('screen')}
				{(shot.badges ?? []).map((b, i) => (
					<Badge key={i} text={b.text} x={b.x} y={b.y} r={b.r} age={t - at(b.at)} life={b.dur ?? 2.6} cross={b.cross} />
				))}
			</svg>
		</AbsoluteFill>
	);
};

export const Video: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	let idx = 0;
	for (let i = 0; i < SHOTS.length; i++) if (t >= SHOT_T[i]) idx = i;
	const shot = SHOTS[idx];
	const t0 = SHOT_T[idx];
	const t1 = SHOT_T[idx + 1] ?? TL.duration;

	// dip to black around chapter starts and at the very beginning / end
	let dip = 0;
	SHOTS.forEach((s, i) => {
		if (s.chapterStart && i > 0) dip = Math.max(dip, 1 - Math.abs(t - SHOT_T[i]) / 0.45);
	});
	dip = Math.max(dip, 1 - t / 0.6, 1 - (TL.duration - t) / 1.2);

	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ShotView shot={shot} t={t} t0={t0} t1={t1} frame={frame} />
			<Subtitles t={t} />
			{dip > 0 && <AbsoluteFill style={{background: '#000', opacity: clamp(dip)}} />}
		</AbsoluteFill>
	);
};
