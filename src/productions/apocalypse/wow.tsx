/**
 * World of Warcraft chapter: urban, organic, the status in red. Diagrams are mechanism demonstrations
 * (labelled on screen); no Blizzard code, logs or UI are imitated, and no spread is presented as data.
 */
import React from 'react';
import {random} from 'remotion';
import {C, F} from './kit';

/** The persistent status: a red drop in a square frame. */
export const Status: React.FC<{s?: number; glow?: number}> = ({s = 1, glow = 0}) => (
	<g transform={`scale(${s})`}>
		{glow > 0 ? <rect x={-46} y={-46} width={92} height={92} fill="none" stroke={C.red} strokeWidth={6} opacity={glow} rx={8} transform={`scale(${1 + glow * 0.25})`} /> : null}
		<rect x={-34} y={-34} width={68} height={68} rx={6} fill="#2A0E0E" stroke={C.red} strokeWidth={5} />
		<path d="M 0 -22 C 10 -6 18 2 18 10 A 18 18 0 0 1 -18 10 C -18 2 -10 -6 0 -22 Z" fill={C.red} />
		<path d="M -6 8 A 7 7 0 0 0 2 16" stroke="#FFB3B3" strokeWidth={3} fill="none" />
	</g>
);

/** Companion portrait: circle + paw. The status rides in its corner. */
export const Pet: React.FC<{s?: number; status?: number; ghost?: number}> = ({s = 1, status = 1, ghost = 0}) => (
	<g transform={`scale(${s})`} opacity={1 - ghost * 0.6}>
		<circle r={70} fill="#3B4A2E" stroke={C.bone} strokeWidth={6} />
		<g fill={C.bone}>
			<ellipse cx={0} cy={14} rx={24} ry={20} />
			<ellipse cx={-26} cy={-14} rx={10} ry={13} />
			<ellipse cx={-9} cy={-30} rx={10} ry={13} />
			<ellipse cx={11} cy={-30} rx={10} ry={13} />
			<ellipse cx={27} cy={-13} rx={10} ry={13} />
		</g>
		{status > 0 ? (
			<g transform="translate(58,-58)" opacity={status}>
				<Status s={0.75} />
			</g>
		) : null}
	</g>
);

/** Anonymous player figure (pawn). state: 0 healthy, 1 affected; down: 0..1 fallen/grey. */
export const Person: React.FC<{x: number; y: number; s?: number; hit?: number; down?: number; color?: string; ring?: string}> = ({
	x,
	y,
	s = 1,
	hit = 0,
	down = 0,
	color = C.bone,
	ring,
}) => {
	const col = down > 0.5 ? '#6B665E' : hit > 0.5 ? C.red : color;
	return (
		<g transform={`translate(${x},${y}) scale(${s}) rotate(${down * 80})`}>
			{ring ? <circle cy={-30} r={44} fill="none" stroke={ring} strokeWidth={5} /> : null}
			<circle cy={-50} r={13} fill={col} />
			<path d="M -18 0 Q -18 -32 0 -34 Q 18 -32 18 0 Z" fill={col} />
		</g>
	);
};

// ---------------------------------------------------------------- city
export type CityNode = {id: string; x: number; y: number; label?: string; npc?: boolean};
export const CITY: CityNode[] = [
	{id: 'gate', x: 250, y: 610, label: 'GATE'},
	{id: 'bank', x: 820, y: 420, label: 'BANK'},
	{id: 'auction', x: 1120, y: 560, label: 'TRADE'},
	{id: 'inn', x: 1460, y: 380, label: 'INN'},
	{id: 'flight', x: 1610, y: 760, label: 'TRAVEL'},
	{id: 'npc', x: 960, y: 800, label: 'VENDOR', npc: true},
];
export const ROADS: [string, string][] = [
	['gate', 'bank'],
	['bank', 'auction'],
	['auction', 'inn'],
	['auction', 'flight'],
	['auction', 'npc'],
	['gate', 'npc'],
	['npc', 'flight'],
];
export const node = (id: string) => CITY.find((n) => n.id === id) as CityNode;

/** Organic stone-and-green plan. Not a map of any real in-game city. */
export const CityPlan: React.FC<{lit?: Record<string, number>; labels?: number; dim?: number}> = ({lit = {}, labels = 1, dim = 0}) => (
	<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
		<rect width={1920} height={1080} fill={C.wowNight} />
		{/* greenery */}
		{Array.from({length: 60}, (_, i) => (
			<circle
				key={i}
				cx={random(`tx${i}`) * 1920}
				cy={random(`ty${i}`) * 1080}
				r={30 + random(`tr${i}`) * 60}
				fill={i % 3 ? C.wowLeaf : '#3F5A2F'}
				opacity={0.55}
			/>
		))}
		{/* plazas */}
		{CITY.map((n) => (
			<path
				key={n.id}
				transform={`translate(${n.x},${n.y})`}
				d="M -150 -40 Q -130 -110 -20 -112 Q 120 -118 150 -40 Q 170 40 90 100 Q -20 130 -110 90 Q -170 50 -150 -40 Z"
				fill={C.wowStone2}
				stroke={C.wowStone}
				strokeWidth={6}
			/>
		))}
		{/* roads */}
		{ROADS.map(([a, b], i) => {
			const A = node(a);
			const B = node(b);
			const mx = (A.x + B.x) / 2 + (random(`rd${i}`) - 0.5) * 160;
			const my = (A.y + B.y) / 2 + (random(`re${i}`) - 0.5) * 160;
			return <path key={i} d={`M ${A.x} ${A.y} Q ${mx} ${my} ${B.x} ${B.y}`} stroke={C.wowStone} strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.9} />;
		})}
		{/* node lights */}
		{CITY.map((n) => {
			const v = lit[n.id] ?? 0;
			return (
				<g key={n.id} transform={`translate(${n.x},${n.y})`}>
					{v > 0 ? <circle r={70 + v * 50} fill={C.red} opacity={0.22 * v} /> : null}
					<circle r={22} fill={v > 0 ? C.red : C.bone} stroke={C.wowNight} strokeWidth={5} />
					{n.label ? (
						<text y={-46} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.bone} opacity={labels} letterSpacing="0.06em">
							{n.label}
						</text>
					) : null}
				</g>
			);
		})}
		{dim > 0 ? <rect width={1920} height={1080} fill={C.wowNight} opacity={dim} /> : null}
	</svg>
);

/** Quadratic path point between two city nodes (same bend as the road). */
export const roadPoint = (a: string, b: string, t: number) => {
	const idx = ROADS.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a));
	const A = node(a);
	const B = node(b);
	const mx = (A.x + B.x) / 2 + (random(`rd${idx}`) - 0.5) * 160;
	const my = (A.y + B.y) / 2 + (random(`re${idx}`) - 0.5) * 160;
	const [P, Q] = ROADS[idx][0] === a ? [A, B] : [B, A];
	const u = ROADS[idx][0] === a ? t : 1 - t;
	const x = (1 - u) * (1 - u) * P.x + 2 * (1 - u) * u * mx + u * u * Q.x;
	const y = (1 - u) * (1 - u) * P.y + 2 * (1 - u) * u * my + u * u * Q.y;
	return {x, y};
};
