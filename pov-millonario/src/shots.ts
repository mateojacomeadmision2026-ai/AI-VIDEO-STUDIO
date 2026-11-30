import type {Shot} from './engine';

/*
 * Shot list. Every shot starts at an anchor in the voice track (line id, or line:word), so the picture
 * follows the narration exactly. Places, characters and circles follow the [stage directions] of
 * pov-millonario/guion.md. A shot lasts until the next one starts.
 */
const G = 960; // ground line
const LIE = {rot: -90, y: 800, legs: 'lie' as const}; // lying on the mattress (head on the pillow)

export const SHOTS: Shot[] = [
	/* ======================================== 1. EL BOLETO ======================================== */
	{
		at: 'c01_01-0.8', place: 'tienda', chapterStart: true,
		cam: {z: [1.0, 1.06], c: [[960, 540], [900, 540]]},
		chars: [
			{id: 'tu', x: 600, walk: {from: -150, to: 600, dur: 2.4}, face: 'neutral', changes: [{at: 'c01_01:once', face: 'nervous'}]},
			{id: 'senora', x: 1420, flip: true, face: 'calm'},
		],
		badges: [
			{at: 'c01_01:veinticuatro', text: '24 años', x: 330, y: 260, r: 150},
			{at: 'c01_01:once', text: '$11,40', x: 960, y: 250, r: 160, dur: 2.8},
		],
	},
	{
		at: 'c01_01:martes', place: 'tienda',
		cam: {z: [1.22, 1.28], c: [[1000, 560], [1040, 560]]},
		chars: [
			{id: 'tu', x: 640, face: 'neutral', pose: 'give', prop: 'bills10', changes: [{at: 'c01_01:vuelto', pose: 'hold', prop: 'bread'}]},
			{id: 'senora', x: 1420, flip: true, face: 'calm', changes: [{at: 'c01_01:dice', face: 'happy'}]},
		],
		badges: [{at: 'c01_01:dolar', text: '$1', x: 1020, y: 250, r: 140}],
	},
	{
		at: 'c01_02-0.25', place: 'tienda',
		cam: {z: [1.45, 1.5], c: [[1300, 520], [1310, 520]]},
		chars: [
			{id: 'tu', x: 640, face: 'neutral', pose: 'hold', prop: 'bread'},
			{id: 'senora', x: 1420, flip: true, face: 'happy', pose: 'give', prop: 'ticket'},
		],
	},
	{
		at: 'c01_03-0.2', place: 'tienda',
		cam: {z: [1.15, 1.1], c: [[900, 540], [900, 540]]},
		chars: [
			{id: 'tu', x: 640, face: 'neutral', pose: 'hold', prop: 'ticket', changes: [{at: 'c01_03:monedas', pose: 'shrug', prop: 'none'}]},
			{id: 'senora', x: 1420, flip: true, face: 'happy'},
		],
	},
	{
		at: 'c01_03:domingo-0.25', place: 'cuarto',
		cam: {z: [1.15, 1.3], c: [[700, 620], [560, 650]]},
		chars: [
			{id: 'tu', x: 900, ...LIE, pose: 'phone', prop: 'phoneGlow', face: 'neutral', lookX: 0.6,
				changes: [{at: 'c01_03:numeros', face: 'surprised'}, {at: 'c01_03:otra', face: 'shocked'}]},
		],
	},
	{
		at: 'c01_03:otra#2', place: 'cuarto',
		cam: {z: [1.65, 1.7], c: [[470, 690], [470, 690]]},
		chars: [{id: 'tu', x: 900, ...LIE, pose: 'phone', prop: 'phoneGlow', face: 'shocked', lookX: 0.6}],
	},
	{
		at: 'c01_03:otra#3', place: 'cuarto',
		cam: {z: [2.0, 2.05], c: [[470, 700], [470, 700]]},
		chars: [{id: 'tu', x: 900, ...LIE, pose: 'phone', prop: 'phoneGlow', face: 'shocked', lookX: 0.6}],
		extras: [{kind: 'phoneScreen', layer: 'screen', x: 1350, y: 560, s: 1, at: 'c01_03:otra#3', data: {title: 'LOTERÍA', lines: ['07 · 13 · 21', '34 · 42 · 48', '¡GANADOR!'], size: 44}}],
	},
	{
		at: 'c01_03:cuatro-0.1', place: 'cuarto',
		cam: {z: [1.25, 2.1], c: [[700, 620], [450, 700]]},
		chars: [
			{id: 'tu', x: 900, ...LIE, pose: 'phone', prop: 'phoneGlow', face: 'shocked', lookX: 0.6,
				changes: [
					{at: 'c01_03:techo', pose: 'down', prop: 'none', face: 'neutral', lookX: 1, lookY: 0},
					{at: 'c01_03:alguien', face: 'worried'},
					{at: 'c01_03:perfecta', face: 'sad'},
					{at: 'c01_03:tuya#2-0.2', face: 'calm'},
				]},
		],
		badges: [{at: 'c01_03:cuatro', text: '$4.200.000', x: 1250, y: 330, r: 230, dur: 4.2}],
	},

	/* ======================================== 2. LAS REGLAS ======================================== */
	{
		at: 'c02_01-1.0', place: 'oficina', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [940, 540]]},
		chars: [
			{id: 'tu', x: 420, walk: {from: -150, to: 420, start: 'c02_01:asesor-1.2', dur: 2}, face: 'neutral'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', changes: [{at: 'c02_01:bajito', face: 'calm', lookX: -0.6}]},
		],
		badges: [{at: 'c02_01+0.1', text: 'Día 1', x: 1550, y: 250, r: 150}],
	},
	{
		at: 'c02_02-0.25', place: 'oficina',
		cam: {z: [1.35, 1.42], c: [[1000, 520], [1010, 520]]},
		chars: [
			{id: 'tu', x: 420, face: 'neutral'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', pose: 'down', changes: [{at: 'c02_02:pierden', pose: 'shrug'}, {at: 'c02_02:entera', pose: 'down'}]},
		],
	},
	{
		at: 'c02_02:pierden', place: 'oficina',
		cam: {z: [1.4, 1.45], c: [[560, 520], [560, 520]]},
		chars: [
			{id: 'tu', x: 420, face: 'worried'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', pose: 'shrug'},
		],
	},
	{
		at: 'c02_02:suerte', place: 'oficina',
		cam: {z: [1.12, 1.16], c: [[780, 540], [780, 540]]},
		chars: [
			{id: 'tu', x: 420, face: 'worried'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'serious', pose: 'down', changes: [{at: 'c02_03', pose: 'present', prop: 'papers', face: 'calm'}]},
		],
	},
	{
		at: 'c02_04-0.15', place: 'oficina',
		cam: {z: [1.4, 1.45], c: [[1000, 500], [1000, 500]]},
		chars: [
			{id: 'tu', x: 420, face: 'serious'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'serious', pose: 'wave'},
		],
		badges: [{at: 'c02_04', text: '1', x: 1500, y: 300, r: 150, dur: 7.6}],
	},
	{
		at: 'c02_05-0.15', place: 'oficina',
		cam: {z: [1.25, 1.3], c: [[760, 520], [760, 520]]},
		chars: [
			{id: 'tu', x: 420, face: 'serious', changes: [{at: 'c02_05:mama', face: 'worried'}]},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'serious', pose: 'point'},
		],
		badges: [{at: 'c02_05', text: '2', x: 1500, y: 300, r: 150, dur: 6.8}],
	},
	{
		at: 'c02_06-0.15', place: 'oficina',
		cam: {z: [1.4, 1.48], c: [[1000, 500], [1000, 500]]},
		chars: [
			{id: 'tu', x: 420, face: 'serious'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', pose: 'think', changes: [{at: 'c02_06:silencio', pose: 'down'}]},
		],
		badges: [{at: 'c02_06', text: '3', x: 1500, y: 300, r: 150, dur: 4.4}],
	},
	{
		at: 'c02_07-0.2', place: 'oficina',
		cam: {z: [1.08, 1.12], c: [[800, 540], [800, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'serious', pose: 'hold', prop: 'papers', changes: [{at: 'c02_07:dinero', pose: 'give'}, {at: 'c02_07:queda', pose: 'down', prop: 'none'}]},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', changes: [{at: 'c02_07:dinero', pose: 'hold', prop: 'papers'}]},
		],
	},
	{
		at: 'c02_07:sales-0.2', place: 'parada',
		cam: {z: [1.05, 1.15], c: [[900, 540], [800, 560]]},
		chars: [{id: 'tu', x: 760, walk: {from: 200, to: 760, dur: 2.2}, pose: 'pockets', face: 'calm', changes: [{at: 'c02_07:conciencia', face: 'smug'}]}],
		badges: [
			{at: 'c02_07:once', text: '$11,40', x: 420, y: 300, r: 150, dur: 4.5},
			{at: 'c02_07:cuatro', text: '$4.200.000', x: 1300, y: 300, r: 210, dur: 3.6},
		],
	},

	/* ======================================== 3. EL TRABAJO ======================================== */
	{
		at: 'c03_01-1.0', place: 'callcenter', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [980, 540]]},
		chars: [
			{id: 'tu', x: 700, walk: {from: -150, to: 700, dur: 2.5}, face: 'neutral', headset: true},
			{id: 'ramirez', x: 1340, flip: true, face: 'angry', pose: 'hips'},
		],
		badges: [{at: 'c03_01+0.1', text: 'Semana 1', x: 340, y: 250, r: 160}],
	},
	{
		at: 'c03_02-0.2', place: 'callcenter',
		cam: {z: [1.5, 1.58], c: [[1280, 500], [1290, 500]]},
		chars: [
			{id: 'tu', x: 700, face: 'neutral', headset: true},
			{id: 'ramirez', x: 1340, flip: true, face: 'angry', pose: 'point', shake: true,
				changes: [{at: 'c03_02:llamadas', pose: 'hips', shake: false}, {at: 'c03_02:sabes', pose: 'point', shake: true}]},
		],
		badges: [{at: 'c03_02:minutos', text: '2 min', x: 1650, y: 290, r: 120, dur: 2.4}],
	},
	{
		at: 'c03_03-0.2', place: 'callcenter',
		cam: {z: [1.5, 1.55], c: [[720, 500], [720, 500]]},
		chars: [
			{id: 'tu', x: 700, face: 'nervous', headset: true, shake: true, changes: [{at: 'c03_03:solo', face: 'happy', shake: false}]},
			{id: 'ramirez', x: 1340, flip: true, face: 'angry', pose: 'point'},
		],
	},
	{
		at: 'c03_04-0.2', place: 'callcenter',
		cam: {z: [1.15, 1.18], c: [[1000, 540], [1000, 540]]},
		chars: [
			{id: 'tu', x: 700, face: 'happy', headset: true, changes: [{at: 'c03_04:mas', pose: 'shrug'}]},
			{id: 'ramirez', x: 1340, flip: true, face: 'angry', pose: 'hips', changes: [{at: 'c03_04:mas', face: 'surprised'}]},
		],
	},
	{
		at: 'c03_05-0.3', place: 'callcenter',
		cam: {z: [1.12, 1.15], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'happy', headset: true, pose: 'type'},
			{id: 'daniela', x: 1240, legs: 'sit', flip: true, face: 'surprised', headset: true},
			{id: 'ramirez', x: 1700, walk: {from: 1650, to: 2300, dur: 3}, flip: false, face: 'angry'},
		],
	},
	{
		at: 'c03_06-0.2', place: 'callcenter',
		cam: {z: [1.55, 1.6], c: [[740, 560], [740, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'happy', headset: true, pose: 'type'},
			{id: 'daniela', x: 1240, legs: 'sit', flip: true, face: 'serious', headset: true},
		],
	},
	{
		at: 'c03_07-0.2', place: 'callcenter',
		cam: {z: [1.1, 1.18], c: [[960, 560], [900, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'calm', headset: true, pose: 'type', changes: [{at: 'c03_07:insulta', face: 'calm'}, {at: 'c03_07:dia', face: 'happy'}]},
			{id: 'daniela', x: 1240, legs: 'sit', flip: true, face: 'neutral', headset: true, pose: 'type'},
		],
		extras: [{kind: 'whispers', layer: 'top', at: 'c03_07:insulta', data: {items: [[520, 300, '¡#$%&!']]}}],
	},
	{
		at: 'c03_07:ramirez', place: 'callcenter',
		cam: {z: [1.1, 1.14], c: [[1000, 560], [1000, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'calm', headset: true, pose: 'type', changes: [{at: 'c03_07:miedo', face: 'happy'}]},
			{id: 'ramirez', x: 1300, flip: true, face: 'angry', pose: 'point', shake: true, changes: [{at: 'c03_07:guste', shake: false, pose: 'hips'}]},
		],
		badges: [{at: 'c03_07:media', text: '-30 min', x: 1620, y: 280, r: 130, dur: 2.4}],
	},
	{
		at: 'c03_07:eso', place: 'callcenter',
		cam: {z: [1.3, 2.0], c: [[760, 560], [730, 490]]},
		chars: [{id: 'tu', x: 720, legs: 'sit', face: 'grin', headset: true, pose: 'type'}],
		extras: [{kind: 'sparkles', layer: 'top', x: 730, y: 520, at: 'c03_07:cara-0.5', data: {w: 300}}],
	},

	/* ======================================== 4. LA FAMILIA ======================================== */
	{
		at: 'c04_01-1.0', place: 'cocina', chapterStart: true,
		cam: {z: [1.0, 1.04], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'happy'},
			{id: 'mama', x: 1250, flip: true, face: 'happy', pose: 'mug', prop: 'mug', changes: [{at: 'c04_01:preocupada', face: 'worried'}]},
		],
		extras: [
			{kind: 'rice', layer: 'front', x: 760, y: 800, s: 0.9, data: {base: 1, grow: 0}},
			{kind: 'bills', layer: 'front', x: 1120, y: 810, s: 0.8},
		],
		badges: [{at: 'c04_01+0.1', text: 'Mes 1', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c04_01:hoy-0.15', place: 'cocina',
		cam: {z: [1.3, 1.6], c: [[800, 640], [780, 620]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'surprised'},
			{id: 'mama', x: 1250, flip: true, face: 'worried', pose: 'mug', prop: 'mug'},
		],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, at: 'c04_01:sirve#2', to: 'c04_01:montana+0.4', data: {base: 1, grow: 3.2}}],
	},
	{
		at: 'c04_02-0.2', place: 'cocina',
		cam: {z: [1.45, 1.5], c: [[1200, 520], [1210, 520]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'surprised'},
			{id: 'mama', x: 1250, flip: true, face: 'worried', pose: 'mug', prop: 'mug', changes: [{at: 'c04_02:carta-0.4', pose: 'hold', prop: 'letter'}]},
		],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, data: {base: 4.2}}],
	},
	{
		at: 'c04_03-0.2', place: 'cocina',
		cam: {z: [1.55, 1.6], c: [[700, 540], [700, 560]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'nervous', shake: true,
				changes: [{at: 'c04_03:podrias', shake: false, pose: 'phone', prop: 'phoneGlow', face: 'serious', lookX: 0.5, lookY: 0.6}, {at: 'c04_03:recuerdas', pose: 'down', prop: 'none', face: 'serious', lookX: 0, lookY: 0}]},
			{id: 'mama', x: 1250, flip: true, face: 'worried', pose: 'hold', prop: 'letter'},
		],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, data: {base: 4.2}}],
		badges: [{at: 'c04_03:regla', text: 'Regla 3', x: 1150, y: 280, r: 150, dur: 2.2}],
	},
	{
		at: 'c04_03:martes-0.2', place: 'oficina',
		cam: {z: [1.15, 1.2], c: [[800, 540], [800, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'serious', pose: 'point'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'calm', changes: [{at: 'c04_03:nombre', pose: 'hold', prop: 'papers'}]},
		],
	},
	{
		at: 'c04_03:dos-0.2', place: 'cocina',
		cam: {z: [1.3, 1.4], c: [[1100, 540], [1100, 520]]},
		chars: [{id: 'mama', x: 1100, face: 'shocked', pose: 'hold', prop: 'letter', shake: true}],
		extras: [{kind: 'bills', layer: 'front', x: 820, y: 810, s: 0.8}],
	},
	{
		at: 'c04_04-0.15', place: 'cocina',
		cam: {z: [1.5, 1.55], c: [[1100, 500], [1100, 500]]},
		chars: [{id: 'mama', x: 1100, face: 'cry', pose: 'hold', prop: 'letter', shake: true, changes: [{at: 'c04_04:virgen-0.3', pose: 'cheer', face: 'grin', shake: false}]}],
		extras: [{kind: 'sparkles', layer: 'top', x: 1100, y: 500, at: 'c04_04:virgen-0.3', data: {w: 500}}],
	},
	{
		at: 'c04_05-0.2', place: 'cuarto',
		cam: {z: [1.45, 1.5], c: [[900, 520], [900, 520]]},
		chars: [{id: 'tu', x: 900, face: 'happy', pose: 'phone', prop: 'phone'}],
	},
	{
		at: 'c04_06-0.2', place: 'cocina',
		cam: {z: [1.05, 1.1], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'happy'},
			{id: 'mama', x: 1150, flip: true, face: 'grin', pose: 'mug', prop: 'mug'},
			{id: 'bryan', x: 1600, walk: {from: 2150, to: 1600, start: 'c04_06:entonces', dur: 1.8}, flip: true, face: 'grin', pose: 'pockets'},
		],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, data: {base: 1}}],
	},
	{
		at: 'c04_07-0.2', place: 'cocina',
		cam: {z: [1.4, 1.45], c: [[1450, 520], [1460, 520]]},
		chars: [
			{id: 'mama', x: 1150, flip: true, face: 'happy', pose: 'mug', prop: 'mug'},
			{id: 'bryan', x: 1600, flip: true, face: 'grin', pose: 'shrug'},
		],
		badges: [{at: 'c04_07:cincuenta', text: '$50', x: 1800, y: 260, r: 120, dur: 2.5}],
	},
	{
		at: 'c04_08-0.2', place: 'cocina',
		cam: {z: [1.55, 1.6], c: [[700, 540], [700, 540]]},
		chars: [{id: 'tu', x: 680, legs: 'sit', face: 'smug'}],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, data: {base: 1}}],
		badges: [{at: 'c04_08:cuatro', text: '$4.200.000', x: 1000, y: 300, r: 190, dur: 2.2}],
	},
	{
		at: 'c04_09-0.2', place: 'cocina',
		cam: {z: [1.08, 1.12], c: [[1100, 560], [1100, 560]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'serious', pose: 'give', prop: 'bills20'},
			{id: 'mama', x: 1150, flip: true, face: 'happy', pose: 'mug', prop: 'mug'},
			{id: 'bryan', x: 1600, flip: true, face: 'surprised'},
		],
		extras: [{kind: 'rice', layer: 'front', x: 820, y: 800, s: 0.9, data: {base: 1}}],
		badges: [{at: 'c04_09:veinte', text: '$20', x: 960, y: 250, r: 120, dur: 2.4}],
	},
	{
		at: 'c04_10-0.2', place: 'cocina',
		cam: {z: [1.4, 1.45], c: [[1500, 520], [1500, 520]]},
		chars: [
			{id: 'mama', x: 1150, flip: true, face: 'happy', pose: 'mug', prop: 'mug'},
			{id: 'bryan', x: 1600, flip: true, face: 'serious', pose: 'cross', lookX: -0.8, changes: [{at: 'c04_10:sospechar', face: 'angry'}]},
		],
	},
	{
		at: 'c04_10:viernes-0.2', place: 'cocina',
		cam: {z: [1.12, 1.16], c: [[1100, 560], [1100, 560]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'serious', changes: [{at: 'c04_10:algunas', face: 'neutral', lookX: 0.6}]},
			{id: 'bryan', x: 1000, flip: true, face: 'grin', pose: 'give', prop: 'bills10'},
		],
		badges: [
			{at: 'c04_10:viernes', text: 'viernes', x: 1550, y: 260, r: 150, dur: 2.2},
			{at: 'c04_10:diez', text: '$10', x: 1550, y: 300, r: 120, dur: 2.6},
		],
	},

	/* ======================================== 5. EL AMIGO QUE PRESUME ======================================== */
	{
		at: 'c05_01-1.0', place: 'calleNoche', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [1000, 540]]},
		chars: [
			{id: 'tu', x: 460, walk: {from: -150, to: 460, dur: 2.6}, face: 'neutral'},
			{id: 'kevin', x: 1580, face: 'smug', pose: 'cross', flip: true},
		],
		extras: [{kind: 'carSport', layer: 'back', x: 1020, y: 960, s: 1.0, data: {color: '#e3342f'}}],
		badges: [{at: 'c05_01+0.1', text: 'Mes 3', x: 340, y: 250, r: 150}],
	},
	{
		at: 'c05_02-0.2', place: 'calleNoche',
		cam: {z: [1.25, 1.3], c: [[1250, 560], [1260, 560]]},
		chars: [{id: 'kevin', x: 1580, face: 'smug', pose: 'present', flip: true}],
		extras: [{kind: 'carSport', layer: 'back', x: 1020, y: 960, s: 1.0, data: {color: '#e3342f'}}, {kind: 'sparkles', layer: 'top', x: 1020, y: 820, at: 'c05_02', data: {w: 800}}],
	},
	{
		at: 'c05_03-0.15', place: 'calleNoche',
		cam: {z: [1.5, 1.55], c: [[480, 520], [480, 520]]},
		chars: [{id: 'tu', x: 460, face: 'serious', lookX: 0.8}],
	},
	{
		at: 'c05_04-0.15', place: 'calleNoche',
		cam: {z: [1.15, 1.2], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 460, face: 'serious', lookX: 0.8},
			{id: 'kevin', x: 1580, flip: true, face: 'nervous', pose: 'shrug', changes: [{at: 'c05_04:fotos-0.3', face: 'smug', pose: 'phone', prop: 'phone'}]},
		],
		extras: [{kind: 'carSport', layer: 'back', x: 1020, y: 960, s: 1.0, data: {color: '#e3342f'}}],
	},
	{
		at: 'c05_05-0.4', place: 'disco',
		cam: {z: [1.02, 1.08], c: [[960, 540], [1000, 540]]},
		chars: [
			{id: 'tu', x: 760, face: 'surprised'},
			{id: 'kevin', x: 1400, face: 'grin', pose: 'phone', prop: 'phone',
				changes: [{at: 'c05_05:pagar-0.3', face: 'nervous', pose: 'pockets', prop: 'none'}]},
		],
		badges: [{at: 'c05_05:sueldo-0.3', text: 'Mesa VIP', x: 380, y: 250, r: 140, dur: 2.4}],
	},
	{
		at: 'c05_05:ahi-0.3', place: 'disco',
		cam: {z: [1.3, 1.36], c: [[900, 540], [900, 540]]},
		chars: [
			{id: 'tu', x: 760, face: 'serious', pose: 'give', prop: 'card'},
			{id: 'kevin', x: 1400, face: 'nervous', pose: 'pockets'},
		],
		badges: [{at: 'c05_05:ahi', text: '$380', x: 1120, y: 260, r: 150, dur: 4}],
	},
	{
		at: 'c05_06-0.2', place: 'disco',
		cam: {z: [1.45, 1.5], c: [[1350, 520], [1360, 520]]},
		chars: [{id: 'kevin', x: 1400, face: 'grin', pose: 'wave', changes: [{at: 'c05_06:tranquilo', pose: 'point', flip: true}]}],
	},
	{
		at: 'c05_07-0.2', place: 'disco',
		cam: {z: [1.5, 1.55], c: [[760, 520], [760, 520]]},
		chars: [{id: 'tu', x: 760, face: 'calm', lookX: 0.8, changes: [{at: 'c05_07:contrario', face: 'smug'}]}],
		badges: [
			{at: 'c05_07:carro', text: 'alquilado', x: 1250, y: 230, r: 130, dur: 1.6},
			{at: 'c05_07:botellas', text: 'sin pagar', x: 1250, y: 470, r: 130, dur: 1.6},
			{at: 'c05_07:vida', text: 'solo fotos', x: 1250, y: 710, r: 130, dur: 2.2},
		],
	},
	{
		at: 'c05_08-0.2', place: 'disco',
		cam: {z: [1.2, 1.25], c: [[1050, 540], [1050, 540]]},
		chars: [
			{id: 'tu', x: 760, face: 'smug'},
			{id: 'kevin', x: 1400, face: 'grin', pose: 'phone', prop: 'phone'},
		],
	},

	/* ======================================== 6. LA TENTACIÓN ======================================== */
	{
		at: 'c06_01-1.0', place: 'concesionario', chapterStart: true,
		cam: {z: [1.0, 1.04], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 640, walk: {from: -150, to: 640, start: 'c06_01:entras-0.6', dur: 2.6}, face: 'happy'},
			{id: 'vendedor', x: 1450, flip: true, face: 'serious', pose: 'cross',
				changes: [{at: 'c06_01:vendedor', face: 'serious', lookX: -1}, {at: 'c06_01:atender', face: 'neutral', flip: false, lookX: 0}]},
		],
		badges: [{at: 'c06_01+0.1', text: 'Mes 5', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c06_01:atender', place: 'concesionario',
		cam: {z: [1.05, 1.08], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 640, face: 'sad', lookX: 0.8},
			{id: 'vendedor', x: 1450, walk: {from: 1450, to: 2250, dur: 2.6}, face: 'neutral'},
		],
	},
	{
		at: 'c06_01:quedas-0.2', place: 'concesionario',
		cam: {z: [1.12, 1.25], c: [[1000, 600], [1000, 580]]},
		chars: [{id: 'tu', x: 560, face: 'love', lookX: 1, pose: 'down'}],
		extras: [
			{kind: 'carSedan', layer: 'back', x: 1240, y: 960, s: 1.05, data: {color: '#8f959d'}},
			{kind: 'hearts', layer: 'top', x: 560, y: 350, at: 'c06_01:sonabas'},
		],
		badges: [{at: 'c06_01:cinco', text: '×5', x: 1500, y: 280, r: 130, dur: 2}],
	},
	{
		at: 'c06_02-0.2', place: 'concesionario',
		cam: {z: [1.1, 1.14], c: [[1000, 560], [1000, 560]]},
		chars: [
			{id: 'tu', x: 560, face: 'surprised'},
			{id: 'vendedor', x: 1520, flip: true, face: 'serious', pose: 'point'},
		],
		extras: [{kind: 'carSedan', layer: 'back', x: 1040, y: 960, s: 0.9, data: {color: '#8f959d'}}],
	},
	{
		at: 'c06_03-0.2', place: 'concesionario',
		cam: {z: [1.4, 1.48], c: [[640, 540], [640, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'smug', pose: 'phone', prop: 'phoneGlow',
				changes: [{at: 'c06_03:regla', face: 'serious', pose: 'down', prop: 'none'}, {at: 'c06_03:preguntar', face: 'worried'}]},
			{id: 'vendedor', x: 1520, flip: true, face: 'serious', pose: 'cross'},
		],
		badges: [{at: 'c06_03:regla', text: 'Regla 1', x: 980, y: 280, r: 140, dur: 2.6}],
	},
	{
		at: 'c06_03:asi-0.2', place: 'parada',
		cam: {z: [1.05, 1.15], c: [[900, 560], [850, 560]]},
		chars: [
			{id: 'tu', x: 900, walk: {from: 150, to: 900, dur: 3.4}, face: 'neutral', pose: 'pockets',
				changes: [{at: 'c06_03:raro', face: 'surprised'}, {at: 'c06_03:saber', face: 'happy'}, {at: 'c06_03:casi#2-0.1', face: 'sad', lookX: -1}]},
		],
	},
	{
		at: 'c06_03:casi#2-0.1', place: 'parada',
		cam: {z: [1.7, 1.8], c: [[900, 480], [900, 480]]},
		chars: [{id: 'tu', x: 900, face: 'sad', pose: 'pockets', lookX: -1}],
	},

	/* ======================================== 7. DANIELA ======================================== */
	{
		at: 'c07_01-1.0', place: 'parada', chapterStart: true,
		cam: {z: [1.05, 1.08], c: [[1100, 560], [1100, 560]]},
		chars: [
			{id: 'tu', x: 1000, face: 'happy', pose: 'pockets', lookX: 0.8},
			{id: 'daniela', x: 1380, flip: true, face: 'happy', lookX: -0.8},
		],
		badges: [{at: 'c07_01+0.1', text: 'Mes 7', x: 380, y: 250, r: 150}],
	},
	{
		at: 'c07_01:empiezan-0.3', place: 'comedor',
		cam: {z: [1.0, 1.06], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'happy', chair: '#e4583c'},
			{id: 'daniela', x: 1200, legs: 'sit', flip: true, face: 'happy', chair: '#e4583c'},
		],
		badges: [{at: 'c07_01:dos', text: '$2.50', x: 1650, y: 280, r: 130, dur: 2.8}],
	},
	{
		at: 'c07_02-0.2', place: 'comedor',
		cam: {z: [1.45, 1.5], c: [[1150, 520], [1160, 520]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'happy'},
			{id: 'daniela', x: 1200, legs: 'sit', flip: true, face: 'happy', pose: 'think'},
		],
	},
	{
		at: 'c07_03-0.15', place: 'comedor',
		cam: {z: [1.5, 1.55], c: [[740, 520], [740, 520]]},
		chars: [{id: 'tu', x: 720, legs: 'sit', face: 'shocked', pose: 'mug', prop: 'glass', shake: true, changes: [{at: 'c07_04', face: 'nervous', shake: false, pose: 'shrug', prop: 'none'}]}],
	},
	{
		at: 'c07_05-0.2', place: 'comedor',
		cam: {z: [1.4, 1.45], c: [[1150, 520], [1160, 520]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'nervous'},
			{id: 'daniela', x: 1200, legs: 'sit', flip: true, face: 'smug', pose: 'down', changes: [{at: 'c07_05:yo', face: 'love', pose: 'think', lookY: -1}]},
		],
	},
	{
		at: 'c07_06-0.2', place: 'comedor',
		cam: {z: [1.12, 1.2], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'love', lookX: 0.8},
			{id: 'daniela', x: 1200, legs: 'sit', flip: true, face: 'happy', lookX: -0.6},
		],
		extras: [{kind: 'hearts', layer: 'top', x: 720, y: 360, at: 'c07_06:gusta'}],
	},
	{
		at: 'c07_06:ese-0.2', place: 'comedor',
		cam: {z: [1.02, 1.06], c: [[1050, 540], [1050, 540]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'worried'},
			{id: 'daniela', x: 1150, legs: 'sit', flip: true, face: 'worried'},
			{id: 'rosa', x: 1600, flip: true, face: 'sad', pose: 'down'},
		],
	},
	{
		at: 'c07_07-0.2', place: 'comedor',
		cam: {z: [1.5, 1.55], c: [[1560, 520], [1560, 520]]},
		chars: [{id: 'rosa', x: 1600, flip: true, face: 'sad', pose: 'head'}],
	},
	{
		at: 'c07_08-0.4', place: 'cuartoNoche',
		cam: {z: [1.3, 1.35], c: [[900, 540], [900, 540]]},
		chars: [{id: 'tu', x: 900, face: 'serious', pose: 'phone', prop: 'phone'}],
		badges: [{at: 'c07_08-0.3', text: 'Regla 3', x: 1450, y: 300, r: 150, dur: 2.2}],
	},
	{
		at: 'c07_08:un-0.2', place: 'comedor',
		cam: {z: [1.4, 1.45], c: [[1500, 520], [1500, 520]]},
		chars: [{id: 'rosa', x: 1550, flip: true, face: 'shocked', pose: 'hold', prop: 'letter'}],
		badges: [
			{at: 'c07_08:mitad', text: '-50%', x: 1050, y: 290, r: 140, dur: 1.8},
			{at: 'c07_08:cinco', text: '5 años', x: 1050, y: 290, r: 140, dur: 1.6},
		],
	},
	{
		at: 'c07_08:celebra-0.3', place: 'comedor',
		cam: {z: [1.04, 1.1], c: [[1050, 540], [1050, 540]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'happy', changes: [{at: 'c07_08:dos', pose: 'present', prop: 'glass', propL: 'glass', face: 'grin'}]},
			{id: 'daniela', x: 1150, legs: 'sit', flip: true, face: 'grin'},
			{id: 'rosa', x: 1600, flip: true, face: 'grin', pose: 'cheer', prop: 'glass'},
		],
		extras: [{kind: 'sparkles', layer: 'top', x: 1300, y: 500, at: 'c07_08:celebra', data: {w: 900}}],
	},

	/* ======================================== 8. EL RUMOR ======================================== */
	{
		at: 'c08_01-1.0', place: 'bancoSala', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [900, 540]]},
		chars: [{id: 'tu', x: 360, y: 870, legs: 'sit', chair: 'none', face: 'happy', pose: 'hold', prop: 'papers', changes: [{at: 'c08_01:cafe', pose: 'mug', prop: 'mug', face: 'calm'}]}],
		badges: [{at: 'c08_01+0.1', text: 'Mes 9', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c08_01:justo-0.3', place: 'bancoFila',
		cam: {z: [1.0, 1.03], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 560, walk: {from: 300, to: 560, dur: 1.4}, face: 'happy', changes: [{at: 'c08_01:ramirez-0.1', face: 'shocked'}]},
			{id: 'ramirez', x: 1300, flip: true, face: 'neutral', lookX: -1},
		],
	},
	{
		at: 'c08_01:ramirez-0.1', place: 'bancoFila',
		cam: {z: [1.7, 1.85], c: [[1300, 460], [1300, 460]]},
		chars: [{id: 'ramirez', x: 1300, flip: true, face: 'surprised', lookX: -1}],
	},
	{
		at: 'c08_02-0.15', place: 'bancoFila',
		cam: {z: [1.25, 1.3], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'shocked'},
			{id: 'ramirez', x: 1300, flip: true, face: 'serious', pose: 'point'},
		],
	},
	{
		at: 'c08_03-0.15', place: 'bancoFila',
		cam: {z: [1.6, 1.75], c: [[580, 460], [580, 440]]},
		chars: [{id: 'tu', x: 560, face: 'nervous', changes: [{at: 'c08_03:rapidisimo', face: 'shocked'}]}],
		extras: [{kind: 'gears', layer: 'top', x: 600, y: 230, at: 'c08_03:ese'}],
	},
	{
		at: 'c08_04-0.15', place: 'bancoFila',
		cam: {z: [1.3, 1.34], c: [[760, 540], [760, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'nervous', pose: 'shrug', changes: [{at: 'c08_04:pena', face: 'sad', pose: 'down'}]},
			{id: 'ramirez', x: 1300, flip: true, face: 'serious', pose: 'cross'},
		],
	},
	{
		at: 'c08_05-0.15', place: 'bancoFila',
		cam: {z: [1.5, 1.55], c: [[1280, 500], [1280, 500]]},
		chars: [{id: 'ramirez', x: 1300, flip: true, face: 'smug', pose: 'hips'}],
	},
	{
		at: 'c08_06-0.2', place: 'callcenter',
		cam: {z: [1.05, 1.12], c: [[960, 560], [900, 560]]},
		chars: [
			{id: 'tu', x: 720, legs: 'sit', face: 'neutral', headset: true, pose: 'type', changes: [{at: 'c08_06:disfraz-0.4', face: 'smug', lookY: 0.4}]},
			{id: 'daniela', x: 1240, legs: 'sit', flip: true, face: 'worried', headset: true, lookX: -0.8},
		],
		extras: [{kind: 'whispers', layer: 'top', at: 'c08_06:rumor', data: {items: [[300, 420, '¿endeudado?'], [1500, 400, '¡sala especial!'], [1080, 300, 'pobrecito…']]}}],
	},

	/* ======================================== 9. EL CALL CENTER SE VENDE ======================================== */
	{
		at: 'c09_01-1.0', place: 'callcenter', chapterStart: true,
		cam: {z: [1.0, 1.04], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 480, face: 'neutral', headset: true, lookX: 0.8},
			{id: 'ramirez', x: 960, face: 'sad', skin: '#f6eee2'},
			{id: 'daniela', x: 1440, flip: true, face: 'neutral', headset: true, lookX: -0.8},
		],
		badges: [{at: 'c09_01+0.1', text: 'Mes 10', x: 1640, y: 250, r: 150}],
	},
	{
		at: 'c09_02-0.15', place: 'callcenter',
		cam: {z: [1.5, 1.55], c: [[960, 500], [960, 500]]},
		chars: [{id: 'ramirez', x: 960, face: 'sad', pose: 'down', skin: '#f6eee2'}],
	},
	{
		at: 'c09_02:cerramos-0.1', place: 'callcenter',
		cam: {z: [1.0, 1.02], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 480, face: 'shocked', headset: true},
			{id: 'ramirez', x: 960, face: 'sad', skin: '#f6eee2'},
			{id: 'daniela', x: 1440, flip: true, face: 'shocked', headset: true},
		],
	},
	{
		at: 'c09_03-0.15', place: 'callcenter',
		cam: {z: [1.0, 1.1], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 480, face: 'worried', headset: true},
			{id: 'ramirez', x: 960, face: 'sad', skin: '#f6eee2'},
			{id: 'daniela', x: 1440, flip: true, face: 'worried', headset: true},
		],
		badges: [{at: 'c09_03', text: '80', x: 960, y: 230, r: 150, dur: 2.6}],
	},
	{
		at: 'c09_03:daniela-0.1', place: 'callcenter',
		cam: {z: [1.7, 1.72], c: [[1440, 480], [1440, 480]]},
		chars: [{id: 'daniela', x: 1440, flip: true, face: 'worried', headset: true}],
	},
	{
		at: 'c09_03:tu-0.1', place: 'callcenter',
		cam: {z: [1.7, 1.72], c: [[480, 480], [480, 480]]},
		chars: [{id: 'tu', x: 480, face: 'worried', headset: true}],
	},
	{
		at: 'c09_03:tambien-0.1', place: 'callcenter',
		cam: {z: [1.7, 1.75], c: [[960, 480], [960, 480]]},
		chars: [{id: 'ramirez', x: 960, face: 'sad', skin: '#f6eee2'}],
	},
	{
		at: 'c09_03:esa-0.3', place: 'cuartoNoche',
		cam: {z: [1.15, 1.45], c: [[700, 620], [520, 680]]},
		chars: [{id: 'tu', x: 900, ...LIE, face: 'serious', lookX: 1, changes: [{at: 'c09_03:haces', pose: 'phone', prop: 'phoneGlow', face: 'serious'}]}],
	},
	{
		at: 'c09_04-0.25', place: 'oficina',
		cam: {z: [1.55, 1.6], c: [[1040, 500], [1040, 500]]},
		chars: [
			{id: 'tu', x: 420, face: 'serious'},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'surprised'},
		],
	},
	{
		at: 'c09_05-0.15', place: 'oficina',
		cam: {z: [1.2, 1.25], c: [[700, 540], [700, 540]]},
		chars: [
			{id: 'tu', x: 420, face: 'serious', pose: 'wave', changes: [{at: 'c09_05:nadie', pose: 'point'}, {at: 'c09_05:nadie#2', pose: 'cross'}]},
			{id: 'ortega', x: 1060, legs: 'sit', flip: true, face: 'surprised', changes: [{at: 'c09_05:yo', face: 'calm'}]},
		],
	},
	{
		at: 'c09_06-0.3', place: 'callcenter',
		cam: {z: [1.3, 1.4], c: [[1150, 520], [1150, 520]]},
		chars: [
			{id: 'ramirez', x: 1150, flip: true, face: 'surprised', pose: 'hold', prop: 'papers',
				changes: [{at: 'c09_06:despedido', face: 'happy'}, {at: 'c09_06:jefes', face: 'shocked', shake: true}]},
		],
		badges: [
			{at: 'c09_06:inversionista', text: 'VENDIDA', x: 620, y: 280, r: 150, dur: 2.4},
			{at: 'c09_06:aumento', text: '+ sueldo', x: 620, y: 280, r: 150, dur: 2.4},
		],
	},
	{
		at: 'c09_07-0.2', place: 'callcenter',
		cam: {z: [1.05, 1.1], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 520, face: 'surprised', headset: true, changes: [{at: 'c09_07:cafecito', face: 'happy'}]},
			{id: 'ramirez', x: 960, face: 'nervous', pose: 'mug', prop: 'mug'},
			{id: 'daniela', x: 1400, flip: true, face: 'surprised', headset: true, changes: [{at: 'c09_07:cafecito', face: 'grin'}]},
		],
	},
	{
		at: 'c09_08-0.2', place: 'callcenter',
		cam: {z: [1.2, 1.7], c: [[760, 560], [730, 500]]},
		chars: [{id: 'tu', x: 720, legs: 'sit', face: 'grin', headset: true, pose: 'type'}],
		extras: [{kind: 'sparkles', layer: 'top', x: 730, y: 520, at: 'c09_08:mejor', data: {w: 300}}],
	},

	/* ======================================== 10. EL SOBRE ======================================== */
	{
		at: 'c10_01-1.0', place: 'cuarto', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 560], [1000, 560]]},
		chars: [
			{id: 'tu', x: 640, face: 'happy'},
			{id: 'daniela', x: 1060, walk: {from: 2100, to: 1060, dur: 2.6}, flip: true, face: 'happy', changes: [{at: 'c10_01:sobre', face: 'surprised', lookX: 1}]},
		],
		extras: [{kind: 'envelope', layer: 'back', x: 1300, y: 780, s: 0.9, data: {until: 'c10_02-0.4'}}],
		badges: [{at: 'c10_01+0.1', text: 'Mes 11', x: 340, y: 250, r: 150}],
	},
	{
		at: 'c10_02-0.4', place: 'cuarto',
		cam: {z: [1.5, 1.6], c: [[1080, 500], [1080, 500]]},
		chars: [{id: 'daniela', x: 1060, flip: true, face: 'shocked', pose: 'hold', prop: 'letter'}],
	},
	{
		at: 'c10_03-0.15', place: 'cuarto',
		cam: {z: [1.55, 1.6], c: [[660, 500], [660, 500]]},
		chars: [{id: 'tu', x: 640, face: 'calm'}],
	},
	{
		at: 'c10_04-0.15', place: 'cuarto',
		cam: {z: [1.15, 1.2], c: [[860, 560], [860, 560]]},
		chars: [
			{id: 'tu', x: 640, face: 'calm'},
			{id: 'daniela', x: 1060, flip: true, face: 'surprised', pose: 'hold', prop: 'letter', lookX: -1, changes: [{at: 'c10_04:cama', pose: 'point', prop: 'none'}]},
		],
	},
	{
		at: 'c10_05-0.15', place: 'cuarto',
		cam: {z: [1.3, 1.35], c: [[700, 560], [700, 560]]},
		chars: [{id: 'tu', x: 640, face: 'smug', pose: 'point', flip: true}],
	},
	{
		at: 'c10_06-0.2', place: 'cuarto',
		cam: {z: [1.05, 1.1], c: [[860, 560], [860, 560]]},
		chars: [
			{id: 'tu', x: 640, face: 'happy', pose: 'present'},
			{id: 'daniela', x: 1060, flip: true, face: 'surprised', changes: [{at: 'c10_06:ella', face: 'neutral'}, {at: 'c10_06:pregunta', face: 'serious'}]},
		],
		badges: [
			{at: 'c10_06:boleto', text: 'Boleto', x: 350, y: 250, r: 120, dur: 3.2},
			{at: 'c10_06:reglas', text: 'Reglas', x: 760, y: 220, r: 120, dur: 2.8},
			{at: 'c10_06:casa', text: 'Mamá', x: 1170, y: 220, r: 120, dur: 2.2},
			{at: 'c10_06:comedor', text: 'Doña Rosa', x: 1580, y: 250, r: 130, dur: 1.8},
		],
	},
	{
		at: 'c10_07-0.15', place: 'cuarto',
		cam: {z: [1.5, 1.55], c: [[1060, 500], [1060, 500]]},
		chars: [{id: 'daniela', x: 1060, flip: true, face: 'serious'}],
	},
	{
		at: 'c10_08-0.15', place: 'cuarto',
		cam: {z: [1.5, 1.6], c: [[660, 500], [660, 500]]},
		chars: [{id: 'tu', x: 640, face: 'love'}],
		extras: [{kind: 'hearts', layer: 'top', x: 640, y: 320, at: 'c10_08:vas'}],
	},
	{
		at: 'c10_09-0.15', place: 'cuarto',
		cam: {z: [1.25, 1.3], c: [[800, 540], [800, 540]]},
		chars: [
			{id: 'tu', x: 640, face: 'happy', shake: true, changes: [{at: 'c10_09:pero', shake: false, face: 'love'}]},
			{id: 'daniela', x: 920, flip: true, face: 'grin', pose: 'hit', changes: [{at: 'c10_09:pero', pose: 'down', face: 'love'}]},
		],
		extras: [{kind: 'hearts', layer: 'top', x: 780, y: 330, at: 'c10_09:queda'}],
	},

	/* ======================================== 11. UN AÑO ======================================== */
	{
		at: 'c11_01-1.0', place: 'playa', chapterStart: true,
		cam: {z: [1.15, 1.0], c: [[960, 480], [960, 540]]},
		chars: [],
		badges: [
			{at: 'c11_01+0.1', text: '1 año', x: 960, y: 300, r: 170, dur: 2.4},
			{at: 'c11_01:regla', text: 'Regla 1', x: 960, y: 300, r: 150, dur: 2.0, cross: true},
			{at: 'c11_01:casa', text: 'casa', x: 480, y: 300, r: 110, dur: 2.4},
			{at: 'c11_01:carro', text: 'carro', x: 960, y: 300, r: 110, dur: 1.9},
			{at: 'c11_01:reloj', text: 'reloj', x: 1440, y: 300, r: 110, dur: 1.4},
		],
	},
	{
		at: 'c11_01:pero-0.2', place: 'playa',
		cam: {z: [1.0, 1.05], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 720, y: 980, walk: {from: -150, to: 720, start: 'c11_01:llevas-0.6', dur: 2.6}, face: 'happy'},
			{id: 'daniela', x: 1080, y: 960, walk: {from: 50, to: 1080, start: 'c11_01:llevas-0.6', dur: 2.8}, face: 'love', lookY: -1},
		],
	},
	{
		at: 'c11_02-0.2', place: 'playa',
		cam: {z: [1.3, 1.35], c: [[900, 560], [900, 560]]},
		chars: [
			{id: 'tu', x: 720, y: 980, face: 'calm'},
			{id: 'daniela', x: 1080, y: 960, flip: true, face: 'happy'},
		],
	},
	{
		at: 'c11_05-0.2', place: 'playa',
		cam: {z: [1.5, 1.6], c: [[740, 520], [740, 520]]},
		chars: [{id: 'tu', x: 720, y: 980, face: 'calm', pose: 'think', lookY: -1}],
		badges: [
			{at: 'c11_05:mama', text: 'arroz normal', x: 1250, y: 260, r: 150, dur: 2.2},
			{at: 'c11_05:dona', text: 'jugo gratis', x: 1250, y: 260, r: 150, dur: 2.2},
			{at: 'c11_05:ramirez', text: '¿cafecito?', x: 1250, y: 260, r: 150, dur: 2.6},
		],
	},
	{
		at: 'c11_06-0.2', place: 'playa',
		cam: {z: [1.25, 1.3], c: [[900, 560], [900, 560]]},
		chars: [
			{id: 'tu', x: 720, y: 980, face: 'grin'},
			{id: 'daniela', x: 1080, y: 960, flip: true, face: 'grin'},
		],
	},
	{
		at: 'c11_07-0.2', place: 'playa',
		cam: {z: [1.2, 1.0], c: [[900, 560], [960, 540]]},
		chars: [
			{id: 'tu', x: 720, y: 980, face: 'happy', lookX: 0.6, changes: [{at: 'c11_07:miedo', face: 'calm', lookX: 0}]},
			{id: 'daniela', x: 1080, y: 960, flip: true, face: 'love', lookX: -0.6, changes: [{at: 'c11_07:miedo', face: 'calm', lookX: 0}]},
		],
		extras: [{kind: 'hearts', layer: 'top', x: 900, y: 360, at: 'c11_07:distinta'}],
		badges: [{at: 'c11_07-0.2', text: 'Fin', x: 960, y: 260, r: 150, dur: 3}],
	},

	/* ======================================== CIERRE ======================================== */
	{
		at: 'c12_01-1.0', place: 'cierre', chapterStart: true,
		cam: {z: [1.0, 1.06], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 960, y: 1180, s: 1.45, face: 'happy', talksAsNarrator: true,
				changes: [
					{at: 'c12_01:comentarios-0.2', pose: 'point'},
					{at: 'c12_01:suscribete-0.2', pose: 'wave', face: 'grin'},
					{at: 'c12_01:pagar-0.4', pose: 'shrug', face: 'grin'},
				]},
		],
		extras: [{kind: 'subscribe', layer: 'screen', x: 1500, y: 820, at: 'c12_01:suscribete'}],
	},
];

export const GROUND = G;
