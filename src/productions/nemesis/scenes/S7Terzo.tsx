/**
 * 1:48-2:05 · Il terzo incontro. Days later: apron, dented helmet, a fresh bandage, sandals again. The narration
 * ends. From the dark, the creak. Without looking up he fills a second bowl and slides it down the counter; a
 * gloved hand stops it. Only now he smiles. "Back for thirds?" Two taps of the ladle on the pot. Cut.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Cue, blink, ease, lip, tr, walk} from '../kit';
import {Orc, OrcPose} from '../puppets/Orc';
import {Bowl, Hand} from '../puppets/parts';
import {Bench, Cauldron, Counter, Floor, SET, SetBack, Table} from '../set/Courtyard';
import {Bed, Black, Eater, Lines, Sfx, World, camAt, Fx, Cam} from './common';

export const S7_FRAMES = 510;

const cues: Cue[] = [
	{id: 'narr_scarred', at: 30},
	{id: 'orc_thirds', at: 362},
];
const SLIDE = 276;
const STOPB = 306;
const TAP = 440;
export const S7_FX: Fx[] = [
	{s: 'creak', at: 214, v: 0.9},
	{s: 'ladle_tap', at: 258, v: 0.25},
	{s: 'bowl_set', at: 270, v: 0.4},
	{s: 'bowl_slide', at: SLIDE, v: 0.7},
	{s: 'ladle_double', at: TAP, v: 0.9},
];

const TOP = SET.counter.top;
const POT_X = 1555;

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S7Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const ol = lip(cues, 'orc', f);
	const walking = f < 70;
	const x = tr(f, [[0, 1760], [70, 1480]], ease.io);
	const w = walking ? walk(f / 20, 0.8) : null;
	const fill = tr(f, [[248, 0], [260, 1], [270, 0]]);
	const push = tr(f, [[270, 0], [SLIDE, 1, ease.out], [290, 0]]);
	const smile = tr(f, [[328, 0], [350, 1, ease.out]]);
	const tap = (k: number) => tr(f, [[k - 3, 0], [k, 1, ease.in], [k + 3, 0]]);
	const taps = Math.max(tap(TAP), tap(TAP + 7));
	const cook: OrcPose = {
		x,
		y: walking ? 0 : 0,
		face: -1,
		hat: 'captainDent',
		hatY: 0.25,
		bandage: true,
		bodyY: w?.bob ?? 0,
		lean: walking ? 4 : 10,
		lookY: f < 330 ? 1 : tr(f, [[330, 1], [344, 0]]),
		lookX: f < 330 ? 0.2 : 0.9,
		headTilt: f < 330 ? 10 : tr(f, [[330, 10], [344, -2]]),
		smile: smile,
		open: ol.open,
		width: Math.max(ol.width, smile * 0.6),
		brow: f < 330 ? 0.2 : 0.4,
		lids: f < 330 ? 0.35 : blink(f, 2),
		armF: f < 270 ? {sh: 40 + fill * 50, el: 50, hand: 'grip', held: 'ladle', propRot: 140} : f < 300 ? {sh: 60 + push * 30, el: 10, hand: 'open'} : {sh: 50 + taps * 20, el: 60 - taps * 10, hand: 'grip', held: 'ladle', propRot: 150},
		armB: {sh: 30, el: 60, hand: 'fist'},
		legF: w ? {hip: w.hipF, knee: w.kneeF, wear: 'sandal'} : {hip: 2, knee: 4, wear: 'sandal'},
		legB: w ? {hip: w.hipB, knee: w.kneeB, wear: 'sandal'} : {hip: -2, knee: 4, wear: 'sandal'},
	};
	const bx = f < SLIDE ? 1500 : tr(f, [[SLIDE, 1500], [STOPB, 1296, ease.out]]);
	const handX = tr(f, [[290, 1080], [STOPB, 1262, ease.out]]);
	const dark = Math.max(tr(f, [[140, 0], [196, 0.94]]) - tr(f, [[226, 0], [250, 1]]) * 0.94, 0);
	const pool = tr(f, [[226, 0], [250, 1]]);
	const camAuto = camAt(f, [
		[0, {x: 1350, y: -260, z: 1.1}],
		[120, {x: 1420, y: -200, z: 2.0}, 'move'],
		[226, {x: 1400, y: -190, z: 2.3}, 'cut'],
		[330, {x: 1470, y: -230, z: 3.4}, 'cut'],
		[420, {x: 1500, y: -200, z: 2.6}, 'cut'],
	]);
	const cam = camOverride ?? camAuto;
	return (
		<>
			<World cam={cam}>
				<SetBack f={f} />
				<Floor />
				<Cauldron f={f} steam={0.6} />
				{[0, 1, 2].map((i) => (
					<Eater key={i} i={i} x={290 + i * 150} f={f} />
				))}
				<Bench x0={230} x1={660} />
				<Table />
				<Orc p={cookPatch ? cookPatch(cook) : cook} />
				<Counter />
				{/* small pot on the counter */}
				<g transform={`translate(${POT_X} ${TOP})`}>
					<path d="M -40 0 C -44 -40 -36 -54 0 -54 C 36 -54 44 -40 40 0 Z" fill="#2c2724" stroke={C.line} strokeWidth={3.2} />
					<ellipse cx={0} cy={-54} rx={42} ry={8} fill={C.soup} stroke={C.line} strokeWidth={3.2} />
				</g>
				<g transform={`translate(1420 ${TOP})`}>
					<Bowl full />
				</g>
				{f >= 262 ? (
					<g transform={`translate(${bx} ${TOP})`}>
						<Bowl full />
					</g>
				) : null}
				{f >= 286 ? (
					<g transform={`translate(${handX} ${TOP - 22})`}>
						<rect x={-260} y={-14} width={240} height={30} rx={10} fill={C.rTunic} stroke={C.line} strokeWidth={3.2} />
						<rect x={-70} y={-16} width={44} height={34} fill={C.belt} stroke={C.line} strokeWidth={2.4} />
						<g transform="translate(-24 0) rotate(-90)">
							<Hand shape="open" s={26} fill={C.glove} shade={'#2e1d15'} />
						</g>
					</g>
				) : null}
				{extra}
			</World>
			<AbsoluteFill style={{background: '#000', opacity: dark, pointerEvents: 'none'}} />
			{pool > 0 ? <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)', opacity: pool}} /> : null}
			<Black o={tr(f, [[TAP + 22, 0], [TAP + 23, 1]])} />
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S7_FX} /> : null}
			{audio ? <Bed s="crowd_loop" from={0} dur={200} vol={(v) => 0.12 * (1 - Math.min(1, Math.max(0, (v - 120) / 70)))} /> : null}
		</>
	);
};

export const S7Terzo: React.FC = () => {
	const f = useCurrentFrame();
	return <S7Picture f={f} audio />;
};
