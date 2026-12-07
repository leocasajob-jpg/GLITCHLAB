/**
 * 0:27-0:45 · La promozione. Everyone in the courtyard looks up. The lid goes behind his back. A witness raises
 * his wrist. The sergeant lowers a huge captain's helmet down to his nose. Tusks first, then the grin.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cue, blink, ease, lip, tr, walk} from '../kit';
import {FreeHelmet, FreeLid, Orc, OrcPose} from '../puppets/Orc';
import {Cauldron, Counter, Floor, Railing, SET, SetBack, Table, Bench} from '../set/Courtyard';
import {Bed, Eater, GRUNTS, Lines, SARGE, Sfx, World, camAt, Fx, Cam} from './common';

export const S3_FRAMES = 540;

const cues: Cue[] = [
	{id: 'sarge_who_killed', at: 118},
	{id: 'orc_trouble', at: 204},
	{id: 'sarge_not_anymore', at: 328},
];
export const S3_FX: Fx[] = [
	{s: 'lid_ping', at: 36, v: 0.4},
	{s: 'cloth_flap', at: 78, v: 0.35},
	{s: 'cloth_flap', at: 172, v: 0.4},
	{s: 'step', at: 252, v: 0.5},
	{s: 'step', at: 268, v: 0.5},
	{s: 'step', at: 284, v: 0.5},
	{s: 'helmet_drop', at: 312, v: 0.9},
	{s: 'gasp_hit', at: 420, v: 0.3},
	{s: 'stomp_salute', at: 476, v: 0.6},
	{s: 'stomp_salute', at: 484, v: 0.5},
	{s: 'stomp_salute', at: 490, v: 0.5},
];

const COOK_X = 2330;
const PY = SET.platform.y;
const LAND = 312;

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S3Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const ol = lip(cues, 'orc', f);
	const sl = lip(cues, 'sergeant', f);
	// sergeant: foot of the steps, then climbs with the helmet raised
	const sx = tr(f, [[240, 1800], [252, 1880], [268, 1950], [290, 2190], [340, 2190], [372, 2060, ease.io]], ease.lin);
	const sy = tr(f, [[250, 0], [256, -42, ease.out], [266, -42], [272, -84, ease.out]]);
	const sw = (f > 240 && f < 290) || (f > 340 && f < 372) ? walk((f - 240) / 16) : null;
	const raise = tr(f, [[236, 0], [250, 1]]);
	const sarge: OrcPose = {
		...SARGE,
		x: sx,
		y: sy,
		face: 1,
		bodyY: sw?.bob ?? 0,
		lean: f < 240 ? -8 : 0,
		headTilt: f < 240 ? -16 : 0,
		lookY: f < 240 ? -1 : 0,
		lookX: 1,
		brow: 1,
		open: sl.open,
		width: sl.width,
		lids: blink(f, 6),
		smile: f > 360 ? 0.4 : 0,
		armF: f >= 112 && f < 166 ? {sh: tr(f, [[112, 20], [120, 125, ease.out]]), el: 0, hand: 'point'} : {sh: 20 + raise * 150, el: 10, hand: raise > 0.5 ? 'open' : 'fist'},
		armB: {sh: 10 + raise * 150, el: 10, hand: raise > 0.5 ? 'open' : 'fist'},
		legF: sw ? {hip: sw.hipF, knee: sw.kneeF, wear: 'boot'} : {hip: 4, knee: 4, wear: 'boot'},
		legB: sw ? {hip: sw.hipB, knee: sw.kneeB, wear: 'boot'} : {hip: -4, knee: 4, wear: 'boot'},
	};
	// helmet: above the sergeant, then lowered onto the cook
	const lower = tr(f, [[292, 0], [LAND, 1, ease.in]]);
	const hx0 = sx + 60;
	const hy0 = sy - 400;
	const hx1 = COOK_X - 12;
	const hy1 = PY - 186 - 58 + 34;
	const helmetFree = f < LAND;
	const settle = f >= LAND ? tr(f, [[LAND, 1.15], [LAND + 6, 0.9], [LAND + 12, 1]]) : 1;
	// cook
	const pick = tr(f, [[14, 0], [26, 1], [40, 0]]);
	const hide = f >= 40;
	const wrist = tr(f, [[166, 0], [180, 1, ease.out], [250, 1], [266, 0]]);
	const grin = tr(f, [[430, 0], [470, 1]]);
	const tusk = tr(f, [[400, 0], [420, 1]]);
	const cook: OrcPose = {
		x: COOK_X,
		y: PY,
		face: -1,
		lean: pick * 40,
		bodyY: pick * 16,
		hat: f >= LAND ? 'captain' : 'none',
		hatY: f >= LAND ? tr(f, [[LAND, 1], [LAND + 4, 0.92], [LAND + 10, 1]]) : 0,
		headY: f >= LAND ? (1 - settle) * 20 : 0,
		lookY: f < 110 ? 0.6 : f < 240 ? 0.4 : -0.6,
		lookX: f > 60 && f < 110 ? -0.8 : 0.8,
		brow: f < 200 ? -0.4 : -1,
		browUp: f > 300 ? 0.6 : 0,
		smile: f < LAND ? (f > 60 && f < 110 ? 0.3 : -0.2) : grin,
		open: f > 400 ? Math.max(ol.open, tusk * 0.15 * (1 - grin)) : ol.open,
		width: f > 430 ? 0.9 : ol.width,
		sweat: tr(f, [[110, 0], [240, 0.8]]),
		lids: blink(f, 1),
		armB: hide ? {sh: -40, el: 10, hand: 'grip', held: 'lid', propSpin: 0.4} : {sh: 40 + pick * 50, el: 20, hand: 'open'},
		armF: f >= 166 ? {sh: 20 + wrist * 150, el: 10, hand: 'fist'} : {sh: 10, el: 20, hand: 'fist'},
		legF: {hip: 4, knee: 6, wear: 'sandal'},
		legB: {hip: -6, knee: 4, wear: 'sandal'},
		headTilt: f < 110 ? -6 : 0,
	};
	// the witness, behind the cook, raises his wrist
	const witness: OrcPose = {
		...GRUNTS[4],
		x: COOK_X - 105,
		y: PY,
		face: 1,
		armF: {sh: 20 + wrist * 140, el: 20, hand: 'grip'},
		armB: {sh: 10, el: 20, hand: 'fist'},
		smile: wrist * 0.6,
		lookX: 1,
		lookY: -0.4,
		lids: blink(f, 3),
		legF: {hip: 4, knee: 4, wear: 'sandal'},
		legB: {hip: -4, knee: 4, wear: 'sandal'},
	};
	const lookUp = tr(f, [[0, 0.6], [10, 1]]);
	const camAuto = camAt(f, [
		[0, {x: 1600, y: -330, z: 0.85}],
		[70, {x: 2330, y: -230, z: 2.6}, 'cut'],
		[115, {x: 2050, y: -300, z: 1.35}, 'cut'],
		[160, {x: 2300, y: -250, z: 2.0}, 'cut'],
		[240, {x: 2150, y: -300, z: 1.25}, 'cut'],
		[380, {x: 2318, y: -280, z: 4.6}, 'cut'],
		[470, {x: 2318, y: -282, z: 5.2}, 'move'],
		[472, {x: 1900, y: -320, z: 1.0}, 'cut'],
	]);
	const cam = camOverride ?? camAuto;
	return (
		<>
			<World cam={cam}>
				<SetBack f={f} />
				<Floor />
				<Cauldron f={f} />
				<Counter />
				{[0, 1, 2].map((i) => (
					<Eater key={i} i={i} x={290 + i * 150} f={f} stopAt={0} lookUp={lookUp} lookX={1} />
				))}
				<Bench x0={230} x1={660} />
				<Table />
				<Orc p={{...GRUNTS[3], x: 1560, y: 0, face: 1, hat: 'none', headTilt: -14, lookY: -1, lookX: 1, browUp: 1, open: 0.3, armF: {sh: 40, el: 20, hand: 'grip', held: 'helmet'}, legF: {hip: 2, knee: 4, wear: 'sandal'}, legB: {hip: -4, knee: 4, wear: 'sandal'}, lids: blink(f, 8)}} />
				{f < 160 ? <Orc p={{...GRUNTS[1], x: 1360, y: 0, face: 1, headTilt: -12, lookY: -1, lookX: 1, browUp: 0.8, legF: {hip: 2, knee: 4, wear: 'sandal'}, legB: {hip: -4, knee: 4, wear: 'sandal'}, lids: blink(f, 11)}} /> : null}
				{f < 40 ? <FreeLid x={2300} y={-94} flat={1} /> : null}
				{f < 250 ? <Orc p={witness} /> : null}
				<Orc p={cookPatch ? cookPatch(cook) : cook} />
				<Orc p={sarge} />
				{helmetFree && f >= 236 ? <FreeHelmet x={hx0 + (hx1 - hx0) * lower} y={hy0 + (hy1 - hy0) * lower} r={-8 * (1 - lower)} /> : null}
				<Railing />
				{extra}
			</World>
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S3_FX} /> : null}
			{audio ? <Bed s="wind_loop" from={0} dur={S3_FRAMES} vol={() => 0.14} /> : null}
		</>
	);
};

export const S3Promozione: React.FC = () => {
	const f = useCurrentFrame();
	return <S3Picture f={f} audio />;
};
