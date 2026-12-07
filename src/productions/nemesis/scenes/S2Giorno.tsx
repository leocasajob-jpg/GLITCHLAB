/**
 * 0:07-0:27 · Il giorno prima (flashback). Match on the red cord: the boot runs on the walkway. Below, a helmet
 * offered as a bowl. The cook climbs two steps with the lid; the ranger pounces; the cook spins and hits him by
 * accident; a heel over the void; the fall. The lid spins on the stone and stops.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Cue, blink, ease, lip, run, st, tr, walk, wob} from '../kit';
import {FreeLid, Orc, OrcPose} from '../puppets/Orc';
import {Ranger, RangerPose} from '../puppets/Ranger';
import {Cauldron, Counter, Floor, Railing, SET, SetBack} from '../set/Courtyard';
import {Bed, Cam, FLASHBACK, FlashbackFrame, GRUNTS, Impact, Lines, Sfx, SpeedLines, World, camAt, Fx} from './common';

export const S2_FRAMES = 600;

const cues: Cue[] = [{id: 'orc_one_bowl', at: 122}];
export const S2_FX: Fx[] = [
	{s: 'stinger', at: 0, v: 0.5},
	{s: 'run_steps', at: 4, v: 0.35},
	{s: 'run_steps', at: 64, v: 0.3},
	{s: 'step', at: 216, v: 0.6},
	{s: 'step', at: 234, v: 0.6},
	{s: 'cloth_flap', at: 254, v: 0.5},
	{s: 'whoosh', at: 268, v: 0.6},
	{s: 'lid_clang', at: 282, v: 1},
	{s: 'thud', at: 302, v: 0.6},
	{s: 'step', at: 314, v: 0.5},
	{s: 'lid_spin', at: 314, v: 0.75},
	{s: 'step', at: 324, v: 0.5},
	{s: 'cloth_flap', at: 358, v: 0.5},
	{s: 'fall_away', at: 372, v: 0.8},
];

// ---- timeline helpers -------------------------------------------------------------------------------
const HIT = 282;

const rangerAt = (f: number): RangerPose => {
	const base: RangerPose = {x: 0, y: SET.walk.y, face: 1, cord: true, legF: {hip: 0, knee: 0, wear: 'bootRanger'}, legB: {hip: 0, knee: 0, wear: 'bootRanger'}};
	if (f < 112) {
		// running along the walkway, left to right
		const x = tr(f, [[0, 1180], [104, 2380, ease.lin], [112, 2400, ease.out]]);
		const r = run(f / 14, f < 104 ? 1 : tr(f, [[104, 1], [112, 0]]));
		return {...base, x, lean: 14, bodyY: r.bob, flare: 0.5, sway: -6, legF: {hip: r.hipF, knee: r.kneeF, wear: 'bootRanger'}, legB: {hip: r.hipB, knee: r.kneeB, wear: 'bootRanger'}, armF: {sh: r.armF, el: 50, hand: 'fist'}, armB: {sh: r.armB, el: 50, hand: 'fist'}, lookY: 0.3};
	}
	if (f < 255) {
		// crouched on the walkway end, watching the cook (faces left now)
		const crouch = tr(f, [[112, 0], [126, 1]]);
		return {...base, x: 2400, face: -1, bodyY: crouch * 70, lean: 20 * crouch, sway: wob(f, 2) * 2, legF: {hip: 70 * crouch, knee: 120 * crouch, wear: 'bootRanger'}, legB: {hip: 30 * crouch, knee: 110 * crouch, wear: 'bootRanger'}, armF: {sh: 40, el: 60, hand: 'open'}, armB: {sh: 20, el: 40, hand: 'fist'}, lookY: 0.9, lookX: 0.5, brow: 0.6, lids: blink(f, 4)};
	}
	if (f < HIT) {
		// the pounce: from (2400,-430) to the hit point
		const t = (f - 255) / (HIT - 255);
		const x = 2400 + (2215 - 2400) * t;
		const y = -430 + (-120 + 430) * t - Math.sin(t * Math.PI) * 80;
		return {...base, x, y, face: -1, lean: 35, rot: -10 * t, flare: 1, sway: -10, legF: {hip: 40, knee: 90, wear: 'bootRanger'}, legB: {hip: 10, knee: 70, wear: 'bootRanger'}, armF: {sh: 130, el: 10, hand: 'open'}, armB: {sh: 110, el: 20, hand: 'open'}, brow: 1, open: 0.5, lookY: 0.6};
	}
	if (f < 302) {
		// knocked back, arcing to land on the platform near the edge
		const t = (Math.max(f, HIT + 3) - (HIT + 3)) / (302 - HIT - 3);
		const x = 2215 + (2470 - 2215) * ease.out(t);
		const y = -120 + (SET.platform.y + 120) * t - Math.sin(t * Math.PI) * 60;
		return {...base, x, y, face: -1, lean: -30, rot: 20 * (1 - t), flare: 0.8, legF: {hip: 30, knee: 40, wear: 'bootRanger'}, legB: {hip: -20, knee: 30, wear: 'bootRanger'}, armF: {sh: -30, el: 20, hand: 'open'}, armB: {sh: 160, el: 30, hand: 'open'}, lids: 1, open: 0.7, headTilt: -20};
	}
	if (f < 368) {
		// staggering back to the edge; the heel finds nothing
		const x = tr(f, [[302, 2470], [314, 2520, ease.out], [324, 2556, ease.out]]);
		const wind = tr(f, [[340, 0], [366, 1, ease.lin]]);
		const k = Math.sin(f * 0.7);
		return {
			...base,
			x,
			y: SET.platform.y,
			face: -1,
			lean: -12 - wind * 10 + k * 4 * wind,
			headTilt: -10,
			legF: {hip: 12, knee: 10, wear: 'bootRanger'},
			legB: {hip: -26, knee: 4, wear: 'bootRanger', lift: tr(f, [[324, 0], [334, -14]])},
			armF: {sh: 90 + wind * 540 + 60, el: 20, hand: 'open'},
			armB: {sh: 60 + wind * 600, el: 20, hand: 'open'},
			lookY: 0.9,
			lookX: -0.6,
			open: f > 340 ? 0.4 : 0,
			brow: -1,
			lids: 0,
			flare: 0.3 + wind * 0.3,
		} as RangerPose;
	}
	// the fall: tips over the edge, drops out of frame
	const tip = tr(f, [[368, 0], [384, 1, ease.in]]);
	const drop = Math.max(0, f - 384);
	return {
		...base,
		x: 2556 + tip * 30 + drop * 5,
		y: SET.platform.y + drop * drop * 2.2,
		face: -1,
		rot: tip * 75 + drop * 3,
		lean: -10,
		legF: {hip: 40, knee: 30, wear: 'bootRanger'},
		legB: {hip: 10, knee: 20, wear: 'bootRanger'},
		armF: {sh: 170, el: 10, hand: 'open'},
		armB: {sh: 150, el: 10, hand: 'open'},
		open: 0.8,
		lids: 0,
		brow: -1,
		flare: 1,
	};
};

const cookAt = (f: number, ol: {open: number; width: number}): OrcPose => {
	const base: OrcPose = {x: 1870, y: 0, face: -1, legF: {hip: 2, knee: 4, wear: 'sandal'}, legB: {hip: -2, knee: 4, wear: 'sandal'}, lids: blink(f, 1)};
	if (f < 200) {
		// arguing with the helmet-holder: wags the ladle
		const wag = f > 120 && f < 186 ? Math.sin(f * 0.5) : 0;
		return {
			...base,
			brow: tr(f, [[110, 0], [124, 0.9]]),
			open: ol.open,
			width: ol.width,
			headTilt: ol.open * 4 - 4,
			lean: 6,
			armF: {sh: 20, el: 40, hand: 'grip', held: 'lid', propSpin: 0.15},
			armB: {sh: 70 + wag * 20, el: 40 + wag * 25, hand: 'grip', held: 'ladle', propRot: 90},
		};
	}
	if (f < 262) {
		// turns, climbs two steps, walks onto the platform
		const x = tr(f, [[200, 1870], [216, 1920], [234, 1990], [262, 2120]], ease.lin);
		const y = tr(f, [[200, 0], [212, 0], [218, -42, ease.out], [230, -42], [236, -84, ease.out]]);
		const w = walk((f - 200) / 18);
		return {...base, x, y, face: 1, bodyY: w.bob, legF: {hip: w.hipF, knee: w.kneeF, wear: 'sandal'}, legB: {hip: w.hipB, knee: w.kneeB, wear: 'sandal'}, armF: {sh: 30 + w.armF * 0.5, el: 40, hand: 'grip', held: 'lid', propSpin: 0.15}, armB: {sh: w.armB, el: 30, hand: 'grip', held: 'ladle', propRot: 90}, brow: 0.5};
	}
	if (f < 272) {
		// glances back down at the soldier (faces left)
		return {...base, x: 2120, y: SET.platform.y, face: -1, brow: 0.8, open: 0.2, armF: {sh: 25, el: 40, hand: 'grip', held: 'lid'}, armB: {sh: 10, el: 20, hand: 'grip', held: 'ladle', propRot: 90}, lookY: 0.6};
	}
	// spins round, lid out: the accident
	const spun = f >= 276;
	const swing = tr(f, [[272, 0], [282, 1, ease.out]]);
	const hasLid = f < HIT + 2;
	const stun = tr(f, [[HIT, 0], [HIT + 6, 1]]);
	const peek = tr(f, [[470, 0], [530, 1]]);
	const x = tr(f, [[470, 2120], [540, 2470, ease.io]]);
	const w = f > 470 && f < 540 ? walk((f - 470) / 18, 0.7) : null;
	return {
		...base,
		x,
		y: SET.platform.y,
		face: spun ? 1 : -1,
		lean: tr(f, [[272, -6], [282, 14], [300, 6], [470, 6], [540, 22]]),
		bodyY: (w?.bob ?? 0) + peek * 8,
		armF: {sh: hasLid ? 20 + swing * 90 : tr(f, [[HIT, 110], [320, 70], [470, 30], [540, 60]]), el: hasLid ? 30 - swing * 20 : 20, hand: hasLid ? 'grip' : 'open', held: hasLid ? 'lid' : 'none', propSpin: 0.15},
		armB: {sh: 30, el: 30, hand: 'grip', held: 'ladle', propRot: 90},
		legF: w ? {hip: w.hipF, knee: w.kneeF, wear: 'sandal'} : {hip: 8, knee: 6, wear: 'sandal'},
		legB: w ? {hip: w.hipB, knee: w.kneeB, wear: 'sandal'} : {hip: -10, knee: 4, wear: 'sandal'},
		brow: f < HIT ? 0.6 : -1,
		browUp: stun,
		open: f > HIT && f < 470 ? 0.5 + 0.1 * Math.sin(f * 0.2) : f > 540 ? 0.3 : 0,
		width: 0.2,
		lids: f > HIT ? 0 : blink(f, 1),
		lookX: f > 380 && f < 470 ? 0.6 : 0.8,
		lookY: tr(f, [[380, 0.2], [400, 1], [470, 0.4], [540, 1]]),
		sweat: tr(f, [[400, 0], [560, 0.8]]),
		headTilt: tr(f, [[470, 0], [540, 12]]),
	};
};

const soldierAt = (f: number): OrcPose => {
	const dip = tr(f, [[262, 0], [280, 1], [282, 1], [290, 0.6]]);
	return {
		...GRUNTS[3],
		x: 1570,
		y: 0,
		face: 1,
		hat: 'none',
		lean: dip * 20,
		armF: {sh: 70 + dip * 30, el: 10, hand: 'grip', held: 'helmet', propRot: 0},
		armB: {sh: 60, el: 20, hand: 'open'},
		legF: {hip: 2, knee: 4, wear: 'sandal'},
		legB: {hip: -4, knee: 4, wear: 'sandal'},
		brow: f < 200 ? -0.6 : 0,
		smile: f < 200 ? 0.4 : 0,
		lookY: f > 284 ? -1 : f > 200 ? -0.2 : 0,
		lookX: f > 284 ? 1 : 0,
		browUp: f > 284 ? 1 : 0,
		open: f > 284 ? 0.3 : 0,
		lids: blink(f, 9),
		headTilt: f > 284 ? -14 : 0,
	};
};

export type PicProps = {f: number; cam?: Cam; audio?: boolean; cookPatch?: (p: OrcPose) => OrcPose; extra?: React.ReactNode};

/** Picture (and, with `audio`, sound) of the scene at frame f. The Short reuses it with its own cameras. */
export const S2Picture: React.FC<PicProps> = ({f, cam: camOverride, audio = false, cookPatch, extra}) => {
	const ol = lip(cues, 'orc', f);
	const ranger = rangerAt(f);
	const cook = cookAt(f, ol);
	// the lid after the hit: flies, lands, spins and settles
	const lidFly = f >= HIT + 2;
	const lt = Math.min(1, (f - HIT - 2) / 28);
	const lidX = f < 312 ? 2215 + (2300 - 2215) * lt : 2300;
	const lidY = f < 312 ? -185 + (-94 + 185) * lt - Math.sin(lt * Math.PI) * 140 : -94;
	const settle = tr(f, [[312, 0], [394, 1, ease.in]]);
	const wobA = f < 312 ? 0 : (1 - settle) * 30;
	const wobF = 0.25 + settle * 1.4;
	const lidTilt = f < 312 ? (f - HIT) * 25 : Math.sin(f * wobF) * wobA;
	const lidFlat = f < 312 ? 0.2 : 0.55 + settle * 0.45;
	const camAuto: Cam =
		f < 36
			? {x: ranger.x + 40, y: -470, z: 3.2}
			: camAt(f, [
					[36, {x: 1790, y: -250, z: 0.82}],
					[110, {x: 1720, y: -200, z: 1.6}, 'cut'],
					[200, {x: 2000, y: -300, z: 1.1}, 'cut'],
					[250, {x: 2120, y: -300, z: 1.1}, 'move'],
					[251, {x: 2280, y: -270, z: 1.1}, 'cut'],
					[330, {x: 2600, y: -70, z: 5}, 'cut'],
					[358, {x: 2420, y: -150, z: 1.05}, 'cut'],
					[380, {x: 2300, y: -100, z: 4.4}, 'cut'],
					[470, {x: 2330, y: -190, z: 1.6}, 'cut'],
					[600, {x: 2440, y: -160, z: 2.1}, 'move'],
				]);
	const cam = camOverride ?? camAuto;
	const shake = f >= HIT && f < HIT + 10 ? (HIT + 10 - f) * 2.2 : 0;
	const pebble = f >= 334 && f < 360 ? (f - 334) : -1;
	return (
		<>
			<World cam={cam} filter={FLASHBACK} shake={shake}>
				<SetBack f={f} />
				<Floor />
				<Cauldron f={f} />
				<Counter />
				<Orc p={soldierAt(f)} />
				<Orc p={cookPatch ? cookPatch(cook) : cook} />
				{lidFly ? <FreeLid x={lidX} y={lidY} tilt={lidTilt} flat={lidFlat} spin={f < 312 ? (f - HIT) * 0.12 : 0} /> : null}
				<Ranger p={ranger} />
				<Railing />
				<Impact x={2210} y={-185} t={(f - HIT) / 10} s={1.2} />
				{f < 104 && f > 36 ? <SpeedLines x={ranger.x - 40} y={-560} o={0.6} /> : null}
				{f >= 255 && f < HIT ? <SpeedLines x={ranger.x + 50} y={ranger.y - 200} dir={-1} o={0.7} /> : null}
				{pebble >= 0 ? <circle cx={2612 + pebble * 1.5} cy={-80 + pebble * pebble * 0.9} r={5} fill={'#6b6157'} stroke="#2a1f17" strokeWidth={2} /> : null}
				{st(f, [[0, false], [282, true], [285, false]]) ? <rect x={-5000} y={-5000} width={12000} height={12000} fill="#fff7e0" opacity={0.5} /> : null}
				{extra}
			</World>
			<AbsoluteFill>
				<FlashbackFrame />
			</AbsoluteFill>
			{audio ? <Lines cues={cues} /> : null}
			{audio ? <Sfx fx={S2_FX} /> : null}
			{audio ? <Bed s="crowd_loop" from={0} dur={290} vol={(x) => (x < 280 ? 0.14 : 0.14 * (1 - (x - 280) / 10))} /> : null}
			{audio ? <Bed s="wind_loop" from={280} dur={320} vol={() => 0.22} /> : null}
		</>
	);
};

export const S2Giorno: React.FC = () => {
	const f = useCurrentFrame();
	return <S2Picture f={f} audio />;
};
