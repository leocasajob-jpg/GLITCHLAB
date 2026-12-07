/**
 * 0:45-1:04 · Il primo giorno da capitano. A sandal strap snaps. His feet; the boots beside the fallen ranger.
 * Fingers pull the red cord tight. He marches past the line: every creak triggers a salute. The last soldier
 * puts a bowl to wash in his outstretched palm. Narrator: the Nemesis promotion.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, Cue, blink, ease, tr, walk} from '../kit';
import {FreeBoot, Orc, OrcPose} from '../puppets/Orc';
import {Ranger} from '../puppets/Ranger';
import {Foot, Hand} from '../puppets/parts';
import {Cauldron, Counter, Floor, Railing, SET, SetBack} from '../set/Courtyard';
import {Bed, GRUNTS, GameTitle, Lines, Sfx, World, camAt, Fx, Cam} from './common';

export const S4_FRAMES = 570;

const cues: Cue[] = [{id: 'narr_captain', at: 300}];

// march: cook walks x = 300 + (f-240)*4.5, stride 22 f; the corded front boot lands at 245 + 22k
const M0 = 240;
const STRIDE = 22;
const creakAt = (k: number) => M0 + 5 + STRIDE * k;
const SOLDIERS = [0, 1, 2, 3].map((i) => ({x: 421 + 198 * i, salute: creakAt(1 + 2 * i), g: GRUNTS[i]}));
const LAST = {x: 1345, g: GRUNTS[4]};
const STOP = 436;

export const S4_FX: Fx[] = [
	{s: 'strap_snap', at: 30, v: 0.8},
	{s: 'gasp_hit', at: 112, v: 0.25},
	{s: 'boot_on', at: 182, v: 0.6},
	...Array.from({length: 9}).map((_, k) => ({s: 'creak', at: creakAt(k), v: 0.55})),
	...SOLDIERS.map((s) => ({s: 'stomp_salute', at: s.salute + 2, v: 0.6})),
	{s: 'bowl_set', at: 486, v: 0.7},
];

/** Insert-shot location (off the set): the corded boot and two hands, big. */
const INS = {x: 6000, y: 0};

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S4Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const marching = f >= M0 && f < STOP;
	const mx = tr(f, [[M0, 300], [STOP, 300 + (STOP - M0) * 4.5]], ease.lin);
	const w = marching ? walk((f - M0) / STRIDE + 0.05, 0.9) : null;
	const palm = tr(f, [[440, 0], [460, 1, ease.out]]);
	const hasBowl = f >= 486;
	const droop = tr(f, [[500, 0], [530, 1]]);
	let cook: OrcPose;
	if (f < 240) {
		// standing by the platform foot: sandal snaps, looks down, then to the edge
		cook = {
			x: 1880,
			y: 0,
			face: 1,
			hat: 'captain',
			hatY: 0.25,
			lean: tr(f, [[60, 0], [80, 18], [110, 18], [130, 0]]),
			headTilt: tr(f, [[60, 0], [80, 16], [110, 16], [130, -4]]),
			lookY: tr(f, [[60, 0], [80, 1], [110, 1], [126, 0.2]]),
			lookX: tr(f, [[110, 0], [126, 1]]),
			brow: f > 120 ? 0.6 : -0.4,
			smile: f > 130 ? 0.5 : 0,
			lids: blink(f, 2),
			legF: {hip: 4, knee: 4, wear: f >= 30 ? 'sandalBroken' : 'sandal', lift: f > 30 && f < 40 ? 10 : 0},
			legB: {hip: -4, knee: 4, wear: 'sandal'},
			armF: {sh: 10, el: 20, hand: 'fist'},
			armB: {sh: -4, el: 10, hand: 'fist'},
		};
	} else {
		cook = {
			x: f < STOP ? mx : 300 + (STOP - M0) * 4.5,
			y: 0,
			face: 1,
			hat: 'captain',
			hatY: 0.25,
			bodyY: w?.bob ?? 0,
			lean: -6 + droop * 14,
			headTilt: -6 + droop * 18 + (hasBowl ? 6 : 0),
			lookX: f > 440 ? 0.6 : 0,
			lookY: hasBowl ? 1 : -0.2,
			brow: hasBowl ? -1 : 0.8,
			browUp: hasBowl ? 0.6 : 0,
			smile: hasBowl ? -0.6 * droop : 0.7,
			lids: blink(f, 2),
			legF: w ? {hip: w.hipF * 1.2, knee: w.kneeF, wear: 'bootCord', shine: 0.6} : {hip: 2, knee: 2, wear: 'bootCord', shine: 0.6},
			legB: w ? {hip: w.hipB * 1.2, knee: w.kneeB, wear: 'boot'} : {hip: -2, knee: 2, wear: 'boot'},
			armF: palm > 0 ? {sh: 20 + palm * 60, el: 20, hand: 'palm', held: hasBowl ? 'bowlDirty' : 'none'} : {sh: 10 + (w?.armF ?? 0) * 1.5, el: 20, hand: 'fist'},
			armB: {sh: w ? w.armB * 1.5 : 0, el: 20, hand: 'fist'},
		};
	}
	const camAuto = camAt(f, [
		[0, {x: 1920, y: -30, z: 4.2}],
		[60, {x: 1890, y: -150, z: 1.9}, 'cut'],
		[112, {x: SET.ledge.x + 240, y: SET.ledge.y - 120, z: 1.5}, 'cut'],
		[170, {x: INS.x, y: INS.y - 60, z: 3.2}, 'cut'],
		[240, {x: 380, y: -230, z: 1.25}, 'cut'],
		[STOP, {x: 1000, y: -230, z: 1.25}, 'move'],
		[480, {x: 1180, y: -200, z: 2.0}, 'move'],
	]);
	const cam = camOverride ?? camAuto;
	const pull = tr(f, [[176, 0], [186, 1, ease.out], [196, 0.6], [206, 1, ease.out]]);
	return (
		<>
			<World cam={cam}>
				<SetBack f={f} />
				<Floor />
				<Cauldron f={f} />
				<Counter />
				{SOLDIERS.map((s, i) => {
					const sal = tr(f, [[s.salute - 2, 0], [s.salute + 4, 1, ease.out]]);
					return (
						<Orc
							key={i}
							p={{
								...s.g,
								x: s.x,
								y: -6,
								face: -1,
								scale: (s.g.scale ?? 1) * 0.96,
								armF: {sh: sal * 185, el: sal * 120, hand: sal > 0.5 ? 'open' : 'fist'},
								armB: {sh: 0, el: 10, hand: 'fist'},
								legF: {hip: 2, knee: 2, wear: 'sandal'},
								legB: {hip: -2, knee: 2, wear: 'sandal'},
								lean: -4 * sal,
								lookX: -1,
								brow: 0.5,
								lids: blink(f, i + 4),
							}}
						/>
					);
				})}
				<Orc
					p={{
						...LAST.g,
						x: LAST.x,
						y: -6,
						face: -1,
						armF: f < 486 ? {sh: tr(f, [[440, 0], [480, 70]]), el: 20, hand: 'grip', held: 'bowlDirty'} : {sh: tr(f, [[486, 70], [500, 0]]), el: 20, hand: 'open'},
						armB: {sh: 0, el: 10, hand: 'fist'},
						legF: {hip: 2, knee: 2, wear: 'sandal'},
						legB: {hip: -2, knee: 2, wear: 'sandal'},
						smile: 0.3,
						lookX: -1,
						lookY: 0.5,
						lids: blink(f, 9),
					}}
				/>
				<Orc p={cookPatch ? cookPatch(cook) : cook} />
				<Railing />
				{/* the fallen ranger on the ledge below, his boots beside him */}
				<Ranger p={{x: SET.ledge.x + 200, y: SET.ledge.y + 10, rot: -88, face: 1, lids: 1, legF: {hip: 10, knee: 20, wear: 'bandage'}, legB: {hip: -6, knee: 4, wear: 'bandage'}, armF: {sh: 150, el: 20, hand: 'open'}, armB: {sh: 40, el: 30, hand: 'open'}}} />
				<FreeBoot x={SET.ledge.x + 420} y={SET.ledge.y} r={-10} cord />
				<FreeBoot x={SET.ledge.x + 470} y={SET.ledge.y} r={80} />
				{/* insert: fingers tighten the red cord */}
				<g transform={`translate(${INS.x} ${INS.y})`}>
					<rect x={-600} y={-500} width={1200} height={700} fill={C.floor} />
					<rect x={-600} y={-500} width={1200} height={500} fill={C.stoneDark} />
					<g transform="scale(2.4)">
						<Foot kind="bootCord" s={34} skin={C.skin} toe={C.toe} shine={0.5} />
					</g>
					<g transform={`translate(${-80 - pull * 40} ${-60}) rotate(${70 + pull * 15})`}>
						<Hand shape="grip" s={70} fill={C.skin} shade={C.skinShade} />
					</g>
					<g transform={`translate(${70 + pull * 40} ${-70}) rotate(${-70 - pull * 15}) scale(-1 1)`}>
						<Hand shape="grip" s={70} fill={C.skinShade} shade={C.skinShade} />
					</g>
					<path d={`M -60 -48 L ${-90 - pull * 40} -66 M 60 -50 L ${80 + pull * 40} -70`} stroke={C.cord} strokeWidth={9} strokeLinecap="round" />
				</g>
				{extra}
			</World>
			<AbsoluteFill>
				<GameTitle from={302} to={420} />
			</AbsoluteFill>
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S4_FX} /> : null}
			{audio ? <Bed s="crowd_loop" from={240} dur={330} vol={() => 0.08} /> : null}
		</>
	);
};

export const S4Capitano: React.FC = () => {
	const f = useCurrentFrame();
	return <S4Picture f={f} audio />;
};
