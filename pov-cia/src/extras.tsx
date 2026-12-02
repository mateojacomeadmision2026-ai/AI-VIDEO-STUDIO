import React from 'react';
import {INK, FONT, clamp, easeOut, rnd} from './kit/ink';
import {CarSport, CarSedan} from './bg/base';
import {at, Extra} from './engine';

const st = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

/** Scene objects that are not part of a background: rice plate, cars, hearts, gears, whispers… */
export const ExtraView: React.FC<{e: Extra; t: number}> = ({e, t}) => {
	const x = e.x ?? 0;
	const y = e.y ?? 0;
	const s = e.s ?? 1;
	const since = e.at ? t - at(e.at) : 999;
	switch (e.kind) {
		case 'rice': {
			// plate of rice; grows into a mountain between `at` and `to`
			const g = e.at && e.to ? clamp((t - at(e.at)) / Math.max(0.1, at(e.to) - at(e.at))) : 0;
			const k = (e.data?.base ?? 1) + easeOut(g) * (e.data?.grow ?? 0);
			return (
				<g transform={`translate(${x} ${y}) scale(${s})`}>
					<ellipse cx={0} cy={0} rx={130} ry={30} fill="#fdfcf7" {...st(6)} />
					<path d={`M -90 -6 Q -70 ${-60 * k} 0 ${-70 * k} Q 70 ${-60 * k} 90 -6 Z`} fill="#fbf8ee" {...st(6)} />
					{Array.from({length: 10}).map((_, i) => (
						<path key={i} d={`M ${-60 + i * 13} ${-14 - rnd(i) * 40 * k} l 8 -3`} stroke="#d9d2bd" strokeWidth={4} strokeLinecap="round" />
					))}
				</g>
			);
		}
		case 'bills': // envelopes / bills on the table
			return (
				<g transform={`translate(${x} ${y}) scale(${s})`}>
					{[0, 1, 2].map((i) => (
						<g key={i} transform={`translate(${i * 40 - 40} ${-i * 6}) rotate(${-8 + i * 7})`}>
							<rect x={-60} y={-40} width={120} height={70} rx={4} fill="#f5f1e6" {...st(5)} />
							<path d="M -60 -40 L 0 0 L 60 -40" fill="none" {...st(4)} />
							<rect x={20} y={8} width={30} height={14} fill="#d7302b" {...st(3)} />
						</g>
					))}
				</g>
			);
		case 'envelope':
			return since < 0 || e.data?.until === undefined || t < at(e.data.until) ? (
				<g transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`}>
					<rect x={-70} y={-46} width={140} height={84} rx={5} fill="#f5f1e6" {...st(6)} />
					<path d="M -70 -46 L 0 4 L 70 -46" fill="none" {...st(5)} />
					<rect x={-56} y={8} width={60} height={20} fill="#2f6fd6" {...st(3)} />
					<text x={-26} y={23} fontFamily={FONT} fontWeight={800} fontSize={16} fill="#fff" textAnchor="middle">
						BANCO
					</text>
				</g>
			) : null;
		case 'carSport':
			return <CarSport x={x} y={y} s={s} color={e.data?.color} />;
		case 'carSedan':
			return <CarSedan x={x} y={y} s={s} color={e.data?.color ?? '#9aa1aa'} flip={e.data?.flip} />;
		case 'hearts': {
			if (since < 0) return null;
			return (
				<g>
					{[0, 1, 2].map((i) => {
						const a = (since - i * 0.5) % 2.4;
						if (a < 0) return null;
						const yy = y - a * 90;
						const op = clamp(1 - a / 2.4);
						return (
							<path
								key={i}
								transform={`translate(${x + Math.sin(a * 3 + i) * 30 + (i - 1) * 50} ${yy}) scale(${0.8 + i * 0.15})`}
								d="M 0 12 C -40 -12 -24 -42 0 -24 C 24 -42 40 -12 0 12 Z"
								fill="#ef5a6f"
								opacity={op}
								{...st(5)}
							/>
						);
					})}
				</g>
			);
		}
		case 'gears': {
			if (since < 0) return null;
			const sp = 1 + clamp(since / 2) * 5;
			const gear = (cx: number, cy: number, r: number, dir: number) => (
				<g transform={`translate(${cx} ${cy}) rotate(${dir * since * 90 * sp})`}>
					{Array.from({length: 8}).map((_, i) => (
						<rect key={i} x={-r * 0.18} y={-r - 14} width={r * 0.36} height={28} fill="#f2c230" transform={`rotate(${i * 45})`} {...st(5)} />
					))}
					<circle r={r} fill="#f2c230" {...st(6)} />
					<circle r={r * 0.35} fill="#fdfcf7" {...st(5)} />
				</g>
			);
			return (
				<g opacity={clamp(since / 0.3)}>
					{gear(x - 50, y, 48, 1)}
					{gear(x + 40, y - 50, 34, -1.4)}
				</g>
			);
		}
		case 'whispers': {
			if (since < 0) return null;
			const items: [number, number, string][] = e.data?.items ?? [];
			return (
				<g>
					{items.map(([bx, by, txt], i) => {
						const a = since - i * 0.6;
						if (a < 0) return null;
						const sc = easeOut(clamp(a / 0.25));
						return (
							<g key={i} transform={`translate(${bx} ${by}) scale(${sc})`}>
								<path d="M -120 -50 Q -120 -90 -80 -90 L 80 -90 Q 120 -90 120 -50 Q 120 -10 80 -10 L -20 -10 L -50 20 L -46 -10 L -80 -10 Q -120 -10 -120 -50 Z" fill="#fdfcf7" {...st(5)} />
								<text x={0} y={-38} fontFamily={FONT} fontWeight={800} fontSize={32} textAnchor="middle" fill={INK}>
									{txt}
								</text>
							</g>
						);
					})}
				</g>
			);
		}
		case 'subscribe': {
			if (since < 0) return null;
			const sc = easeOut(clamp(since / 0.3)) * (1 + Math.sin(since * 6) * 0.03);
			const clicked = since > 1.2;
			return (
				<g transform={`translate(${x} ${y}) scale(${sc})`}>
					<rect x={-230} y={-60} width={460} height={120} rx={60} fill={clicked ? '#8a8f98' : '#e8312e'} {...st(8)} />
					<text y={20} fontFamily={FONT} fontWeight={800} fontSize={58} textAnchor="middle" fill="#fff">
						{clicked ? 'SUSCRITO ✓' : 'SUSCRÍBETE'}
					</text>
					{since > 0.7 && since < 1.6 && (
						<path transform={`translate(${120 - clamp((since - 0.7) / 0.5) * 40} ${60 - clamp((since - 0.7) / 0.5) * 40})`} d="M 0 0 L 0 70 L 18 54 L 32 84 L 44 78 L 30 50 L 54 50 Z" fill="#fdfcf7" {...st(5)} />
					)}
				</g>
			);
		}
		case 'sparkles': {
			if (since < 0) return null;
			return (
				<g>
					{Array.from({length: 10}).map((_, i) => {
						const a = (since * 1.2 + rnd(i) * 3) % 3;
						const px = x + (rnd(i + 5) - 0.5) * (e.data?.w ?? 600);
						const py = y - a * 120 - rnd(i + 9) * 100;
						return <path key={i} transform={`translate(${px} ${py}) scale(${0.6 + rnd(i) * 0.6}) rotate(${a * 90})`} d="M 0 -20 L 6 -6 L 20 0 L 6 6 L 0 20 L -6 6 L -20 0 L -6 -6 Z" fill="#ffe66b" opacity={clamp(1 - a / 3)} {...st(3)} />;
					})}
				</g>
			);
		}
		case 'phoneScreen': {
			// close-up of a phone showing the bank balance or lottery numbers
			if (since < 0) return null;
			const sc = easeOut(clamp(since / 0.3));
			return (
				<g transform={`translate(${x} ${y}) scale(${s * sc})`}>
					<rect x={-150} y={-260} width={300} height={520} rx={36} fill="#2a2a2e" {...st(8)} />
					<rect x={-128} y={-220} width={256} height={440} rx={10} fill="#eaf6ff" />
					<text y={-150} fontFamily={FONT} fontWeight={800} fontSize={34} textAnchor="middle" fill="#2f4a78">
						{e.data?.title}
					</text>
					{(e.data?.lines ?? []).map((l: string, i: number) => (
						<text key={i} y={-70 + i * 70} fontFamily={FONT} fontWeight={800} fontSize={e.data?.size ?? 48} textAnchor="middle" fill={INK}>
							{l}
						</text>
					))}
				</g>
			);
		}
		case 'cups': {
			// coffee cups stack up on the table between `at` and `to` (11 in total)
			const n = e.at && e.to ? Math.round(clamp((t - at(e.at)) / Math.max(0.1, at(e.to) - at(e.at))) * (e.data?.n ?? 11)) : e.data?.n ?? 0;
			return (
				<g>
					{Array.from({length: n}).map((_, i) => {
						const col = i % 6;
						const row = Math.floor(i / 6);
						const cx = x + (col - 2.5) * 62 + row * 30;
						const cy = y - row * 58;
						return (
							<g key={i} transform={`translate(${cx} ${cy})`}>
								<ellipse cx={0} cy={2} rx={32} ry={8} fill="#fdfcf7" {...st(4)} />
								<path d="M -20 -44 L 20 -44 L 16 0 L -16 0 Z" fill="#fdfcf7" {...st(5)} />
								<path d="M 20 -34 Q 34 -30 30 -16 Q 26 -8 17 -10" fill="none" {...st(4)} />
								<ellipse cx={0} cy={-44} rx={20} ry={5} fill="#6b3f22" {...st(3)} />
							</g>
						);
					})}
				</g>
			);
		}
		case 'clockFast': {
			const sp = since > 0 && e.to && t < at(e.to) ? since * 6 : since > 0 && e.to ? (at(e.to) - at(e.at!)) * 6 : 0;
			return (
				<g transform={`translate(${x} ${y})`}>
					<path d={`M 0 0 L ${Math.sin(sp) * 56} ${-Math.cos(sp) * 56} M 0 0 L ${Math.sin(sp / 12) * 36} ${-Math.cos(sp / 12) * 36}`} {...st(7)} />
					<circle r={8} fill={INK} />
				</g>
			);
		}
		case 'passports': {
			if (since < 0) return null;
			return (
				<g transform={`translate(${x} ${y})`}>
					<rect x={-90} y={-120} width={180} height={130} rx={30} fill="#5b6b4a" {...st(6)} />
					<path d="M -90 -70 L 90 -70" stroke="rgba(0,0,0,0.3)" strokeWidth={5} />
					{[0, 1, 2].map((i) => {
						const a = clamp((since - i * 0.35) / 0.35);
						if (a <= 0) return null;
						const px = (i - 1) * 90 * easeOut(a);
						const py = -130 - easeOut(a) * (90 + i * 10);
						return (
							<g key={i} transform={`translate(${px} ${py}) rotate(${(i - 1) * 14}) scale(${0.6 + 0.4 * easeOut(a)})`}>
								<rect x={-34} y={-46} width={68} height={92} rx={6} fill={['#24407a', '#7a1e22', '#2f6b3a'][i]} {...st(5)} />
								<circle cx={0} cy={-8} r={16} fill="none" stroke="#e6b422" strokeWidth={4} />
								<path d="M -18 26 L 18 26" stroke="#e6b422" strokeWidth={4} />
							</g>
						);
					})}
				</g>
			);
		}
		case 'folderOpen': {
			// close-up of the open "confidential" folder with the mission text
			if (since < 0) return null;
			const sc = easeOut(clamp(since / 0.35));
			return (
				<g transform={`translate(${x} ${y}) scale(${sc}) rotate(-2)`}>
					<rect x={-430} y={-250} width={860} height={500} rx={12} fill="#d9b26a" {...st(9)} />
					<rect x={-390} y={-215} width={780} height={430} rx={6} fill="#fdfcf7" {...st(6)} />
					<text y={-140} fontFamily={FONT} fontWeight={800} fontSize={44} textAnchor="middle" fill="#2f4a78">MISIÓN ULTRASECRETA</text>
					{(e.data?.lines ?? []).map((l: string, i: number) => (
						<text key={i} y={-50 + i * 74} fontFamily={FONT} fontWeight={800} fontSize={56} textAnchor="middle" fill={INK}>
							{l}
						</text>
					))}
					<g transform="translate(250 190) rotate(-12)" opacity={clamp((since - 1.2) / 0.2)}>
						<rect x={-150} y={-38} width={300} height={76} rx={8} fill="none" stroke="#c0282d" strokeWidth={8} />
						<text y={18} fontFamily={FONT} fontWeight={800} fontSize={44} textAnchor="middle" fill="#c0282d">CONFIDENCIAL</text>
					</g>
				</g>
			);
		}
		default:
			return null;
	}
};
