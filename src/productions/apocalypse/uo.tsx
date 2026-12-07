/**
 * Ultima Online chapter: warm, isometric, material-driven. Everything here is an EXPLANATORY MODEL
 * (labelled SCHEMATIC on screen), not a reconstruction of the original engine or its art.
 */
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, F, ip} from './kit';

export const TW = 132; // tile width
export const TH = 66; // tile height
export const iso = (i: number, j: number) => ({x: ((i - j) * TW) / 2, y: ((i + j) * TH) / 2});

// ---------------------------------------------------------------- icons (base at 0,0)
const Shadow: React.FC<{w: number}> = ({w}) => <ellipse cx={0} cy={0} rx={w} ry={w * 0.32} fill="rgba(30,25,10,0.28)" />;

export const Tree: React.FC<{s?: number; tone?: number}> = ({s = 1, tone = 0}) => {
	const g = ['#3F5B2E', '#4A6634', '#36502A'][tone % 3];
	return (
		<g transform={`scale(${s})`}>
			<Shadow w={40} />
			<rect x={-7} y={-46} width={14} height={46} fill="#5A4026" />
			<ellipse cx={0} cy={-70} rx={44} ry={36} fill={g} />
			<ellipse cx={-14} cy={-98} rx={34} ry={30} fill={g} />
			<ellipse cx={12} cy={-118} rx={26} ry={24} fill={g} />
			<ellipse cx={-6} cy={-112} rx={14} ry={10} fill="rgba(235,220,160,0.18)" />
		</g>
	);
};

export const Grass: React.FC<{s?: number; dead?: number}> = ({s = 1, dead = 0}) => (
	<g transform={`scale(${s})`} opacity={1 - dead * 0.85}>
		{[-14, -6, 2, 10, 16].map((x, i) => (
			<path key={i} d={`M ${x} 0 Q ${x + (i % 2 ? 6 : -6)} -14 ${x + (i % 2 ? 3 : -2)} -${22 + (i % 3) * 6}`} stroke="#9BAE5C" strokeWidth={4} fill="none" strokeLinecap="round" />
		))}
	</g>
);

export const Sheep: React.FC<{s?: number; flip?: boolean; sleep?: number}> = ({s = 1, flip, sleep = 0}) => (
	<g transform={`scale(${flip ? -s : s},${s})`}>
		<Shadow w={34} />
		<rect x={-20} y={-18} width={6} height={18} fill="#2C241C" />
		<rect x={12} y={-18} width={6} height={18} fill="#2C241C" />
		{[
			[-16, -34, 16],
			[0, -38, 18],
			[16, -34, 16],
			[-8, -24, 16],
			[10, -24, 16],
		].map(([x, y, r], i) => (
			<circle key={i} cx={x} cy={y} r={r} fill="#EFE6D2" />
		))}
		<ellipse cx={34} cy={-36} rx={11} ry={13} fill="#2C241C" transform={`rotate(${sleep * 30} 34 -30)`} />
	</g>
);

export const Rabbit: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<g transform={`scale(${flip ? -s : s},${s})`}>
		<Shadow w={20} />
		<ellipse cx={0} cy={-14} rx={18} ry={13} fill="#9C8B74" />
		<circle cx={15} cy={-24} r={9} fill="#9C8B74" />
		<ellipse cx={13} cy={-42} rx={3.5} ry={12} fill="#8A7962" />
		<ellipse cx={20} cy={-41} rx={3.5} ry={12} fill="#8A7962" />
		<circle cx={-17} cy={-14} r={5} fill="#E9E1CF" />
	</g>
);

export const Wolf: React.FC<{s?: number; flip?: boolean}> = ({s = 1, flip}) => (
	<g transform={`scale(${flip ? -s : s},${s})`}>
		<Shadow w={40} />
		{[-26, -14, 14, 24].map((x, i) => (
			<rect key={i} x={x} y={-22} width={6} height={22} fill="#3B3833" />
		))}
		<path d="M -34 -26 Q -36 -46 -10 -46 L 26 -46 Q 36 -46 40 -40 L 52 -50 L 54 -40 L 64 -34 L 44 -26 Q 36 -18 20 -20 L -28 -20 Z" fill="#55514A" />
		<path d="M -34 -30 Q -52 -40 -58 -28 Q -48 -32 -36 -24 Z" fill="#55514A" />
		<circle cx={50} cy={-38} r={2.5} fill="#E6D9A8" />
	</g>
);

/** Small material glyphs for the resource layer. */
export const Glyph: React.FC<{kind: 'wood' | 'metal' | 'cloth' | 'food' | 'wool'; s?: number}> = ({kind, s = 1}) => {
	const fill = {wood: '#8A5E34', metal: '#9AA3A8', cloth: '#C9B48A', food: '#B5643C', wool: '#EFE6D2'}[kind];
	return (
		<g transform={`scale(${s})`}>
			<path d="M 0 -30 L 26 -15 L 26 15 L 0 30 L -26 15 L -26 -15 Z" fill={fill} stroke={C.uoInk} strokeWidth={3} />
			{kind === 'wood' ? <path d="M -14 4 L 14 -4 M -14 -6 L 14 -14 M -14 14 L 14 6" stroke={C.uoInk} strokeWidth={3} /> : null}
			{kind === 'metal' ? <path d="M -12 -10 L 12 -10 L 16 8 L -16 8 Z" fill="#C7CED2" stroke={C.uoInk} strokeWidth={2.5} /> : null}
			{kind === 'cloth' ? <path d="M -14 -12 Q 0 -4 14 -12 L 14 12 Q 0 4 -14 12 Z" fill="#E7D9B6" stroke={C.uoInk} strokeWidth={2.5} /> : null}
			{kind === 'food' ? <circle cx={0} cy={2} r={11} fill="#D9824F" stroke={C.uoInk} strokeWidth={2.5} /> : null}
			{kind === 'wool' ? <path d="M -10 0 a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0 M -8 -4 Q 0 6 8 -4" fill="#FFF8E6" stroke={C.uoInk} strokeWidth={2.5} /> : null}
		</g>
	);
};

// ---------------------------------------------------------------- isometric terrain
export type IsoObj = {i: number; j: number; kind: 'tree' | 'sheep' | 'rabbit' | 'wolf' | 'grass'; s?: number; flip?: boolean; dx?: number; dy?: number; id?: string};

/**
 * Terrain of n×n tiles centred at (cx, cy). `objs` sorted by depth. `sleep` (0..1) greys tiles outside
 * radius `awake` (in tiles) around (ai, aj): a simulation state, drawn as a flat overlay, not a renderer effect.
 */
export const IsoWorld: React.FC<{
	n?: number;
	cx?: number;
	cy?: number;
	scale?: number;
	objs?: IsoObj[];
	sleep?: number;
	awake?: number;
	ai?: number;
	aj?: number;
	highlight?: {i: number; j: number; color: string}[];
	seed?: string;
	children?: React.ReactNode;
}> = ({n = 11, cx = 960, cy = 260, scale = 1, objs = [], sleep = 0, awake = 2.5, ai = 5, aj = 5, highlight = [], seed = 'uo', children}) => {
	const tiles: React.ReactNode[] = [];
	for (let i = 0; i < n; i++)
		for (let j = 0; j < n; j++) {
			const {x, y} = iso(i, j);
			const r = random(`${seed}-${i}-${j}`);
			const base = r > 0.66 ? C.uoGround : r > 0.33 ? '#83905F' : C.uoGround2;
			const d = Math.hypot(i - ai, j - aj);
			const asleep = d > awake ? sleep : 0;
			tiles.push(
				<g key={`${i}-${j}`} transform={`translate(${x},${y})`}>
					<path d={`M 0 0 L ${TW / 2} ${TH / 2} L 0 ${TH} L ${-TW / 2} ${TH / 2} Z`} fill={base} stroke="rgba(43,42,28,0.18)" strokeWidth={1.5} />
					{asleep > 0 ? <path d={`M 0 0 L ${TW / 2} ${TH / 2} L 0 ${TH} L ${-TW / 2} ${TH / 2} Z`} fill="#4A4A44" opacity={asleep * 0.72} /> : null}
				</g>,
			);
		}
	// edge thickness (front faces)
	const edge: React.ReactNode[] = [];
	for (let k = 0; k < n; k++) {
		const a = iso(n - 1, k);
		const b = iso(k, n - 1);
		edge.push(
			<path key={`r${k}`} d={`M ${a.x + TW / 2} ${a.y + TH / 2} L ${a.x} ${a.y + TH} L ${a.x} ${a.y + TH + 40} L ${a.x + TW / 2} ${a.y + TH / 2 + 40} Z`} fill="#5C4A32" />,
			<path key={`l${k}`} d={`M ${b.x - TW / 2} ${b.y + TH / 2} L ${b.x} ${b.y + TH} L ${b.x} ${b.y + TH + 40} L ${b.x - TW / 2} ${b.y + TH / 2 + 40} Z`} fill="#4A3B28" />,
		);
	}
	const sorted = [...objs].sort((a, b) => a.i + a.j - (b.i + b.j));
	return (
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<g transform={`translate(${cx},${cy}) scale(${scale})`}>
				{edge}
				{tiles}
				{highlight.map((h, k) => {
					const {x, y} = iso(h.i, h.j);
					return <path key={k} transform={`translate(${x},${y})`} d={`M 0 0 L ${TW / 2} ${TH / 2} L 0 ${TH} L ${-TW / 2} ${TH / 2} Z`} fill="none" stroke={h.color} strokeWidth={6} />;
				})}
				{sorted.map((o, k) => {
					const {x, y} = iso(o.i, o.j);
					const d = Math.hypot(o.i - ai, o.j - aj);
					const asleep = d > awake ? sleep : 0;
					const node =
						o.kind === 'tree' ? (
							<Tree s={o.s} tone={k} />
						) : o.kind === 'sheep' ? (
							<Sheep s={o.s} flip={o.flip} sleep={asleep} />
						) : o.kind === 'rabbit' ? (
							<Rabbit s={o.s} flip={o.flip} />
						) : o.kind === 'wolf' ? (
							<Wolf s={o.s} flip={o.flip} />
						) : (
							<Grass s={o.s} />
						);
					return (
						<g key={o.id ?? k} transform={`translate(${x + (o.dx ?? 0)},${y + TH / 2 + (o.dy ?? 0)})`} opacity={1 - asleep * 0.45} style={{filter: asleep > 0.5 ? 'grayscale(0.8)' : undefined}}>
							{node}
						</g>
					);
				})}
				{children}
			</g>
		</svg>
	);
};

/** A deterministic scattering of trees/grass for a terrain, with free tiles left for animals. */
export const scatter = (seed: string, n: number, trees = 14, grass = 18, keep: [number, number][] = []): IsoObj[] => {
	const used = new Set(keep.map(([i, j]) => `${i}-${j}`));
	const out: IsoObj[] = [];
	let k = 0;
	while (out.length < trees + grass && k < 800) {
		const i = Math.floor(random(`${seed}-i-${k}`) * n);
		const j = Math.floor(random(`${seed}-j-${k}`) * n);
		k++;
		if (used.has(`${i}-${j}`)) continue;
		used.add(`${i}-${j}`);
		const isTree = out.filter((o) => o.kind === 'tree').length < trees && (i < 3 || j < 3 || random(`${seed}-t-${k}`) > 0.7);
		out.push({i, j, kind: isTree ? 'tree' : 'grass', s: isTree ? 0.85 + random(`${seed}-s-${k}`) * 0.35 : 1, dx: (random(`${seed}-dx-${k}`) - 0.5) * 30});
	}
	return out;
};

// ---------------------------------------------------------------- slab (cross-section layer)
export const Slab: React.FC<{y: number; w?: number; color: string; label: string; lift?: number; children?: React.ReactNode; opacity?: number}> = ({
	y,
	w = 860,
	color,
	label,
	lift = 0,
	children,
	opacity = 1,
}) => {
	const h = w / 2;
	return (
		<g transform={`translate(960, ${y - lift})`} opacity={opacity}>
			<path d={`M 0 ${-h / 2} L ${w / 2} 0 L 0 ${h / 2} L ${-w / 2} 0 Z`} fill={color} stroke="rgba(43,42,28,0.5)" strokeWidth={2} />
			<path d={`M ${-w / 2} 0 L 0 ${h / 2} L 0 ${h / 2 + 26} L ${-w / 2} 26 Z`} fill="rgba(0,0,0,0.25)" />
			<path d={`M ${w / 2} 0 L 0 ${h / 2} L 0 ${h / 2 + 26} L ${w / 2} 26 Z`} fill="rgba(0,0,0,0.38)" />
			{children}
			<text x={w / 2 + 40} y={10} fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.uoInk} letterSpacing="0.08em">
				{label}
			</text>
		</g>
	);
};

// ---------------------------------------------------------------- items for the material chain / inventory
export const Shirt: React.FC<{s?: number; color?: string}> = ({s = 1, color = '#D8C8A2'}) => (
	<g transform={`scale(${s})`}>
		<path d="M -22 -40 L -48 -26 L -38 -2 L -28 -8 L -28 40 L 28 40 L 28 -8 L 38 -2 L 48 -26 L 22 -40 Q 0 -26 -22 -40 Z" fill={color} stroke={C.uoInk} strokeWidth={4} strokeLinejoin="round" />
		<path d="M -10 -34 Q 0 -24 10 -34" stroke={C.uoInk} strokeWidth={3} fill="none" />
	</g>
);
export const YarnBall: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<circle r={36} fill="#EFE6D2" stroke={C.uoInk} strokeWidth={4} />
		<path d="M -30 -14 Q 0 6 30 -14 M -34 4 Q 0 24 34 4 M -22 22 Q 0 34 22 22 M -10 -34 Q 10 0 -6 34" stroke={C.uoInk} strokeWidth={3} fill="none" opacity={0.7} />
		<path d="M 30 18 Q 50 30 62 22" stroke={C.uoInk} strokeWidth={3} fill="none" />
	</g>
);
export const Chest: React.FC<{s?: number; open?: number}> = ({s = 1, open = 0}) => (
	<g transform={`scale(${s})`}>
		<rect x={-70} y={-30} width={140} height={74} fill="#7A5230" stroke={C.uoInk} strokeWidth={5} />
		<rect x={-70} y={-30} width={140} height={14} fill="#5E3E22" />
		<g transform={`translate(0,-30) rotate(${-open * 70} -70 0)`}>
			<path d="M -70 0 L -70 -26 Q 0 -52 70 -26 L 70 0 Z" fill="#8C6038" stroke={C.uoInk} strokeWidth={5} />
		</g>
		<rect x={-12} y={-20} width={24} height={26} fill="#C9A44E" stroke={C.uoInk} strokeWidth={3} />
		{[-50, 50].map((x) => (
			<rect key={x} x={x - 5} y={-30} width={10} height={74} fill="#3E2A16" opacity={0.6} />
		))}
	</g>
);
/** Resource pool: a reservoir whose level is a prop (0..1). */
export const Pool: React.FC<{level: number; label?: string}> = ({level, label = 'RESOURCE POOL'}) => (
	<g>
		<ellipse cx={0} cy={60} rx={120} ry={34} fill="#5C4A32" />
		<rect x={-120} y={-60} width={240} height={120} fill="#E9DDBF" stroke={C.uoInk} strokeWidth={5} />
		<rect x={-114} y={60 - 114 * level - 6} width={228} height={114 * level} fill="#B9A26A" />
		<ellipse cx={0} cy={-60} rx={120} ry={34} fill="#F2EAD2" stroke={C.uoInk} strokeWidth={5} />
		<text x={0} y={128} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.uoInk} letterSpacing="0.06em">
			{label}
		</text>
	</g>
);

/** A schematic "bag" inventory panel (explicitly not the game's UI). */
export const Bag: React.FC<{x: number; y: number; w?: number; items?: number; shirts?: number; seed?: string; dim?: number}> = ({x, y, w = 300, items = 6, shirts = 3, seed = 'b', dim = 0}) => {
	const cols = 3;
	const cell = w / cols;
	return (
		<g transform={`translate(${x},${y})`} opacity={1 - dim * 0.6}>
			<rect x={0} y={0} width={w} height={cell * 2 + 20} fill="#E3D4B0" stroke={C.uoInk} strokeWidth={4} rx={6} />
			{Array.from({length: Math.min(items, 6)}, (_, k) => {
				const cx = (k % cols) * cell + cell / 2;
				const cy = Math.floor(k / cols) * cell + cell / 2 + 10;
				return (
					<g key={k} transform={`translate(${cx},${cy})`}>
						<rect x={-cell / 2 + 8} y={-cell / 2 + 8} width={cell - 16} height={cell - 16} fill="rgba(58,46,30,0.1)" />
						{k < shirts ? <Shirt s={cell / 130} color={['#D8C8A2', '#B9785A', '#7F8F6A', '#8A8FB0'][Math.floor(random(`${seed}${k}`) * 4)]} /> : <Glyph kind={k % 2 ? 'wool' : 'cloth'} s={cell / 110} />}
					</g>
				);
			})}
		</g>
	);
};

/** Current frame helper for SVG children that need it. */
export const useF = () => useCurrentFrame();
export const pct = (f: number, a: number, b: number) => ip(f, [a, b], [0, 1]);
