import timeline from './timeline.json';
import type {Face, Pose, Legs} from './kit/Character';

export const FPS = 30;
export type Word = {w: string; line: number; start: number; end: number};
export type Line = {id: string; chapter: number; speaker: string; text: string; start: number; end: number};
export const TL = timeline as {duration: number; lines: Line[]; words: Word[]};

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9ñ]/g, '');

const lineIndex: Record<string, number> = {};
TL.lines.forEach((l, i) => (lineIndex[l.id] = i));
const wordsByLine: Word[][] = TL.lines.map(() => []);
TL.words.forEach((w) => wordsByLine[w.line].push(w));

/**
 * Anchor -> seconds.  "c01_03" = start of that line, "c01_03:domingo" = start of that word in the line,
 * "c01_03:otra#3" = 3rd occurrence, "c01_03$" = end of line, optional "+0.4" / "-0.2" offset.
 */
export const at = (a: string): number => {
	const m = a.match(/^([^+\-]+?)([+-]\d+(?:\.\d+)?)?$/);
	if (!m) throw new Error(`bad anchor ${a}`);
	const off = m[2] ? parseFloat(m[2]) : 0;
	let body = m[1];
	let end = false;
	if (body.endsWith('$')) {
		end = true;
		body = body.slice(0, -1);
	}
	const [lid, wordSpec] = body.split(':');
	const li = lineIndex[lid];
	if (li === undefined) throw new Error(`unknown line ${lid} in anchor ${a}`);
	const line = TL.lines[li];
	if (!wordSpec) return (end ? line.end : line.start) + off;
	const [word, occ] = wordSpec.split('#');
	const n = occ ? parseInt(occ, 10) : 1;
	const hits = wordsByLine[li].filter((w) => norm(w.w) === norm(word));
	if (hits.length < n) throw new Error(`word "${word}"#${n} not in line ${lid}`);
	return (end ? hits[n - 1].end : hits[n - 1].start) + off;
};

export type PropName = 'newspaper' | 'passport' | 'folder' | 'phone' | 'phoneGlow' | 'mug' | 'ticket' | 'envelope' | 'card' | 'glass' | 'bottle' | 'letter' | 'bills20' | 'bills10' | 'bills50' | 'papers' | 'bread' | 'none';

export type Change = {at: string; face?: Face; pose?: Pose; legs?: Legs; prop?: PropName; propL?: PropName; flip?: boolean; lookX?: number; lookY?: number; x?: number; shake?: boolean; hide?: boolean};

export type CharSpec = {
	id: string;
	x: number;
	y?: number;
	s?: number;
	rot?: number;
	face?: Face;
	pose?: Pose;
	legs?: Legs;
	flip?: boolean;
	lookX?: number;
	lookY?: number;
	prop?: PropName;
	propL?: PropName;
	shake?: boolean;
	walk?: {from: number; to: number; start?: string; dur?: number};
	changes?: Change[];
	skin?: string;
	headset?: boolean;
	chair?: string;
	lookPatch?: Record<string, any>; // per-shot costume changes (fake moustache, sunglasses…)
	move?: {at: string; dur: number; x?: [number, number]; y?: [number, number]; rot?: [number, number]}; // chair colour when sitting, 'none' to hide
	talksAsNarrator?: boolean; // the closing: the protagonist says the narrator's lines to camera
};

export type Cam = {z?: [number, number]; c?: [[number, number], [number, number]]};
export type BadgeSpec = {at: string; text: string; x: number; y: number; r?: number; dur?: number; cross?: boolean};
export type Extra = {kind: string; layer?: 'back' | 'front' | 'top' | 'screen'; x?: number; y?: number; s?: number; at?: string; to?: string; data?: any};

export type Shot = {
	at: string;
	place: string;
	cam?: Cam;
	chars: CharSpec[];
	badges?: BadgeSpec[];
	extras?: Extra[];
	chapterStart?: boolean;
};
