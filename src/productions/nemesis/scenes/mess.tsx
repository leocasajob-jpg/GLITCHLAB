/**
 * The mess-table stage used by "La prova", "Una minaccia da capitano" and the Short's opening:
 * the captain seated at the end of the table, the ranger standing past the table end.
 */
import React from 'react';
import {C} from '../kit';
import {Orc, OrcPose} from '../puppets/Orc';
import {Ranger, RangerPose} from '../puppets/Ranger';
import {Bench, Cauldron, Counter, Floor, SetBack, Table} from '../set/Courtyard';
import {Eater} from './common';

export const COOK_SEAT = {x: 800, y: 0};
export const RANGER_MARK = {x: 1150, y: 0};

/** Seated captain, base pose. */
export const seatedCook = (o: Partial<OrcPose> = {}): OrcPose => ({
	x: COOK_SEAT.x,
	y: 0,
	bodyY: 16,
	hat: 'captain',
	hatY: 0.12,
	lean: 4,
	armF: {sh: 35, el: 55, hand: 'fist'},
	armB: {sh: 30, el: 60, hand: 'fist'},
	legF: {hip: 84, knee: 84, wear: 'bootCord', shine: 0},
	legB: {hip: 80, knee: 86, wear: 'boot'},
	...o,
});

export const standingRanger = (o: Partial<RangerPose> = {}): RangerPose => ({
	x: RANGER_MARK.x,
	y: 0,
	face: -1,
	fold: true,
	legF: {hip: 2, knee: 2, wear: 'bandage'},
	legB: {hip: -3, knee: 2, wear: 'bandage'},
	...o,
});

export type EaterCfg = {i: number; x: number; stopAt?: number; lookUp?: number; lookX?: number};

export const MessStage: React.FC<{f: number; cook: OrcPose; ranger?: RangerPose | null; eaters?: EaterCfg[]; extra?: React.ReactNode; front?: React.ReactNode; behind?: React.ReactNode}> = ({f, cook, ranger, eaters, extra, front, behind}) => (
	<g>
		<SetBack f={f} />
		<Floor />
		<Cauldron f={f} />
		<Counter />
		{(eaters ?? []).map((e) => (
			<Eater key={e.i} i={e.i} x={e.x} f={f} stopAt={e.stopAt} lookUp={e.lookUp} lookX={e.lookX} />
		))}
		<Bench x0={230} x1={660} />
		<Bench x0={730} x1={870} />
		{behind}
		<Orc p={cook} />
		{extra}
		<Table />
		{ranger ? <Ranger p={ranger} /> : null}
		{front}
		<rect x={-2000} y={6} width={6000} height={4} fill={C.floorDark} opacity={0} />
	</g>
);

export const MESS_EATERS: EaterCfg[] = [
	{i: 0, x: 290},
	{i: 1, x: 440},
	{i: 2, x: 590},
];
