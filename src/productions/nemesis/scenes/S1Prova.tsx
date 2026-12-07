/**
 * 0:00-0:07 · La prova. The ranger's eyes go down; the polished boots under the table; a 2 cm retreat; the creak.
 */
import React from 'react';
import {OrcPose} from '../puppets/Orc';
import {useCurrentFrame} from 'remotion';
import {Cue, blink, ease, lip, tr} from '../kit';
import {Bed, Lines, Sfx, World, camAt, Fx, Cam} from './common';
import {MESS_EATERS, MessStage, seatedCook, standingRanger} from './mess';

export const S1_FRAMES = 210;

const cues: Cue[] = [
	{id: 'ranger_my_boots', at: 34},
	{id: 'orc_prove_it', at: 100},
	{id: 'ranger_take_step', at: 132},
];
export const S1_FX: Fx[] = [
	{s: 'creak', at: 184, v: 0.9},
	{s: 'gasp_hit', at: 198, v: 0.35},
];

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S1Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const camAuto = camAt(f, [
		[0, {x: 1136, y: -404, z: 7}],
		[44, {x: 1136, y: -400, z: 7.6}, 'move'],
		[46, {x: 990, y: -40, z: 3.2}, 'cut'],
		[96, {x: 985, y: -40, z: 3.5}, 'move'],
		[97, {x: 840, y: -200, z: 3.4}, 'cut'],
		[128, {x: 1150, y: -390, z: 4.2}, 'cut'],
		[168, {x: 860, y: -30, z: 5}, 'cut'],
		[196, {x: 830, y: -205, z: 4}, 'cut'],
		[210, {x: 830, y: -207, z: 4.4}, 'move'],
	]);
	const cam = camOverride ?? camAuto;
	const rl = lip(cues, 'ranger', f);
	const ol = lip(cues, 'orc', f);
	// orc retracts the front boot ~2 cm (6 units) between 170 and 186
	const retreat = tr(f, [[170, 0], [186, 1, ease.out]]);
	const grim = tr(f, [[194, 0], [200, 1, ease.out]]);
	const cook = seatedCook({
		lookX: f < 100 ? tr(f, [[0, 0.3], [60, 1]]) : 1,
		lookY: f > 168 ? 0.8 : 0,
		brow: f < 128 ? 0.7 : tr(f, [[150, 0.7], [196, -1]]),
		smile: f < 128 ? tr(f, [[96, 0], [104, 0.5]]) : -grim * 0.7,
		twist: grim * 0.7,
		sweat: tr(f, [[150, 0], [200, 0.6]]),
		lids: Math.max(blink(f, 2), f > 100 && f < 128 ? 0.25 : 0),
		open: ol.open,
		width: ol.width,
		headTilt: -4 + ol.open * 3,
		legF: {hip: 84 - retreat * 6, knee: 84 + retreat * 5, wear: 'bootCord', shine: tr(f, [[54, 0], [62, 1], [74, 0]])},
		armF: {sh: 35, el: 55 + grim * 40, hand: f > 194 ? 'open' : 'fist'},
	});
	const ranger = standingRanger({
		lookY: tr(f, [[10, 0], [36, 1, ease.io]]),
		lookX: tr(f, [[10, 0.3], [36, 0.6]]),
		lids: tr(f, [[10, 0], [36, 0.2]]) + blink(f, 5) * 0.6,
		brow: f > 128 ? 0.6 : 0.3,
		open: rl.open * 0.8,
		headTilt: tr(f, [[10, 0], [36, 6]]),
		sway: Math.sin(f / 30) * 1.5,
	});
	return (
		<>
			<World cam={cam}>
				<MessStage f={f} cook={cookPatch ? cookPatch(cook) : cook} ranger={ranger} eaters={MESS_EATERS} />
				{extra}
			</World>
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S1_FX} /> : null}
			{audio ? <Bed s="crowd_loop" from={0} dur={S1_FRAMES} vol={() => 0.12} /> : null}
		</>
	);
};

export const S1Prova: React.FC = () => {
	const f = useCurrentFrame();
	return <S1Picture f={f} audio />;
};
