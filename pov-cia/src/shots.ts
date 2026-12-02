import type {Shot} from './engine';

/*
 * Shot list for "POV: Eres miembro de la CIA". Every shot starts at an anchor in the voice track
 * (line id, or line:word). Places and circles follow the [stage directions] in pov-cia/guion.md.
 */
export const SHOTS: Shot[] = [
	/* ======================================== 1. LA ENTREVISTA ======================================== */
	{
		at: 'c01_01-0.8', place: 'sala', chapterStart: true,
		cam: {z: [1.0, 1.08], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 560, legs: 'sit', face: 'nervous', chair: '#59606a', changes: [{at: 'c01_01:letrero', face: 'worried', lookX: -1}, {at: 'c01_01:ventanas', lookX: 1}, {at: 'c01_01:hombre', face: 'nervous', lookX: 0.8}]},
			{id: 'director', x: 1360, legs: 'sit', flip: true, face: 'serious', chair: '#59606a'},
		],
		badges: [{at: 'c01_01+0.1', text: 'Día 1', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c01_02-0.2', place: 'sala',
		cam: {z: [1.55, 1.65], c: [[1340, 520], [1340, 520]]},
		chars: [{id: 'director', x: 1360, legs: 'sit', flip: true, face: 'serious', pose: 'cross'}],
	},
	{
		at: 'c01_03-0.15', place: 'sala',
		cam: {z: [1.55, 1.6], c: [[580, 520], [580, 520]]},
		chars: [{id: 'tu', x: 560, legs: 'sit', face: 'surprised', pose: 'shrug', chair: '#59606a'}],
	},
	{
		at: 'c01_04-0.15', place: 'sala',
		cam: {z: [1.7, 1.75], c: [[1340, 500], [1340, 500]]},
		chars: [{id: 'director', x: 1360, legs: 'sit', flip: true, face: 'smug', pose: 'cross'}],
	},
	{
		at: 'c01_05-0.2', place: 'sala',
		cam: {z: [1.1, 1.15], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 560, legs: 'sit', face: 'happy', pose: 'hold', prop: 'papers', chair: '#59606a', changes: [{at: 'c01_05:nadie', face: 'nervous', lookX: -0.8}]},
			{id: 'director', x: 1360, legs: 'sit', flip: true, face: 'serious', pose: 'point', chair: '#59606a', changes: [{at: 'c01_05:nadie', pose: 'wave'}]},
		],
		badges: [{at: 'c01_05:seguros', text: 'Seguros Águila', x: 960, y: 260, r: 210, dur: 2.6}, {at: 'c01_05:nadie', text: 'shhh…', x: 1600, y: 270, r: 120, dur: 2.6}],
	},

	/* ======================================== 2. EL ENTRENAMIENTO ======================================== */
	{
		at: 'c02_01-1.0', place: 'campo', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [940, 540]]},
		chars: [
			{id: 'tu', x: 560, face: 'neutral'},
			{id: 'morales', x: 1150, flip: true, face: 'serious', pose: 'cross', changes: [{at: 'c02_01:tres', pose: 'wave'}, {at: 'c02_01:hablar', pose: 'point'}, {at: 'c02_01:nunca', pose: 'hips'}]},
		],
		badges: [
			{at: 'c02_01+0.1', text: 'Semana 1', x: 340, y: 250, r: 160},
			{at: 'c02_01:mirar', text: '1', x: 1620, y: 230, r: 100, dur: 5.2},
			{at: 'c02_01:hablar', text: '2', x: 1620, y: 450, r: 100, dur: 4.0},
			{at: 'c02_01:nunca', text: '3', x: 1620, y: 670, r: 100, dur: 2.6},
		],
	},
	{
		at: 'c02_02-0.2', place: 'campo',
		cam: {z: [1.5, 1.55], c: [[1130, 520], [1130, 520]]},
		chars: [{id: 'morales', x: 1150, flip: true, face: 'serious', pose: 'point'}],
		badges: [{at: 'c02_02:halcon', text: 'Halcón', x: 760, y: 260, r: 150, dur: 1.8}],
	},
	{
		at: 'c02_03-0.15', place: 'campo',
		cam: {z: [1.5, 1.55], c: [[580, 520], [580, 520]]},
		chars: [{id: 'tu', x: 560, face: 'grin', pose: 'present'}],
		badges: [{at: 'c02_03:tiburon', text: 'Tiburón', x: 1000, y: 260, r: 150, dur: 1.5}],
	},
	{
		at: 'c02_04-0.1', place: 'campo',
		cam: {z: [1.75, 1.8], c: [[1150, 500], [1150, 500]]},
		chars: [{id: 'morales', x: 1150, flip: true, face: 'angry', pose: 'cross'}],
		badges: [{at: 'c02_04', text: 'Halcón', x: 820, y: 260, r: 150, dur: 1.3}],
	},
	{
		// montage: disguise
		at: 'c02_05-0.2', place: 'montaje',
		cam: {z: [1.25, 1.35], c: [[960, 520], [960, 520]]},
		chars: [{id: 'tu', x: 960, face: 'smug', pose: 'hips', lookPatch: {mustache: true, glasses: 'sun', hair: 'quiff'}}],
		badges: [{at: 'c02_05:primera', text: 'Semana 1', x: 1500, y: 260, r: 130, dur: 2.6}],
	},
	{
		// montage: locked room
		at: 'c02_05:segunda-0.15', place: 'sala',
		cam: {z: [1.35, 1.4], c: [[420, 520], [420, 520]]},
		chars: [{id: 'tu', x: 430, face: 'nervous', pose: 'head', shake: true, changes: [{at: 'c02_05:cerrada', face: 'grin', pose: 'cheer', shake: false}]}],
		badges: [{at: 'c02_05:segunda', text: 'Semana 2', x: 1000, y: 260, r: 130, dur: 2.6}],
	},
	{
		// montage: Morales falls off the wall
		at: 'c02_05:tercera-0.15', place: 'campo',
		cam: {z: [1.1, 1.15], c: [[1200, 560], [1200, 560]]},
		chars: [
			{id: 'tu', x: 820, face: 'neutral', changes: [{at: 'c02_05:cae', face: 'grin'}, {at: 'c02_05:muro+0.2', face: 'nervous'}]},
			{id: 'morales', x: 1480, y: 430, s: 0.95, flip: true, face: 'serious', pose: 'hips',
				move: {at: 'c02_05:cae', dur: 0.6, x: [1480, 1300], y: [430, 960], rot: [0, -85]},
				changes: [{at: 'c02_05:cae', face: 'shocked', pose: 'cheer'}]},
		],
		badges: [{at: 'c02_05:tercera', text: 'Semana 3', x: 420, y: 260, r: 130, dur: 2.6}],
	},
	{
		at: 'c02_06-0.15', place: 'campo',
		cam: {z: [1.55, 1.6], c: [[1560, 500], [1560, 500]]},
		chars: [{id: 'morales', x: 1560, flip: true, face: 'angry', pose: 'cross', lookPatch: {}}],
	},

	/* ======================================== 3. LA PRIMERA MISIÓN ======================================== */
	{
		at: 'c03_01-1.0', place: 'cafe', chapterStart: true,
		cam: {z: [1.0, 1.06], c: [[960, 540], [960, 540]]},
		chars: [{id: 'tu', x: 900, legs: 'sit', face: 'serious', pose: 'hold', prop: 'newspaper', chair: '#2f7a5a', lookX: 0.6,
			changes: [{at: 'c03_01:esperar', lookX: 1}, {at: 'c03_01:esperas', face: 'neutral', lookX: 1}]}],
		extras: [{kind: 'clockFast', layer: 'back', x: 1500, y: 400, at: 'c03_01:esperas', to: 'c03_01:llega'}],
		badges: [
			{at: 'c03_01+0.1', text: 'Misión 1', x: 340, y: 250, r: 150},
			{at: 'c03_01:sombrero', text: 'sombrero rojo', x: 1760, y: 240, r: 150, dur: 2.0},
			{at: 'c03_01:seis', text: '6 horas', x: 420, y: 260, r: 140, dur: 1.6},
		],
	},
	{
		at: 'c03_01:tomas-0.2', place: 'cafe',
		cam: {z: [1.25, 1.35], c: [[960, 600], [960, 600]]},
		chars: [{id: 'tu', x: 900, legs: 'sit', face: 'shocked', pose: 'mug', prop: 'mug', chair: '#2f7a5a', shake: true}],
		extras: [{kind: 'cups', layer: 'front', x: 1010, y: 790, at: 'c03_01:tomas', to: 'c03_01:cafes+0.3', data: {n: 11}}, {kind: 'clockFast', layer: 'back', x: 1500, y: 400, at: 'c03_01:esperas', to: 'c03_01:llega'}],
		badges: [{at: 'c03_01:cafes', text: '11 cafés', x: 1450, y: 270, r: 160, dur: 2.4}],
	},
	{
		at: 'c03_01:hombre#2-0.2', place: 'cafe',
		cam: {z: [1.1, 1.15], c: [[960, 560], [960, 560]]},
		chars: [{id: 'tu', x: 900, legs: 'sit', face: 'sad', pose: 'hold', prop: 'newspaper', chair: '#2f7a5a', lookX: 1,
			changes: [{at: 'c03_01:prueba', face: 'surprised', lookX: 0}, {at: 'c03_01:pasaste', face: 'grin', pose: 'cheer', prop: 'none'}]}],
		extras: [
			{kind: 'cups', layer: 'front', x: 1010, y: 790, data: {n: 11}},
			{kind: 'clockFast', layer: 'back', x: 1500, y: 400, at: 'c03_01:esperas', to: 'c03_01:llega'},
			{kind: 'sparkles', layer: 'top', x: 900, y: 520, at: 'c03_01:pasaste', data: {w: 500}},
		],
		badges: [{at: 'c03_01:prueba', text: 'prueba', x: 1450, y: 260, r: 140, dur: 2.2}],
	},

	/* ======================================== 4. EL SECRETO ======================================== */
	{
		at: 'c04_01-1.0', place: 'cocina', chapterStart: true,
		cam: {z: [1.05, 1.1], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'happy'},
			{id: 'mama', x: 1250, flip: true, face: 'happy', pose: 'mug', prop: 'mug'},
		],
		extras: [{kind: 'passports', layer: 'front', x: 980, y: 800, at: 'c04_03:pasaportes'}],
		badges: [{at: 'c04_01+0.1', text: 'Mes 3', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c04_02-0.15', place: 'cocina',
		cam: {z: [1.5, 1.55], c: [[700, 540], [700, 540]]},
		chars: [{id: 'tu', x: 680, legs: 'sit', face: 'nervous', pose: 'shrug'}],
	},
	{
		at: 'c04_03-0.15', place: 'cocina',
		cam: {z: [1.2, 1.3], c: [[1050, 560], [1050, 540]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'nervous', shake: true},
			{id: 'mama', x: 1250, flip: true, face: 'serious', pose: 'point', lookX: -1},
		],
		extras: [{kind: 'passports', layer: 'front', x: 980, y: 800, at: 'c04_03:pasaportes-0.3'}],
		badges: [{at: 'c04_03:tres', text: '3', x: 980, y: 300, r: 110, dur: 2.6}],
	},
	{
		at: 'c04_04-0.2', place: 'cocina',
		cam: {z: [1.1, 1.5], c: [[1050, 560], [1220, 500]]},
		chars: [
			{id: 'tu', x: 680, legs: 'sit', face: 'sad'},
			{id: 'mama', x: 1250, flip: true, face: 'smug', pose: 'mug', prop: 'mug', changes: [{at: 'c04_04:mamas', face: 'happy', lookX: -0.4, lookY: 0.3}]},
		],
		extras: [{kind: 'passports', layer: 'front', x: 980, y: 800, at: 'c04_03:pasaportes-0.3'}],
	},

	/* ======================================== 5. LA MISIÓN MÁS PELIGROSA ======================================== */
	{
		at: 'c05_01-1.0', place: 'direccion', chapterStart: true,
		cam: {z: [1.0, 1.05], c: [[960, 540], [960, 540]]},
		chars: [
			{id: 'tu', x: 480, walk: {from: -150, to: 480, dur: 2.2}, face: 'neutral'},
			{id: 'director', x: 980, legs: 'sit', flip: true, face: 'serious', chair: '#3a2a20'},
		],
		badges: [{at: 'c05_01+0.1', text: '1 año', x: 1600, y: 250, r: 150}],
	},
	{
		at: 'c05_02-0.2', place: 'direccion',
		cam: {z: [1.45, 1.6], c: [[980, 500], [980, 480]]},
		chars: [{id: 'director', x: 980, legs: 'sit', flip: true, face: 'serious', pose: 'give', prop: 'folder', changes: [{at: 'c05_02:peligrosa', face: 'angry'}]}],
		badges: [{at: 'c05_02:peligrosa', text: '¡PELIGRO!', x: 1550, y: 260, r: 150, dur: 2.2}],
	},
	{
		at: 'c05_03-0.2', place: 'direccion',
		cam: {z: [1.15, 1.2], c: [[760, 540], [760, 540]]},
		chars: [
			{id: 'tu', x: 480, face: 'serious', pose: 'hold', prop: 'folder', changes: [{at: 'c05_03:navidad', face: 'shocked', shake: true}]},
			{id: 'director', x: 980, legs: 'sit', flip: true, face: 'serious', chair: '#3a2a20'},
		],
		extras: [{kind: 'folderOpen', layer: 'screen', x: 960, y: 470, at: 'c05_03:dice', data: {lines: ['Cena de Navidad', 'con toda la familia.', 'Nadie puede saber nada.']}}],
	},
	{
		at: 'c05_04-0.15', place: 'direccion',
		cam: {z: [1.55, 1.6], c: [[500, 500], [500, 500]]},
		chars: [{id: 'tu', x: 480, face: 'cry', pose: 'head'}],
	},
	{
		at: 'c05_05-0.15', place: 'direccion',
		cam: {z: [1.2, 1.25], c: [[760, 540], [760, 540]]},
		chars: [
			{id: 'tu', x: 480, face: 'cry', pose: 'hold', prop: 'folder'},
			{id: 'director', x: 980, legs: 'sit', flip: true, face: 'smug', pose: 'wave', chair: '#3a2a20'},
		],
	},

	/* ======================================== CIERRE ======================================== */
	{
		at: 'c06_01-1.0', place: 'cierre', chapterStart: true,
		cam: {z: [1.0, 1.06], c: [[960, 560], [960, 560]]},
		chars: [
			{id: 'tu', x: 960, y: 1180, s: 1.45, face: 'smug', pose: 'think', talksAsNarrator: true,
				changes: [
					{at: 'c06_01:dejalo-0.2', pose: 'point', face: 'happy'},
					{at: 'c06_01:suscribete-0.2', pose: 'wave', face: 'grin'},
					{at: 'c06_01:pero-0.1', pose: 'think', face: 'smug'},
				]},
		],
		extras: [{kind: 'subscribe', layer: 'screen', x: 1500, y: 820, at: 'c06_01:suscribete'}],
		badges: [{at: 'c06_01:nadie-0.1', text: 'shhh…', x: 420, y: 300, r: 140, dur: 2.2}],
	},
];

export const GROUND = 960;
