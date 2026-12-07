/**
 * Nemesis production kit: palette (sampled from the character sheet), keyframe helpers, lip sync.
 * Everything is frame-driven and deterministic.
 */
import {Easing, interpolate} from 'remotion';
import vo from './data/vo.json';

export const FPS = 30;

export const C = {
	line: '#2a1f17',
	paper: '#f6ecdf',
	// orc
	skin: '#8f9a4b',
	skinShade: '#6e7836',
	skinLight: '#a7b061',
	ear: '#b9866a',
	tunic: '#3e2d27',
	tunicShade: '#2b1f1b',
	apron: '#e3d4b7',
	apronShade: '#c9b796',
	stain: '#b5793a',
	rope: '#c9a56a',
	toe: '#7d8840',
	tusk: '#efe6cf',
	mouth: '#4a1f1c',
	tongue: '#a8504a',
	eyeWhite: '#f4ecd4',
	iris: '#2a1f17',
	// leather / props
	boot: '#4a2a22',
	bootLight: '#74443a',
	bootShine: '#c08a7e',
	cord: '#d8352a',
	steel: '#757073',
	steelDark: '#4c4749',
	steelLight: '#9a9597',
	rust: '#80583f',
	brass: '#8b6a37',
	brassDark: '#5e4524',
	brassLight: '#c39a52',
	brassRust: '#a5642c',
	wood: '#8e6233',
	woodDark: '#5d3e22',
	// ranger
	rSkin: '#dfb58e',
	rSkinShade: '#c0906a',
	hair: '#4b3326',
	hairDark: '#33221a',
	cloak: '#283852',
	cloakShade: '#1b273c',
	cloakLight: '#3a4d6a',
	rTunic: '#3c302b',
	rTunicShade: '#2a211d',
	pants: '#4b3b31',
	pantsShade: '#352920',
	belt: '#5b3b27',
	bandage: '#e9e0cd',
	bandageShade: '#c7bca5',
	glove: '#4a3024',
	// set
	stone: '#8b7f73',
	stoneDark: '#6b6157',
	stoneLight: '#a39789',
	mortar: '#574e46',
	floor: '#9a8b78',
	floorDark: '#7d6f5f',
	plank: '#7a5534',
	plankDark: '#56391f',
	skyTop: '#7d3b34',
	skyMid: '#c46a46',
	skyLow: '#eab27c',
	mountain: '#5a3634',
	mountainFar: '#8a4c42',
	soup: '#9a7a3c',
	fire: '#f0a040',
} as const;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = {
	io: Easing.bezier(0.45, 0, 0.55, 1),
	out: Easing.bezier(0.16, 1, 0.3, 1),
	in: Easing.bezier(0.6, 0, 0.9, 0.4),
	snap: Easing.bezier(0.85, 0, 0.15, 1),
	back: Easing.bezier(0.34, 1.56, 0.64, 1),
	lin: (t: number) => t,
};

export type Key = [number, number] | [number, number, (t: number) => number];

/** Keyframe track: [[frame, value, easeIntoThisKey?], ...]. Holds first/last value outside the range. */
export const tr = (f: number, keys: Key[], fallbackEase = ease.io): number => {
	if (keys.length === 0) return 0;
	if (f <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [f1, v1, e] = keys[i];
		const [f0, v0] = keys[i - 1];
		if (f <= f1) {
			if (f1 === f0) return v1;
			return interpolate(f, [f0, f1], [v0, v1], {...clamp, easing: e ?? fallbackEase});
		}
	}
	return keys[keys.length - 1][1];
};

/** Step track (no tweening), for discrete states like hand shapes or expressions. */
export const st = <T,>(f: number, keys: [number, T][]): T => {
	let v = keys[0][1];
	for (const [k, val] of keys) if (f >= k) v = val;
	return v;
};

export const lin = (f: number, a: number, b: number, v0: number, v1: number, e = ease.io) => interpolate(f, [a, b], [v0, v1], {...clamp, easing: e});

/** Deterministic hash noise in -1..1, smooth over `period` frames. */
export const wob = (f: number, seed: number, period = 40) => {
	const a = Math.sin((f / period) * 6.283 + seed * 12.9898) * 0.6;
	const b = Math.sin((f / (period * 0.53)) * 6.283 + seed * 78.233) * 0.4;
	return a + b;
};

/** Natural blink: closes for ~4 frames every few seconds (seeded, deterministic). */
export const blink = (f: number, seed = 0, every = 97) => {
	const ph = (f + seed * 37) % every;
	return ph < 2 ? ph / 2 : ph < 5 ? 1 : ph < 7 ? 1 - (ph - 5) / 2 : 0;
};

// ---- Voice / lip sync --------------------------------------------------------------------------
type VoEntry = {who: string; text: string; frames: number; open: number[]; width: number[]};
export const VO = vo as unknown as Record<string, VoEntry>;
export type LineId = keyof typeof vo;

export type Cue = {id: LineId; at: number};

/** Mouth for `who` at frame `f`, from the cue list. Smoothed so the jaw never chatters. */
export const lip = (cues: Cue[], who: string, f: number): {open: number; width: number; talking: boolean} => {
	for (const c of cues) {
		const e = VO[c.id];
		if (!e || e.who !== who) continue;
		const i = f - c.at;
		if (i >= 0 && i < e.frames) {
			const a = e.open[Math.max(0, i - 1)] ?? 0;
			const b = e.open[i] ?? 0;
			const n = e.open[i + 1] ?? 0;
			return {open: a * 0.25 + b * 0.5 + n * 0.25, width: e.width[i] ?? 0.5, talking: true};
		}
	}
	return {open: 0, width: 0.5, talking: false};
};

export const lineFrames = (id: LineId) => VO[id].frames;

// ---- Walk / run cycles --------------------------------------------------------------------------
/** Returns leg angles for a walk cycle at phase p (0..1 per stride). */
export const walk = (p: number, amp = 1) => {
	const s = Math.sin(p * Math.PI * 2);
	const c = Math.cos(p * Math.PI * 2);
	return {
		hipF: s * 24 * amp,
		hipB: -s * 24 * amp,
		kneeF: Math.max(0, -c) * 38 * amp + 4,
		kneeB: Math.max(0, c) * 38 * amp + 4,
		bob: Math.abs(Math.cos(p * Math.PI * 2)) * -6 * amp,
		armF: -s * 20 * amp,
		armB: s * 20 * amp,
	};
};

export const run = (p: number, amp = 1) => {
	const s = Math.sin(p * Math.PI * 2);
	const c = Math.cos(p * Math.PI * 2);
	return {
		hipF: s * 42 * amp,
		hipB: -s * 42 * amp,
		kneeF: Math.max(0, -c) * 85 * amp + 10,
		kneeB: Math.max(0, c) * 85 * amp + 10,
		bob: Math.abs(Math.sin(p * Math.PI * 2)) * -16 * amp,
		armF: -s * 50 * amp,
		armB: s * 50 * amp,
	};
};
