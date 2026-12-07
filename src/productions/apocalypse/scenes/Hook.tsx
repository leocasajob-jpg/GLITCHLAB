import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {At, C, Checkbox, Credit, Cut, F, Fade, ip, inOut, PaperBg, Photo, Print, Schematic, Starfield, Tag, Title, useL, useSeg, useW} from '../kit';
import {Bag, IsoWorld, Sheep, scatter, TH, TW, iso} from '../uo';
import {TitanGrid} from '../eve';

const IMG = 'productions/apocalypse/img/';
export const WORLD = scatter('hook', 11, 14, 22, [
	[5, 5],
	[6, 4],
	[4, 6],
]);

// ------------------------------------------------------------------ H01 · a graveyard without a cause
export const H01: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.black}}>
			<Cut at={0} to={L(1)} name="wreck (CCP)">
				<Wreck src="Wreck_New_02.jpg" dur={L(1)} />
				<HookText text="75 TITANS" at={L(0)} y={780} />
				<Credit y={110}>CCP Games · official wreck model</Credit>
			</Cut>
			<Cut at={L(1)} to={L(2)} name="battle (CCP report)">
				<Starfield seed="h1" drift={0.05} />
				<Print src={`${IMG}src-extra/br_image_3.jpg`} x={960} y={500} w={1240} tilt={-1} caption="IMAGE PUBLISHED IN CCP'S B-R5RB REPORT · 2014" />
				<HookText text="21 HOURS" at={6} y={930} size={120} />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="75 symbols (glimpse)">
				<AbsoluteFill style={{background: C.eveDeep}} />
				<GridGlimpse />
			</Cut>
			<Cut at={L(3)} to={L(4)} name="empty checkbox">
				<AbsoluteFill style={{background: C.black}} />
				<CheckboxMacro />
			</Cut>
			<Cut at={L(4)} name="box -> tile">
				<BoxToTile />
			</Cut>
		</AbsoluteFill>
	);
};

/** Official CCP wreck render, letterboxed so its EVE marks stay whole. */
export const Wreck: React.FC<{src: string; dur: number; s0?: number; s1?: number; x?: number}> = ({src, dur, s0 = 0.97, s1 = 1.0, x = 0.5}) => (
	<AbsoluteFill style={{background: C.black}}>
		<Photo src={`${IMG}${src}`} fit="contain" from={{x, y: 0.5, s: s0}} to={{x, y: 0.5, s: s1}} dur={dur} />
	</AbsoluteFill>
);

const HookText: React.FC<{text: string; at: number; y?: number; size?: number}> = ({text, at, y = 820, size = 150}) => (
	<At x={960} y={y} anchor="c">
		<div style={{textShadow: '0 6px 40px rgba(0,0,0,0.8)'}}>
			<Title text={text} size={size} at={at} />
		</div>
	</At>
);

const GridGlimpse: React.FC = () => {
	const f = useCurrentFrame();
	return <TitanGrid reveal={ip(f, [0, 40], [0, 1], inOut)} cy={540} scale={1 + f * 0.0008} />;
};

const CheckboxMacro: React.FC = () => {
	const f = useCurrentFrame();
	return <Checkbox cx={960} cy={540} scale={ip(f, [0, 60], [1.9, 1.75])} pressAt={14} />;
};

/** Match cut: the empty square rotates and flattens into an isometric tile; the world grows around it. */
const BoxToTile: React.FC = () => {
	const f = useCurrentFrame();
	const W = useW();
	const s = useSeg();
	const sheepAt = W(4, 6) - s.lines[4].at; // "a sheep"
	const p = ip(f, [0, 24], [0, 1], inOut);
	const world = ip(f, [14, 34], [0, 1]);
	const tile = iso(5, 5);
	const scale = 1.6;
	// tile centre on screen
	const cx = 960;
	const cy = 540;
	const ox = cx - tile.x * scale;
	const oy = cy - (tile.y + TH / 2) * scale;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: C.black, opacity: 1 - world}} />
			<AbsoluteFill style={{opacity: world}}>
				<PaperBg color="#CDBF97" />
				<IsoWorld cx={ox} cy={oy} scale={scale} objs={WORLD} seed="hook" />
			</AbsoluteFill>
			{/* the square, morphing into the tile outline */}
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${cx},${cy})`} opacity={1 - ip(f, [26, 40], [0, 1])}>
					<rect
						x={-75}
						y={-75}
						width={150}
						height={150}
						fill="none"
						stroke={C.bone}
						strokeWidth={10}
						transform={`scale(${1.75 + (((TW * scale) / 212) - 1.75) * p}, ${1.75 + (((TH * scale) / 212) - 1.75) * p}) rotate(${45 * p})`}
					/>
				</g>
			</svg>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(${cx},${cy + (TH * scale) / 2 - 6})`} opacity={ip(f, [sheepAt, sheepAt + 6], [0, 1])}>
					<g transform={`translate(0, ${ip(f, [sheepAt, sheepAt + 10], [-30, 0])}) scale(${scale})`}>
						<Sheep s={1} />
					</g>
				</g>
			</svg>
			<Fade at={30}>
				<Schematic text="SCHEMATIC MODEL" />
			</Fade>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ H02 · the viewer enters the case
export const H02: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill>
			<PaperBg color="#CDBF97" />
			<Cut at={0} to={L(1)} name="world">
				<WorldDrift />
				<Schematic text="SCHEMATIC MODEL" />
				<At x={1856} y={1016} anchor="br">
					<Tag size={38}>Hypothetical</Tag>
				</At>
			</Cut>
			<Cut at={L(1)} to={L(2)} name="gather / make / keep">
				<GatherMakeKeep />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="real menu (UO wiki)">
				<AbsoluteFill style={{background: '#2B2A1C'}} />
				<Print src={`${IMG}uo_tailor_menu2.jpg`} x={960} y={520} w={980} tilt={0.8} caption="ULTIMA ONLINE · OFFICIAL WIKI · 2015 UI" />
			</Cut>
			<Cut at={L(3)} to={L(4)} name="wall of inventories">
				<BagWall />
			</Cut>
			<Cut at={L(4)} name="keep it?">
				<KeepOrDiscard />
			</Cut>
		</AbsoluteFill>
	);
};

const WorldDrift: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<IsoWorld
			cx={960 - f * 0.6}
			cy={120 - f * 0.25}
			scale={1.25}
			seed="hook"
			objs={[...WORLD, {i: 5, j: 5, kind: 'sheep'}, {i: 6, j: 4, kind: 'sheep', flip: true}, {i: 4, j: 7, kind: 'sheep'}]}
		/>
	);
};

const GatherMakeKeep: React.FC = () => {
	const f = useCurrentFrame();
	const W = useW();
	const s = useSeg();
	const base = s.lines[1].at;
	const gather = W(1, 1) - base;
	const make = W(1, 4) - base;
	const keep = W(1, 8) - base;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform="translate(150,170) scale(2.2)">
					<Bag x={0} y={0} w={330} items={ip(f, [gather, gather + 2], [0, 2]) + ip(f, [make, make + 2], [0, 1])} shirts={f > make ? 1 : 0} seed="g" />
				</g>
			</svg>
			<At x={1240} y={330}>
				<Step n="1" text="GATHER" on={f >= gather} />
			</At>
			<At x={1240} y={500}>
				<Step n="2" text="MAKE" on={f >= make} />
			</At>
			<At x={1240} y={670}>
				<Step n="3" text="KEEP" on={f >= keep} />
			</At>
			<Schematic text="SCHEMATIC INVENTORY" color={C.uoInk} />
		</AbsoluteFill>
	);
};

const Step: React.FC<{n: string; text: string; on: boolean}> = ({n, text, on}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 28, opacity: on ? 1 : 0.22, color: C.uoInk}}>
		<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 44, border: `4px solid ${C.uoInk}`, width: 76, height: 76, display: 'grid', placeItems: 'center'}}>{n}</div>
		<div style={{fontFamily: F.display, fontSize: 110, lineHeight: 1}}>{text}</div>
	</div>
);

const BagWall: React.FC = () => {
	const f = useCurrentFrame();
	const z = ip(f, [0, 70], [2.2, 0.62], inOut);
	const cols = 15;
	const rows = 9;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform={`translate(960,540) scale(${z})`}>
					{Array.from({length: cols * rows}, (_, k) => {
						const c = k % cols;
						const r = Math.floor(k / cols);
						const x = (c - (cols - 1) / 2) * 360 - 165;
						const y = (r - (rows - 1) / 2) * 260 - 110;
						return <Bag key={k} x={x} y={y} w={330} items={3 + (k % 4)} shirts={1 + (k % 3)} seed={`w${k}`} />;
					})}
				</g>
			</svg>
			<At x={960} y={1000} anchor="c">
				<Tag size={44} at={40}>
					The same choice, everywhere
				</Tag>
			</At>
		</AbsoluteFill>
	);
};

export const Choice: React.FC<{a: string; b: string; at?: number; hover?: 0 | 1 | -1; color?: string; x?: number; y?: number; size?: number}> = ({
	a,
	b,
	at = 0,
	hover = -1,
	color = C.uoInk,
	x = 960,
	y = 880,
	size = 64,
}) => {
	const f = useCurrentFrame() - at;
	const btn = (t: string, i: number) => (
		<div
			style={{
				fontFamily: F.mono,
				fontWeight: 700,
				fontSize: size,
				letterSpacing: '0.08em',
				padding: `${size * 0.25}px ${size * 0.7}px`,
				border: `5px solid ${color}`,
				color: hover === i ? C.bone : color,
				background: hover === i ? color : 'transparent',
				opacity: ip(f, [i * 5, i * 5 + 8], [0, 1]),
				translate: `0 ${ip(f, [i * 5, i * 5 + 12], [20, 0])}px`,
			}}
		>
			{t}
		</div>
	);
	return (
		<At x={x} y={y} anchor="c">
			<div style={{display: 'flex', gap: 60}}>
				{btn(a, 0)}
				{btn(b, 1)}
			</div>
		</At>
	);
};

const KeepOrDiscard: React.FC = () => (
	<AbsoluteFill>
		<svg width={1920} height={1080} style={{position: 'absolute'}}>
			<g transform="translate(560,150) scale(2.4)">
				<Bag x={0} y={0} w={330} items={6} shirts={3} seed="k" />
			</g>
		</svg>
		<Choice a="KEEP" b="DISCARD" />
		<At x={960} y={96} anchor="c">
			<Title text="KEEP IT?" size={120} color={C.uoInk} />
		</At>
	</AbsoluteFill>
);

// ------------------------------------------------------------------ H03 · the promise
export const H03: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.black}}>
			<Cut at={0} to={L(3)} name="three places + title">
				<Triptych />
			</Cut>
			<Cut at={L(3)} name="legend tag">
				<LegendTag />
			</Cut>
		</AbsoluteFill>
	);
};

const Panel: React.FC<{x: number; w: number; at: number; label: string; children: React.ReactNode}> = ({x, w, at, label, children}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: x, top: 0, width: w, height: 1080, overflow: 'hidden', clipPath: `inset(${ip(f, [at, at + 14], [100, 0], inOut)}% 0 0 0)`}}>
			{children}
			<div style={{position: 'absolute', left: 30, top: 40, fontFamily: F.mono, fontWeight: 700, fontSize: 40, color: C.bone, background: 'rgba(12,9,8,0.7)', padding: '6px 14px', letterSpacing: '0.06em'}}>
				{label}
			</div>
		</div>
	);
};

const Triptych: React.FC = () => {
	const f = useCurrentFrame();
	const L = useL();
	const titleAt = L(1);
	const dim = ip(f, [titleAt - 6, titleAt + 6], [0, 0.62]);
	return (
		<AbsoluteFill>
			<Panel x={0} w={636} at={0} label="1997">
				<AbsoluteFill style={{background: '#CDBF97'}} />
				<IsoWorld cx={318} cy={260} scale={0.9} seed="hook" objs={[...WORLD, {i: 5, j: 5, kind: 'sheep'}]} />
			</Panel>
			<Panel x={642} w={636} at={8} label="2005">
				<Photo src={`${IMG}wow_zulgurub_2020_02.jpg`} from={{x: 0.4, y: 0.4, s: 1.02}} to={{x: 0.4, y: 0.4, s: 1.12}} dur={L(3)} />
			</Panel>
			<Panel x={1284} w={636} at={16} label="2014">
				<Photo src={`${IMG}Titanomachy.png`} from={{x: 0.08, y: 0.35, s: 1.0}} to={{x: 0.12, y: 0.35, s: 1.06}} dur={L(3)} />
			</Panel>
			<AbsoluteFill style={{background: C.black, opacity: dim}} />
			<At x={960} y={500} anchor="c" style={{width: 1500}}>
				<Title text="WHEN PLAYERS BECOME THE APOCALYPSE" size={132} at={titleAt} />
			</At>
			<div style={{position: 'absolute', left: 64, bottom: 40, fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: C.bone, opacity: 0.9, letterSpacing: '0.04em'}}>
				SCHEMATIC MODEL · WOW CLASSIC 2020 IMAGE, BLIZZARD · CCP SCREENSHOT
			</div>
		</AbsoluteFill>
	);
};

const LegendTag: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<PaperBg color="#CDBF97" />
			<IsoWorld cx={960} cy={200 - f * 0.2} scale={1.15} seed="hook" objs={[...WORLD, {i: 5, j: 5, kind: 'sheep'}, {i: 6, j: 4, kind: 'sheep', flip: true}]} />
			<At x={1010} y={520}>
				<div style={{rotate: '-3deg'}}>
					<Tag size={44} at={10} color={C.red} bg={C.paper}>
						Legend
					</Tag>
				</div>
			</At>
			<Schematic text="SCHEMATIC MODEL" />
		</AbsoluteFill>
	);
};
