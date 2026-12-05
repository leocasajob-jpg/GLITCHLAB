/**
 * Edit decision list for PlayStationOrigins (30 fps, 900 frames).
 * `cut` is where a shot becomes the dominant picture (centre of its incoming transition).
 * Sound cues in scripts/ps-origins-score.py are keyed to these frames.
 */
export const FPS = 30;
export const TOTAL = 900;

export const CUTS = {
	partnership: 0, // 1988 – Sony x Nintendo
	betrayal: 120, // June 1991 – CES
	kutaragi: 225, // the engineer
	silicon: 345, // the hardware
	controller: 465, // the hands
	launch: 570, // 3 Dec 1994
	title: 720, // main title
} as const;

/** Transition lengths into each shot (frames). */
export const TRANS = {
	betrayal: 12,
	kutaragi: 22,
	silicon: 16,
	controller: 14,
	launch: 10,
	title: 24,
} as const;

type ShotId = keyof typeof CUTS;
const ORDER: ShotId[] = ['partnership', 'betrayal', 'kutaragi', 'silicon', 'controller', 'launch', 'title'];

const transIn = (id: ShotId) => (id === 'partnership' ? 0 : TRANS[id as keyof typeof TRANS]);

/** Sequence length for TransitionSeries so every cut lands on its frame and the piece is exactly TOTAL. */
export const seqLength = (id: ShotId): number => {
	const i = ORDER.indexOf(id);
	const next = ORDER[i + 1];
	const start = CUTS[id] - Math.floor(transIn(id) / 2);
	const end = next ? CUTS[next] + Math.ceil(transIn(next) / 2) : TOTAL;
	return end - Math.max(0, start);
};

/** Frame (absolute) at which a shot's own frame 0 occurs. */
export const shotStart = (id: ShotId) => Math.max(0, CUTS[id] - Math.floor(transIn(id) / 2));

/** Year shown by the chronometer from each cut onwards. */
export const YEARS: {at: number; year: number; label: string}[] = [
	{at: 0, year: 1988, label: 'SONY × NINTENDO'},
	{at: CUTS.betrayal, year: 1991, label: 'CES · CHICAGO'},
	{at: CUTS.kutaragi + 60, year: 1993, label: 'SONY COMPUTER ENTERTAINMENT'},
	{at: CUTS.silicon, year: 1994, label: 'SCPH-1000'},
	{at: CUTS.launch, year: 1994, label: '3 DEC · JAPAN'},
];
