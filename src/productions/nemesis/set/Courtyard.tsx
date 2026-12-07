/**
 * The one set: an orc fortress courtyard. World units, ground at y = 0, up is negative y.
 *   mess table x 180..1000 · serving counter x 1240..1600 · cauldron x 1720 · two steps x 1900..1990
 *   platform (y -84) x 1990..2600, broken railing end at 2540, the edge at 2600, the drop beyond
 *   upper walkway ("passerella") y -430, x 1150..2460
 * Shared by both formats: every shot is a camera over this world (see World.tsx).
 */
import React from 'react';
import {random} from 'remotion';
import {C} from '../kit';

export const SET = {
	table: {x0: 180, x1: 1000, top: -96},
	counter: {x0: 1240, x1: 1600, top: -112},
	cauldron: {x: 1730, rim: -150},
	steps: {x0: 1900, x1: 1990},
	platform: {x0: 1990, x1: 2600, y: -84},
	railEnd: 2540,
	edge: 2600,
	walk: {x0: 1150, x1: 2460, y: -430},
	ledge: {x: 2860, y: 760},
} as const;

const st = {stroke: C.line, strokeWidth: 3.2, strokeLinejoin: 'round' as const};

const Blocks: React.FC<{x0: number; x1: number; y0: number; y1: number; seed: string; h?: number}> = ({x0, x1, y0, y1, seed, h = 70}) => {
	const rows: React.ReactNode[] = [];
	let r = 0;
	for (let y = y1; y < y0; y += h, r++) {
		let x = x0 - (r % 2) * 60;
		let i = 0;
		while (x < x1) {
			const w = 110 + random(`${seed}${r}-${i}`) * 70;
			const tone = random(`${seed}t${r}-${i}`);
			rows.push(<rect key={`${r}-${i}`} x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={6} fill={tone > 0.7 ? C.stoneLight : tone < 0.25 ? C.stoneDark : C.stone} opacity={0.9} />);
			x += w;
			i++;
		}
	}
	return (
		<g>
			<clipPath id={`clip-${seed}`}>
				<rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} />
			</clipPath>
			<rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill={C.mortar} />
			<g clipPath={`url(#clip-${seed})`}>{rows}</g>
		</g>
	);
};

/** Sky + distant mountains. Drawn in a layer with parallax `px` (0 = fixed to camera, 1 = world). */
export const Sky: React.FC<{camX: number; camY: number}> = ({camX, camY}) => {
	const p = 0.25;
	const ox = camX * (1 - p);
	const oy = camY * (1 - p);
	return (
		<g>
			<defs>
				<linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={C.skyTop} />
					<stop offset="0.55" stopColor={C.skyMid} />
					<stop offset="1" stopColor={C.skyLow} />
				</linearGradient>
				<radialGradient id="nglow" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#ffcf7a" stopOpacity="0.8" />
					<stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
				</radialGradient>
			</defs>
			<rect x={-4000} y={-3200} width={12000} height={6400} fill="url(#nsky)" />
			<g transform={`translate(${ox} ${oy})`}>
				<circle cx={1650} cy={-640} r={420} fill="url(#nglow)" />
				<path d="M -1500 -260 L -900 -520 L -600 -420 L -200 -640 L 200 -470 L 600 -560 L 1000 -400 L 1300 -620 L 1500 -720 L 1580 -700 L 1800 -480 L 2300 -600 L 2800 -420 L 3400 -560 L 4200 -300 L 4200 600 L -1500 600 Z" fill={C.mountainFar} />
				<path d="M 1500 -720 L 1580 -700 L 1560 -740 Z" fill="#ff9a4a" />
				<path d="M 1530 -730 q 20 -60 -10 -120 q 40 40 30 120 Z" fill="#5a3634" opacity={0.6} />
				<path d="M -1500 -120 L -1000 -330 L -500 -200 L 0 -380 L 400 -240 L 900 -330 L 1400 -180 L 2000 -360 L 2600 -200 L 3200 -330 L 4200 -160 L 4200 600 L -1500 600 Z" fill={C.mountain} />
			</g>
		</g>
	);
};

export const Fire: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => {
	const fl = (k: number) => Math.sin(f * 0.45 + k * 2.1) * 0.5 + Math.sin(f * 0.83 + k) * 0.5;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={-10} rx={90} ry={50} fill="#ffb347" opacity={0.18 + fl(1) * 0.04} />
			{[-30, 0, 30].map((dx, i) => (
				<path key={i} d={`M ${dx - 22} 0 C ${dx - 26} -30 ${dx - 6 + fl(i) * 6} ${-60 - fl(i + 3) * 14} ${dx + fl(i) * 8} ${-78 - fl(i + 2) * 16} C ${dx + 10} -50 ${dx + 26} -30 ${dx + 22} 0 Z`} fill={i === 1 ? C.fire : '#e0662f'} stroke={C.line} strokeWidth={2.4} />
			))}
			<path d="M -50 0 L 50 0 L 44 12 L -44 12 Z" fill={C.woodDark} {...st} />
		</g>
	);
};

export const Cauldron: React.FC<{f: number; steam?: number}> = ({f, steam = 1}) => {
	const {x, rim} = SET.cauldron;
	return (
		<g>
			<Fire f={f} x={x} y={-2} s={1.1} />
			<g transform={`translate(${x} 0)`}>
				<path d="M -110 -150 C -120 -60 -80 -36 0 -36 C 80 -36 120 -60 110 -150 Z" fill="#2c2724" {...st} />
				<path d="M -96 -140 C -100 -80 -70 -54 -30 -48" fill="none" stroke="#4a423d" strokeWidth={10} strokeLinecap="round" />
				<ellipse cx={0} cy={rim} rx={118} ry={18} fill="#3a3330" {...st} />
				<ellipse cx={0} cy={rim + 2} rx={100} ry={11} fill={C.soup} />
				<path d="M -80 -36 L -94 0 M 80 -36 L 94 0" stroke={C.line} strokeWidth={8} strokeLinecap="round" />
				{steam > 0
					? [0, 1, 2].map((i) => {
							const ph = ((f * 0.6 + i * 40) % 120) / 120;
							return <path key={i} d={`M ${-40 + i * 40} ${rim - 10 - ph * 140} q -14 -20 0 -40 q 14 -20 0 -40`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={steam * 0.35 * Math.sin(ph * Math.PI)} />;
						})
					: null}
			</g>
		</g>
	);
};

/** Back layer of the set: walls, walkway, platform, the drop. */
export const SetBack: React.FC<{f: number; dark?: number}> = ({f}) => {
	const {platform, steps, walk, edge} = SET;
	return (
		<g>
			{/* cliff below the edge (visible when the camera looks down) */}
			<path d={`M ${edge} ${platform.y} L ${edge + 40} 200 L ${edge + 10} 520 L ${edge + 80} ${SET.ledge.y} L ${edge + 620} ${SET.ledge.y} L ${edge + 700} 1400 L ${edge - 300} 1400 L ${edge - 300} ${platform.y} Z`} fill={C.stoneDark} {...st} />
			<path d={`M ${edge + 80} ${SET.ledge.y} L ${edge + 620} ${SET.ledge.y} L ${edge + 640} ${SET.ledge.y + 30} L ${edge + 60} ${SET.ledge.y + 30} Z`} fill={C.stone} {...st} />
			{/* back wall */}
			<Blocks x0={-800} x1={edge - 40} y0={0} y1={-760} seed="wall" />
			{Array.from({length: 22}).map((_, i) => (
				<rect key={i} x={-800 + i * 150} y={-830} width={90} height={80} fill={C.stone} {...st} />
			))}
			<rect x={-800} y={-764} width={edge - 40 + 800} height={18} fill={C.stoneDark} {...st} />
			{/* arch door */}
			<path d="M -420 0 L -420 -260 C -420 -380 -180 -380 -180 -260 L -180 0 Z" fill="#2a211c" {...st} />
			<path d="M -400 -20 L -400 -250 C -400 -350 -200 -350 -200 -250 L -200 -20" fill="none" stroke={C.stoneLight} strokeWidth={10} opacity={0.4} />
			{/* banners: plain cloth, no insignia */}
			{[-40, 1100].map((bx) => (
				<g key={bx}>
					<rect x={bx} y={-700} width={110} height={300} fill="#5b1f1c" {...st} />
					<path d={`M ${bx} -400 L ${bx + 55} -360 L ${bx + 110} -400`} fill="#5b1f1c" {...st} />
					<rect x={bx + 20} y={-680} width={70} height={10} fill="#2a1f17" opacity={0.5} />
				</g>
			))}
			{/* torches */}
			{[480, 1880].map((tx, i) => (
				<g key={tx}>
					<rect x={tx - 8} y={-520} width={16} height={60} fill={C.woodDark} {...st} />
					<Fire f={f + i * 17} x={tx} y={-520} s={0.4} />
				</g>
			))}
			{/* upper walkway */}
			{[walk.x0 + 40, walk.x0 + 460, walk.x0 + 880, walk.x1 - 60].map((px) => (
				<rect key={px} x={px} y={walk.y} width={24} height={-walk.y - (px > steps.x1 ? -platform.y : 0)} fill={C.plankDark} {...st} />
			))}
			<rect x={walk.x0} y={walk.y} width={walk.x1 - walk.x0} height={26} fill={C.plank} {...st} />
			<rect x={walk.x0} y={walk.y + 26} width={walk.x1 - walk.x0} height={10} fill={C.plankDark} {...st} />
			{/* platform + two steps */}
			<rect x={platform.x0} y={platform.y} width={platform.x1 - platform.x0} height={-platform.y} fill={C.stoneDark} {...st} />
			<rect x={platform.x0} y={platform.y} width={platform.x1 - platform.x0} height={16} fill={C.stoneLight} {...st} />
			<rect x={steps.x0} y={-42} width={steps.x1 - steps.x0 + 10} height={42} fill={C.stone} {...st} />
			<rect x={steps.x0 + 45} y={-84} width={steps.x1 - steps.x0 - 35} height={42} fill={C.stone} {...st} />
		</g>
	);
};

/** Railing on the platform, broken at the end near the edge. Drawn in front of the actors on the platform. */
export const Railing: React.FC = () => {
	const {platform, railEnd} = SET;
	const y = platform.y;
	return (
		<g>
			{[2040, 2210, 2380, railEnd].map((px) => (
				<rect key={px} x={px - 8} y={y - 96} width={16} height={96} fill={C.plank} {...st} />
			))}
			<rect x={2032} y={y - 92} width={railEnd - 2032 + 8} height={14} fill={C.plank} {...st} />
			<path d={`M ${railEnd + 8} ${y - 92} L ${railEnd + 40} ${y - 82} L ${railEnd + 30} ${y - 74} L ${railEnd + 8} ${y - 78} Z`} fill={C.plank} {...st} />
		</g>
	);
};

/** Mess table (drawn in front of seated soldiers). `under` hides the top slab for under-table shots. */
export const Table: React.FC<{bowls?: boolean}> = ({bowls = true}) => {
	const {x0, x1, top} = SET.table;
	return (
		<g>
			{bowls
				? [300, 470, 640, 810].map((bx) => (
						<g key={bx} transform={`translate(${bx} ${top})`}>
							<path d="M -22 -12 Q -20 6 0 8 Q 20 6 22 -12 Z" fill={C.wood} {...st} />
						</g>
					))
				: null}
			<rect x={x0} y={top} width={x1 - x0} height={18} fill={C.plank} {...st} />
			<rect x={x0} y={top + 18} width={x1 - x0} height={8} fill={C.plankDark} {...st} />
			{[x0 + 30, x1 - 54].map((lx) => (
				<rect key={lx} x={lx} y={top + 26} width={24} height={-top - 26} fill={C.plankDark} {...st} />
			))}
		</g>
	);
};

export const Bench: React.FC<{x0: number; x1: number}> = ({x0, x1}) => (
	<g>
		<rect x={x0} y={-52} width={x1 - x0} height={14} fill={C.plank} {...st} />
		{[x0 + 16, x1 - 34].map((lx) => (
			<rect key={lx} x={lx} y={-38} width={18} height={38} fill={C.plankDark} {...st} />
		))}
	</g>
);

export const Counter: React.FC = () => {
	const {x0, x1, top} = SET.counter;
	return (
		<g>
			<rect x={x0} y={top} width={x1 - x0} height={-top} fill={C.plankDark} {...st} />
			{[0, 1, 2, 3].map((i) => (
				<path key={i} d={`M ${x0 + 10} ${top + 30 + i * 22} L ${x1 - 10} ${top + 30 + i * 22}`} stroke={C.line} strokeWidth={2} opacity={0.35} />
			))}
			<rect x={x0 - 14} y={top} width={x1 - x0 + 28} height={16} fill={C.plank} {...st} />
		</g>
	);
};

export const Floor: React.FC = () => (
	<g>
		<rect x={-1200} y={0} width={SET.edge + 1200} height={700} fill={C.floor} />
		{Array.from({length: 26}).map((_, i) => (
			<path key={i} d={`M ${-1200 + i * 150} 0 L ${-1260 + i * 150} 700`} stroke={C.floorDark} strokeWidth={3} />
		))}
		<path d="M -1200 40 L 2600 40 M -1200 120 L 2600 120 M -1200 260 L 2600 260" stroke={C.floorDark} strokeWidth={3} />
		<rect x={-1200} y={0} width={SET.edge + 1200} height={8} fill={C.floorDark} />
	</g>
);
