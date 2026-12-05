/**
 * Six vertical Shorts cut from the final documentary (V3). Clips are given in V2/timeline frames:
 * [segment id, first line index (default 0), last line index (default all)]; consecutive segments are merged.
 * `s` is the scale of the 1920×1080 source inside the 1080-wide frame (≤1: never upscaled); `fx` pans the crop
 * (-1 left … 1 right). Per-segment framing in FRAME below.
 */
export type ClipSpec = [string, number?, number?];
export type ShortSpec = {id: string; hook: string; title: string; clips: ClipSpec[]};

export const SHORTS: ShortSpec[] = [
	{id: 'lost', hook: 'This ghost was unlocked by dying 4 times on purpose', title: 'THE LOST', clips: [['c1b'], ['c1c'], ['c1e'], ['c1f', 2]]},
	{id: 'keeper', hook: 'Fans dug a video game character out of the ground', title: 'THE KEEPER HUNT', clips: [['c0a'], ['c2f'], ['c2g']]},
	{id: 'redkey', hook: 'Isaac has rooms that were never meant to exist', title: 'THE RED KEY', clips: [['c3a'], ['c3d'], ['c4b']]},
	{id: 'tainted', hook: "There's a closet in Isaac's house that changes everything", title: 'TAINTED', clips: [['c4a', 1], ['c4c'], ['c4d']]},
	{id: 'dogma', hook: "The TV in Isaac's house becomes a boss. Here's why.", title: 'DOGMA', clips: [['c5b'], ['c6a'], ['c6b']]},
	{id: 'beast', hook: 'The narrator of Isaac was his father all along', title: 'THE ENDING', clips: [['c6c'], ['c6d'], ['c6e', 2]]},
];

/** Framing per segment: s = scale (1 = native crop of the centre 1080 px), fx = horizontal focus. */
export const FRAME: Record<string, {s: number; fx?: number}> = {
	c0a: {s: 1, fx: -0.2},
	c1b: {s: 1},
	c1c: {s: 0.62},
	c1e: {s: 0.75, fx: -0.2},
	c1f: {s: 1},
	c2f: {s: 1, fx: -0.15},
	c2g: {s: 1},
	c3a: {s: 1},
	c3d: {s: 0.9, fx: 0.1},
	c4a: {s: 1},
	c4b: {s: 0.9},
	c4c: {s: 1},
	c4d: {s: 0.95},
	c5b: {s: 0.62},
	c6a: {s: 0.85},
	c6b: {s: 0.7},
	c6c: {s: 0.75},
	c6d: {s: 0.7},
	c6e: {s: 0.8},
};
