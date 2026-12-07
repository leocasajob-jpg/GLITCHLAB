/**
 * Articulated ranger puppet. Tall, still, speaks quietly. Origin = ground between the feet, faces +x.
 * Cloak has a back layer (sways with `sway`, flares with `flare`) and a front drape.
 */
import React from 'react';
import {C} from '../kit';
import {Foot, Footwear, Hand, HandShape, Limb, SW} from './parts';
import {Held} from './Orc';
import {Lid} from './parts';

export type RArm = {sh: number; el: number; hand: HandShape; held?: Held; propRot?: number};
export type RLeg = {hip: number; knee: number; lift?: number; wear: Footwear};

export type RangerPose = {
	x: number;
	y: number;
	face?: 1 | -1;
	scale?: number;
	rot?: number;
	rotPivotY?: number;
	lean?: number;
	bodyY?: number;
	headTilt?: number;
	headTurn?: number;
	lookX?: number;
	lookY?: number;
	brow?: number;
	lids?: number;
	open?: number;
	width?: number;
	smirk?: number;
	sway?: number;
	flare?: number;
	armF?: RArm;
	armB?: RArm;
	legF?: RLeg;
	legB?: RLeg;
	cord?: boolean; // red cord on his own boot
	fold?: boolean; // arms crossed over the chest
	hood?: boolean;
	dust?: number;
};

const st = {stroke: C.line, strokeWidth: SW, strokeLinejoin: 'round' as const};

const RHead: React.FC<{p: RangerPose}> = ({p}) => {
	const fx = (p.headTurn ?? 0) * 7;
	const lids = Math.min(1, 0.32 + (p.lids ?? 0));
	const lx = (p.lookX ?? 0) * 2.6;
	const ly = (p.lookY ?? 0) * 2.4;
	const brow = p.brow ?? 0;
	const open = Math.min(1, p.open ?? 0);
	const smirk = p.smirk ?? 0;
	const Eye: React.FC<{cx: number; s: number}> = ({cx, s}) => (
		<g transform={`translate(${cx} -40)`}>
			<path d={`M ${-7 * s} 0 Q 0 ${-5.5 * s} ${7 * s} 0 Q 0 ${4.5 * s} ${-7 * s} 0 Z`} fill={C.eyeWhite} stroke={C.line} strokeWidth={2} />
			<circle cx={lx * s} cy={ly * s} r={2.6 * s} fill={C.hairDark} />
			<path d={`M ${-8 * s} ${-6 * s} L ${8 * s} ${-6 * s} L ${8 * s} ${-6 * s + 10 * s * lids} Q 0 ${-6 * s + 12 * s * lids} ${-8 * s} ${-6 * s + 10 * s * lids} Z`} fill={C.rSkin} />
			<path d={`M ${-7.5 * s} ${-6 * s + 10 * s * lids} Q 0 ${-6 * s + 12 * s * lids - 1.5} ${7.5 * s} ${-6 * s + 10 * s * lids}`} fill="none" stroke={C.line} strokeWidth={2.2} />
		</g>
	);
	return (
		<g>
			{/* back hair */}
			<path d="M -30 -50 C -40 -86 10 -96 30 -72 C 36 -60 34 -50 28 -44 L 22 -30 C 10 -40 -10 -40 -16 -20 C -22 0 -20 20 -30 34 C -44 22 -50 0 -42 -14 C -48 -28 -36 -40 -30 -50 Z" fill={C.hairDark} {...st} />
			{/* neck */}
			<path d="M -10 -6 L 12 -6 L 10 16 L -8 16 Z" fill={C.rSkinShade} {...st} />
			{/* face */}
			<path d={`M -22 -54 C -22 -74 20 -78 30 -58 C 34 -46 34 -30 32 -18 C 30 -6 22 4 10 6 C 0 6 -14 0 -18 -12 C -24 -26 -22 -40 -22 -54 Z`} fill={C.rSkin} {...st} />
			{/* stubble */}
			<path d={`M ${-14 + fx} -14 C ${-8 + fx} 0 ${18 + fx} 4 ${30 + fx} -16 C ${28 + fx} -2 ${18 + fx} 6 ${8 + fx} 6 C ${-4 + fx} 6 ${-14 + fx} -2 ${-14 + fx} -14 Z`} fill={C.hairDark} opacity={0.32} />
			{/* ear */}
			<path d="M -18 -40 q -10 -2 -9 9 q 2 8 9 6" fill={C.rSkinShade} stroke={C.line} strokeWidth={2.2} />
			<Eye cx={6 + fx} s={1} />
			<Eye cx={24 + fx * 1.15} s={0.85} />
			{/* brows */}
			<path d={`M ${-2 + fx} ${-49 + brow * 1.5} L ${13 + fx} ${-50 + brow * 4}`} stroke={C.hairDark} strokeWidth={4} strokeLinecap="round" />
			<path d={`M ${19 + fx * 1.15} ${-50 + brow * 4} L ${30 + fx * 1.15} ${-48 + brow * 1.5}`} stroke={C.hairDark} strokeWidth={3.4} strokeLinecap="round" />
			{/* nose */}
			<path d={`M ${17 + fx} -40 L ${22 + fx} -24 Q ${20 + fx} -20 ${14 + fx} -22`} fill="none" stroke={C.line} strokeWidth={2.2} strokeLinecap="round" />
			{/* mouth */}
			{open > 0.05 ? (
				<path d={`M ${8 + fx} -12 Q ${15 + fx} ${-10 + open * 9} ${24 + fx} ${-12 - smirk * 3} Q ${15 + fx} -14 ${8 + fx} -12 Z`} fill={C.mouth} stroke={C.line} strokeWidth={1.8} />
			) : (
				<path d={`M ${8 + fx} -11 Q ${15 + fx} ${-10 - smirk * 2} ${24 + fx} ${-12 - smirk * 4}`} fill="none" stroke={C.line} strokeWidth={2.2} strokeLinecap="round" />
			)}
			{/* front hair */}
			<path d={`M -24 -50 C -20 -80 24 -86 34 -60 C 26 -70 14 -70 8 -62 C 2 -70 -8 -66 -12 -56 C -14 -40 -20 -28 -24 -18 C -28 -30 -28 -40 -24 -50 Z`} fill={C.hair} {...st} />
			<path d="M 30 -62 C 38 -54 36 -40 30 -30" fill="none" stroke={C.hair} strokeWidth={6} strokeLinecap="round" />
			{p.hood ? <path d="M -40 -40 C -40 -96 40 -100 44 -50 L 34 -56 C 28 -82 -12 -84 -22 -50 L -24 0 L -44 10 Z" fill={C.cloak} {...st} /> : null}
		</g>
	);
};

const RArmView: React.FC<{a: RArm; back?: boolean}> = ({a, back}) => (
	<g transform={`rotate(${-a.sh})`}>
		<Limb L={78} w0={28} w1={22} fill={back ? C.rTunicShade : C.rTunic} shade={C.rTunicShade} />
		<g transform={`translate(0 78) rotate(${-a.el})`}>
			<Limb L={70} w0={23} w1={19} fill={back ? C.rTunicShade : C.rTunic} />
			{/* bracer */}
			<path d="M -12 30 L 12 30 L 11 62 L -11 62 Z" fill={C.belt} {...st} strokeWidth={2.4} />
			<path d="M -11 40 L 11 42 M -11 52 L 11 54" stroke={C.line} strokeWidth={1.4} />
			<g transform="translate(0 70)">
				{a.held === 'lid' ? (
					<g transform={`rotate(${-(a.propRot ?? 0)}) translate(8 10)`}>
						<Lid r={46} />
					</g>
				) : null}
				<Hand shape={a.hand} s={22} fill={C.glove} shade={'#2e1d15'} />
			</g>
		</g>
	</g>
);

const RLegView: React.FC<{l: RLeg; back?: boolean; cord?: boolean}> = ({l, back, cord}) => {
	const wear: Footwear = l.wear === 'bootRanger' && cord ? 'bootCord' : l.wear === 'bootRanger' ? 'boot' : l.wear;
	return (
		<g transform={`rotate(${-l.hip})`}>
			<Limb L={98} w0={34} w1={26} fill={back ? C.pantsShade : C.pants} shade={C.pantsShade} />
			<g transform={`translate(0 98) rotate(${l.knee})`}>
				<Limb L={92} w0={26} w1={20} fill={back ? C.pantsShade : C.pants} />
				<g transform={`translate(0 92) rotate(${l.hip - l.knee})`}>
					<Foot kind={wear} s={34} skin={C.rSkin} toe={C.rSkinShade} lift={l.lift} />
				</g>
			</g>
		</g>
	);
};

export const Ranger: React.FC<{p: RangerPose}> = ({p}) => {
	const lean = p.lean ?? 0;
	const sway = p.sway ?? 0;
	const flare = p.flare ?? 0;
	const hipY = -211 + (p.bodyY ?? 0);
	const armF = p.armF ?? {sh: 2, el: 6, hand: 'fist'};
	const armB = p.armB ?? {sh: -2, el: 6, hand: 'fist'};
	const legF = p.legF ?? {hip: 3, knee: 2, wear: 'bandage'};
	const legB = p.legB ?? {hip: -3, knee: 2, wear: 'bandage'};
	return (
		<g transform={`translate(${p.x} ${p.y}) rotate(${p.rot ?? 0}) scale(${(p.face ?? 1) * (p.scale ?? 1)} ${p.scale ?? 1})`}>
			<ellipse cx={0} cy={2} rx={60} ry={7} fill={C.line} opacity={0.18} />
			{/* cloak back layer */}
			<g transform={`translate(0 ${hipY}) rotate(${lean}) translate(-6 -150) rotate(${sway - flare * 30})`}>
				<path
					d={`M -40 0 C -70 60 -${78 + flare * 60} 160 -${70 + flare * 80} ${300 - flare * 60} L -54 ${286 - flare * 60} L -40 ${302 - flare * 60} L -22 ${284 - flare * 60} L -6 ${298 - flare * 60} L 10 ${282 - flare * 60} L 26 ${292 - flare * 60} C 30 200 34 80 30 0 Z`}
					fill={C.cloakShade}
					{...st}
				/>
			</g>
			{!p.fold ? (
				<g transform={`translate(0 ${hipY}) rotate(${lean}) translate(-22 -142)`}>
					<RArmView a={armB} back />
				</g>
			) : null}
			<g transform={`translate(-10 ${hipY})`}>
				<RLegView l={legB} back cord={p.cord} />
			</g>
			<g transform={`translate(10 ${hipY})`}>
				<RLegView l={legF} cord={p.cord} />
			</g>
			<g transform={`translate(0 ${hipY}) rotate(${lean})`}>
				{/* torso */}
				<path d="M -38 -150 C -44 -100 -38 -40 -36 20 L -24 36 L -10 24 L 4 38 L 18 24 L 32 36 L 40 22 C 40 -40 46 -100 40 -150 C 20 -162 -18 -162 -38 -150 Z" fill={C.rTunic} {...st} />
				<path d="M -26 -146 C -30 -100 -28 -40 -26 18 L -12 22 C -14 -40 -16 -100 -10 -150 Z" fill={C.rTunicShade} opacity={0.6} />
				<path d="M -6 -150 L 16 -150 L 6 -120 Z" fill={C.rSkinShade} {...st} strokeWidth={2} />
				{/* strap + belt + sword */}
				<path d="M -26 -146 L 30 -10 L 22 -4 L -30 -132 Z" fill={C.belt} {...st} strokeWidth={2.2} />
				<path d="M -32 -14 L 34 -14 L 34 2 L -32 2 Z" fill={C.belt} {...st} strokeWidth={2.4} />
				<rect x={4} y={-16} width={14} height={20} fill="none" stroke={C.steelLight} strokeWidth={3} />
				<g transform="translate(-28 -4) rotate(28)">
					<path d="M -5 0 L 5 0 L 6 120 L 0 132 L -6 120 Z" fill={C.belt} {...st} strokeWidth={2.2} />
					<path d="M -14 -4 L 14 -4 L 14 2 L -14 2 Z" fill={C.steel} {...st} strokeWidth={2} />
					<path d="M -3 -4 L 3 -4 L 3 -30 L -3 -30 Z" fill={C.woodDark} {...st} strokeWidth={2} />
					<circle cy={-33} r={4.5} fill={C.steel} stroke={C.line} strokeWidth={2} />
				</g>
				{/* head */}
				<g transform={`translate(2 -152) rotate(${p.headTilt ?? 0})`}>
					<RHead p={p} />
				</g>
				{/* cloak front drape over the shoulders */}
				<path
					d={`M -44 -156 C -30 -176 24 -176 40 -150 C 46 -120 40 -100 30 -92 L 20 -104 L 12 -94 C 0 -120 -22 -126 -38 -110 C -46 -124 -50 -142 -44 -156 Z`}
					fill={C.cloak}
					{...st}
				/>
				<path d="M -36 -150 C -20 -164 14 -166 30 -152" fill="none" stroke={C.cloakLight} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
				<circle cx={14} cy={-150} r={7} fill="none" stroke={C.steelLight} strokeWidth={4} />
				<circle cx={14} cy={-150} r={7} fill="none" stroke={C.line} strokeWidth={1.4} />
				{/* front arm (or both arms crossed) */}
				{p.fold ? (
					<g>
						<path d="M -36 -132 C -46 -100 -40 -84 -20 -80 L 30 -84 L 30 -100 L -14 -98 C -20 -110 -22 -124 -20 -136 Z" fill={C.rTunicShade} {...st} />
						<path d="M 26 -138 C 40 -110 40 -92 26 -84 L -26 -76 L -28 -92 L 14 -100 C 12 -112 10 -126 12 -138 Z" fill={C.rTunic} {...st} />
						<path d="M -14 -96 L 10 -100 L 12 -78 L -12 -74 Z" fill={C.belt} {...st} strokeWidth={2.2} />
						<g transform="translate(-30 -84) rotate(100)"><Hand shape="fist" s={20} fill={C.glove} shade={'#2e1d15'} /></g>
						<g transform="translate(30 -96) rotate(-80)"><Hand shape="fist" s={20} fill={C.glove} shade={'#2e1d15'} /></g>
					</g>
				) : (
					<g transform="translate(22 -140)">
						<RArmView a={armF} />
					</g>
				)}
			</g>
			{(p.dust ?? 0) > 0 ? (
				<g opacity={1 - (p.dust ?? 0)}>
					{[-50, -20, 20, 50].map((dx, i) => (
						<circle key={i} cx={dx * (1 + (p.dust ?? 0))} cy={-8 - (p.dust ?? 0) * 20} r={10 + (p.dust ?? 0) * 14} fill={C.floor} opacity={0.6} />
					))}
				</g>
			) : null}
		</g>
	);
};
