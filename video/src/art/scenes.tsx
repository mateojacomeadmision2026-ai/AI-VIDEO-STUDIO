import React from 'react';
import {Beam, C, Cam, Dust, Glow, H, Layer, Miner, Sky, Stars, Strata, W, clamp, ease, hillPath, lerp, ridgePath, rng, seg, smooth} from './kit';

export type SceneProps = {t: number; dur: number; p: number; beats: number[]};
type S = React.FC<SceneProps>;

const DesertDusk: React.FC<{id: string; p: number; warm?: number}> = ({id, p, warm = 0}) => (
	<>
		<Sky id={id} stops={[[0, '#0a0709'], [0.35, '#1d120c'], [0.55, lerpColor('#5e3818', '#b9772f', warm)], [0.62, lerpColor('#8c5a2a', '#f0b25a', warm)]]} />
		<Layer p={p} depth={0.3}>
			<path d={hillPath(4, 1080, 90)} fill="#2b1a0e" />
		</Layer>
		<Layer p={p} depth={0.6}>
			<path d={hillPath(9, 1180, 120)} fill="#1c120a" />
		</Layer>
	</>
);

function lerpColor(a: string, b: string, t: number) {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(t))).toString(16).padStart(2, '0')).join('');
}

/* 1 — 700 m underground */
export const Deep: S = ({t, p}) => (
	<Cam p={p} s0={1.05} s1={1.5} cx={640} cy={1560} dy={-470}>
		<Sky id="dp-sky" stops={[[0, '#0b0709'], [0.12, '#3a2212'], [0.16, '#7a4a1f']]} />
		<path d={hillPath(2, 300, 30)} fill={C.rock4} />
		<Strata y={330} seed={3} bands={9} gap={175} />
		{/* depth gauge */}
		<g opacity={0.85}>
			<line x1={330} y1={330} x2={330} y2={1600} stroke={C.amber} strokeWidth={3} strokeDasharray="10 10" />
			{Array.from({length: 8}).map((_, i) => (
				<line key={i} x1={315} x2={345} y1={330 + (i * 1270) / 7} y2={330 + (i * 1270) / 7} stroke={C.amber} strokeWidth={3} />
			))}
			<text x={300} y={1612} textAnchor="end" fill={C.gold} fontFamily="Oswald" fontWeight={600} fontSize={44}>
				700 m
			</text>
		</g>
		{/* pocket of air with the miner */}
		<ellipse cx={660} cy={1560} rx={250} ry={120} fill={C.rock0} />
		<Glow id="dp-g" x={680} y={1530} r={300} o={0.35} />
		<Beam id="dp-b" x={668} y={1460} angle={18 + Math.sin(t * 0.7) * 6} len={260} spread={20} o={0.55} />
		<Miner x={640} y={1640} s={0.95} raise={0} lamp={1} />
		<Dust seed={1} t={t} n={30} area={[420, 1420, 480, 240]} />
	</Cam>
);

/* 2 — 5 Aug 2010, the San José mine collapses */
export const Collapse: S = ({t, p, beats}) => {
	const b = beats[1] ?? 3;
	const k = smooth(seg(t, b + 1.2, b + 3.2)); // collapse intensity
	const shake = k * (1 - seg(t, b + 4.5, b + 6)) * 8;
	const sx = Math.sin(t * 47) * shake;
	const sy = Math.cos(t * 39) * shake;
	return (
		<g transform={`translate(${sx} ${sy})`}>
			<Cam p={p} s0={1.02} s1={1.18} cy={1150}>
				<DesertDusk id="co-sky" p={p} warm={0.35} />
				<Layer p={p} depth={1} ay={-20}>
					<g transform="translate(0 -120)">
					<path d={hillPath(17, 1290, 160)} fill="#120b07" />
					{/* mine portal */}
					<g transform="translate(540 1300)">
						<path d="M -110 0 L -110 -170 L 110 -170 L 110 0" stroke="#2c1c10" strokeWidth={26} fill={C.black} />
						<rect x={-140} y={-196} width={280} height={30} fill="#2c1c10" />
						<Glow id="co-g" x={0} y={-60} r={160} o={0.25 * (1 - k)} />
					</g>
					{/* falling rocks */}
					{Array.from({length: 26}).map((_, i) => {
						const r = rng(500 + i);
						const st = b + 1.2 + r() * 2;
						const q = clamp((t - st) / 0.9);
						if (q <= 0) return null;
						const x = 440 + r() * 200;
						const y = lerp(1080, 1300, q * q);
						const sz = 10 + r() * 26;
						return <path key={i} d={`M ${x} ${y} l ${sz} ${sz * 0.3} l ${-sz * 0.3} ${sz} l ${-sz} ${-sz * 0.2} Z`} fill="#2b1a0e" />;
					})}
					{/* dust cloud */}
					{Array.from({length: 14}).map((_, i) => {
						const r = rng(900 + i);
						const g = smooth(seg(t, b + 1.6 + r() * 0.8, b + 5));
						return (
							<circle
								key={'d' + i}
								cx={540 + (r() - 0.5) * 380 * (0.4 + g)}
								cy={1250 - g * (80 + r() * 160)}
								r={40 + g * (60 + r() * 90)}
								fill={C.ochre}
								opacity={0.22 * g * (1 - seg(t, b + 5, b + 8))}
							/>
						);
					})}
					</g>
				</Layer>
				<Dust seed={2} t={t} n={25} o={0.25 + 0.4 * k} />
			</Cam>
		</g>
	);
};

/* 3 — 33 men trapped, ~5 km from the entrance */
export const Tunnel: S = ({t, p}) => {
	const vx = 540,
		vy = 860;
	const shown = Math.round(33 * smooth(seg(p, 0.05, 0.55)));
	return (
		<Cam p={p} s0={1.0} s1={1.1} cy={vy}>
			<rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.rock2} />
			{Array.from({length: 9}).map((_, i) => {
				const z = ((i + (t * 0.08) % 1) / 9) * 1;
				const sc = 0.12 + Math.pow(1 - z, 2.2) * 1.9;
				const r = rng(70 + i);
				const pts = Array.from({length: 18}).map((_, k) => {
					const a = (k / 18) * Math.PI * 2;
					const rad = 420 * (0.88 + r() * 0.2);
					return `${(vx + Math.cos(a) * rad * sc * 1.05).toFixed(1)},${(vy + Math.sin(a) * rad * sc * 1.25).toFixed(1)}`;
				});
				const shade = lerpColor('#3a2615', '#07050a', 1 - Math.pow(1 - z, 1.5));
				return <polygon key={i} points={pts.join(' ')} fill={shade} stroke={C.rock0} strokeWidth={6} />;
			})}
			<Glow id="tu-g" x={vx} y={vy + 120} r={480} o={0.3} />
			{/* 33 men, appearing one by one */}
			{Array.from({length: 33}).map((_, i) => {
				const row = Math.floor(i / 11);
				const col = i % 11;
				const s = 0.3 + row * 0.07;
				const x = vx + (col - 5) * (62 + row * 12) + (row % 2) * 18;
				const y = 980 + row * 110;
				const o = i < shown ? 1 : 0;
				return <g key={i} opacity={o}>{<Miner x={x} y={y} s={s} lamp={0.8} rim={C.ochre} />}</g>;
			})}
		</Cam>
	);
};

/* 4 — a refuge of barely 50 m² */
export const Room: S = ({t, p}) => {
	const room = 'M 210 820 L 320 760 L 760 770 L 880 830 L 900 1150 L 780 1210 L 300 1200 L 190 1130 Z';
	const dim = smooth(seg(p, 0.25, 0.6));
	return (
		<Cam p={p} s0={1.45} s1={1.0} cy={1000}>
			<rect x={-400} y={-400} width={W + 800} height={H + 800} fill={C.rock1} />
			<Strata y={-200} seed={8} bands={13} gap={180} colors={[C.rock2, C.rock1, C.rock3, C.rock1, C.rock2, C.rock0]} />
			<path d={room} fill="#100a07" stroke={C.rock4} strokeWidth={5} />
			<Glow id="ro-g" x={540} y={1120} r={420} o={0.45 + 0.05 * Math.sin(t * 3)} />
			{[
				[300, 1190, 'sit', false],
				[400, 1195, 'stand', false],
				[480, 1195, 'sit', true],
				[610, 1195, 'sit', false],
				[700, 1195, 'stand', true],
				[790, 1185, 'sit', true],
			].map(([x, y, pose, f], i) => (
				<Miner key={i} x={x as number} y={y as number} s={0.62} pose={pose as 'sit'} flip={f as boolean} lamp={0.7} />
			))}
			<rect x={530} y={1160} width={20} height={34} rx={4} fill={C.amber} />
			{/* dimension marks */}
			<g opacity={dim} stroke={C.gold} strokeWidth={3} fill="none">
				<path d="M 210 740 L 210 700 M 900 740 L 900 700 M 210 720 L 900 720" strokeDasharray="12 8" />
				<path d="M 950 770 L 990 770 M 950 1200 L 990 1200 M 970 770 L 970 1200" strokeDasharray="12 8" />
			</g>
			<Dust seed={4} t={t} n={25} area={[220, 800, 660, 380]} />
		</Cam>
	);
};

/* 5 — Luis Urzúa organises: one man, one vote */
export const Vote: S = ({t, p, beats}) => {
	const b = beats[1] ?? 3;
	const seated: [number, number, boolean][] = [
		[170, 1250, false],
		[290, 1262, false],
		[400, 1270, false],
		[690, 1270, true],
		[800, 1262, true],
		[920, 1250, true],
	];
	return (
		<Cam p={p} s0={1.0} s1={1.12} cy={1100}>
			<Sky id="vo-bg" stops={[[0, C.rock0], [0.5, C.rock1], [1, C.rock0]]} />
			<path d={ridgePath(12, 520, 40, 50, -400)} fill={C.rock0} transform="scale(1 -1) translate(0 -1040)" />
			<path d={ridgePath(13, 1270, 20, 50)} fill={C.rock0} />
			<Glow id="vo-g" x={540} y={1180} r={560} o={0.5 + 0.05 * Math.sin(t * 2.4)} />
			<rect x={528} y={1232} width={24} height={40} rx={5} fill={C.gold} />
			{/* the shift boss, standing in the middle */}
			<Miner x={545} y={1275} s={1.15} lamp={1} rim={C.amber} />
			{seated.map(([x, y, f], i) => {
				const r = seg(t, b + 0.6 + i * 0.35, b + 1.3 + i * 0.35);
				return <Miner key={i} x={x} y={y} s={0.78} pose="sit" flip={f} raise={r} lamp={0.7} />;
			})}
			<Dust seed={5} t={t} n={30} area={[100, 800, 880, 480]} />
		</Cam>
	);
};

/* 6 — 17 days without news */
export const Wait: S = ({t, p}) => {
	const marks = Math.floor(17 * smooth(seg(p, 0.05, 0.85)));
	return (
		<Cam p={p} s0={1.06} s1={1.0} cy={1100}>
			<Sky id="wa-sky" stops={[[0, '#05040a'], [0.5, '#0f0b12'], [0.7, '#24160e']]} />
			<Stars seed={6} t={t} maxY={1000} />
			<Layer p={p} depth={0.4}>
				<path d={hillPath(21, 1160, 90)} fill="#150e0a" />
			</Layer>
			<Layer p={p} depth={0.8}>
				<path d={hillPath(22, 1270, 60)} fill="#0b0706" />
				{/* people waiting, no faces */}
				{[
					[240, 1300, 0.85],
					[330, 1305, 0.75],
					[690, 1300, 0.9],
					[780, 1308, 0.7],
					[860, 1300, 0.82],
				].map(([x, y, s], i) => (
					<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
						<path d="M -26 0 L -22 -110 Q -22 -140 0 -142 Q 22 -140 22 -110 L 26 0 Z" fill={C.sil} />
						<circle cx={0} cy={-164} r={19} fill={C.sil} />
					</g>
				))}
				{/* candles */}
				{Array.from({length: 9}).map((_, i) => {
					const x = 420 + i * 30;
					const fl = 0.8 + 0.2 * Math.sin(t * 9 + i * 1.7);
					return (
						<g key={i}>
							<rect x={x} y={1268} width={10} height={26} fill={C.cream} opacity={0.6} />
							<Glow id={`wa-c${i}`} x={x + 5} y={1262} r={60 * fl} o={0.6} />
						</g>
					);
				})}
			</Layer>
			{/* 17 tally marks on the foreground rock */}
			<path d={ridgePath(23, 1420, 15, 40)} fill={C.rock1} />
			<g stroke={C.gold} strokeWidth={6} strokeLinecap="round" opacity={0.85}>
				{Array.from({length: marks}).map((_, i) => {
					const grp = Math.floor(i / 5);
					const k = i % 5;
					const x0 = 250 + grp * 160 + k * 26;
					return k < 4 ? (
						<line key={i} x1={x0} y1={1490} x2={x0} y2={1570} />
					) : (
						<line key={i} x1={x0 - 112} y1={1560} x2={x0 + 8} y2={1500} />
					);
				})}
			</g>
		</Cam>
	);
};

/* 7 — the probe drills through the rock */
export const Drill: S = ({t, p}) => {
	const tip = lerp(330, 1250, ease(seg(p, 0.05, 0.8)));
	const arrived = seg(p, 0.78, 0.95);
	return (
		<Cam p={p} s0={1.0} s1={1.15} cy={lerp(700, 1150, smooth(p))}>
			<Sky id="dr-sky" stops={[[0, '#0b0709'], [0.14, '#5a3416'], [0.17, '#8c5a2a']]} />
			<path d={hillPath(31, 320, 20)} fill={C.rock4} />
			<Strata y={340} seed={11} bands={9} gap={170} />
			{/* rig on surface */}
			<path d="M 500 330 L 540 120 L 580 330 M 515 250 L 565 250 M 525 190 L 555 190" stroke={C.sil} strokeWidth={10} fill="none" />
			{/* refuge below */}
			<ellipse cx={540} cy={1290} rx={300} ry={70} fill="#0c0806" />
			<Glow id="dr-r" x={540} y={1290} r={260} o={0.2 + 0.4 * arrived} />
			{[380, 460, 620, 700].map((x, i) => (
				<Miner key={i} x={x} y={1335} s={0.38} lamp={0.8} flip={x > 540} />
			))}
			{/* drill string + bit */}
			<line x1={540} y1={300} x2={540} y2={tip} stroke="#9a9a94" strokeWidth={8} opacity={0.75} />
			<g transform={`translate(540 ${tip})`}>
				<path d={`M -14 -30 L 14 -30 L 6 10 L -6 10 Z`} fill="#c9c3b5" />
				{[0, 1, 2].map((k) => (
					<line key={k} x1={-12} x2={12} y1={-24 + ((t * 60 + k * 12) % 36)} y2={-20 + ((t * 60 + k * 12) % 36)} stroke={C.rock0} strokeWidth={3} />
				))}
				<Glow id="dr-g" x={0} y={0} r={90} o={0.5} />
			</g>
			<Dust seed={7} t={t} n={20} area={[440, tip - 120, 200, 160]} color={C.amber} />
		</Cam>
	);
};

/* 8 — the note comes up */
export const Note: S = ({t, p, beats}) => {
	const b = beats[1] ?? 2;
	const up = lerp(260, -160, smooth(p));
	const shine = smooth(seg(t, b - 0.2, b + 1));
	return (
		<Cam p={p} s0={1.05} s1={1.2} cy={900}>
			<rect x={-400} y={-400} width={W + 800} height={H + 800} fill={C.rock0} />
			<g opacity={0.9}>
				{Array.from({length: 12}).map((_, i) => {
					const a = -90 + (i - 5.5) * 9;
					return <Beam key={i} id={`no-b${i}`} x={540} y={940} angle={a + 180} len={1100} spread={2.5} o={0.12 + 0.18 * shine} />;
				})}
			</g>
			<Glow id="no-g" x={540} y={940 + up * 0.2} r={520} o={0.35 + 0.35 * shine} />
			<g transform={`translate(0 ${up})`}>
				<rect x={526} y={-400} width={28} height={1700} fill="#3a3732" />
				<rect x={530} y={-400} width={6} height={1700} fill="#77736a" />
				{/* paper note, no readable text */}
				<g transform={`translate(540 920) rotate(${-6 + Math.sin(t * 1.3) * 2})`}>
					<rect x={-150} y={-105} width={300} height={210} rx={4} fill={C.cream} />
					<rect x={-150} y={-105} width={300} height={210} rx={4} fill={C.gold} opacity={0.15} />
					{Array.from({length: 6}).map((_, i) => (
						<path key={i} d={`M -115 ${-62 + i * 26} q 40 -6 80 0 t 80 0 t ${i % 2 ? 40 : 70} 0`} stroke="#6b4a2a" strokeWidth={4} fill="none" opacity={0.55} />
					))}
					<rect x={-30} y={-118} width={60} height={22} fill="#c9b48a" opacity={0.9} />
				</g>
			</g>
			<Dust seed={8} t={t} n={45} area={[200, 500, 680, 900]} />
		</Cam>
	);
};

/* 9 — the hardest part: getting them out (looking down the shaft) */
export const Shaft: S = ({t, p}) => (
	<Cam p={p} s0={1.0} s1={1.35} cy={1000}>
		<g transform={`rotate(${t * 4} 540 1000)`}>
			<rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={C.rock3} />
			{Array.from({length: 11}).map((_, i) => {
				const r = rng(300 + i);
				const rad = 640 * Math.pow(0.72, i);
				const pts = Array.from({length: 22}).map((_, k) => {
					const a = (k / 22) * Math.PI * 2;
					const rr = rad * (0.9 + r() * 0.18);
					return `${(540 + Math.cos(a) * rr).toFixed(1)},${(1000 + Math.sin(a) * rr).toFixed(1)}`;
				});
				return <polygon key={i} points={pts.join(' ')} fill={lerpColor('#2a1c11', '#030203', i / 10)} />;
			})}
		</g>
		<Glow id="sh-g" x={540} y={1000} r={40} o={0.7} />
	</Cam>
);

const Capsule: React.FC<{x: number; y: number; s?: number; draw?: number; fill?: number; id: string; man?: boolean}> = ({x, y, s = 1, draw = 1, fill = 1, id, man}) => {
	const len = 2400;
	const st = {strokeDasharray: len, strokeDashoffset: len * (1 - draw)};
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs>
				<linearGradient id={id} x1="0" x2="1">
					<stop offset="0" stopColor="#3b2a1a" />
					<stop offset="0.45" stopColor={C.amber} />
					<stop offset="0.6" stopColor={C.gold} />
					<stop offset="1" stopColor="#3b2a1a" />
				</linearGradient>
			</defs>
			<g opacity={fill}>
				<path d="M -55 -210 L 55 -210 L 55 230 L -55 230 Z" fill={`url(#${id})`} opacity={0.9} />
				<path d="M -55 -210 L 0 -300 L 55 -210 Z" fill="#5a3d22" />
				<path d="M -55 230 L 0 300 L 55 230 Z" fill="#5a3d22" />
			</g>
			<g fill="none" stroke={C.gold} strokeWidth={4} style={st}>
				<path d="M -55 -210 L 55 -210 L 55 230 L -55 230 Z M -55 -210 L 0 -300 L 55 -210 M -55 230 L 0 300 L 55 230" />
				<path d="M -55 -120 L 55 -120 M -55 140 L 55 140 M -20 -120 L -20 140 M 20 -120 L 20 140" />
				<path d="M -55 -210 L -75 -190 L -75 210 L -55 230 M 55 -210 L 75 -190 L 75 210 L 55 230" />
				<path d="M 0 -300 L 0 -360" />
			</g>
			{man && <Miner x={0} y={135} s={0.92} lamp={1} fill={C.sil} />}
		</g>
	);
};

/* 10 — the Fénix capsule */
export const CapsuleScene: S = ({t, p, beats}) => {
	const b = beats[1] ?? 4;
	const draw = ease(seg(t, 0.2, 3.2));
	const fill = smooth(seg(t, b - 0.4, b + 0.8));
	return (
		<Cam p={p} s0={1.05} s1={1.12} cy={1000}>
			<rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#0c0907" />
			<g stroke={C.ochre} strokeWidth={1} opacity={0.22}>
				{Array.from({length: 40}).map((_, i) => (
					<line key={'v' + i} x1={i * 40 - 200} x2={i * 40 - 200} y1={-200} y2={H + 200} />
				))}
				{Array.from({length: 60}).map((_, i) => (
					<line key={'h' + i} y1={i * 40 - 200} y2={i * 40 - 200} x1={-200} x2={W + 200} />
				))}
			</g>
			<Glow id="ca-g" x={540} y={1000} r={600} o={0.15 + 0.35 * fill} />
			<Capsule id="ca-grad" x={540} y={1010} s={1.25} draw={draw} fill={fill} />
			{/* measurement guides (no numbers) */}
			<g stroke={C.amber} strokeWidth={2} opacity={0.6 * draw} strokeDasharray="8 8">
				<path d="M 400 640 L 260 640 M 400 1385 L 260 1385 M 300 640 L 300 1385" />
				<path d="M 471 1470 L 471 1520 M 609 1470 L 609 1520 M 471 1500 L 609 1500" />
			</g>
		</Cam>
	);
};

/* 11 — one at a time up the narrow shaft */
export const Ascent: S = ({t, p}) => {
	const scroll = t * 180;
	return (
		<Cam p={p} s0={1.0} s1={1.06} cy={1000}>
			<rect x={-400} y={-400} width={W + 800} height={H + 800} fill={C.rock2} />
			{Array.from({length: 18}).map((_, i) => {
				const r = rng(400 + i);
				const y = ((i * 150 + scroll) % 2700) - 400;
				return (
					<g key={i}>
						<path d={`M -50 ${y} L ${300 + r() * 80} ${y + 30} L ${330 + r() * 60} ${y + 150} L -50 ${y + 150} Z`} fill={i % 2 ? C.rock3 : C.rock1} />
						<path d={`M ${W + 50} ${y + 60} L ${760 - r() * 60} ${y + 80} L ${740 - r() * 80} ${y + 210} L ${W + 50} ${y + 210} Z`} fill={i % 2 ? C.rock1 : C.rock3} />
					</g>
				);
			})}
			{/* shaft walls */}
			<rect x={380} y={-400} width={320} height={H + 800} fill="#0a0706" />
			<Glow id="as-g" x={540} y={960} r={420} o={0.4} />
			<Capsule id="as-grad" x={540} y={1000} s={0.95} man />
			{/* depth ticks, scrolling */}
			<g stroke={C.gold} strokeWidth={3} opacity={0.7}>
				{Array.from({length: 14}).map((_, i) => {
					const y = ((i * 140 + scroll * 1.0) % 1960) - 20;
					return <line key={i} x1={930} x2={i % 5 === 0 ? 990 : 965} y1={y} y2={y} />;
				})}
				<line x1={930} x2={930} y1={0} y2={H} />
			</g>
		</Cam>
	);
};

const Rig: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M -170 0 L -40 -620 M 170 0 L 40 -620 M -40 -620 L 40 -620 M -130 -200 L 130 -200 M -95 -380 L 95 -380 M -130 -200 L 95 -380 M 130 -200 L -95 -380" stroke={C.sil} strokeWidth={16} fill="none" />
		<g transform={`translate(0 -650) rotate(${t * 30})`}>
			<circle r={70} fill="none" stroke={C.sil} strokeWidth={14} />
			<path d="M -70 0 L 70 0 M 0 -70 L 0 70 M -50 -50 L 50 50 M -50 50 L 50 -50" stroke={C.sil} strokeWidth={8} />
		</g>
		<line x1={0} y1={-580} x2={0} y2={-20} stroke="#2a2522" strokeWidth={4} />
	</g>
);

/* 12 — night of 12 October, the first one comes out */
export const Night: S = ({t, p, beats}) => {
	const b = beats[1] ?? 4;
	const rise = ease(seg(t, b - 0.5, b + 2.2));
	return (
		<Cam p={p} s0={1.0} s1={1.14} cy={1150}>
			<Sky id="ni-sky" stops={[[0, '#04040a'], [0.55, '#0e0b14'], [0.68, '#24170f']]} />
			<Stars seed={12} t={t} maxY={1050} />
			<Layer p={p} depth={0.4}>
				<path d={hillPath(41, 1180, 70)} fill="#140e0b" />
			</Layer>
			{/* floodlights */}
			<Beam id="ni-b1" x={170} y={1250} angle={-58} len={1200} spread={9} o={0.22} />
			<Beam id="ni-b2" x={910} y={1250} angle={-122} len={1200} spread={9} o={0.22} />
			<Glow id="ni-g" x={540} y={1300} r={420} o={0.35 + 0.25 * rise} />
			<Rig x={540} y={1330} s={1} t={t} />
			<g transform={`translate(0 ${lerp(240, 0, rise)})`}>
				<Capsule id="ni-grad" x={540} y={1000} s={0.55} />
			</g>
			<path d={ridgePath(42, 1320, 10, 60)} fill="#080505" />
			{[150, 260, 820, 930].map((x, i) => (
				<Miner key={i} x={x} y={1335} s={0.55} lamp={0.6} flip={x > 540} raise={i % 2 ? rise * 0.6 : 0} />
			))}
		</Cam>
	);
};

/* 13 — millions watched it live */
export const Crowd: S = ({t, p}) => (
	<Cam p={p} s0={1.0} s1={1.08} cy={1100}>
		<Sky id="cr-sky" stops={[[0, '#05040a'], [0.6, '#120d12'], [0.75, '#2a1a10']]} />
		<Stars seed={13} t={t} maxY={800} o={0.6} />
		{/* big screen with the capsule */}
		<g transform="translate(540 760)">
			<rect x={-300} y={-190} width={600} height={360} rx={10} fill="#1c140e" stroke={C.ochre} strokeWidth={6} />
			<Glow id="cr-s" x={0} y={0} r={420} o={0.35} />
			<Capsule id="cr-grad" x={0} y={-10} s={0.45} />
		</g>
		<Glow id="cr-back" x={540} y={1150} r={700} o={0.35} color={C.amber} />
		<Layer p={p} depth={1} ax={-30}>
			{Array.from({length: 46}).map((_, i) => {
				const r = rng(130 + i);
				const row = i < 20 ? 0 : 1;
				const x = row === 0 ? -40 + (i / 19) * 1160 + r() * 30 : -40 + ((i - 20) / 25) * 1160 + r() * 40;
				const y = row === 0 ? 1120 + r() * 30 : 1230 + r() * 30;
				const s = row === 0 ? 0.8 + r() * 0.2 : 1.05 + r() * 0.2;
				const arm = r() > 0.75;
				return (
					<g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
						<path d="M -50 200 L -46 40 Q -40 0 0 -2 Q 40 0 46 40 L 50 200 Z" fill={row ? C.sil : '#0f0a09'} />
						<circle cx={0} cy={-34} r={30} fill={row ? C.sil : '#0f0a09'} />
						{arm && <path d={`M 36 30 L ${56 + Math.sin(t * 2 + i) * 8} -90`} stroke={row ? C.sil : '#0f0a09'} strokeWidth={18} strokeLinecap="round" />}
					</g>
				);
			})}
		</Layer>
		<Dust seed={13} t={t} n={30} o={0.35} />
	</Cam>
);

/* 14 — almost a day later, the last one: Luis Urzúa */
export const Last: S = ({t, p}) => {
	const step = smooth(seg(p, 0.25, 0.85));
	return (
		<Cam p={p} s0={1.0} s1={1.12} cy={1150}>
			<Sky id="la-sky" stops={[[0, '#0d0a14'], [0.4, '#3a2418'], [0.62, '#b0703a'], [0.7, '#e3a456']]} />
			<Layer p={p} depth={0.4}>
				<path d={hillPath(51, 1180, 70)} fill="#3a2414" />
			</Layer>
			<Glow id="la-g" x={540} y={1250} r={700} o={0.3} />
			<Rig x={540} y={1330} s={1} t={t * 0.5} />
			<Capsule id="la-grad" x={540} y={1150} s={0.55} />
			<path d={ridgePath(52, 1320, 10, 60)} fill="#140c08" />
			<Miner x={lerp(600, 700, step)} y={1330} s={0.9} pose="walk" step={step * 10} lamp={1} rim={C.amber} />
		</Cam>
	);
};

/* 15 — 69 days, 33 men, all alive: the Chilean flag in warm light */
export const Flag: S = ({t, p}) => {
	const fw = 760,
		fh = 506,
		x0 = 160,
		y0 = 640,
		N = 40;
	const strips = Array.from({length: N}).map((_, i) => {
		const u0 = i / N,
			u1 = (i + 1) / N;
		const wave = (u: number) => Math.sin(u * 7 - t * 3) * 22 * u;
		const shade = 0.82 + 0.18 * Math.cos(((u0 + u1) / 2) * 7 - t * 3);
		return {u0, u1, d0: wave(u0), d1: wave(u1), shade};
	});
	return (
		<Cam p={p} s0={1.0} s1={1.08} cy={950}>
			<Sky id="fl-sky" stops={[[0, '#1a0f0c'], [0.35, '#6b3f1c'], [0.6, '#d89346'], [0.75, '#f6c56c']]} />
			<Glow id="fl-sun" x={540} y={1300} r={900} o={0.45} color={C.gold} />
			<path d={hillPath(61, 1360, 60)} fill="#2a180c" />
			{/* pole */}
			<rect x={x0 - 18} y={y0 - 30} width={14} height={1100} fill={C.sil} />
			<g>
				{strips.map((s, i) => {
					const xa = x0 + s.u0 * fw,
						xb = x0 + s.u1 * fw + 0.8;
					const top = (u: number, d: number, v: number) => y0 + v * fh + d;
					const pieces: [number, number, string][] = [];
					const blueW = 1 / 3;
					if (s.u0 < blueW) pieces.push([0, 0.5, C.chileBlue]);
					else pieces.push([0, 0.5, '#f4eee2']);
					pieces.push([0.5, 1, C.chileRed]);
					return (
						<g key={i} style={{filter: `brightness(${s.shade})`}}>
							{pieces.map(([v0, v1, col], k) => (
								<path key={k} d={`M ${xa} ${top(s.u0, s.d0, v0)} L ${xb} ${top(s.u1, s.d1, v0)} L ${xb} ${top(s.u1, s.d1, v1)} L ${xa} ${top(s.u0, s.d0, v1)} Z`} fill={col} />
							))}
						</g>
					);
				})}
				{/* star in the canton */}
				<path
					transform={`translate(${x0 + fw / 6} ${y0 + fh / 4 + Math.sin((1 / 6) * 7 - t * 3) * 22 * (1 / 6)}) scale(1.1)`}
					d="M 0 -48 L 11 -15 L 46 -15 L 18 6 L 28 39 L 0 19 L -28 39 L -18 6 L -46 -15 L -11 -15 Z"
					fill="#f4eee2"
				/>
			</g>
						<Dust seed={15} t={t} n={40} o={0.5} />
		</Cam>
	);
};

const SunRise: React.FC<{id: string; t: number; p: number; rise: number; bright: number}> = ({id, t, p, rise, bright}) => (
	<>
		<Sky id={id} stops={[[0, lerpColor('#1a0f0c', '#5c3418', bright)], [0.4, lerpColor('#6b3f1c', '#d48a3c', bright)], [0.62, lerpColor('#d89346', '#ffd58a', bright)], [0.7, '#ffe2a6']]} />
		<g style={{mixBlendMode: 'screen'}} opacity={0.4 + 0.3 * bright}>
			{Array.from({length: 14}).map((_, i) => (
				<Beam key={i} id={`${id}-r${i}`} x={540} y={lerp(1380, 1240, rise)} angle={-180 + (i + 0.5) * (180 / 14) + Math.sin(t * 0.3) * 2} len={1600} spread={3} o={0.2} />
			))}
		</g>
		<circle cx={540} cy={lerp(1380, 1240, rise)} r={150} fill="#ffe8b0" />
		<Glow id={`${id}-g`} x={540} y={lerp(1380, 1240, rise)} r={800} o={0.6} color={C.gold} />
		<Layer p={p} depth={0.4}>
			<path d={hillPath(71, 1290, 70)} fill="#4a2a14" />
		</Layer>
		<Layer p={p} depth={0.8}>
			<path d={hillPath(72, 1360, 50)} fill="#24140a" />
		</Layer>
	</>
);

/* 16 — his daughter was born while he was trapped */
export const Father: S = ({t, p}) => (
	<Cam p={p} s0={1.0} s1={1.1} cy={1200}>
		<SunRise id="fa-sky" t={t} p={p} rise={smooth(p) * 0.5} bright={0.2 * p} />
		<Miner x={540} y={1395} s={1.25} lamp={0} rim={C.amber} />
		<Dust seed={16} t={t} n={40} o={0.6} />
	</Cam>
);

/* 17 — they named her Esperanza */
export const Hope: S = ({t, p}) => (
	<Cam p={p} s0={1.1} s1={1.0} cy={1200}>
		<SunRise id="ho-sky" t={t} p={p} rise={0.5 + 0.5 * smooth(p)} bright={0.4 + 0.6 * smooth(p)} />
		<Dust seed={17} t={t} n={55} o={0.7} />
	</Cam>
);

export const ART: Record<string, S> = {
	deep: Deep,
	collapse: Collapse,
	tunnel: Tunnel,
	room: Room,
	vote: Vote,
	wait: Wait,
	drill: Drill,
	note: Note,
	shaft: Shaft,
	capsule: CapsuleScene,
	ascent: Ascent,
	night: Night,
	crowd: Crowd,
	last: Last,
	flag: Flag,
	father: Father,
	hope: Hope,
};
