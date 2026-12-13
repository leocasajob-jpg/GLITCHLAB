/**
 * Shot plans for the three vertical Shorts. Same footage windows and official stills as the long film
 * (src/productions/bioshock/edit.ts), reframed for 9:16: `fx` is the horizontal focus of the 16:9 source (0..1).
 * Shots share their line's span by weight `w`. Kickers: `t`/`d` in seconds from the line start.
 */
import type {ClipId} from '../clips.gen';

export type VShot = {
	c?: ClipId;
	still?: string;
	at?: number;
	fx?: number;
	fy?: number;
	w?: number;
	z?: [number, number];
	label?: string;
	hit?: boolean; // white flash on the cut
	gv?: number;
};
export type VKick = {line: string; t: number; d: number; text: string; sub?: string; size?: number; y?: number};
export type ShortPlan = {id: string; lines: Record<string, VShot[]>; kicks: VKick[]; bed: string; keywords: string[]};

const P = 'bioshock/press/';
const REMAKE = 'BioShock remake · official screenshot';
const TEASER = 'Memento Mori teaser · cinematic, not gameplay';

export const SHORTS: ShortPlan[] = [
	{
		id: 's1',
		bed: 'bioshock/shorts/bed-s1.wav',
		keywords: ['Rapture', 'paradise', 'nightmare', 'Andrew', 'Ryan', 'Atlantic.', 'ADAM,', 'Fire', '1958,', 'Splicers,', 'Little', 'Sisters', 'Big', 'Daddies', 'warning.'],
		lines: {
			r1: [
				{c: 'b1-open', at: 299, fx: 0.55, z: [1.18, 1.04], hit: true},
				{c: 'b1-frolic', at: 359, fx: 0.3, z: [1.0, 1.12], hit: true, gv: 1.4},
			],
			r2: [
				{c: 'b1-open', at: 220, fx: 0.42, z: [1.0, 1.08]},
				{c: 'b1-open', at: 151, fx: 0.32, z: [1.0, 1.08]},
				{c: 'b1-open', at: 288, fx: 0.47},
				{c: 'b1-neptune', at: 9, fx: 0.55},
			],
			r3: [
				{c: 'b1-frolic', at: 400, fx: 0.42, hit: true},
				{c: 'b1-medical', at: 287, fx: 0.64},
				{c: 'b1-neptune', at: 266, fx: 0.55, z: [1.0, 1.1]},
			],
			r4: [
				{c: 'b1-medical', at: 451, fx: 0.5, z: [1.0, 1.08]},
				{c: 'b1-apollo', at: 342, fx: 0.5, hit: true, gv: 1.4},
				{c: 'b1-arcadia', at: 337, fx: 0.5, gv: 1.4},
			],
			r5: [
				{c: 'b1-medical', at: 601, fx: 0.72},
				{c: 'b1-daddy', at: 233, fx: 0.55, z: [1.0, 1.1]},
				{c: 'b2-fight', at: 72, fx: 0.33},
			],
			r6: [{c: 'b1-open', at: 300, fx: 0.6, z: [1.04, 1.2]}],
		},
		kicks: [
			{line: 'r1', t: 0, d: 2.2, text: 'RAPTURE', sub: 'BioShock · 2007', size: 150, y: 0.3},
			{line: 'r4', t: 2.2, d: 2.8, text: 'DEC 31\n1958', size: 120, y: 0.3},
			{line: 'r6', t: 1.6, d: 3.4, text: 'A WARNING.', size: 116, y: 0.3},
		],
	},
	{
		id: 's2',
		bed: 'bioshock/shorts/bed-s2.wav',
		keywords: ['2007,', 'shooter.', "wasn't.", 'city', 'puzzle.', 'Electrocute', 'Hack', 'Big', 'Daddy', 'moral', 'choice.', 'Would', 'you', 'kindly.', 'question'],
		lines: {
			w1: [
				{c: 'b2-fight', at: 30, fx: 0.45, z: [1.15, 1.02], hit: true, gv: 1.3},
				{c: 'b1-apollo', at: 354, fx: 0.5, hit: true, gv: 1.3},
				{c: 'b1-stout', at: 502, fx: 0.45, z: [1.12, 1.0], hit: true},
			],
			w2: [
				{c: 'b1-medical', at: 620, fx: 0.4},
				{c: 'b1-medical', at: 226, fx: 0.45, z: [1.0, 1.08]},
				{c: 'b1-arcadia', at: 450, fx: 0.6},
				{c: 'b1-hephaestus', at: 900, fx: 0.5, z: [1.0, 1.1]},
			],
			w3: [
				{c: 'b1-neptune', at: 268, fx: 0.6, hit: true},
				{c: 'b1-late', at: 100, fx: 0.5},
				{c: 'b1-frolic', at: 384, fx: 0.5},
			],
			w4: [
				{c: 'b1-frolic', at: 359, fx: 0.3, hit: true, gv: 1.2},
				{c: 'b1-daddy', at: 233, fx: 0.55, z: [1.0, 1.12]},
				{c: 'b1-sister', at: 350, fx: 0.5},
			],
			w5: [
				{c: 'b1-neptune', at: 9, fx: 0.62, z: [1.0, 1.1]},
				{c: 'b1-hephaestus', at: 200, fx: 0.5, z: [1.0, 1.12]},
			],
			w6: [{c: 'b1-hephaestus', at: 848, fx: 0.3, z: [1.0, 1.14]}],
		},
		kicks: [
			{line: 'w1', t: 0, d: 2.0, text: '2007', sub: 'Just another shooter?', size: 190, y: 0.3},
			{line: 'w5', t: 4.0, d: 2.6, text: 'WOULD YOU\nKINDLY', size: 104, y: 0.3},
		],
	},
	{
		id: 's3',
		bed: 'bioshock/shorts/bed-s3.wav',
		keywords: ['BioShock', 'back,', 'Rapture', 'ideas.', 'twist', 'silent', 'Game', 'Awards,', 'two', 'remake', '2028.', 'Memento', 'Mori,', 'comebacks.', 'comments.'],
		lines: {
			k1: [
				{still: P + 'remake-keyart.jpg', fx: 0.68, z: [1.25, 1.08], label: 'BioShock remake · official key art', hit: true},
				{c: 'b2-fight', at: 72, fx: 0.33, z: [1.0, 1.1], hit: true},
			],
			k2: [
				{c: 'b1-open', at: 299, fx: 0.55, z: [1.0, 1.1]},
				{c: 'b1-open', at: 220, fx: 0.42},
				{c: 'b1-hephaestus', at: 848, fx: 0.3, z: [1.0, 1.1]},
			],
			k3: [
				{c: 'bi-open', at: 282, fx: 0.6},
				{c: 'bi-sky', at: 35, fx: 0.45},
			],
			k4: [
				{still: P + 'remake-big-daddy.jpg', fx: 0.55, z: [1.0, 1.12], label: REMAKE, hit: true},
				{still: P + 'remake-upper-pavilion.jpg', fx: 0.5, label: REMAKE},
				{still: P + 'remake-splicer-combat.jpg', fx: 0.5, label: REMAKE},
			],
			k5: [
				{still: P + 'mm-logo-reveal.jpg', fx: 0.5, z: [1.0, 1.08], label: TEASER, hit: true},
				{still: P + 'mm-lighthouse.jpg', fx: 0.45, z: [1.15, 1.02], label: TEASER},
			],
			k6: [
				{c: 'b1-open', at: 288, fx: 0.47, z: [1.0, 1.1]},
				{still: P + 'mm-ending-eye.jpg', fx: 0.5, z: [1.0, 1.15], label: TEASER},
			],
			k7: [{still: P + 'remake-keyart.jpg', fx: 0.68, z: [1.06, 1.2], label: 'BioShock remake · official key art'}],
		},
		kicks: [
			{line: 'k1', t: 0, d: 2.2, text: 'BIOSHOCK\nIS BACK', size: 140, y: 0.3},
			{line: 'k4', t: 0.9, d: 3.0, text: 'REMAKE', sub: 'Early 2028', size: 150, y: 0.3},
			{line: 'k5', t: 0.3, d: 3.0, text: 'MEMENTO\nMORI', sub: 'New story', size: 124, y: 0.3},
			{line: 'k7', t: 0, d: 3.6, text: 'REMAKE OR\nSOMETHING NEW?', size: 92, y: 0.3},
		],
	},
];
