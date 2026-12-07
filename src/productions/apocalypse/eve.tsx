/**
 * EVE Online chapter: wide, cold, deep. Diagrams are schematic (labelled); photographs are CCP's.
 */
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, F, ip, inOut} from './kit';

// ---------------------------------------------------------------- map symbol (chevron = a group of ships)
const Chevron: React.FC<{x: number; y: number; dir: 1 | -1; color: string; o?: number; s?: number}> = ({x, y, dir, color, o = 1, s = 1}) => (
	<path transform={`translate(${x},${y}) scale(${dir * s},${s})`} d="M -16 -14 L 8 0 L -16 14 L -10 0 Z" fill={color} opacity={o} />
);

export const SIDE_A = '#E28A5A'; // opponents (CFC / DTF)
export const SIDE_B = C.eveBlue; // holders (N3 / PL)

/**
 * The contested system: a star, its control ring and the two sides around it.
 * open: 0..1 gap in the ring after sovereignty dropped; waves: how many reinforcement layers have arrived (float);
 * push: camera scale into the point.
 */
export const SovMap: React.FC<{open?: number; waves?: number; push?: number; labels?: number; ring?: number; sides?: number; clear?: number; memorial?: number}> = ({
	open = 0,
	waves = 0,
	push = 1,
	labels = 1,
	ring = 1,
	sides = 1,
	clear = 0,
	memorial = 0,
}) => {
	const f = useCurrentFrame();
	const R = 210;
	const circ = 2 * Math.PI * R;
	const gap = open * circ * 0.34;
	const groups: React.ReactNode[] = [];
	const W = Math.ceil(waves);
	for (let w = 0; w < W; w++) {
		const a = Math.min(1, waves - w);
		for (let k = 0; k < 9; k++) {
			for (const side of [-1, 1] as const) {
				const r1 = random(`w${w}k${k}s${side}`);
				const r2 = random(`v${w}k${k}s${side}`);
				const tx = 960 + side * (300 + w * 70 + r1 * 120);
				const ty = 540 + (r2 - 0.5) * (300 + w * 90);
				const sx = 960 + side * 1100;
				const x = sx + (tx - sx) * ip(a, [0, 1], [0, 1], inOut);
				const o = (1 - clear) * Math.min(1, a * 3);
				groups.push(<Chevron key={`${w}-${k}-${side}`} x={x} y={ty} dir={side === -1 ? 1 : -1} color={side === -1 ? SIDE_A : SIDE_B} o={o * sides} s={1.1 - w * 0.05} />);
			}
		}
	}
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<g transform={`translate(960,540) scale(${push}) translate(-960,-540)`}>
				{/* system orbits */}
				{[120, 210, 330, 470].map((r, i) => (
					<circle key={r} cx={960} cy={540} r={r} fill="none" stroke={C.eveDim} strokeWidth={i === 1 ? 0 : 2} opacity={0.6} />
				))}
				{/* control ring */}
				<circle
					cx={960}
					cy={540}
					r={R}
					fill="none"
					stroke={C.eveIce}
					strokeWidth={8}
					strokeDasharray={`${circ - gap} ${gap}`}
					strokeDashoffset={-gap / 2 - circ * 0.25}
					opacity={ring}
				/>
				<circle cx={960} cy={540} r={26 + Math.sin(f / 20) * 1.5} fill="#FFF4D8" />
				<circle cx={960} cy={540} r={60} fill="#FFF4D8" opacity={0.12} />
				{memorial > 0 ? (
					<g opacity={memorial}>
						<rect x={960 + 120} y={540 - 150} width={34} height={34} fill="none" stroke={C.bone} strokeWidth={5} transform={`rotate(45 ${960 + 137} ${540 - 133})`} />
						<text x={960 + 180} y={540 - 120} fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.bone} letterSpacing="0.06em">
							TITANOMACHY
						</text>
					</g>
				) : null}
				{groups}
				<text x={960} y={540 + 80} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.eveIce} opacity={labels} letterSpacing="0.08em">
					B-R5RB
				</text>
				<text x={220} y={170} fontFamily={F.mono} fontWeight={700} fontSize={40} fill={SIDE_A} opacity={labels * sides} letterSpacing="0.06em">
					CFC / DTF
				</text>
				<text x={1700} y={170} textAnchor="end" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={SIDE_B} opacity={labels * sides} letterSpacing="0.06em">
					N3 / PL
				</text>
			</g>
		</svg>
	);
};

// ---------------------------------------------------------------- 75 Titans: five rows of fifteen
export const TitanGlyph: React.FC<{x: number; y: number; o: number; s: number}> = ({x, y, o, s}) => (
	<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
		<path d="M -38 -6 L 26 -10 L 40 0 L 26 10 L -38 6 L -44 12 L -44 -12 Z" fill={C.bone} />
		<rect x={-30} y={-2} width={44} height={4} fill={C.eveDeep} opacity={0.6} />
	</g>
);
/** reveal: 0..1 fills the grid row by row; settle: 0..1 shrinks the grid to make room. Exactly 75 symbols. */
export const TitanGrid: React.FC<{reveal: number; cx?: number; cy?: number; scale?: number}> = ({reveal, cx = 960, cy = 470, scale = 1}) => {
	const cols = 15;
	const rows = 5;
	const dx = 106;
	const dy = 92;
	const shown = reveal * 75;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<g transform={`translate(${cx},${cy}) scale(${scale})`}>
				{Array.from({length: rows * cols}, (_, k) => {
					const r = Math.floor(k / cols);
					const c = k % cols;
					const o = Math.max(0, Math.min(1, shown - k));
					return <TitanGlyph key={k} x={(c - (cols - 1) / 2) * dx} y={(r - (rows - 1) / 2) * dy} o={o} s={0.9 + o * 0.1} />;
				})}
			</g>
		</svg>
	);
};

// ---------------------------------------------------------------- time dilation demonstration
const Dial: React.FC<{cx: number; cy: number; turns: number; label: string; color: string}> = ({cx, cy, turns, label, color}) => (
	<g transform={`translate(${cx},${cy})`}>
		<circle r={230} fill="rgba(143,184,232,0.06)" stroke={color} strokeWidth={6} />
		{Array.from({length: 12}, (_, i) => (
			<line key={i} x1={0} y1={-200} x2={0} y2={i % 3 ? -184 : -170} stroke={color} strokeWidth={i % 3 ? 3 : 6} transform={`rotate(${i * 30})`} />
		))}
		<line x1={0} y1={20} x2={0} y2={-190} stroke={color} strokeWidth={8} strokeLinecap="round" transform={`rotate(${turns * 360})`} />
		<circle r={12} fill={color} />
		<text y={300} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={52} fill={color} letterSpacing="0.08em">
			{label}
		</text>
	</g>
);
/** One real-time revolution every `period` frames; simulation at 10 %. */
export const TidiClocks: React.FC<{period?: number}> = ({period = 120}) => {
	const f = useCurrentFrame();
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
			<Dial cx={620} cy={480} turns={f / period} label="REAL TIME" color={C.eveIce} />
			<Dial cx={1300} cy={480} turns={f / period / 10} label="SIMULATION" color={C.red} />
		</svg>
	);
};

// ---------------------------------------------------------------- depth: photographic planes (CCP images) in perspective
export const Planes: React.FC<{dur: number; far: string; near: string; nearStyle?: React.CSSProperties}> = ({dur, far, near, nearStyle}) => {
	const f = useCurrentFrame();
	const p = ip(f, [0, dur], [0, 1], inOut);
	return (
		<AbsoluteFill style={{perspective: 1400, overflow: 'hidden', background: C.eveDeep}}>
			<AbsoluteFill style={{transform: `translateZ(${-900 + p * 200}px) scale(1.7)`, transformStyle: 'preserve-3d'}}>
				<Img src={staticFile(far)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.55) saturate(0.7)'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translateZ(${-120 + p * 360}px) translateX(${(0.5 - p) * 120}px)`}}>
				<Img src={staticFile(near)} style={{width: '100%', height: '100%', objectFit: 'contain', ...nearStyle}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
