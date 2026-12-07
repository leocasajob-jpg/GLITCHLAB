/**
 * Articulated orc puppet (the cook, the sergeant and the grunts share one rig).
 * Origin = ground between the feet. Faces +x; `face: -1` mirrors. Every joint is a separate SVG group,
 * so scenes pose torso, head, hands and props independently.
 */
import React from 'react';
import {C} from '../kit';
import {Foot, Footwear, Hand, HandShape, Ladle, Lid, Limb, Bowl, SW} from './parts';

export type Held = 'none' | 'lid' | 'ladle' | 'bowl' | 'bowlFull' | 'bowlDirty' | 'helmet' | 'helmetCaptain' | 'spoon';
export type Hat = 'none' | 'captain' | 'captainDent' | 'grunt' | 'sarge';
export type Outfit = 'cook' | 'grunt' | 'sarge';

export type ArmPose = {sh: number; el: number; hand: HandShape; held?: Held; propRot?: number; propSpin?: number};
export type LegPose = {hip: number; knee: number; lift?: number; wear: Footwear; shine?: number};

export type OrcPose = {
	x: number;
	y: number;
	face?: 1 | -1;
	scale?: number;
	rot?: number; // whole-body rotation around the feet (falls)
	lean?: number;
	bodyY?: number;
	breathe?: number;
	headTilt?: number;
	headTurn?: number; // -1..1, slides features (3/4 to profile)
	headY?: number;
	lookX?: number;
	lookY?: number;
	brow?: number; // -1 worried .. 1 angry
	browUp?: number;
	lids?: number; // 0 open .. 1 closed
	squint?: number;
	open?: number;
	width?: number;
	smile?: number; // -1 frown .. 1 grin
	twist?: number; // -1..1 crooked mouth
	sweat?: number;
	armF?: ArmPose;
	armB?: ArmPose;
	legF?: LegPose;
	legB?: LegPose;
	hat?: Hat;
	hatY?: number; // 0 seated .. 1 down to the nose
	hatTilt?: number;
	hatOff?: {x: number; y: number; r: number} | null; // helmet detached (bouncing), in body space
	bandage?: boolean;
	outfit?: Outfit;
	skin?: string;
	skinShade?: string;
	tunic?: string;
	seed?: number;
	lidShine?: number;
	lidReflect?: React.ReactNode;
	stars?: number;
};

const defaultArm: ArmPose = {sh: 0, el: 10, hand: 'fist'};

const HeldProp: React.FC<{held?: Held; rot?: number; spin?: number; shine?: number; reflect?: React.ReactNode}> = ({held, rot = 0, spin = 0, shine = 0, reflect}) => {
	if (!held || held === 'none') return null;
	let el: React.ReactNode = null;
	if (held === 'lid') el = <g transform="translate(6 14)"><Lid r={46} spin={spin} shine={shine} reflect={reflect} /></g>;
	if (held === 'ladle') el = <g transform="translate(0 10) rotate(180)"><Ladle /></g>;
	if (held === 'bowl' || held === 'bowlFull' || held === 'bowlDirty') el = <g transform="translate(0 20) rotate(-90)"><Bowl full={held === 'bowlFull'} dirty={held === 'bowlDirty'} /></g>;
	if (held === 'helmet') el = <g transform="translate(0 30) rotate(180) scale(0.9)"><GruntHelmet light /></g>;
	if (held === 'helmetCaptain') el = <g transform="translate(0 40) rotate(180)"><CaptainHelmet /></g>;
	if (held === 'spoon') el = <g transform="translate(0 8) rotate(180) scale(0.45)"><Ladle /></g>;
	return <g transform={`rotate(${-rot})`}>{el}</g>;
};

export const CaptainHelmet: React.FC<{dent?: boolean}> = ({dent}) => (
	<g>
		{/* dome */}
		<path
			d={dent ? 'M -54 0 C -58 -50 -36 -92 -6 -96 C 6 -84 14 -82 22 -92 C 50 -86 60 -46 56 0 Z' : 'M -54 0 C -58 -52 -34 -96 2 -100 C 40 -96 60 -52 56 0 Z'}
			fill={C.steel}
			stroke={C.line}
			strokeWidth={SW}
			strokeLinejoin="round"
		/>
		<path d="M 2 -100 L 10 -118 L 16 -96 Z" fill={C.steelDark} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M -40 -10 C -44 -50 -26 -80 -4 -86" fill="none" stroke={C.steelLight} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
		<path d="M 30 -60 q 10 8 8 30" fill="none" stroke={C.rust} strokeWidth={10} opacity={0.5} />
		<path d="M -20 -40 q 8 -10 18 -4" fill="none" stroke={C.rust} strokeWidth={8} opacity={0.4} />
		{dent ? <path d="M -8 -92 C 2 -78 14 -78 22 -90" fill="none" stroke={C.line} strokeWidth={SW} /> : null}
		{/* band + brim */}
		<path d="M -58 -12 L 60 -12 L 60 6 L -58 6 Z" fill={C.steelDark} stroke={C.line} strokeWidth={SW} />
		<path d="M -78 4 L 80 4 C 86 14 70 20 56 18 L -54 18 C -72 18 -86 14 -78 4 Z" fill={C.steel} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		{[-46, -20, 6, 32, 54].map((x) => (
			<circle key={x} cx={x} cy={-3} r={3.2} fill={C.steelLight} stroke={C.line} strokeWidth={1.5} />
		))}
	</g>
);

export const GruntHelmet: React.FC<{light?: boolean}> = ({light}) => (
	<g>
		<path d="M -44 0 C -46 -40 -24 -62 2 -62 C 30 -62 48 -40 46 0 Z" fill={light ? C.steelLight : C.steelDark} stroke={C.line} strokeWidth={SW} />
		<path d="M -30 -8 C -32 -36 -16 -50 2 -52" fill="none" stroke={C.steel} strokeWidth={6} opacity={0.7} />
		<path d="M -48 -4 L 50 -4 L 50 8 L -48 8 Z" fill={C.rust} stroke={C.line} strokeWidth={SW} />
		<path d="M 22 4 L 30 4 L 28 30 L 24 30 Z" fill={C.steelDark} stroke={C.line} strokeWidth={2} />
	</g>
);

const SargeHelmet: React.FC = () => (
	<g>
		<path d="M -48 0 C -50 -46 -26 -70 2 -70 C 32 -70 52 -46 50 0 Z" fill={'#3d3a3c'} stroke={C.line} strokeWidth={SW} />
		<path d="M -40 -40 C -70 -60 -78 -90 -70 -110 C -60 -86 -46 -70 -30 -58 Z" fill={C.tusk} stroke={C.line} strokeWidth={SW} />
		<path d="M 42 -40 C 72 -60 80 -90 72 -110 C 62 -86 48 -70 32 -58 Z" fill={C.tusk} stroke={C.line} strokeWidth={SW} />
		<path d="M -52 -4 L 54 -4 L 54 10 L -52 10 Z" fill={C.rust} stroke={C.line} strokeWidth={SW} />
		{[-36, -12, 12, 36].map((x) => (
			<path key={x} d={`M ${x - 5} -4 L ${x} -16 L ${x + 5} -4 Z`} fill={C.steel} stroke={C.line} strokeWidth={1.5} />
		))}
	</g>
);

const OrcHead: React.FC<{p: OrcPose; skin: string; shade: string}> = ({p, skin, shade}) => {
	const turn = p.headTurn ?? 0;
	const fx = turn * 10; // feature slide
	const open = Math.min(1, p.open ?? 0);
	const width = p.width ?? 0.5;
	const smile = p.smile ?? 0;
	const twist = p.twist ?? 0;
	const brow = p.brow ?? 0;
	const browUp = p.browUp ?? 0;
	const lids = Math.max(p.lids ?? 0, p.squint ?? 0);
	const lx = (p.lookX ?? 0) * 3.2;
	const ly = (p.lookY ?? 0) * 3;
	const jaw = open * 9;
	const st = {stroke: C.line, strokeWidth: SW, strokeLinejoin: 'round' as const};
	const hat = p.hat ?? 'none';
	const hatY = p.hatY ?? 0;
	const helmetDown = hat === 'captain' || hat === 'captainDent' ? hatY : 0;
	// helmet covering the eyes hides them
	const eyesHidden = helmetDown > 0.55;
	const Eye: React.FC<{cx: number; cy: number; s: number}> = ({cx, cy, s}) => (
		<g transform={`translate(${cx} ${cy})`}>
			<ellipse rx={8 * s} ry={6.6 * s} fill={C.eyeWhite} {...st} strokeWidth={2.2} />
			<circle cx={lx * s} cy={ly * s} r={3.4 * s} fill={C.iris} />
			<circle cx={lx * s + 1} cy={ly * s - 1.2} r={0.9 * s} fill="#fff" />
			{lids > 0.02 ? <path d={`M ${-8 * s} ${-7 * s} L ${8 * s} ${-7 * s} L ${8 * s} ${-7 * s + 13 * s * lids} L ${-8 * s} ${-7 * s + 13 * s * lids} Z`} fill={skin} stroke={C.line} strokeWidth={2} /> : null}
		</g>
	);
	const mouthCx = 14 + fx;
	const mouthCy = -6;
	return (
		<g>
			{/* far ear */}
			<path d={`M ${30 + fx * 0.5} -46 L ${58 + fx * 0.3} -66 L ${44 + fx * 0.5} -30 Z`} fill={C.ear} {...st} opacity={turn > 0.6 ? 0 : 1} />
			{/* skull */}
			<path d={`M -34 -40 C -36 -74 -10 -86 12 -84 C 38 -82 48 -64 46 -40 C 50 -22 48 -6 40 2 C 30 12 -4 14 -24 8 C -38 2 -38 -20 -34 -40 Z`} fill={skin} {...st} />
			<path d="M -30 -40 C -32 -66 -14 -78 2 -80 C -16 -70 -22 -54 -20 -36 C -18 -20 -22 -6 -26 2 C -36 -6 -34 -24 -30 -40 Z" fill={shade} opacity={0.6} />
			<path d="M 0 -76 q 14 -4 26 2" fill="none" stroke={p.skin ? C.line : C.skinLight} strokeWidth={4} opacity={0.35} strokeLinecap="round" />
			{/* back ear */}
			<path d="M -30 -46 L -62 -62 C -58 -44 -48 -30 -32 -26 Z" fill={C.ear} {...st} />
			<path d="M -36 -44 L -52 -52 C -50 -42 -44 -36 -36 -34 Z" fill="#9a6a54" />
			{/* cheek lines */}
			<path d={`M ${30 + fx} -22 q 6 8 2 16`} fill="none" stroke={C.line} strokeWidth={2} opacity={0.6} />
			{/* eyes */}
			{!eyesHidden ? (
				<g>
					<Eye cx={6 + fx} cy={-42 - browUp * 2} s={1} />
					<Eye cx={30 + fx * 1.2} cy={-42 - browUp * 2} s={0.88} />
				</g>
			) : null}
			{/* brows (heavy ridge) */}
			{!eyesHidden ? (
				<g>
					<path d={`M ${-4 + fx} ${-51 - browUp * 7 - brow * -3} L ${16 + fx} ${-50 - browUp * 7 + brow * 5 + (brow < 0 ? brow * 4 : 0)}`} stroke={C.line} strokeWidth={7} strokeLinecap="round" />
					<path d={`M ${23 + fx * 1.2} ${-50 - browUp * 7 + brow * 5 + (brow < 0 ? brow * 4 : 0)} L ${39 + fx * 1.2} ${-52 - browUp * 7 - brow * -3}`} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
				</g>
			) : null}
			{/* nose */}
			<path d={`M ${16 + fx} -40 C ${12 + fx} -30 ${10 + fx} -24 ${14 + fx} -20 C ${20 + fx} -16 ${30 + fx} -18 ${30 + fx} -24 C ${28 + fx} -30 ${22 + fx} -32 ${20 + fx} -40 Z`} fill={C.ear} {...st} strokeWidth={2.6} />
			{/* mouth */}
			<g transform={`translate(${mouthCx} ${mouthCy}) rotate(${twist * 12})`}>
				{open > 0.05 ? (
					<g>
						<path
							d={`M ${-11 - width * 6} ${-1 - smile * 3} C ${-8} ${3 + jaw * 1.6} ${8} ${3 + jaw * 1.6} ${11 + width * 6} ${-1 - smile * 3 + twist * 4} C ${6} ${-4} ${-6} ${-4} ${-11 - width * 6} ${-1 - smile * 3} Z`}
							fill={C.mouth}
							{...st}
							strokeWidth={2.4}
						/>
						<ellipse cx={0} cy={1.5 + jaw * 1.1} rx={5 + width * 2} ry={1.5 + open * 2.5} fill={C.tongue} />
					</g>
				) : (
					<path d={`M ${-12 - width * 4} ${-smile * 4 + (smile < 0 ? 0 : 0)} Q 0 ${4 + smile * 5 - Math.max(0, -smile) * 8} ${12 + width * 4} ${-smile * 4 + twist * 5}`} fill="none" stroke={C.line} strokeWidth={2.6} strokeLinecap="round" />
				)}
				{/* lower lip + tusks ride the jaw */}
				<g transform={`translate(0 ${jaw})`}>
					<path d={`M -10 ${2 + smile * -1} Q 0 ${6 - smile} 10 ${2 + smile * -1}`} fill="none" stroke={C.line} strokeWidth={1.6} opacity={0.6} />
					<path d={`M ${-9 - width * 3} ${1 - smile * 3} L ${-6 - width * 3} ${-10 - smile * 2} L ${-3 - width * 3} ${1 - smile * 3} Z`} fill={C.tusk} stroke={C.line} strokeWidth={2} strokeLinejoin="round" />
					<path d={`M ${4 + width * 3} ${1 - smile * 3 + twist * 3} L ${7 + width * 3} ${-9 - smile * 2 + twist * 3} L ${10 + width * 3} ${1 - smile * 3 + twist * 3} Z`} fill={C.tusk} stroke={C.line} strokeWidth={2} strokeLinejoin="round" />
				</g>
			</g>
			{/* chin */}
			<path d={`M ${2 + fx} ${8 + jaw * 0.8} q 12 5 24 0`} fill="none" stroke={C.line} strokeWidth={1.8} opacity={0.5} />
			{p.bandage ? (
				<g>
					<path d="M -36 -58 C -10 -70 30 -70 48 -56 L 48 -44 C 30 -58 -10 -58 -36 -46 Z" fill={C.bandage} stroke={C.line} strokeWidth={2.4} />
					<path d="M -20 -60 L 30 -60" stroke={C.bandageShade} strokeWidth={2} />
					<path d="M -36 -52 l -14 -6 l 4 10 Z" fill={C.bandage} stroke={C.line} strokeWidth={2} />
					<ellipse cx={34} cy={-55} rx={5} ry={3} fill="#b0503e" opacity={0.7} />
					{/* cheek plaster: stays visible under any helmet */}
					<g transform={`translate(${-14 + fx * 0.5} -22) rotate(-20)`}>
						<rect x={-11} y={-4} width={22} height={8} fill={C.bandage} stroke={C.line} strokeWidth={1.8} />
						<rect x={-4} y={-11} width={8} height={22} fill={C.bandage} stroke={C.line} strokeWidth={1.8} />
					</g>
				</g>
			) : null}
			{(p.sweat ?? 0) > 0 ? (
				<path d={`M ${-30} ${-60 + (p.sweat ?? 0) * 18} q -6 9 0 12 q 6 -3 0 -12 Z`} fill="#cfe6f0" stroke={C.line} strokeWidth={1.6} opacity={Math.min(1, (p.sweat ?? 0) * 3)} />
			) : null}
			{/* hats */}
			{hat === 'captain' || hat === 'captainDent' ? (
				<g transform={`translate(${6} ${-58 + helmetDown * 34}) rotate(${p.hatTilt ?? 0})`}>
					<CaptainHelmet dent={hat === 'captainDent'} />
				</g>
			) : null}
			{hat === 'grunt' ? (
				<g transform={`translate(6 -56) rotate(${p.hatTilt ?? 0})`}>
					<GruntHelmet />
				</g>
			) : null}
			{hat === 'sarge' ? (
				<g transform="translate(6 -54)">
					<SargeHelmet />
				</g>
			) : null}
			{(p.stars ?? 0) > 0 ? (
				<g opacity={p.stars}>
					{[0, 1, 2].map((i) => (
						<path key={i} transform={`translate(${-20 + i * 26} ${-110 - (i % 2) * 8})`} d="M 0 -8 L 2.5 -2.5 L 8 0 L 2.5 2.5 L 0 8 L -2.5 2.5 L -8 0 L -2.5 -2.5 Z" fill="#ffe27a" stroke={C.line} strokeWidth={1.4} />
					))}
				</g>
			) : null}
		</g>
	);
};

const Arm: React.FC<{a: ArmPose; skin: string; shade: string; sleeve: string; p: OrcPose}> = ({a, skin, shade, sleeve, p}) => (
	<g transform={`rotate(${-a.sh})`}>
		<Limb L={44} w0={34} w1={26} fill={skin} shade={shade} />
		{/* ragged sleeve */}
		<path d="M -19 -6 C -20 -16 20 -16 19 -6 L 18 18 L 10 13 L 4 20 L -4 13 L -12 19 L -18 12 Z" fill={sleeve} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		<g transform={`translate(0 44) rotate(${-a.el})`}>
			<Limb L={40} w0={26} w1={22} fill={skin} shade={shade} />
			<path d="M -6 14 l 4 6 M 4 10 l 3 6" stroke={C.line} strokeWidth={1.4} opacity={0.5} />
			<g transform="translate(0 40)">
				{a.held === 'lid' ? <HeldProp held={a.held} rot={a.propRot} spin={a.propSpin} shine={p.lidShine} reflect={p.lidReflect} /> : null}
				<Hand shape={a.hand} s={27} fill={skin} shade={shade} />
				{a.held !== 'lid' ? <HeldProp held={a.held} rot={a.propRot} spin={a.propSpin} /> : null}
			</g>
		</g>
	</g>
);

const Leg: React.FC<{l: LegPose; skin: string; shade: string}> = ({l, skin, shade}) => (
	<g transform={`rotate(${-l.hip})`}>
		<Limb L={40} w0={36} w1={28} fill={skin} shade={shade} />
		<g transform={`translate(0 40) rotate(${l.knee})`}>
			<Limb L={36} w0={28} w1={24} fill={skin} shade={shade} />
			<g transform={`translate(0 36) rotate(${l.hip - l.knee})`}>
				<Foot kind={l.wear} s={30} skin={skin} toe={C.toe} shine={l.shine} lift={l.lift} />
			</g>
		</g>
	</g>
);

export const Orc: React.FC<{p: OrcPose}> = ({p}) => {
	const outfit = p.outfit ?? 'cook';
	const skin = p.skin ?? C.skin;
	const shade = p.skinShade ?? C.skinShade;
	const tunic = p.tunic ?? C.tunic;
	const lean = p.lean ?? 0;
	const breathe = p.breathe ?? 0;
	const armF = p.armF ?? defaultArm;
	const armB = p.armB ?? {...defaultArm, sh: -4};
	const legF = p.legF ?? {hip: 4, knee: 4, wear: 'sandal'};
	const legB = p.legB ?? {hip: -4, knee: 4, wear: 'sandal'};
	const hipY = -76 + (p.bodyY ?? 0);
	const st = {stroke: C.line, strokeWidth: SW, strokeLinejoin: 'round' as const};
	const hatOff = p.hatOff;
	return (
		<g transform={`translate(${p.x} ${p.y}) rotate(${p.rot ?? 0}) scale(${(p.face ?? 1) * (p.scale ?? 1)} ${p.scale ?? 1})`}>
			{/* contact shadow */}
			<ellipse cx={0} cy={2} rx={58} ry={7} fill={C.line} opacity={0.18} />
			<g transform={`translate(-14 ${hipY})`}>
				<Leg l={legB} skin={shade} shade={shade} />
			</g>
			<g transform={`translate(0 ${hipY}) rotate(${lean})`}>
				{/* back arm */}
				<g transform="translate(-50 -94)">
					<Arm a={armB} skin={shade} shade={shade} sleeve={C.tunicShade} p={p} />
				</g>
			</g>
			<g transform={`translate(14 ${hipY})`}>
				<Leg l={legF} skin={skin} shade={shade} />
			</g>
			<g transform={`translate(0 ${hipY}) rotate(${lean}) scale(${1 + breathe * 0.015} ${1 - breathe * 0.01})`}>
				{/* torso */}
				<path d="M -60 -100 C -70 -70 -64 -30 -60 0 L -62 34 L -50 26 L -42 38 L -30 28 L -18 40 L -6 30 L 8 40 L 20 28 L 32 38 L 44 26 L 56 34 L 60 0 C 66 -30 70 -70 60 -100 C 40 -116 -40 -116 -60 -100 Z" fill={tunic} {...st} />
				<path d="M -56 -96 C -64 -60 -60 -24 -56 0 L -40 0 C -46 -30 -46 -70 -36 -104 Z" fill={C.tunicShade} opacity={0.5} />
				{/* chest skin + collar */}
				<path d="M -14 -110 L 24 -110 L 8 -78 Z" fill={skin} {...st} strokeWidth={2.4} />
				<path d="M -2 -96 l 12 6 M -2 -90 l 12 -6" stroke={C.line} strokeWidth={1.8} />
				{outfit === 'cook' ? (
					<g>
						<path d="M -40 -70 L 42 -70 L 46 -26 L 50 30 L 40 22 L 30 34 L 18 24 L 6 36 L -6 24 L -18 34 L -30 24 L -42 32 L -48 -26 Z" fill={C.apron} {...st} />
						<path d="M -44 -26 L -40 28 L -30 22 L -34 -26 Z" fill={C.apronShade} opacity={0.7} />
						<path d="M -36 -70 L -48 -108 M 38 -70 L 48 -106" stroke={C.apron} strokeWidth={6} />
						<path d="M -36 -70 L -48 -108 M 38 -70 L 48 -106" stroke={C.line} strokeWidth={1.2} opacity={0.5} />
						<path d="M -48 -28 L 48 -28" stroke={C.apronShade} strokeWidth={9} />
						<path d="M -48 -28 L 48 -28" stroke={C.line} strokeWidth={1.4} opacity={0.5} />
						<path d="M -52 -28 q -18 -10 -16 6 q 10 2 16 -6 q -10 14 -6 26" fill={C.apron} stroke={C.line} strokeWidth={2} />
						<path d="M 4 -10 q 10 -6 16 2 q -4 8 -12 6 Z M -20 6 q 6 -4 10 2 q -4 6 -10 0 Z M 22 14 q 6 -2 8 4 q -6 4 -8 -4 Z M -10 -50 q 8 -2 10 4 q -6 4 -10 -4 Z" fill={C.stain} opacity={0.65} />
					</g>
				) : null}
				{outfit === 'grunt' ? (
					<g>
						<path d="M -50 -96 L 40 -10 L 30 -2 L -56 -86 Z" fill={C.belt} {...st} strokeWidth={2.4} />
						<path d="M -60 -20 L 62 -20 L 62 -6 L -60 -6 Z" fill={C.belt} {...st} strokeWidth={2.4} />
						<rect x={-8} y={-22} width={14} height={18} fill={C.steelLight} stroke={C.line} strokeWidth={2} />
					</g>
				) : null}
				{outfit === 'sarge' ? (
					<g>
						<path d="M -48 -96 C -52 -60 -50 -30 -44 -10 L 46 -10 C 52 -30 54 -60 50 -96 Z" fill={'#4a4547'} {...st} />
						<path d="M -40 -80 L 42 -80 M -42 -56 L 46 -56 M -44 -32 L 48 -32" stroke={C.line} strokeWidth={2} />
						{[-30, 0, 30].map((x) => (
							<circle key={x} cx={x} cy={-68} r={2.6} fill={C.steelLight} />
						))}
						<path d="M -60 -14 L 62 -14 L 62 4 L -60 4 Z" fill={C.belt} {...st} strokeWidth={2.4} />
						<path d="M -70 -104 C -86 -96 -88 -70 -74 -64 L -40 -76 L -44 -108 Z" fill={'#4a4547'} {...st} />
					</g>
				) : null}
				{/* head */}
				<g transform={`translate(6 ${-110 + (p.headY ?? 0)}) rotate(${p.headTilt ?? 0})`}>
					<OrcHead p={p} skin={skin} shade={shade} />
				</g>
				{/* front arm */}
				<g transform="translate(50 -92)">
					<Arm a={armF} skin={skin} shade={shade} sleeve={tunic} p={p} />
				</g>
				{outfit === 'sarge' ? <path d="M 20 -110 C 30 -122 64 -118 66 -92 L 52 -78 C 46 -94 34 -100 20 -96 Z" fill={'#4a4547'} {...st} /> : null}
			</g>
			{hatOff ? (
				<g transform={`translate(${hatOff.x} ${hatOff.y}) rotate(${hatOff.r})`}>
					<CaptainHelmet dent={p.hat === 'captainDent'} />
				</g>
			) : null}
		</g>
	);
};

/** Free-standing props in world space. */
export const FreeLid: React.FC<{x: number; y: number; r?: number; tilt?: number; spin?: number; flat?: number; shine?: number}> = ({x, y, r = 46, tilt = 0, spin = 0, flat = 0, shine = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${tilt}) scale(1 ${1 - flat * 0.78})`}>
		<Lid r={r} spin={spin} shine={shine} />
	</g>
);

export const FreeHelmet: React.FC<{x: number; y: number; r?: number; dent?: boolean; s?: number}> = ({x, y, r = 0, dent, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<CaptainHelmet dent={dent} />
	</g>
);

/** A loose boot in world space (sole at y). */
export const FreeBoot: React.FC<{x: number; y: number; r?: number; cord?: boolean; s?: number; face?: number}> = ({x, y, r = 0, cord, s = 34, face = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${face} 1) translate(0 ${-s * 0.55})`}>
		<Foot kind={cord ? 'bootCord' : 'boot'} s={s} skin={C.skin} toe={C.toe} />
	</g>
);
