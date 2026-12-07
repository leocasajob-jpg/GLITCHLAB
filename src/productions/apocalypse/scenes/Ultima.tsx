import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {At, C, ChapterMark, Cut, F, Fade, ip, inOut, PaperBg, Print, Schematic, SourceCard, Tag, Title, useL, useSeg, useW} from '../kit';
import {Bag, Chest, Glyph, Grass, IsoObj, IsoWorld, iso, Pool, Rabbit, Sheep, Shirt, Slab, TH, Tree, Wolf, YarnBall} from '../uo';
import {Choice, WORLD} from './Hook';

const IMG = 'productions/apocalypse/img/';
const INK = C.uoInk;
const WARM = '#CDBF97';

const Warm: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill>
		<PaperBg color={WARM} />
		{children}
	</AbsoluteFill>
);

/** shot-relative frame of word w of line i */
const useWS = () => {
	const W = useW();
	return (i: number, w: number, shotStart: number) => W(i, w) - shotStart;
};

// ------------------------------------------------------------------ U01 · a world made of materials
export const U01: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(1)} name="world + chapter">
				<WideWorld />
				<ChapterMark n="01" name="ULTIMA ONLINE" sub="1997 · ORIGIN SYSTEMS" color={INK} at={18} />
				<Schematic text="SCHEMATIC MODEL" color={INK} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="three layers">
				<Layers />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="connections">
				<Layers connect />
			</Cut>
			<Cut at={L(3)} name="beyond your screen">
				<BeyondScreen />
			</Cut>
		</Warm>
	);
};

const WideWorld: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<IsoWorld
			cx={1060 + f * 0.4}
			cy={150}
			scale={ip(f, [0, 200], [0.98, 1.06], inOut)}
			seed="hook"
			objs={[...WORLD, {i: 5, j: 5, kind: 'sheep'}, {i: 6, j: 4, kind: 'sheep', flip: true}, {i: 8, j: 3, kind: 'rabbit'}]}
		/>
	);
};

const Layers: React.FC<{connect?: boolean}> = ({connect}) => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = connect ? s.lines[2].at : s.lines[1].at;
	const lift = connect ? 1 : ip(f, [0, 26], [0, 1], inOut);
	const kinds = ['wood', 'metal', 'cloth', 'food'] as const;
	const at = connect ? [-99, -99, -99, -99] : [WS(1, 4, start), WS(1, 5, start), WS(1, 6, start), WS(1, 7, start)];
	const pos = [
		[-220, -10],
		[-70, 50],
		[90, -40],
		[230, 20],
	];
	const linkP = connect ? ip(f, [6, 40], [0, 1]) : 0;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<Slab y={820} color={'#8A7350'} label="GROUND" lift={0} />
				<Slab y={820} color={'#D9C89C'} label="RESOURCES" lift={lift * 250}>
					{kinds.map((k, i) => (
						<g key={k} transform={`translate(${pos[i][0]},${pos[i][1]})`} opacity={ip(f, [at[i], at[i] + 6], [0, 1])}>
							<g transform={`translate(0,${ip(f, [at[i], at[i] + 10], [-20, 0])}) scale(1.5)`}>
								<Glyph kind={k} />
							</g>
							<text y={78} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={36} fill={INK}>
								{k.toUpperCase()}
							</text>
						</g>
					))}
				</Slab>
				<Slab y={820} color={C.uoGround} label="CREATURES" lift={lift * 500}>
					<g transform="translate(-200,10)">
						<Sheep s={1.1} />
					</g>
					<g transform="translate(-20,-40)">
						<Tree s={0.8} />
					</g>
					<g transform="translate(170,30)">
						<Wolf s={1.0} flip />
					</g>
					<g transform="translate(60,70)">
						<Rabbit s={1.1} />
					</g>
				</Slab>
				{connect
					? [
							[-200, 'GATHER'],
							[0, 'MAKE'],
							[200, 'BEHAVIOUR'],
						].map(([x], i) => (
							<g key={i} opacity={ip(linkP, [i * 0.25, i * 0.25 + 0.3], [0, 1])}>
								<line x1={960 + (x as number)} y1={320} x2={960 + (x as number)} y2={570} stroke={C.red} strokeWidth={6} strokeDasharray="14 10" />
								<circle cx={960 + (x as number)} cy={570} r={10} fill={C.red} />
							</g>
						))
					: null}
			</svg>
			{connect ? (
				<At x={80} y={110}>
					<div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
						{['GATHERING', 'MAKING', 'BEHAVIOUR'].map((t, i) => (
							<Tag key={t} color={C.red} bg={C.paper} size={44} at={6 + i * 10}>
								{t}
							</Tag>
						))}
					</div>
				</At>
			) : null}
			<Schematic text="SCHEMATIC MODEL" color={INK} x={1856} y={64} />
		</AbsoluteFill>
	);
};

const BeyondScreen: React.FC = () => {
	const f = useCurrentFrame();
	const tile = iso(3, 3);
	const z = 1.0;
	const ox = 960 - tile.x * z;
	const oy = 540 - (tile.y + TH / 2) * z;
	const rings = [0, 22, 44].map((d) => ip(f, [18 + d, 100 + d], [0, 1]));
	return (
		<AbsoluteFill>
			<IsoWorld cx={ox} cy={oy} scale={z} seed="hook" objs={WORLD} n={11} />
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{rings.map((r, i) => (
					<ellipse key={i} cx={960} cy={540} rx={r * 1500} ry={r * 750} fill="none" stroke={C.red} strokeWidth={5} opacity={(1 - r) * 0.9} />
				))}
				{/* the player's screen */}
				<rect x={660} y={370} width={600} height={340} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="22 12" />
				<text x={670} y={350} fontFamily={F.mono} fontWeight={700} fontSize={40} fill={INK}>
					YOUR SCREEN
				</text>
			</svg>
			<At x={960} y={960} anchor="c">
				<Tag size={48} color={INK} bg={C.paper} at={30}>
					Consequences beyond the edge
				</Tag>
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ U02 · what the animals needed
const FOOD: IsoObj[] = [
	...WORLD.filter((o) => !(o.i >= 3 && o.i <= 7 && o.j >= 3 && o.j <= 7)),
	{i: 4, j: 4, kind: 'grass', s: 1.4, id: 'g1'},
	{i: 4, j: 5, kind: 'grass', s: 1.4, id: 'g2'},
	{i: 7, j: 7, kind: 'grass', s: 1.4, id: 'g3'},
];
export const U02: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(1)} name="creatures">
				<FoodWeb phase={0} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="food chain">
				<FoodWeb phase={1} />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="remove a food source">
				<FoodWeb phase={2} />
			</Cut>
			<Cut at={L(3)} name="a living system">
				<FoodWeb phase={3} />
			</Cut>
		</Warm>
	);
};

const FoodWeb: React.FC<{phase: number}> = ({phase}) => {
	const f = useCurrentFrame();
	const dead = phase >= 2 ? ip(f, phase === 2 ? [4, 24] : [-1, 0], [0, 1]) : 0;
	const move = phase === 2 ? ip(f, [20, 110], [0, 1], inOut) : phase > 2 ? 1 : 0;
	// rabbits leave the dead patch for (7,7); the wolf follows
	const rab = (i0: number, j0: number) => ({i: i0 + (7 - i0) * move, j: j0 + (6.6 - j0) * move});
	const r1 = rab(4.3, 4.6);
	const r2 = rab(3.6, 5.2);
	const w = {i: 2 + 3.3 * move, j: 7 - 0.6 * move};
	const objs: IsoObj[] = [
		...FOOD.filter((o) => !['g1', 'g2'].includes(o.id ?? '')),
		{i: r1.i, j: r1.j, kind: 'rabbit', id: 'r1', flip: move > 0.1},
		{i: r2.i, j: r2.j, kind: 'rabbit', id: 'r2'},
		{i: w.i, j: w.j, kind: 'wolf', id: 'w'},
	];
	const z = phase === 3 ? ip(f, [0, 160], [1.35, 0.95], inOut) : 1.35;
	const c = iso(5, 5);
	const ox = 960 - c.x * z;
	const oy = 560 - (c.y + TH / 2) * z;
	const P = (i: number, j: number) => {
		const p = iso(i, j);
		return {x: ox + p.x * z, y: oy + (p.y + TH / 2) * z};
	};
	const g = P(4, 4.5);
	const R = P(r1.i, r1.j);
	const Wp = P(w.i, w.j);
	const arrows = phase === 1 ? ip(f, [6, 30], [0, 1]) : phase === 2 ? 1 - ip(f, [0, 10], [0, 1]) : 0;
	return (
		<AbsoluteFill>
			<IsoWorld cx={ox} cy={oy} scale={z} seed="hook" objs={objs}>
				{['g1', 'g2'].map((id, k) => {
					const p = iso(4, 4 + k);
					return (
						<g key={id} transform={`translate(${p.x},${p.y + TH / 2})`}>
							<Grass s={1.4} dead={dead} />
						</g>
					);
				})}
			</IsoWorld>
			<svg width={1920} height={1080} style={{position: 'absolute'}} opacity={arrows}>
				<defs>
					<marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
						<path d="M0,0 L10,5 L0,10 z" fill={C.red} />
					</marker>
				</defs>
				<path d={`M ${g.x} ${g.y - 30} Q ${(g.x + R.x) / 2} ${g.y - 160} ${R.x} ${R.y - 60}`} stroke={C.red} strokeWidth={6} fill="none" markerEnd="url(#ah)" />
				<path d={`M ${R.x} ${R.y - 40} Q ${(R.x + Wp.x) / 2} ${R.y - 200} ${Wp.x + 20} ${Wp.y - 70}`} stroke={C.red} strokeWidth={6} fill="none" markerEnd="url(#ah)" />
			</svg>
			{phase === 1 ? (
				<At x={110} y={110}>
					<div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
						{['GRASS', 'RABBIT', 'PREDATOR'].map((t, k) => (
							<React.Fragment key={t}>
								{k ? <span style={{fontFamily: F.mono, fontWeight: 700, fontSize: 60, color: C.red}}>→</span> : null}
								<Tag size={48} color={C.red} bg={C.paper} at={6 + k * 10}>
									{t}
								</Tag>
							</React.Fragment>
						))}
					</div>
				</At>
			) : null}
			{phase === 2 ? (
				<At x={g.x} y={g.y + 70} anchor="c">
					<Tag size={40} color={C.red} bg={C.paper} at={6}>
						Food source removed
					</Tag>
				</At>
			) : null}
			{phase === 3 ? (
				<At x={960} y={110} anchor="c">
					<Title text="A LIVING SYSTEM" size={120} color={INK} at={70} />
				</At>
			) : null}
			<Schematic text={phase === 0 ? 'SCHEMATIC · EARLY DESIGN, AS KOSTER DESCRIBES IT' : 'SCHEMATIC MODEL'} color={INK} y={phase === 0 ? 64 : 1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ U03 · the famous version
export const U03: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(1)} name="source: Garriott">
				<AbsoluteFill style={{background: '#2B2A1C'}} />
				<At x={960} y={150} anchor="c">
					<Tag size={48} color={C.paper} bg="transparent">
						The famous version
					</Tag>
				</At>
				<SourceCard id="S01" author="Richard Garriott" work="War Stories: Ultima Online (video interview)" outlet="ARS TECHNICA · 2017" y={590} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="build / arrive / harvest">
				<FamousStory />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="one animal -> many bags">
				<OneToMany />
			</Cut>
			<Cut at={L(3)} name="whole explanation?">
				<FreezeQuestion />
			</Cut>
		</Warm>
	);
};

const FamousStory: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[1].at;
	const arrive = WS(1, 11, start); // "gamers arrive"
	const harvest = WS(1, 13, start); // "everything gets harvested"
	const animals: IsoObj[] = [
		{i: 5, j: 5, kind: 'sheep'},
		{i: 6, j: 4, kind: 'sheep', flip: true},
		{i: 4, j: 7, kind: 'sheep'},
		{i: 8, j: 3, kind: 'rabbit'},
		{i: 3, j: 8, kind: 'rabbit'},
		{i: 7, j: 7, kind: 'wolf'},
	];
	const gone = ip(f, [harvest, harvest + 16], [0, 1]);
	const kept = animals.filter((_, k) => random(`h${k}`) > gone);
	const players = ip(f, [arrive, arrive + 20], [0, 1]);
	return (
		<AbsoluteFill>
			<IsoWorld cx={960} cy={170} scale={1.08} seed="hook" objs={[...WORLD, ...kept]}>
				{Array.from({length: 14}, (_, k) => {
					const p = iso(1 + random(`pi${k}`) * 9, 1 + random(`pj${k}`) * 9);
					const o = ip(players, [k / 14, k / 14 + 0.2], [0, 1]);
					return (
						<g key={k} transform={`translate(${p.x},${p.y + TH / 2 - (1 - o) * 60})`} opacity={o}>
							<path d="M 0 0 L -14 -40 A 16 16 0 1 1 14 -40 Z" fill={C.red} stroke={INK} strokeWidth={3} />
						</g>
					);
				})}
			</IsoWorld>
			<At x={64} y={1016} anchor="bl">
				<div style={{display: 'flex', gap: 16}}>
					<Tag size={40} color={INK} bg={C.paper}>
						Build
					</Tag>
					{f >= arrive ? (
						<Tag size={40} color={INK} bg={C.paper} at={arrive}>
							Arrive
						</Tag>
					) : null}
					{f >= harvest ? (
						<Tag size={40} color={C.red} bg={C.paper} at={harvest}>
							Harvest
						</Tag>
					) : null}
				</div>
			</At>
			<Schematic text="THE STORY AS USUALLY TOLD · SCHEMATIC" color={INK} />
		</AbsoluteFill>
	);
};

const OneToMany: React.FC = () => {
	const f = useCurrentFrame();
	const n = Math.min(24, Math.floor(ip(f, [8, 40], [1, 24])));
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{f < 8 ? (
					<g transform="translate(960,620) scale(4)">
						<Sheep />
					</g>
				) : (
					Array.from({length: n}, (_, k) => (
						<Bag key={k} x={110 + (k % 6) * 290} y={90 + Math.floor(k / 6) * 230} w={250} items={6} shirts={2 + (k % 3)} seed={`m${k}`} />
					))
				)}
			</svg>
		</AbsoluteFill>
	);
};

const FreezeQuestion: React.FC = () => (
	<AbsoluteFill>
		<AbsoluteFill style={{filter: 'grayscale(1) contrast(0.9)', opacity: 0.55}}>
			<IsoWorld cx={960} cy={170} scale={1.08} seed="hook" objs={WORLD} />
		</AbsoluteFill>
		<At x={960} y={540} anchor="c">
			<div style={{rotate: '-4deg', border: `10px solid ${C.red}`, padding: '20px 50px', background: 'rgba(227,212,176,0.9)'}}>
				<Title text="WHOLE EXPLANATION?" size={130} color={C.red} at={4} />
			</div>
		</At>
	</AbsoluteFill>
);

// ------------------------------------------------------------------ U04 · the correction (signature 3)
export const U04: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: '#2B2A1C'}}>
			<Cut at={0} to={L(1)} name="source: Koster">
				<SourceCard id="S02" author="Raph Koster" work="Did players destroy the UO ecology?" outlet="RAPHKOSTER.COM · UPDATED 2024" note="ULTIMA ONLINE'S ORIGINAL LEAD DESIGNER" y={540} tilt={1} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="timeline: beta">
				<BetaTimeline />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="two failures">
				<TwoThreads />
			</Cut>
			<Cut at={L(3)} name="one punchline">
				<OnePunchline />
			</Cut>
		</AbsoluteFill>
	);
};

const BetaTimeline: React.FC = () => {
	const f = useCurrentFrame();
	const draw = ip(f, [0, 30], [0, 1], inOut);
	const xs = [380, 960, 1540];
	const names = ['ALPHA', 'BETA', 'RELEASE'];
	const mark = ip(f, [30, 44], [0, 1]);
	return (
		<Warm>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<line x1={260} y1={600} x2={260 + 1400 * draw} y2={600} stroke={INK} strokeWidth={8} />
				{xs.map((x, i) => (
					<g key={i} opacity={ip(draw, [i * 0.4, i * 0.4 + 0.2], [0, 1])}>
						<circle cx={x} cy={600} r={22} fill={i === 1 ? C.red : INK} />
						<text x={x} y={690} textAnchor="middle" fontFamily={F.display} fontSize={84} fill={INK}>
							{names[i]}
						</text>
					</g>
				))}
				<text x={1540} y={760} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={INK} opacity={draw}>
					SEPT 1997
				</text>
				<g opacity={mark} transform={`translate(960, ${480 - (1 - mark) * 30})`}>
					<line x1={0} y1={0} x2={0} y2={96} stroke={C.red} strokeWidth={6} />
				</g>
			</svg>
			<At x={960} y={420} anchor="c">
				<div style={{opacity: mark, textAlign: 'center'}}>
					<Title text="ECOLOGY REMOVED" size={110} color={C.red} at={30} />
				</div>
			</At>
			<At x={960} y={860} anchor="c">
				<Tag size={44} color={INK} bg={C.paper} at={44}>
					Before release · Koster's account
				</Tag>
			</At>
		</Warm>
	);
};

const TwoThreads: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[2].at;
	const split = WS(2, 5, start); // "two failures:"
	const econ = WS(2, 6, start);
	const ai = WS(2, 12, start);
	const p = ip(f, [split, split + 24], [0, 1], inOut);
	return (
		<Warm>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d={`M 120 540 L 600 540 C 800 540 820 ${540 - 230 * p} 1000 ${540 - 230 * p} L 1800 ${540 - 230 * p}`} stroke={INK} strokeWidth={10} fill="none" />
				<path d={`M 600 540 C 800 540 820 ${540 + 230 * p} 1000 ${540 + 230 * p} L 1800 ${540 + 230 * p}`} stroke={C.red} strokeWidth={10} fill="none" opacity={p} />
			</svg>
			<At x={1040} y={540 - 230 * p - 30} anchor="bl">
				{f >= econ ? (
					<div>
						<Title text="RESOURCE POOL" size={100} color={INK} at={econ} align="left" />
						<div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 44, color: INK, opacity: ip(f, [econ + 8, econ + 16], [0, 1])}}>an economy that could trap resources</div>
					</div>
				) : null}
			</At>
			<At x={1040} y={540 + 230 * p + 30}>
				{f >= ai ? (
					<div>
						<Title text="AI COST" size={100} color={C.red} at={ai} align="left" />
						<div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 44, color: INK, opacity: ip(f, [ai + 8, ai + 16], [0, 1])}}>too much processing time</div>
					</div>
				) : null}
			</At>
			<At x={110} y={110}>
				<Tag size={48} color={INK} bg={C.paper}>
					Two different failures
				</Tag>
			</At>
		</Warm>
	);
};

const OnePunchline: React.FC = () => {
	const f = useCurrentFrame();
	const squeeze = ip(f, [6, 34], [0, 1], inOut);
	return (
		<Warm>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d={`M 120 540 L 600 540 C 800 540 820 ${540 - 230 * (1 - squeeze)} 1000 ${540 - 230 * (1 - squeeze)} L 1800 ${540 - 230 * (1 - squeeze)}`} stroke={INK} strokeWidth={10} fill="none" />
				<path d={`M 600 540 C 800 540 820 ${540 + 230 * (1 - squeeze)} 1000 ${540 + 230 * (1 - squeeze)} L 1800 ${540 + 230 * (1 - squeeze)}`} stroke={C.red} strokeWidth={10} fill="none" />
			</svg>
			<At x={960} y={400} anchor="c">
				<div style={{opacity: squeeze}}>
					<Title text="ONE PUNCHLINE" size={120} color={INK} at={20} />
				</div>
			</At>
			<At x={960} y={700} anchor="c">
				<Tag size={44} color={INK} bg={C.paper} at={40}>
					Several problems, compressed
				</Tag>
			</At>
		</Warm>
	);
};

// ------------------------------------------------------------------ U05 · the shirt trap (signature 2)
export const U05: React.FC = () => {
	const L = useL();
	const W = useW();
	return (
		<Warm>
			<Cut at={0} to={W(1, 6)} name="sheep, wool, shirts">
				<MaterialTrack />
			</Cut>
			<Cut at={W(1, 6)} to={L(2)} name="crafting (UO wiki) + chest">
				<CraftAndKeep />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="loop locks">
				<Loop />
			</Cut>
			<Cut at={L(3)} name="pasture vs storage">
				<PastureStorage />
			</Cut>
		</Warm>
	);
};

/** The camera follows one unit of material from the pool to a shirt. */
const MaterialTrack: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[0].at;
	const tSheep = WS(0, 3, start);
	const tWool = WS(0, 4, start);
	const tShirt = WS(1, 4, start); // "clothing"
	const stations = [
		{x: 0, node: <Pool level={0.75} />, label: ''},
		{x: 620, node: <Sheep s={2.4} />, label: 'SHEEP'},
		{x: 1240, node: <YarnBall s={2} />, label: 'WOOL'},
		{x: 1860, node: <Shirt s={2.4} />, label: 'SHIRT'},
	];
	const tok = ip(f, [0, tSheep, tWool, tShirt, tShirt + 20], [0, 620, 1240, 1860, 1860], inOut);
	const cam = 960 - tok;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform={`translate(${cam}, 560)`}>
					<line x1={0} y1={0} x2={1860} y2={0} stroke={INK} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />
					{stations.map((st, i) => (
						<g key={i} transform={`translate(${st.x},${i === 0 ? -20 : 40})`}>
							{st.node}
							{st.label ? (
								<text y={175} textAnchor="middle" fontFamily={F.display} fontSize={80} fill={INK}>
									{st.label}
								</text>
							) : null}
						</g>
					))}
					<g transform={`translate(${tok}, -190)`}>
						<circle r={26} fill={C.uoWarm} stroke={INK} strokeWidth={5} />
						<line x1={0} y1={26} x2={0} y2={120} stroke={C.uoWarm} strokeWidth={4} strokeDasharray="6 6" />
					</g>
				</g>
			</svg>
			<At x={110} y={110}>
				<Tag size={40} color={INK} bg={C.paper}>
					One unit of material
				</Tag>
			</At>
			<Schematic text="SCHEMATIC MODEL" color={INK} x={1856} y={64} />
		</AbsoluteFill>
	);
};

const CraftAndKeep: React.FC = () => {
	const f = useCurrentFrame();
	const WS = useWS();
	const W = useW();
	const start = W(1, 6);
	const held = WS(1, 10, start); // "held onto the results"
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: '#2B2A1C', opacity: f < held ? 1 : 0}} />
			{f < held ? (
				<>
					<Print src={`${IMG}uo_tailor_menu2.jpg`} x={660} y={520} w={900} tilt={-0.8} caption="ULTIMA ONLINE · OFFICIAL WIKI · 2015 UI" />
					<At x={1180} y={560}>
						<Tag size={42} color={C.paper} bg="rgba(43,42,28,0.9)" at={20}>
							Cloth in · shirt out
						</Tag>
					</At>
					<At x={1180} y={650}>
						<Tag size={34} color={C.paper} bg="rgba(43,42,28,0.9)" at={30}>
							Current UI · not the 1997 system
						</Tag>
					</At>
				</>
			) : (
				<Keep at={held} />
			)}
		</AbsoluteFill>
	);
};

const Keep: React.FC<{at: number}> = ({at}) => {
	const f = useCurrentFrame() - at;
	const drop = ip(f, [0, 20], [0, 1], inOut);
	const shut = ip(f, [22, 34], [1, 0], inOut);
	return (
		<svg width={1920} height={1080} style={{position: 'absolute'}}>
			<g transform="translate(960,700) scale(3)">
				<Chest open={shut} />
			</g>
			{[0, 1, 2].map((k) => (
				<g key={k} transform={`translate(${860 + k * 100}, ${200 + drop * 420})`} opacity={1 - ip(f, [18, 24], [0, 1])}>
					<Shirt s={1.3} color={['#D8C8A2', '#B9785A', '#7F8F6A'][k]} />
				</g>
			))}
			<text x={960} y={1000} textAnchor="middle" fontFamily={F.display} fontSize={96} fill={INK} opacity={ip(f, [30, 40], [0, 1])}>
				HELD IN STORAGE
			</text>
		</svg>
	);
};

const LOOP = {pool: [400, 620], sheep: [800, 300], wool: [1200, 300], shirt: [1560, 520], chest: [1180, 830]} as const;
const Loop: React.FC = () => {
	const f = useCurrentFrame();
	const close = ip(f, [40, 70], [0, 1], inOut);
	const level = ip(f, [60, 150], [0.75, 0.15], inOut);
	const P = LOOP;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<defs>
					<marker id="la" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto">
						<path d="M0,0 L10,5 L0,10 z" fill={INK} />
					</marker>
				</defs>
				{[
					['pool', 'sheep'],
					['sheep', 'wool'],
					['wool', 'shirt'],
					['shirt', 'chest'],
				].map(([a, b], i) => {
					const A = P[a as keyof typeof P];
					const B = P[b as keyof typeof P];
					return <line key={i} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * 0.78} y2={A[1] + (B[1] - A[1]) * 0.78} stroke={INK} strokeWidth={6} markerEnd="url(#la)" opacity={ip(f, [i * 5, i * 5 + 10], [0, 1])} />;
				})}
				{/* the way back: chest -> pool, closing */}
				<path d={`M ${P.chest[0] - 160} ${P.chest[1]} Q 700 900 ${P.pool[0] + 60} ${P.pool[1] + 130}`} stroke={C.red} strokeWidth={8} fill="none" strokeDasharray="22 16" opacity={1 - close * 0.75} />
				<g transform={`translate(820, 905)`} opacity={close}>
					<rect x={-34} y={-20} width={68} height={52} rx={6} fill={C.red} />
					<path d="M -20 -20 L -20 -40 A 20 20 0 0 1 20 -40 L 20 -20" stroke={C.red} strokeWidth={10} fill="none" />
				</g>
				<g transform={`translate(${P.pool[0]},${P.pool[1]}) scale(1.1)`}>
					<Pool level={level} />
				</g>
				<g transform={`translate(${P.sheep[0]},${P.sheep[1] + 30}) scale(1.5)`}>
					<Sheep />
				</g>
				<g transform={`translate(${P.wool[0]},${P.wool[1]}) scale(1.3)`}>
					<YarnBall />
				</g>
				<g transform={`translate(${P.shirt[0]},${P.shirt[1]}) scale(1.5)`}>
					<Shirt />
				</g>
				<g transform={`translate(${P.chest[0]},${P.chest[1]}) scale(1.4)`}>
					<Chest />
				</g>
			</svg>
			<At x={1840} y={110} anchor="tr">
				<div style={{opacity: close}}>
					<Title text="RESOURCE LOCKED" size={104} color={C.red} at={44} align="right" />
				</div>
			</At>
			<Schematic text="SCHEMATIC MODEL · NO REAL QUANTITIES" color={INK} />
		</AbsoluteFill>
	);
};

const PastureStorage: React.FC = () => {
	const f = useCurrentFrame();
	const link = ip(f, [20, 50], [0, 1]);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, overflow: 'hidden'}}>
				<IsoWorld cx={480} cy={250} scale={0.82} seed="hook" n={9} objs={WORLD.filter((o) => o.i < 9 && o.j < 9)} />
				<At x={480} y={960} anchor="c">
					<Tag size={44} color={INK} bg={C.paper}>
						Fewer sheep
					</Tag>
				</At>
			</div>
			<div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, background: '#BBA97E'}}>
				<svg width={960} height={1080}>
					<g transform="translate(480,640) scale(3)">
						<Chest open={0.85} />
					</g>
					{[0, 1, 2, 3, 4].map((k) => (
						<g key={k} transform={`translate(${330 + k * 75}, ${520 - (k % 2) * 30})`}>
							<Shirt s={1.1} color={['#D8C8A2', '#B9785A', '#7F8F6A', '#8A8FB0', '#D8C8A2'][k]} />
						</g>
					))}
				</svg>
				<At x={480} y={960} anchor="c">
					<Tag size={44} color={INK} bg={C.paper}>
						Somebody's storage
					</Tag>
				</At>
			</div>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M 560 540 Q 960 380 1300 520" stroke={C.red} strokeWidth={7} fill="none" strokeDasharray="20 14" strokeDashoffset={0} opacity={link} />
			</svg>
			<Schematic text="SCHEMATIC MODEL" color={INK} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ U06 · a reasonable choice
export const U06: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(2)} name="POV: keep or discard">
				<PovBag />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="you cannot see the system">
				<InvisibleSystem />
			</Cut>
			<Cut at={L(3)} to={L(5)} name="you can see your items">
				<PovBag hover />
			</Cut>
			<Cut at={L(5)} name="everyone chooses">
				<EveryoneKeeps />
			</Cut>
		</Warm>
	);
};

const PovBag: React.FC<{hover?: boolean}> = ({hover}) => {
	const f = useCurrentFrame();
	const L = useL();
	const s = useSeg();
	const sensible = L(4) - s.lines[3].at;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform={`translate(${hover ? 420 : 520},120) scale(${hover ? 3.4 : 2.6})`}>
					<Bag x={0} y={0} w={330} items={6} shirts={4} seed="pov" />
				</g>
			</svg>
			{hover ? null : <Choice a="KEEP" b="DISCARD" at={10} />}
			{hover ? <Choice a="KEEP" b="DISCARD" hover={f >= sensible ? 0 : -1} y={960} /> : null}
			<At x={1856} y={64} anchor="tr">
				<Tag size={38} color={INK} bg={C.paper}>
					Hypothetical
				</Tag>
			</At>
		</AbsoluteFill>
	);
};

const InvisibleSystem: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: `blur(${ip(f, [0, 20], [2, 18])}px)`, opacity: ip(f, [0, 20], [0.9, 0.35])}}>
				<Loop />
			</AbsoluteFill>
			<At x={960} y={540} anchor="c">
				<Title text="INVISIBLE TO YOU" size={130} color={INK} at={6} />
			</At>
		</AbsoluteFill>
	);
};

const EveryoneKeeps: React.FC = () => {
	const f = useCurrentFrame();
	const z = ip(f, [0, 60], [1.3, 0.78], inOut);
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform={`translate(960,540) scale(${z})`}>
					{Array.from({length: 26}, (_, k) => {
						const a = (k / 26) * Math.PI * 2 + (k % 2) * 0.12;
						const r = 470 + (k % 2) * 230;
						const x = Math.cos(a) * r * 1.5;
						const y = Math.sin(a) * r * 0.62;
						return (
							<g key={k} transform={`translate(${x - 70},${y - 50})`}>
								<Bag x={0} y={0} w={140} items={3} shirts={2} seed={`e${k}`} />
								<rect x={0} y={112} width={140} height={34} fill={ip(f, [10 + k, 14 + k], [0, 1]) > 0.5 ? INK : 'transparent'} stroke={INK} strokeWidth={3} />
								<text x={70} y={138} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={24} fill={ip(f, [10 + k, 14 + k], [0, 1]) > 0.5 ? C.paper : INK}>
									KEEP
								</text>
							</g>
						);
					})}
					<g transform="scale(1.6)">
						<Pool level={ip(f, [20, 90], [0.45, 0.04], inOut)} />
					</g>
				</g>
			</svg>
			<At x={960} y={1010} anchor="c">
				<Tag size={44} color={INK} bg={C.paper} at={50}>
					No one has to intend it
				</Tag>
			</At>
			<Schematic text="SCHEMATIC MODEL · NO REAL QUANTITIES" color={INK} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ U07 · the world goes to sleep
export const U07: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(1)} name="pathfinding cost">
				<Pathfinding />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="AI sleep">
				<Sleepy />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="the boundary">
				<Sleepy wide />
			</Cut>
			<Cut at={L(3)} name="three causes">
				<ThreeCauses />
			</Cut>
		</Warm>
	);
};

const ANIMALS: IsoObj[] = [
	{i: 5, j: 5, kind: 'sheep'},
	{i: 6, j: 3, kind: 'sheep', flip: true},
	{i: 9, j: 2, kind: 'sheep'},
	{i: 2, j: 9, kind: 'rabbit'},
	{i: 1, j: 4, kind: 'rabbit', flip: true},
	{i: 9, j: 8, kind: 'wolf'},
	{i: 3, j: 1, kind: 'wolf', flip: true},
];

const Pathfinding: React.FC = () => {
	const f = useCurrentFrame();
	const z = 1.2;
	const c = iso(5, 5);
	const ox = 960 - c.x * z;
	const oy = 540 - (c.y + TH / 2) * z;
	const w = iso(9, 8);
	const paths = Array.from({length: 14}, (_, k) => {
		const ti = Math.floor(random(`pf${k}`) * 11);
		const tj = Math.floor(random(`pg${k}`) * 11);
		return iso(ti, tj);
	});
	return (
		<AbsoluteFill>
			<IsoWorld cx={ox} cy={oy} scale={z} seed="hook" objs={[...WORLD.filter((o) => o.kind === 'tree'), ...ANIMALS]}>
				{paths.map((p, k) => {
					const o = ip(f, [k * 4, k * 4 + 10], [0, 1]);
					return <line key={k} x1={w.x} y1={w.y + TH / 2} x2={p.x} y2={p.y + TH / 2} stroke={C.red} strokeWidth={4} strokeDasharray="10 8" opacity={o * 0.8} />;
				})}
			</IsoWorld>
			<At x={110} y={110}>
				<Tag size={48} color={C.red} bg={C.paper}>
					AI cost: searching, pathfinding
				</Tag>
			</At>
			<Schematic text="SCHEMATIC MODEL" color={INK} x={1856} y={1000} />
		</AbsoluteFill>
	);
};

const Sleepy: React.FC<{wide?: boolean}> = ({wide}) => {
	const f = useCurrentFrame();
	const sleep = wide ? 1 : ip(f, [4, 30], [0, 1]);
	const z = wide ? ip(f, [0, 70], [1.2, 0.78], inOut) : 1.2;
	const c = iso(5, 5);
	const ox = 960 - c.x * z;
	const oy = 540 - (c.y + TH / 2) * z;
	const ring = wide ? ip(f, [20, 50], [0, 1]) : 0;
	const sp = iso(9, 2);
	return (
		<AbsoluteFill>
			<IsoWorld cx={ox} cy={oy} scale={z} seed="hook" objs={[...WORLD.filter((o) => o.kind === 'tree'), ...ANIMALS]} sleep={sleep} awake={2.6}>
				<g transform={`translate(${c.x},${c.y + TH / 2})`}>
					<path d="M 0 0 L -18 -52 A 20 20 0 1 1 18 -52 Z" fill={C.red} stroke={INK} strokeWidth={3} />
					<ellipse cx={0} cy={0} rx={2.6 * 132 * 0.72} ry={2.6 * 66 * 0.72} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="16 10" opacity={ring} />
				</g>
				{!wide ? (
					<g transform={`translate(${sp.x + 40},${sp.y - 30})`} opacity={sleep}>
						<text fontFamily={F.display} fontSize={60} fill={C.bone} stroke={INK} strokeWidth={2}>
							Z z
						</text>
					</g>
				) : null}
			</IsoWorld>
			{!wide ? (
				<At x={1856} y={110} anchor="tr">
					<Title text="AI SLEEP" size={120} color={INK} at={14} align="right" />
				</At>
			) : (
				<>
					<At x={960} y={1000} anchor="c">
						<Tag size={44} color={C.red} bg={C.paper} at={40}>
							Simulated only near players
						</Tag>
					</At>
				</>
			)}
			<At x={110} y={110}>
				<Tag size={40} color={INK} bg={C.paper}>
					Player
				</Tag>
			</At>
			<Schematic text="SCHEMATIC · SIMULATION STATE" color={INK} x={1856} y={wide ? 64 : 1000} />
		</AbsoluteFill>
	);
};

const ThreeCauses: React.FC = () => {
	const L = useL();
	const s = useSeg();
	const W = useW();
	const base = s.lines[3].at;
	const t = [W(3, 0) - base, W(3, 1) - base, W(3, 4) - base];
	void L;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: 0.35}}>
				<IsoWorld cx={960} cy={170} scale={1.08} seed="hook" objs={WORLD} />
			</AbsoluteFill>
			<At x={960} y={540} anchor="c">
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
					{['PLAYERS', 'RESOURCE RULES', 'TECHNICAL COMPROMISES'].map((x, i) => (
						<Tag key={x} size={64} color={INK} bg={C.paper} at={Math.max(0, t[i])}>
							{x}
						</Tag>
					))}
				</div>
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ U08 · the first verdict
export const U08: React.FC = () => {
	const L = useL();
	return (
		<Warm>
			<Cut at={0} to={L(3)} name="verdict board">
				<Verdict />
			</Cut>
			<Cut at={L(3)} name="circle -> status">
				<CircleToStatus />
			</Cut>
		</Warm>
	);
};

const Verdict: React.FC = () => {
	const f = useCurrentFrame();
	const L = useL();
	const base = 0;
	const tP = L(1) - L(0) + base;
	const tR = L(2) - L(0);
	const card = (label: string, at: number, x: number, red?: boolean) => (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: 380,
				width: 480,
				height: 320,
				background: C.paper,
				border: `8px solid ${red ? C.red : INK}`,
				display: 'grid',
				placeItems: 'center',
				translate: `0 ${ip(f, [at, at + 14], [40, 0])}px`,
				opacity: ip(f, [at, at + 8], [0, 1]),
				boxShadow: '0 30px 60px rgba(0,0,0,0.25)',
			}}
		>
			<div style={{fontFamily: F.display, fontSize: 104, color: red ? C.red : INK}}>{label}</div>
		</div>
	);
	return (
		<AbsoluteFill>
			<At x={960} y={200} anchor="c">
				<Tag size={48} color={INK} bg="transparent">
					First verdict
				</Tag>
			</At>
			{card('PLAYERS', Math.max(0, tP - 30), 160)}
			{card('RULES', tR, 720, true)}
			{card('LIMITS', tR + 8, 1280, true)}
			<div style={{position: 'absolute', left: 640, top: 500, fontFamily: F.display, fontSize: 100, color: INK, opacity: ip(f, [tR, tR + 8], [0, 1])}}>+</div>
			<div style={{position: 'absolute', left: 1200, top: 500, fontFamily: F.display, fontSize: 100, color: INK, opacity: ip(f, [tR + 8, tR + 16], [0, 1])}}>+</div>
		</AbsoluteFill>
	);
};

/** Shape match: the round pool lid becomes a round status marker, then the frame goes to Warcraft red. */
const CircleToStatus: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const end = s.dur - s.lines[3].at;
	const m = ip(f, [end - 60, end - 20], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: C.wowNight, opacity: m}} />
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform="translate(960,540)">
					<g opacity={1 - m} transform="scale(2)">
						<Pool level={0.1} label="" />
					</g>
					<g opacity={m}>
						<rect x={-120} y={-120} width={240} height={240} rx={18} fill="#2A0E0E" stroke={C.red} strokeWidth={12} />
						<path d="M 0 -78 C 34 -20 62 6 62 34 A 62 62 0 0 1 -62 34 C -62 6 -34 -20 0 -78 Z" fill={C.red} />
					</g>
				</g>
			</svg>
			<Fade at={0} out={end - 50}>
				<At x={960} y={900} anchor="c">
					<Tag size={48} color={INK} bg={C.paper} at={20}>
						Next: a software mistake
					</Tag>
				</At>
			</Fade>
		</AbsoluteFill>
	);
};
