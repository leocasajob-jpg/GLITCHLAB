/**
 * 1:26-1:48 · La rivincita. The ranger checks the railing; the cook finds his courage, points the ladle at the
 * spot where he fell, says it for fun this time, swings the lid again. The ranger's foot is already planted:
 * he catches it. The shove sends the cook down the steps, the helmet bounces; on the bounce, cut to the ranger
 * pulling both boots back on. "Just the boots."
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Cue, blink, ease, lip, tr, walk} from '../kit';
import {FreeBoot, FreeHelmet, Orc, OrcPose} from '../puppets/Orc';
import {Ranger, RangerPose} from '../puppets/Ranger';
import {Cauldron, Counter, Floor, Railing, SET, SetBack} from '../set/Courtyard';
import {Bed, Impact, Lines, Sfx, World, camAt, Fx, Cam} from './common';

export const S6_FRAMES = 660;

const cues: Cue[] = [
	{id: 'orc_seconds_fun', at: 150},
	{id: 'ranger_just_boots', at: 522},
];
const CATCH = 270;
const SHOVE = 304;
export const S6_FX: Fx[] = [
	{s: 'helmet_drop', at: 76, v: 0.3},
	{s: 'step', at: 210, v: 0.5},
	{s: 'step', at: 228, v: 0.5},
	{s: 'whoosh', at: 258, v: 0.5},
	{s: 'lid_ping', at: CATCH, v: 0.7},
	{s: 'thud', at: CATCH, v: 0.35},
	{s: 'shove', at: SHOVE, v: 0.8},
	{s: 'whoosh', at: SHOVE + 4, v: 0.5},
	{s: 'helmet_bounce', at: 330, v: 0.9},
	{s: 'thud', at: 346, v: 0.4},
	{s: 'boot_on', at: 368, v: 0.7},
	{s: 'boot_on', at: 424, v: 0.7},
	{s: 'step', at: 600, v: 0.4},
	{s: 'creak', at: 612, v: 0.5},
	{s: 'step', at: 630, v: 0.4},
];

const PY = SET.platform.y;
const arc = (f: number, f0: number, f1: number, a: [number, number], b: [number, number], h: number) => {
	const t = Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
	return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * h, t};
};

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S6Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const ol = lip(cues, 'orc', f);
	const rl = lip(cues, 'ranger', f);
	// ---- cook
	const courage = tr(f, [[60, 0], [96, 1, ease.out]]);
	const cx = tr(f, [[200, 2010], [240, 2340]], ease.io);
	const cw = f > 200 && f < 240 ? walk((f - 200) / 18) : null;
	const wind = tr(f, [[240, 0], [258, 1, ease.out], [CATCH, -1, ease.in]]);
	const flying = f >= SHOVE + 2;
	const fl = arc(f, SHOVE + 2, 346, [2340, PY], [1850, 0], 160);
	const bootsOff = f >= 316;
	let cook: OrcPose;
	if (!flying) {
		cook = {
			x: f < 200 ? 2010 : cx,
			y: PY,
			face: 1,
			hat: 'captain',
			hatY: 0.2,
			lean: -8 * courage + (cw ? 4 : 0) + (f > CATCH ? -6 : 0),
			bodyY: cw?.bob ?? 0,
			brow: f < 60 ? -0.6 : f > CATCH ? -1 : 0.8,
			browUp: f > CATCH ? 1 : 0,
			smile: f < 60 ? -0.2 : f > CATCH ? -0.5 : 0.8,
			open: f > CATCH + 4 && f < SHOVE ? 0.25 : ol.open,
			width: ol.width,
			sweat: f > CATCH ? 0.8 : 0,
			lids: blink(f, 1),
			lookX: f > CATCH ? 1.2 : 0.8,
			lookY: f < 60 ? 0.2 : f > CATCH ? -0.6 : 0,
			armF: f >= 130 && f < 200 ? {sh: tr(f, [[130, 20], [140, 95, ease.out]]), el: 0, hand: 'grip', held: 'ladle', propRot: 90} : {sh: 10 + (cw?.armF ?? 0), el: 30, hand: 'grip', held: 'ladle', propRot: 90},
			armB: f < CATCH ? {sh: 30 - 90 * wind, el: 20, hand: 'grip', held: 'lid', propSpin: 0.2} : {sh: 110, el: 10, hand: 'open'},
			legF: cw ? {hip: cw.hipF, knee: cw.kneeF, wear: 'bootCord', shine: 0.5} : {hip: 10, knee: 6, wear: 'bootCord', shine: 0.5},
			legB: cw ? {hip: cw.hipB, knee: cw.kneeB, wear: 'boot'} : {hip: -10, knee: 4, wear: 'boot'},
			headTilt: f > 60 && f < 96 ? -8 : 0,
		};
	} else {
		const landed = f >= 346;
		cook = {
			x: fl.x,
			y: fl.y,
			face: 1,
			rot: landed ? -90 : -360 * fl.t - 20,
			hat: 'none',
			lean: 0,
			brow: -1,
			browUp: 1,
			lids: landed ? 0.5 : 0,
			open: landed ? 0.2 : 0.8,
			stars: landed ? 1 : 0,
			armF: {sh: landed ? 160 : 140, el: 20, hand: 'open'},
			armB: {sh: landed ? 120 : 160, el: 20, hand: 'open'},
			legF: {hip: landed ? 30 : 70, knee: 20, wear: bootsOff ? 'bare' : 'bootCord'},
			legB: {hip: landed ? 10 : 60, knee: 30, wear: bootsOff ? 'bare' : 'boot'},
			lookX: landed ? Math.sin(f * 0.15) : 0,
		};
	}
	// ---- boots and helmet in flight
	const b1 = arc(f, 316, 346, [2300, -200], [2470, PY], 160);
	const b2 = arc(f, 318, 352, [2290, -190], [2520, PY], 200);
	const hp = (() => {
		const keys: [number, number, number][] = [
			[SHOVE + 6, 2370, -290],
			[330, 2010, PY],
			[343, 1945, -42],
			[351, 1900, 0],
			[356, 1880, 0],
		];
		for (let i = 1; i < keys.length; i++) {
			if (f <= keys[i][0]) {
				const [f0, x0, y0] = keys[i - 1];
				const [f1, x1, y1] = keys[i];
				const t = Math.max(0, (f - f0) / (f1 - f0));
				const h = i === 1 ? 60 : 40 / i;
				return {x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * h, r: (f - SHOVE) * -14};
			}
		}
		return {x: 1880, y: 0, r: -170};
	})();
	// ---- ranger
	const turned = f >= 168;
	const sitting = f >= 343 && f < 470;
	const caught = f >= CATCH && f < SHOVE + 12;
	let ranger: RangerPose;
	if (sitting) {
		const reach = Math.sin(((f - 343) / 56) * Math.PI) ** 2;
		ranger = {
			x: 2440,
			y: PY,
			face: 1,
			bodyY: 186,
			lean: 30 + reach * 15,
			flare: 0,
			legF: {hip: 86, knee: 4, wear: f >= 372 ? 'bootRanger' : 'bandage'},
			legB: {hip: 70, knee: 96, wear: f >= 428 ? 'bootRanger' : 'bandage'},
			armF: {sh: 60 + reach * 30, el: 10, hand: 'grip'},
			armB: {sh: 50 + reach * 30, el: 20, hand: 'grip'},
			cord: true,
			lookY: 1,
			lookX: 0.6,
			lids: blink(f, 5) * 0.6,
		};
	} else if (f >= 470) {
		const leave = f >= 590;
		const rx = tr(f, [[590, 2140], [660, 2400]], ease.lin);
		const rw = leave ? walk((f - 590) / 20, 0.8) : null;
		ranger = {
			x: leave ? rx : 2140,
			y: PY,
			face: leave ? 1 : -1,
			cord: true,
			lookY: leave ? 0 : 0.9,
			lookX: 0.5,
			brow: 0.4,
			open: rl.open * 0.8,
			smirk: tr(f, [[560, 0], [575, 1]]),
			lids: blink(f, 5) * 0.6,
			bodyY: rw?.bob ?? 0,
			legF: rw ? {hip: rw.hipF, knee: rw.kneeF, wear: 'bootRanger'} : {hip: 3, knee: 2, wear: 'bootRanger'},
			legB: rw ? {hip: rw.hipB, knee: rw.kneeB, wear: 'bootRanger'} : {hip: -3, knee: 2, wear: 'bootRanger'},
			fold: !leave,
			armF: {sh: rw ? rw.armF : 0, el: 10, hand: 'fist'},
			armB: {sh: rw ? rw.armB : 0, el: 10, hand: 'fist'},
			sway: Math.sin(f / 25) * 2,
		};
	} else {
		ranger = {
			x: 2500,
			y: PY,
			face: turned ? -1 : 1,
			headTurn: turned ? 0 : 0.3,
			lookX: turned ? 0.8 : 0.3,
			lookY: turned ? 0 : 0.6,
			brow: turned ? 0.7 : 0.2,
			lids: blink(f, 5) * 0.6,
			sway: Math.sin(f / 30) * 1.5,
			legF: turned ? {hip: 14, knee: 8, wear: 'bandage'} : {hip: 4, knee: 2, wear: 'bandage'},
			legB: turned ? {hip: -22, knee: 4, wear: 'bandage'} : {hip: -4, knee: 2, wear: 'bandage'},
			armF: caught
				? {sh: 100, el: 10, hand: 'grip', held: 'lid', propRot: 0}
				: turned
					? {sh: f > SHOVE - 6 && f < SHOVE + 20 ? 95 : 10, el: 10, hand: f > SHOVE - 6 && f < SHOVE + 20 ? 'open' : 'fist'}
					: {sh: 75, el: 30, hand: 'open'},
			armB: turned ? {sh: f > SHOVE - 4 && f < SHOVE + 20 ? 90 : 0, el: 10, hand: 'open'} : {sh: 0, el: 10, hand: 'fist'},
			lean: f > SHOVE - 4 && f < SHOVE + 14 ? 14 : 0,
		};
	}
	const camAuto = camAt(f, [
		[0, {x: 2260, y: -240, z: 1.3}],
		[90, {x: 2030, y: -240, z: 2.7}, 'cut'],
		[128, {x: 2260, y: -240, z: 1.3}, 'cut'],
		[200, {x: 2420, y: -240, z: 1.8}, 'cut'],
		[CATCH, {x: 2420, y: -250, z: 2.1}, 'cut'],
		[SHOVE - 4, {x: 2150, y: -220, z: 1.05}, 'cut'],
		[343, {x: 2470, y: -150, z: 2.6}, 'cut'],
		[470, {x: 2020, y: -210, z: 1.35}, 'cut'],
	]);
	const cam = camOverride ?? camAuto;
	const shake = f >= SHOVE && f < SHOVE + 8 ? 6 : 0;
	return (
		<>
			<World cam={cam} shake={shake}>
				<SetBack f={f} />
				<Floor />
				<Cauldron f={f} />
				<Counter />
				<Orc p={cookPatch ? cookPatch(cook) : cook} />
				{f >= SHOVE + 6 ? <FreeHelmet x={hp.x} y={hp.y} r={hp.r} /> : null}
				{f >= 316 && f < 343 ? (
					<>
						<FreeBoot x={b1.x} y={b1.y} r={b1.t < 1 ? f * 20 : 0} cord />
						<FreeBoot x={b2.x} y={b2.y} r={b2.t < 1 ? f * -24 : 80} />
					</>
				) : null}
				{f >= 343 && f < 372 ? <FreeBoot x={2560} y={PY} r={0} cord /> : null}
				{f >= 343 && f < 428 ? <FreeBoot x={2600} y={PY} r={80} /> : null}
				<Ranger p={ranger} />
				<Railing />
				<Impact x={2470} y={-230} t={(f - CATCH) / 8} s={0.6} />
				{extra}
			</World>
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S6_FX} /> : null}
			{audio ? <Bed s="wind_loop" from={0} dur={S6_FRAMES} vol={() => 0.12} /> : null}
		</>
	);
};

export const S6Rivincita: React.FC = () => {
	const f = useCurrentFrame();
	return <S6Picture f={f} audio />;
};
