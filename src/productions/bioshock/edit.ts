/**
 * The edit: for every narration beat, the shots that cover it (authentic gameplay windows or official 2K press stills)
 * and the overlays on top. Times: `at` = seconds into the clip; overlay `t`/`d` = seconds from the beat's start.
 * Shots share the beat's visual span by weight `w`. The beat timings come from timeline.json (voice-driven).
 */
import type {ClipId} from './clips.gen';

export type Shot = {
	c?: ClipId; // gameplay window
	still?: string; // public path of an official press still
	at?: number;
	w?: number;
	z?: [number, number]; // controlled zoom (start, end); default none
	x?: number; // dissolve in (frames)
	rate?: number;
	label?: string; // chip text (what the viewer sees)
	tone?: 'gold' | 'teal' | 'ice' | 'blood';
	kb?: [[number, number, number], [number, number, number]]; // still camera move
	gv?: number; // game audio multiplier for this shot
};
export type Overlay =
	| {k: 'kicker'; t: number; d: number; text: string; sub?: string; size?: number; y?: number}
	| {k: 'name'; t: number; d: number; name: string; role: string; right?: boolean}
	| {k: 'quote'; t: number; d: number; text: string; by: string; size?: number}
	| {k: 'timeline'; t: number; d: number}
	| {k: 'facts'; t: number; d: number}
	| {k: 'board'; t: number; d: number}
	| {k: 'compare'; t: number; d: number};
export type BeatEdit = {shots: Shot[]; ov?: Overlay[]; lead?: number};

const P = 'bioshock/press/';
const REMAKE = 'BioShock (2028) · official screenshot';
const TEASER = 'Memento Mori · teaser still · cinematic';

// Chapter card backgrounds (shot under the card; card lasts CARD seconds)
export const CARD_SHOT: Record<string, Shot> = {
	paradise: {c: 'b1-open', at: 180, z: [1.08, 1.0]},
	fall: {c: 'b1-medical', at: 260},
	design: {c: 'b1-hephaestus', at: 500},
	franchise: {c: 'b2-open', at: 640},
	news: {still: P + 'mm-light.jpg', kb: [[0.5, 0.4, 1.12], [0.5, 0.45, 1.02]]},
	end: {c: 'b1-neptune', at: 150},
};

// Cold-open hit montage before the first word (0.6 s cuts, punch-in)
export const OPEN_HITS: Shot[] = [
	{c: 'b1-daddy', at: 209},
	{c: 'b1-frolic', at: 400},
	{c: 'b1-apollo', at: 354},
	{c: 'b2-fight', at: 30},
];

export const EDIT: Record<string, BeatEdit> = {
	// COLD OPEN
	c01: {lead: 0, shots: [{c: 'b1-stout', at: 420, z: [1.12, 1.0]}, {c: 'b1-hephaestus', at: 600, w: 0.9}], ov: [{k: 'kicker', t: 0.2, d: 2.6, text: '2007', size: 220}]},
	c02: {shots: [{c: 'b1-open', at: 155, z: [1.0, 1.07]}, {c: 'b1-medical', at: 192, z: [1.0, 1.06]}]},
	c03: {shots: [{c: 'b1-open', at: 362, w: 0.6}, {c: 'b1-stout', at: 502, w: 0.6, z: [1.15, 1.05]}]},
	c04: {
		shots: [
			{c: 'b1-sister', at: 4, w: 0.8},
			{still: P + 'remake-big-daddy.jpg', label: REMAKE, w: 1.1},
			{still: P + 'mm-lighthouse.jpg', label: TEASER, tone: 'ice', w: 1.2, kb: [[0.45, 0.5, 1.15], [0.5, 0.5, 1.03]]},
		],
		ov: [{k: 'kicker', t: 3.85, d: 1.8, text: 'TWICE.', size: 170}],
	},
	c05: {shots: [{c: 'b1-open', at: 268, w: 1}, {still: P + 'mm-ending-eye.jpg', label: TEASER, tone: 'ice', w: 1, kb: [[0.5, 0.5, 1.0], [0.5, 0.52, 1.18]]}], ov: [{k: 'kicker', t: 1.0, d: 4.2, text: 'BIOSHOCK IS BACK', sub: 'The Dark History of Rapture', size: 132}]},

	// I. PARADISE
	p01: {lead: 0, shots: [{c: 'b1-open', at: 17, w: 0.7}, {c: 'b1-open', at: 90, w: 1}, {c: 'b1-open', at: 115, w: 1.1}]},
	p02: {shots: [{c: 'b1-open', at: 137}, {c: 'b1-open', at: 151, z: [1.0, 1.08]}, {c: 'b1-open', at: 163}]},
	p03: {shots: [{c: 'b1-open', at: 209, z: [1.0, 1.08]}, {c: 'b1-open', at: 233, w: 1.2, z: [1.1, 1.0]}], ov: [{k: 'name', t: 3.3, d: 4.6, name: 'Andrew Ryan', role: 'Founder of Rapture'}]},
	p04: {shots: [{c: 'b1-open', at: 220, z: [1.0, 1.07]}, {c: 'b1-medical', at: 30}, {c: 'b1-daddy', at: 45}, {c: 'b1-frolic', at: 200}, {c: 'b1-open', at: 245, z: [1.08, 1.0]}]},
	p05: {shots: [{c: 'b1-open', at: 254, gv: 1.4}]},
	p06: {shots: [{c: 'b1-open', at: 288}, {c: 'b1-neptune', at: 9}, {c: 'b1-frolic', at: 330}, {c: 'b1-medical', at: 380}]},
	p07: {shots: [{c: 'b1-open', at: 374, gv: 1.5}]},

	// II. FALL
	f01: {lead: 0, shots: [{c: 'b1-sister', at: 73}]},
	f02: {shots: [{c: 'b1-arcadia', at: 258}, {c: 'b1-sister', at: 121}], ov: [{k: 'name', t: 0.8, d: 4.4, name: 'Brigid Tenenbaum', role: 'Geneticist'}]},
	f03: {shots: [{c: 'b1-arcadia', at: 230, w: 0.9}, {c: 'b1-medical', at: 287}, {c: 'b1-neptune', at: 266}, {c: 'b1-arcadia', at: 380}, {c: 'b1-neptune', at: 17}]},
	f04: {shots: [{c: 'b1-medical', at: 451}, {c: 'b1-medical', at: 643}, {c: 'b1-late', at: 342}]},
	f05: {shots: [{c: 'b1-neptune', at: 289}, {c: 'b1-sister', at: 287}, {c: 'b1-sister', at: 190}, {c: 'b1-neptune', at: 304}], ov: [{k: 'name', t: 2.0, d: 4.6, name: 'Frank Fontaine', role: 'Smuggler · Con artist'}]},
	f06: {shots: [{c: 'b1-medical', at: 133}, {c: 'b1-sister', at: 150}, {c: 'b1-stout', at: 300, z: [1.0, 1.1]}]},
	f07: {shots: [{c: 'b1-medical', at: 148}, {c: 'b1-sister', at: 0}, {c: 'b2-fight', at: 72}]},
	f08: {shots: [{c: 'b1-hephaestus', at: 700}, {c: 'b1-apollo', at: 252}, {c: 'b1-stout', at: 212}]},
	f09: {shots: [{c: 'b1-apollo', at: 342, gv: 1.4}, {c: 'b1-arcadia', at: 337, gv: 1.4}, {c: 'b1-frolic', at: 360, gv: 1.4}], ov: [{k: 'kicker', t: 0.3, d: 3.0, text: 'DECEMBER 31, 1958', sub: 'Rapture', size: 120}]},
	f10: {shots: [{c: 'b1-medical', at: 601}, {c: 'b1-open', at: 486}, {c: 'b1-medical', at: 646}, {c: 'b1-late', at: 222}]},
	f11: {shots: [{c: 'b1-open', at: 300}, {c: 'b1-arcadia', at: 36, x: 18}]},

	// III. DESIGN
	d01: {lead: 0, shots: [{c: 'b1-medical', at: 620}, {c: 'b1-arcadia', at: 50}]},
	d02: {shots: [{c: 'b1-medical', at: 226}, {c: 'b1-open', at: 494}, {c: 'b1-apollo', at: 47}]},
	d03: {shots: [{c: 'b1-medical', at: 586}, {c: 'b1-arcadia', at: 450}, {c: 'b1-frolic', at: 62}, {c: 'b1-frolic', at: 75}], ov: [{k: 'kicker', t: 0.4, d: 2.6, text: 'AUDIO DIARIES', size: 96, y: 0.2}]},
	d04: {shots: [{c: 'b1-neptune', at: 268}, {c: 'b1-medical', at: 467}, {c: 'b1-frolic', at: 384}, {c: 'b1-late', at: 100}]},
	d05: {shots: [{c: 'b1-sister', at: 350}, {c: 'b1-daddy', at: 233}, {c: 'b1-stout', at: 480, z: [1.0, 1.08]}, {c: 'b1-sister', at: 84, z: [1.0, 1.1]}]},
	d06: {shots: [{c: 'b1-medical', at: 590, gv: 1.6}, {c: 'b1-neptune', at: 130, gv: 1.6}, {c: 'b1-hephaestus', at: 430, gv: 1.6}]},
	d07: {shots: [{c: 'b1-open', at: 422, w: 1.4, z: [1.0, 1.12]}, {c: 'b1-open', at: 440}, {c: 'b1-hephaestus', at: 200}], ov: [{k: 'kicker', t: 13.75, d: 3.0, text: 'WOULD YOU KINDLY', size: 120, y: 0.5}]},
	d08: {shots: [{c: 'b1-hephaestus', at: 848, w: 1.2}, {c: 'b1-hephaestus', at: 900}]},
	d09: {shots: [{c: 'b1-frolic', at: 130}, {c: 'b1-late', at: 120}]},

	// IV. FRANCHISE
	s01: {lead: 0, shots: [{c: 'b1-late', at: 160}, {c: 'b1-arcadia', at: 466}]},
	s02: {
		shots: [{c: 'b2-open', at: 2}, {c: 'b2-open', at: 205}, {c: 'b2-open', at: 447}, {c: 'b2-open', at: 652}],
		ov: [{k: 'name', t: 13.3, d: 4.4, name: 'Sofia Lamb', role: 'BioShock 2', right: true}],
	},
	s03: {shots: [{c: 'bi-open', at: 10}, {c: 'bi-open', at: 282}, {c: 'bi-open', at: 732}, {c: 'bi-open', at: 922}]},
	s04: {shots: [{c: 'bi-open', at: 130}, {c: 'bi-eliz', at: 45}], ov: [{k: 'quote', t: 9.2, d: 6.5, text: 'There’s always a lighthouse. There’s always a man. There’s always a city.', by: 'Elizabeth · BioShock Infinite', size: 60}]},
	s05: {shots: [{c: 'bi-fire', at: 45}, {c: 'bi-sky', at: 35}, {c: 'bi-street', at: 70}], ov: [{k: 'timeline', t: 0.2, d: 9.6}]},
	s06: {shots: [{c: 'b2-open', at: 690}]},

	// V. NEWS
	n01: {lead: 0, shots: [{still: P + 'remake-keyart.jpg', label: 'BioShock (2028) · official key art', kb: [[0.6, 0.5, 1.0], [0.6, 0.5, 1.08]]}], ov: [{k: 'kicker', t: 0.4, d: 4.2, text: 'DECEMBER 10, 2026', sub: 'The Game Awards', size: 120, y: 0.78}]},
	n02: {shots: [{still: P + 'remake-upper-pavilion.jpg', label: REMAKE}, {still: P + 'remake-splicer-combat.jpg', label: REMAKE}], ov: [{k: 'facts', t: 0.6, d: 11}]},
	n03: {shots: [{c: 'b1-medical', at: 498, gv: 0.5}], ov: [{k: 'compare', t: 0, d: 30}]},
	n04: {
		shots: [{still: P + 'mm-logo-reveal.jpg', label: TEASER, tone: 'ice', kb: [[0.5, 0.5, 1.0], [0.5, 0.5, 1.06]]}, {still: P + 'mm-opening-eye.jpg', label: TEASER, tone: 'ice'}, {still: P + 'mm-lighthouse.jpg', label: TEASER, tone: 'ice', kb: [[0.3, 0.5, 1.2], [0.45, 0.45, 1.05]]}],
		ov: [{k: 'name', t: 13.2, d: 4.6, name: 'Rod Fergusson', role: 'Studio head · Lightkeeper', right: true}],
	},
	n05: {shots: [{still: P + 'mm-gun-to-head.jpg', label: TEASER, tone: 'ice'}], ov: [{k: 'quote', t: 3.9, d: 6.4, text: '…force players to confront the true costs of life, death, and human ambition.', by: '2K · official announcement', size: 62}]},
	n06: {
		shots: [
			{still: P + 'mm-corpse.jpg', label: 'Teaser · cinematic, not gameplay', tone: 'ice', w: 0.9},
			{still: P + 'mm-light.jpg', label: 'Teaser · cinematic, not gameplay', tone: 'ice'},
			{still: P + 'mm-gun.jpg', label: 'Teaser · cinematic, not gameplay', tone: 'ice', w: 0.8},
			{still: P + 'mm-lighthouse.jpg', label: 'Teaser · cinematic, not gameplay', tone: 'ice', kb: [[0.6, 0.4, 1.25], [0.55, 0.45, 1.1]]},
		],
	},
	n07: {shots: [{still: P + 'mm-door.jpg', label: TEASER, tone: 'ice', kb: [[0.5, 0.5, 1.0], [0.55, 0.5, 1.1]]}], ov: [{k: 'board', t: 0.3, d: 12}]},
	n08: {shots: [{c: 'b1-neptune', at: 50}], ov: [{k: 'kicker', t: 4.2, d: 3.8, text: 'LEGACY COLLECTION', sub: 'Free update · out now', size: 110, y: 0.75}]},

	// VI. END
	e01: {lead: 0, shots: [{c: 'b1-open', at: 112}]},
	e02: {shots: [{c: 'b1-medical', at: 330}, {still: P + 'remake-steinman.jpg', label: REMAKE}, {still: P + 'remake-crematorium.jpg', label: REMAKE}]},
	e03: {shots: [{c: 'b1-late', at: 200}, {c: 'b1-hephaestus', at: 856}, {c: 'b1-arcadia', at: 560}, {c: 'b1-late', at: 60}]},
	e04: {shots: [{c: 'b1-open', at: 256, rate: 0.8, gv: 1.2}, {still: P + 'mm-ending-eye.jpg', label: TEASER, tone: 'ice', w: 0.7}]},
	e05: {shots: [{c: 'b1-open', at: 121}, {still: P + 'remake-baby-jane.jpg', label: REMAKE, w: 0.6}, {c: 'b1-open', at: 166}], ov: [{k: 'kicker', t: 1.7, d: 6.0, text: 'RAPTURE, OR SOMETHING NEW?', size: 92, y: 0.2}]},
};
