/**
 * 1:04-1:26 · Una minaccia da capitano. The polished lid as a mirror: helmet lowered, a terrible pose, the line
 * comes out crooked. In the reflection the soldiers stop eating one by one. The ranger. The opening again, from
 * the cook's side, and the creak closes the scene.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, Cue, blink, ease, lip, tr, wob} from '../kit';
import {Orc, OrcPose} from '../puppets/Orc';
import {Ranger} from '../puppets/Ranger';
import {Lid} from '../puppets/parts';
import {Bed, Eater, Lines, Sfx, World, camAt, Fx} from './common';
import {MESS_EATERS, MessStage, seatedCook, standingRanger} from './mess';

export const S5_FRAMES = 660;

const cues: Cue[] = [
	{id: 'orc_seconds_bad', at: 104},
	{id: 'orc_serving_lunch', at: 168},
	{id: 'ranger_take_step_2', at: 428},
];
const STOPS = [232, 264, 296];
const fx: Fx[] = [
	{s: 'lid_ping', at: 20, v: 0.35},
	{s: 'lid_ping', at: 60, v: 0.25},
	{s: 'helmet_drop', at: 92, v: 0.35},
	...STOPS.map((s) => ({s: 'ladle_tap', at: s, v: 0.18})),
	{s: 'gasp_hit', at: 384, v: 0.3},
	{s: 'creak', at: 630, v: 0.95},
];

const INS = {x: 7000, y: -300};

export const S5Minaccia: React.FC = () => {
	const f = useCurrentFrame();
	const ol = lip(cues, 'orc', f);
	const rl = lip(cues, 'ranger', f);
	const menace = tr(f, [[90, 0], [102, 1, ease.out]]);
	const shame = tr(f, [[140, 0], [158, 1]]);
	const noticed = tr(f, [[384, 0], [396, 1, ease.out]]);
	const face: Partial<OrcPose> = {
		hat: 'captain',
		hatY: 0.12 + menace * 0.22 - shame * 0.1,
		brow: noticed > 0 ? -1 : menace * (1 - shame) - shame * 0.6,
		squint: menace * (1 - shame) * 0.4,
		twist: f > 100 && f < 150 ? 0.8 : 0,
		smile: f > 100 && f < 150 ? -0.3 : shame * -0.4,
		sweat: Math.max(shame * 0.4, noticed * 0.8),
		open: ol.open,
		width: ol.width,
		lids: blink(f, 2),
		lookX: noticed > 0 ? 0.8 * noticed : 0,
		headTilt: menace * (1 - shame) * -6 + shame * 8,
	};
	const ranger = standingRanger({open: rl.open * 0.8, lookX: 0.6, lookY: f > 500 ? 1 : 0.3, brow: 0.6, lids: blink(f, 5) * 0.6, sway: Math.sin(f / 30) * 1.5});
	const shiftF = tr(f, [[612, 0], [628, 1, ease.out]]);
	const cook = seatedCook({
		...face,
		lookX: f >= 420 ? 1 : face.lookX,
		lookY: f >= 500 ? 0.6 : 0,
		armF: f < 420 ? {sh: 80, el: 50 + wob(f, 1) * 4, hand: 'grip', held: 'lid', propSpin: 0} : {sh: 35, el: 55, hand: 'fist'},
		armB: f < 90 ? {sh: 70, el: 80 + Math.sin(f * 0.5) * 20, hand: 'open'} : {sh: 30, el: 60, hand: 'fist'},
		legF: {hip: 84 - shiftF * 7, knee: 84 + shiftF * 5, wear: 'bootCord'},
		lidShine: tr(f, [[16, 0], [22, 1], [30, 0], [56, 0], [62, 1], [70, 0]]),
	});
	const cam = camAt(f, [
		[0, {x: 820, y: -190, z: 2.6}],
		[90, {x: INS.x, y: INS.y, z: 2.2}, 'cut'],
		[230, {x: INS.x, y: INS.y, z: 2.0}, 'move'],
		[380, {x: INS.x + 20, y: INS.y, z: 2.3}, 'move'],
		[420, {x: 980, y: -280, z: 2.1}, 'cut'],
		[500, {x: 870, y: -30, z: 4.6}, 'cut'],
		[660, {x: 860, y: -30, z: 5.2}, 'move'],
	]);
	// reflection content, in lid units (r = 46): the cook's face fills it, the mess behind him
	const reflect = (
		<g>
			<rect x={-60} y={-60} width={120} height={120} fill={C.stone} />
			<rect x={-60} y={14} width={120} height={50} fill={C.floor} />
			<g transform="scale(0.11) translate(-120 180)">
				{MESS_EATERS.map((e, i) => (
					<Eater key={e.i} i={e.i} x={[-340, -200, 260][i]} f={f} stopAt={STOPS[i]} lookUp={f > STOPS[i] ? 0.5 : 0} lookX={1} />
				))}
				<rect x={-400} y={-96} width={760} height={18} fill={C.plank} stroke={C.line} strokeWidth={3} />
			</g>
			{f >= 380 ? (
				<g transform={`translate(${tr(f, [[380, 60], [392, 30, ease.out]])} 30) scale(0.2)`}>
					<Ranger p={{x: 0, y: 0, face: -1, fold: true, lookX: 0.8, brow: 0.6}} />
				</g>
			) : null}
			<g transform="translate(-4 112) scale(-0.44 0.44)">
				<Orc p={{x: 0, y: 0, ...face, lookX: f >= 384 ? 1.2 * noticed : -0.4, armF: {sh: 10, el: 10, hand: 'fist'}, armB: {sh: 0, el: 10, hand: 'fist'}}} />
			</g>
			<ellipse cx={-18} cy={-22} rx={20} ry={7} fill="#fff6dc" opacity={0.25} transform="rotate(-35)" />
		</g>
	);
	return (
		<>
			<World cam={cam}>
				<MessStage f={f} cook={{...cook, lidReflect: undefined}} ranger={f >= 380 ? ranger : null} eaters={MESS_EATERS.map((e, i) => ({...e, stopAt: STOPS[i], lookUp: f > STOPS[i] ? 0.6 : 0, lookX: 1}))} />
				{/* insert: the lid as a mirror */}
				<g transform={`translate(${INS.x} ${INS.y})`}>
					<rect x={-700} y={-500} width={1400} height={1000} fill={C.tunicShade} />
					<g transform={`rotate(${wob(f, 4) * 2}) scale(5)`}>
						<Lid r={46} reflect={reflect} shine={0} mirror />
					</g>
				</g>
			</World>
			<Lines cues={cues} />
			<Sfx fx={fx} />
			<Bed s="crowd_loop" from={0} dur={340} vol={(x) => (x < STOPS[0] ? 0.16 : x < STOPS[1] ? 0.11 : x < STOPS[2] ? 0.06 : Math.max(0, 0.06 - (x - STOPS[2]) * 0.002))} />
		</>
	);
};
