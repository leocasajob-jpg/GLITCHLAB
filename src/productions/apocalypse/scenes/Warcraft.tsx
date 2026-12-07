import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {At, C, ChapterMark, Credit, Cut, F, Fade, ip, inOut, Photo, Schematic, SourceCard, Starfield, Tag, Title, useL, useSeg, useW} from '../kit';
import {CITY, CityPlan, node, Person, Pet, roadPoint, Status} from '../wow';
import {Choice} from './Hook';

const IMG = 'productions/apocalypse/img/';
const STONE = '#2A2C24';

/** shot-relative frame of word w of line i, for a shot that starts at `start` (scene frames) */
const useWS = () => {
	const W = useW();
	return (i: number, w: number, start: number) => W(i, w) - start;
};

const Classic: React.FC = () => <Credit>World of Warcraft Classic · 2020 image · Blizzard</Credit>;

// ------------------------------------------------------------------ W01 · the effect leaves the encounter
export const W01: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.wowNight}}>
			<Cut at={0} to={L(1)} name="Zul'Gurub (Classic 2020)">
				<Photo src={`${IMG}wow_zulgurub_2020_01.jpg`} from={{x: 0.5, y: 0.5, s: 1.0}} to={{x: 0.42, y: 0.55, s: 1.14}} dur={L(1)} filter="brightness(0.85)" />
				<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(12,9,8,0.75), transparent 55%)'}} />
				<ChapterMark n="02" name="WORLD OF WARCRAFT" sub="2005 · ZUL'GURUB RAID" at={20} />
				<Classic />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="Hakkar + status">
				<Hakkar />
			</Cut>
			<Cut at={L(2)} name="DISMISS -> TRAVEL -> SUMMON">
				<PetDemo />
			</Cut>
		</AbsoluteFill>
	);
};

const Hakkar: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[1].at;
	const cb = WS(1, 8, start); // "Corrupted Blood"
	const near = WS(1, 13, start);
	const iso = ip(f, [cb, cb + 12], [0, 1]);
	return (
		<AbsoluteFill>
			<Photo src={`${IMG}wow_zulgurub_2020_02.jpg`} from={{x: 0.4, y: 0.35, s: 1.05}} to={{x: 0.38, y: 0.3, s: 1.25}} dur={s.lines[1].dur} filter={`brightness(${1 - iso * 0.6}) saturate(${1 - iso * 0.5})`} />
			<Classic />
			<svg width={1920} height={1080} style={{position: 'absolute', opacity: iso}}>
				<g transform="translate(1460,420) scale(2.6)">
					<Status glow={ip(f, [cb, cb + 20, cb + 40], [0, 1, 0.3])} />
				</g>
				{[0, 1, 2].map((k) => {
					const hit = ip(f, [near + k * 6, near + k * 6 + 6], [0, 1]);
					return <Person key={k} x={1280 + k * 180} y={820} s={1.6} hit={hit} />;
				})}
				{[0, 1].map((k) => {
					const p = ip(f, [near + k * 6, near + k * 6 + 8], [0, 1]);
					return <line key={k} x1={1310 + k * 180} y1={750} x2={1310 + k * 180 + 120 * p} y2={750} stroke={C.red} strokeWidth={5} strokeDasharray="10 8" />;
				})}
			</svg>
			<At x={1460} y={640} anchor="c">
				<div style={{opacity: iso}}>
					<Tag size={52} color={C.red} bg="rgba(12,9,8,0.8)" at={cb}>
						Corrupted Blood
					</Tag>
				</div>
			</At>
			<At x={1460} y={960} anchor="c">
				<div style={{opacity: ip(f, [near, near + 8], [0, 1])}}>
					<Tag size={38} at={near}>
						Spreads to characters nearby
					</Tag>
				</div>
			</At>
		</AbsoluteFill>
	);
};

/** Signature 4: the status rides into the pet's storage on DISMISS, crosses the journey, returns on SUMMON. */
const ST = [380, 960, 1540];
export const PetMechanism: React.FC<{d: number; t: number; u: number; spread: number; blocked?: number; labels?: number}> = ({d, t, u, spread, blocked = 0, labels = 1}) => {
	const f = useCurrentFrame();
	const drawerY = 800;
	// pet position
	const x = ST[0] + (ST[2] - ST[0]) * t;
	const y = 480 + (drawerY - 480) * d - (drawerY - 480) * u;
	const s = 1.3 - 0.55 * d + 0.55 * u;
	const statusOn = 1 - blocked;
	return (
		<AbsoluteFill style={{background: STONE}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{/* stations */}
				{['DISMISS', 'TRAVEL', 'SUMMON'].map((n, i) => {
					const on = [d > 0.05, t > 0.05, u > 0.05][i];
					return (
						<text key={n} x={ST[i]} y={300} textAnchor="middle" fontFamily={F.display} fontSize={96} fill={on ? C.bone : 'rgba(242,235,216,0.28)'} opacity={labels}>
							{n}
						</text>
					);
				})}
				<line x1={ST[0] + 160} y1={270} x2={ST[1] - 200} y2={270} stroke="rgba(242,235,216,0.3)" strokeWidth={4} />
				<line x1={ST[1] + 200} y1={270} x2={ST[2] - 170} y2={270} stroke="rgba(242,235,216,0.3)" strokeWidth={4} />
				{/* storage drawer */}
				<rect x={200} y={drawerY - 90} width={1520} height={180} rx={12} fill="rgba(0,0,0,0.35)" stroke={C.wowStone} strokeWidth={5} />
				<text x={220} y={drawerY + 140} fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.wowStone} letterSpacing="0.06em">
					PET STORAGE · WHILE DISMISSED
				</text>
				<line x1={ST[0]} y1={drawerY} x2={ST[2]} y2={drawerY} stroke={C.wowStone} strokeWidth={4} strokeDasharray="14 12" />
				{blocked > 0 ? (
					<g transform={`translate(${ST[0] + 110}, ${drawerY - 150})`} opacity={blocked}>
						<circle r={46} fill="none" stroke={C.red} strokeWidth={8} />
						<line x1={-32} y1={32} x2={32} y2={-32} stroke={C.red} strokeWidth={8} />
					</g>
				) : null}
				{/* spread at the destination */}
				{[0, 1, 2, 3].map((k) => {
					const hit = ip(spread, [k * 0.18, k * 0.18 + 0.3], [0, 1]);
					return <Person key={k} x={ST[2] - 260 + k * 170 + (k > 1 ? 40 : 0)} y={600 + (k % 2) * 40} s={1.3} hit={hit} />;
				})}
				{spread > 0 ? <circle cx={ST[2]} cy={480} r={90 + spread * 260} fill="none" stroke={C.red} strokeWidth={5} opacity={(1 - spread) * 0.8} /> : null}
				<g transform={`translate(${x},${y}) scale(${s})`}>
					<Pet status={statusOn} />
				</g>
				{/* the status keeps glowing inside storage */}
				{d > 0.5 && u < 0.5 && statusOn > 0 ? <circle cx={x + 58 * s} cy={y - 58 * s} r={44 + Math.sin(f / 5) * 4} fill="none" stroke={C.red} strokeWidth={4} opacity={0.8} /> : null}
				{blocked > 0 ? (
					<g transform={`translate(${ST[0] + 110}, ${drawerY - 150})`} opacity={blocked}>
						<Status s={0.75} />
					</g>
				) : null}
			</svg>
			<Schematic text="MECHANISM DEMONSTRATION · SCHEMATIC" />
		</AbsoluteFill>
	);
};

const PetDemo: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[2].at;
	const dis = WS(2, 14, start); // "dismissed"
	const sum = WS(3, 0, start); // "Summon"
	const inf = WS(3, 6, start); // "infection"
	return (
		<PetMechanism
			d={ip(f, [dis - 12, dis + 10], [0, 1], inOut)}
			t={ip(f, [dis + 10, sum], [0, 1], inOut)}
			u={ip(f, [sum, sum + 16], [0, 1], inOut)}
			spread={ip(f, [inf, inf + 40], [0, 1])}
		/>
	);
};

// ------------------------------------------------------------------ W02 · the normal journey
export const W02: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.wowNight}}>
			<Cut at={0} to={L(1)} name="raid (Classic 2020)">
				<Photo src={`${IMG}wow_zulgurub_2020_03.jpg`} from={{x: 0.5, y: 0.5, s: 1.02}} to={{x: 0.6, y: 0.5, s: 1.12}} dur={L(1)} />
				<Classic />
			</Cut>
			<Cut at={L(1)} to={L(3)} name="journey">
				<Journey />
			</Cut>
			<Cut at={L(3)} to={L(4)} name="summon, slow">
				<SlowSummon />
			</Cut>
			<Cut at={L(4)} name="boundary failed">
				<Boundary />
			</Cut>
		</AbsoluteFill>
	);
};

const Journey: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[1].at;
	const leave = WS(2, 1, start);
	const city = WS(2, 8, start);
	const p = ip(f, [leave, city + 10], [0, 1], inOut);
	const xs = [300, 960, 1620];
	const px = xs[0] + (xs[2] - xs[0]) * p;
	return (
		<AbsoluteFill style={{background: STONE}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<path d="M 300 600 C 600 460 760 760 960 600 S 1400 460 1620 600" stroke={C.wowStone} strokeWidth={26} fill="none" strokeLinecap="round" />
				{[
					['RAID', 'FIGHT ENDS'],
					['ROAD', 'TRAVEL'],
					['CITY', 'TRADE · MEET'],
				].map(([n, sub], i) => (
					<g key={n} transform={`translate(${xs[i]},600)`}>
						<circle r={60} fill={i === 0 ? '#3A1B18' : i === 2 ? C.wowStone2 : C.wowNight} stroke={C.bone} strokeWidth={6} />
						<text y={-110} textAnchor="middle" fontFamily={F.display} fontSize={90} fill={C.bone}>
							{n}
						</text>
						<text y={150} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.wowStone}>
							{sub}
						</text>
					</g>
				))}
				<g transform={`translate(${px}, ${600 - 80})`}>
					<Person x={0} y={0} s={1.4} />
					{/* the dismissed pet travels as a stored badge, status included */}
					<g transform="translate(80,40) scale(0.45)">
						<rect x={-80} y={-80} width={160} height={160} rx={14} fill="rgba(0,0,0,0.5)" stroke={C.wowStone} strokeWidth={6} />
						<Pet s={0.9} />
					</g>
				</g>
			</svg>
			<At x={110} y={110}>
				<Tag size={44}>Back to town</Tag>
			</At>
			<Schematic text="DEMONSTRATION · NOT A MAP" x={1856} y={1016} />
		</AbsoluteFill>
	);
};

const SlowSummon: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const len = s.lines[4].at - s.lines[3].at;
	const u = ip(f, [4, len - 6], [0, 1], inOut);
	return (
		<AbsoluteFill style={{background: C.wowStone2}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<ellipse cx={960} cy={820} rx={360 * u} ry={70 * u} fill="none" stroke={C.bone} strokeWidth={6} opacity={0.6} />
				<g transform={`translate(960, ${700 - u * 220}) scale(${1.6 + u * 1.2})`} opacity={ip(u, [0, 0.3], [0, 1])}>
					<Pet />
				</g>
			</svg>
			<At x={110} y={110}>
				<Title text="SUMMON" size={120} align="left" />
			</At>
			<Schematic text="DEMONSTRATION" x={1856} y={1016} />
		</AbsoluteFill>
	);
};

const Boundary: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[4].at;
	const fail = WS(5, 6, start); // "has failed"
	const others = WS(5, 17, start); // "other people start falling"
	const brk = ip(f, [fail, fail + 14], [0, 1]);
	return (
		<AbsoluteFill style={{background: STONE}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<rect x={160} y={260} width={620} height={520} fill="rgba(58,27,24,0.6)" stroke={C.bone} strokeWidth={8} strokeDasharray={`${560 - brk * 420} ${brk * 420 + 1}`} />
				<text x={470} y={240} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.bone}>
					RAID BOUNDARY
				</text>
				<g transform={`translate(${ip(brk, [0, 1], [470, 1180])}, 520) scale(1.3)`}>
					<Pet />
				</g>
				{[0, 1, 2, 3, 4].map((k) => {
					const hit = ip(f, [others + k * 5, others + k * 5 + 6], [0, 1]);
					return <Person key={k} x={1000 + k * 170} y={820 - (k % 2) * 50} s={1.4} hit={hit} down={ip(f, [others + 20 + k * 6, others + 34 + k * 6], [0, 1]) * (k % 2)} />;
				})}
			</svg>
			<At x={1856} y={110} anchor="tr">
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16}}>
					<Tag size={44} at={0}>
						End fight · travel · summon
					</Tag>
					<Tag size={44} at={14}>
						Ordinary play
					</Tag>
				</div>
			</At>
			<Schematic text="DEMONSTRATION" y={1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W03 · the city becomes the encounter
export const W03: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.wowNight}}>
			<Cut at={0} to={L(1)} name="city lights up">
				<CitySpread />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="low-level characters">
				<Crowd />
			</Cut>
			<Cut at={L(2)} to={L(4)} name="avoid / carry">
				<Flows />
			</Cut>
			<Cut at={L(4)} name="source: developers">
				<AbsoluteFill style={{background: STONE}} />
				<SourceCard id="S05" author="Blizzard developers" work="How Blizzard coped with World of Warcraft's blood plague (retrospective interview)" outlet="PC GAMER · 2019" y={470} />
				<At x={960} y={900} anchor="c">
					<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
						<Title text="ACCIDENT" size={100} at={20} />
						<span style={{fontFamily: F.mono, fontWeight: 700, fontSize: 90, color: C.red}}>→</span>
						<Title text="CHOICE" size={100} color={C.red} at={26} />
					</div>
				</At>
			</Cut>
		</AbsoluteFill>
	);
};

const ORDER = ['flight', 'auction', 'bank', 'npc', 'inn', 'gate'];
const CitySpread: React.FC = () => {
	const f = useCurrentFrame();
	const lit: Record<string, number> = {};
	ORDER.forEach((id, k) => (lit[id] = ip(f, [20 + k * 16, 34 + k * 16], [0, 1])));
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{scale: String(ip(f, [0, 150], [1.08, 1.0], inOut))}}>
				<CityPlan lit={lit} />
			</AbsoluteFill>
			<Schematic text="RECONSTRUCTION · SCHEMATIC CITY · NOT A MAP" y={1016} />
		</AbsoluteFill>
	);
};

const Crowd: React.FC = () => {
	const f = useCurrentFrame();
	const people = Array.from({length: 18}, (_, k) => ({
		x: 360 + (k % 6) * 240 + (random(`cx${k}`) - 0.5) * 80,
		y: 440 + Math.floor(k / 6) * 190 + (random(`cy${k}`) - 0.5) * 50,
		low: random(`low${k}`) > 0.55,
	}));
	return (
		<AbsoluteFill style={{background: C.wowStone2}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<circle cx={960} cy={640} r={620} fill={C.wowStone} opacity={0.35} />
				{people.map((p, k) => {
					const hit = ip(f, [6 + k * 2, 12 + k * 2], [0, 1]);
					const down = p.low ? ip(f, [26 + k * 3, 40 + k * 3], [0, 1]) : 0;
					return <Person key={k} x={p.x} y={p.y} s={1.5} hit={hit} down={down} />;
				})}
			</svg>
			<At x={110} y={110}>
				<Tag size={44} color={C.red}>
					Low-level characters
				</Tag>
			</At>
			<Schematic text="RECONSTRUCTION" x={1856} y={1016} />
		</AbsoluteFill>
	);
};

const Flows: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[2].at;
	const carry = WS(3, 0, start);
	const lit: Record<string, number> = {auction: 1, bank: 1};
	const away = ip(f, [6, 70], [0, 1], inOut);
	const toward = ip(f, [carry + 4, carry + 70], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<CityPlan lit={lit} dim={0.35} />
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{/* away from the crowds */}
				{[0, 1, 2, 3, 4].map((k) => {
					const a = -2.4 + k * 0.5;
					const r = 120 + away * 520;
					const A = node('auction');
					return <Person key={`a${k}`} x={A.x + Math.cos(a) * r} y={A.y + Math.sin(a) * r * 0.7} s={1.2} />;
				})}
				{/* toward new crowds */}
				{f >= carry
					? (
							[
								['gate', 'npc'],
								['auction', 'inn'],
								['auction', 'flight'],
							] as const
						).map(([a, b], k) => {
							const p = roadPoint(a, b, toward);
							return <Person key={`c${k}`} x={p.x} y={p.y} s={1.3} hit={1} ring={C.red} />;
						})
					: null}
				{f >= carry
					? (['inn', 'flight', 'npc'] as const).map((id) => {
							const n = node(id);
							return (
								<g key={id} opacity={ip(f, [carry, carry + 10], [0, 1])}>
									{[0, 1, 2].map((k) => (
										<Person key={k} x={n.x - 50 + k * 50} y={n.y + 70} s={0.9} />
									))}
								</g>
							);
						})
					: null}
			</svg>
			<At x={110} y={110}>
				<div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
					<Tag size={44}>Avoid the cities</Tag>
					{f >= carry ? (
						<Tag size={44} color={C.red} at={carry}>
							Carry it into crowds
						</Tag>
					) : null}
				</div>
			</At>
			<Schematic text="RECONSTRUCTION · SCHEMATIC CITY" y={1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W04 / W05 · trying to help (signature 5)
type HealProps = {zoom: number; heal: number; net: number; travel?: number; choice?: boolean};
const GROUPS = [
	{x: 960, y: 600},
	{x: 260, y: 300},
	{x: 1700, y: 260},
	{x: 1640, y: 900},
	{x: 330, y: 900},
];
export const HealScene: React.FC<HealProps> = ({zoom, heal, net, travel = 0}) => {
	const f = useCurrentFrame();
	const healer = {x: 800 + (GROUPS[2].x - 800 - 60) * travel, y: 620 + (GROUPS[2].y - 620 + 40) * travel};
	return (
		<AbsoluteFill style={{background: C.wowStone2}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<g transform={`translate(960,600) scale(${zoom}) translate(-960,-600)`}>
					{/* possible connections: dashed, never data */}
					{GROUPS.slice(1).map((g, k) => (
						<path
							key={k}
							d={`M 960 600 Q ${(960 + g.x) / 2 + 120} ${(600 + g.y) / 2 - 140} ${g.x} ${g.y}`}
							stroke={C.red}
							strokeWidth={6 / zoom}
							strokeDasharray={`${18 / zoom} ${16 / zoom}`}
							fill="none"
							opacity={ip(net, [k * 0.2, k * 0.2 + 0.3], [0, 0.85])}
						/>
					))}
					{GROUPS.slice(1).map((g, k) => (
						<g key={k} opacity={0.35 + 0.65 * ip(net, [k * 0.2, k * 0.2 + 0.3], [0, 1])}>
							{[0, 1, 2].map((j) => (
								<Person key={j} x={g.x - 80 + j * 80} y={g.y + (j % 2) * 30} s={1.3} hit={ip(net, [0.6 + k * 0.08, 0.8 + k * 0.08], [0, 0.6])} />
							))}
						</g>
					))}
					{/* the patient */}
					<Person x={1120} y={640} s={2.2} hit={1} down={0} />
					{/* heal beam */}
					<path d={`M ${healer.x + 30} ${healer.y - 90} Q 980 ${460 - Math.sin(f / 6) * 20} 1100 560`} stroke={C.heal} strokeWidth={8} fill="none" opacity={heal * (1 - travel)} strokeDasharray="4 14" strokeLinecap="round" />
					<circle cx={1120} cy={570} r={70 + Math.sin(f / 5) * 6} fill="none" stroke={C.heal} strokeWidth={6} opacity={heal * 0.9} />
					<Person x={healer.x} y={healer.y} s={2.2} ring={C.heal} color={C.heal} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

export const W04: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill>
			<Cut at={0} to={L(1)} name="close: a heal">
				<HealClose />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="source: Lofgren & Fefferman">
				<AbsoluteFill style={{background: STONE}} />
				<SourceCard
					id="S06"
					author="Lofgren & Fefferman"
					work="The untapped potential of virtual game worlds to shed light on real world epidemics"
					outlet="LANCET INFECT. DIS. · 2007"
					note="PUBMED 17714675"
					y={540}
					tilt={0.8}
				/>
			</Cut>
			<Cut at={L(2)} name="wider: possible effect">
				<HealWide />
			</Cut>
		</AbsoluteFill>
	);
};

const HealClose: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<HealScene zoom={1.5} heal={ip(f, [10, 24], [0, 1])} net={0} />
			<At x={110} y={110}>
				<Title text="TRYING TO HELP" size={110} align="left" at={8} />
			</At>
			<Schematic text="DEMONSTRATION" x={1856} y={1016} />
		</AbsoluteFill>
	);
};

const HealWide: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[2].at;
	const moving = WS(2, 12, start); // "moving between groups"
	const verdict = s.lines[3].at - start;
	return (
		<AbsoluteFill>
			<HealScene zoom={ip(f, [0, 60], [1.5, 0.85], inOut)} heal={1} net={ip(f, [moving - 20, moving + 50], [0, 1])} travel={ip(f, [moving, moving + 50], [0, 0.55], inOut)} />
			<At x={960} y={110} anchor="c">
				<Tag size={60} color={C.red} at={20}>
					Possible effect
				</Tag>
			</At>
			<At x={960} y={1000} anchor="c">
				<div style={{opacity: ip(f, [verdict, verdict + 8], [0, 1])}}>
					<Tag size={42} at={verdict}>
						Discussed by the authors · not measured
					</Tag>
				</div>
			</At>
			<Schematic text="SCHEMATIC · NOT DATA" y={1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W05 · one action, several consequences
export const W05: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill>
			<Cut at={0} to={L(1)} name="help or leave">
				<HelpLeave />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="one obvious result">
				<HealScene zoom={1.5} heal={1} net={0} />
				<At x={110} y={110}>
					<Tag size={48} color={C.heal}>
						One obvious result
					</Tag>
				</At>
			</Cut>
			<Cut at={L(2)} name="several consequences">
				<Several />
			</Cut>
		</AbsoluteFill>
	);
};

const HelpLeave: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: C.wowStone2}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<Person x={960} y={620} s={3} hit={1} down={ip(f, [0, 30], [0.2, 0.35])} />
			</svg>
			<At x={960} y={130} anchor="c">
				<Title text="WHAT WOULD YOU DO?" size={110} at={6} />
			</At>
			<Choice a="HELP" b="LEAVE" color={C.bone} at={20} y={900} />
			<Schematic text="HYPOTHETICAL" y={1016} />
		</AbsoluteFill>
	);
};

const Several: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const never = s.lines[3].at - s.lines[2].at;
	return (
		<AbsoluteFill>
			<HealScene zoom={ip(f, [0, 70], [1.5, 0.8], inOut)} heal={1} net={ip(f, [30, 120], [0, 1])} travel={ip(f, [40, 120], [0, 0.4], inOut)} />
			<At x={960} y={110} anchor="c">
				<Tag size={52} color={C.red} at={30}>
					Possible consequences
				</Tag>
			</At>
			<At x={960} y={1000} anchor="c">
				<div style={{opacity: ip(f, [never, never + 8], [0, 1])}}>
					<Tag size={42} at={never}>
						People you never meet
					</Tag>
				</div>
			</At>
			<Schematic text="SCHEMATIC · NOT DATA" y={1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W06 · the persistent carrier
export const W06: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.wowNight}}>
			<Cut at={0} to={L(1)} name="NPC stays lit">
				<NpcCarrier />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="a traveller returns">
				<Returning />
			</Cut>
			<Cut at={L(2)} name="the connections">
				<Connections />
			</Cut>
		</AbsoluteFill>
	);
};

const NpcCarrier: React.FC = () => {
	const f = useCurrentFrame();
	const fade = ip(f, [10, 60], [1, 0]);
	const lit: Record<string, number> = {npc: 1, auction: fade, bank: fade, inn: fade, flight: fade};
	return (
		<AbsoluteFill>
			<CityPlan lit={lit} />
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{[0, 1, 2, 3].map((k) => {
					const p = roadPoint('gate', 'npc', 1 - ip(f, [10 + k * 6, 80 + k * 6], [0, 1], inOut));
					return <Person key={k} x={p.x + k * 20} y={p.y - 10} s={1.1} />;
				})}
			</svg>
			<At x={node('npc').x} y={node('npc').y + 70}>
				<Tag size={44} color={C.red} at={30}>
					NPC · stays affected
				</Tag>
			</At>
			<Schematic text="SCHEMATIC CITY · NOT A MAP" y={1016} />
		</AbsoluteFill>
	);
};

const Returning: React.FC = () => {
	const f = useCurrentFrame();
	const t = ip(f, [6, 70], [0, 1], inOut);
	const p = roadPoint('gate', 'npc', t);
	const re = ip(f, [70, 90], [0, 1]);
	const lit: Record<string, number> = {npc: 1, gate: re, bank: ip(f, [90, 110], [0, 1])};
	return (
		<AbsoluteFill>
			<CityPlan lit={lit} />
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<Person x={p.x} y={p.y - 10} s={1.4} hit={re} />
			</svg>
			<At x={110} y={110}>
				<Tag size={44}>A player returns</Tag>
			</At>
			<Schematic text="SCHEMATIC CITY · NOT A MAP" y={1016} />
		</AbsoluteFill>
	);
};

const Connections: React.FC = () => {
	const f = useCurrentFrame();
	const L = useL();
	const W = useW();
	const s = useSeg();
	const base = s.lines[2].at;
	const words = [W(2, 0), W(2, 1), W(2, 2), W(2, 3) + 4].map((x) => x - base);
	const exposed = L(3) - base;
	const change = L(4) - base;
	const lit: Record<string, number> = {};
	CITY.forEach((n) => (lit[n.id] = ip(f, [exposed, exposed + 20], [0, 1])));
	return (
		<AbsoluteFill>
			<CityPlan lit={lit} dim={ip(f, [change, change + 20], [0, 0.55])} />
			<At x={110} y={110}>
				<div style={{display: 'flex', gap: 16}}>
					{['SHOPS', 'TRAVEL', 'PETS', 'HEALING'].map((t, i) => (
						<Tag key={t} size={44} at={words[i]} color={f >= words[i] ? C.bone : 'transparent'}>
							{t}
						</Tag>
					))}
				</div>
			</At>
			<Fade at={exposed}>
				<At x={960} y={540} anchor="c">
					<div style={{background: 'rgba(12,9,8,0.78)', padding: '18px 48px 8px'}}>
						<Title text="THE CONNECTION REMAINS" size={120} at={exposed} />
					</div>
				</At>
			</Fade>
			<Fade at={change}>
				<At x={960} y={760} anchor="c">
					<Tag size={48} color={C.red} at={change}>
						Fix the effect, not the people
					</Tag>
				</At>
			</Fade>
			<Schematic text="SCHEMATIC CITY · NOT A MAP" y={1016} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W07 · a game, not a controlled study
export const W07: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: STONE}}>
			<Cut at={0} to={L(1)} name="rule change">
				<RuleChange />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="limits">
				<Limits />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="not an epidemic">
				<AbsoluteFill style={{background: C.wowNight}} />
				<At x={960} y={540} anchor="c">
					<Title text="NOT A REAL EPIDEMIC" size={130} at={4} />
				</At>
			</Cut>
			<Cut at={L(3)} name="one bug, different choices">
				<ThreePaths />
			</Cut>
		</AbsoluteFill>
	);
};

const RuleChange: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<PetMechanism d={ip(f, [6, 26], [0, 1], inOut)} t={0} u={0} spread={0} blocked={ip(f, [16, 30], [0, 1])} labels={0.4} />
			<At x={960} y={420} anchor="c">
				<div style={{background: 'rgba(12,9,8,0.85)', padding: '20px 40px', border: `5px solid ${C.bone}`, opacity: ip(f, [30, 40], [0, 1])}}>
					<div style={{fontFamily: F.display, fontSize: 88, color: C.bone, textAlign: 'center'}}>PETS NO LONGER CARRY IT</div>
				</div>
			</At>
			<At x={1856} y={1016} anchor="br">
				<Tag size={34} at={40}>
					Illustration · not Blizzard's text
				</Tag>
			</At>
		</AbsoluteFill>
	);
};

const Limits: React.FC = () => {
	const W = useW();
	const s = useSeg();
	const base = s.lines[1].at;
	const t = [W(1, 8), W(1, 11), W(1, 15)].map((x) => x - base);
	return (
		<AbsoluteFill>
			<At x={960} y={170} anchor="c">
				<Tag size={44}>Interesting to researchers, but</Tag>
			</At>
			<At x={960} y={560} anchor="c">
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28}}>
					{['UNCONTROLLED ACCIDENT', 'INCOMPLETE DATA', 'PLAYERS COULD RESURRECT'].map((x, i) => (
						<Tag key={x} size={64} at={Math.max(0, t[i])} color={C.bone}>
							{x}
						</Tag>
					))}
				</div>
			</At>
			<At x={64} y={1016} anchor="bl">
				<Tag size={34}>S06 · Lofgren & Fefferman, 2007</Tag>
			</At>
		</AbsoluteFill>
	);
};

const ThreePaths: React.FC = () => {
	const f = useCurrentFrame();
	const p = ip(f, [0, 50], [0, 1], inOut);
	const paths = [
		{c: C.bone, label: 'ESCAPE', y: 260},
		{c: C.heal, label: 'HELP', y: 540},
		{c: C.red, label: 'SPREAD', y: 820},
	];
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{paths.map((q, k) => (
					<path key={k} d={`M 1800 ${q.y} C 1300 ${q.y} 1100 540 ${1800 - 1100 * p} 540`} stroke={q.c} strokeWidth={10} fill="none" />
				))}
				<g transform={`translate(${1800 - 1100 * p - 40}, 540)`} opacity={p}>
					<Status s={1.4} />
				</g>
				{paths.map((q) => (
					<text key={q.label} x={1820} y={q.y - 30} textAnchor="end" fontFamily={F.mono} fontWeight={700} fontSize={44} fill={q.c}>
						{q.label}
					</text>
				))}
			</svg>
			<At x={90} y={160}>
				<Title text="ONE BUG." size={110} align="left" at={30} />
			</At>
			<At x={90} y={800}>
				<Title text="DIFFERENT CHOICES." size={110} align="left" at={40} />
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ W08 · the second verdict
export const W08: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: STONE}}>
			<Cut at={0} to={L(4)} name="three people, three labels">
				<ThreePeople />
			</Cut>
			<Cut at={L(4)} name="labels go; a point becomes a star">
				<ToStar />
			</Cut>
		</AbsoluteFill>
	);
};

const PEOPLE_X = [560, 960, 1360];
const ThreePeople: React.FC = () => {
	const f = useCurrentFrame();
	const W = useW();
	const L = useL();
	const base = 0;
	const bug = L(1) - base;
	const ord = W(2, 0);
	const del = W(2, 6);
	const help = L(3);
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{PEOPLE_X.map((x, k) => (
					<Person key={k} x={x} y={720} s={3} />
				))}
				<g transform="translate(960,330) scale(1.2)" opacity={f >= bug ? 1 : 0}>
					<Status s={1.2} />
				</g>
			</svg>
			<At x={960} y={170} anchor="c">
				<Tag size={44}>Second verdict</Tag>
			</At>
			<At x={960} y={420} anchor="c">
				<div style={{opacity: f >= bug ? 1 : 0}}>
					<Tag size={44} color={C.red} at={bug}>
						Bug: the route
					</Tag>
				</div>
			</At>
			{[
				['ORDINARY', ord, C.bone, 0],
				['DELIBERATE', del, C.red, 2],
				['HELP', help, C.heal, 1],
			].map(([t, at, c, k]) => (
				<At key={t as string} x={PEOPLE_X[k as number]} y={830} anchor="c">
					{f >= (at as number) ? (
						<Tag size={48} color={c as string} at={at as number}>
							{t as string}
						</Tag>
					) : null}
				</At>
			))}
		</AbsoluteFill>
	);
};

const ToStar: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const len = s.dur - s.lines[4].at;
	const words = ip(f, [0, 30], [0, 1]);
	const star = ip(f, [len - 70, len - 20], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: star}}>
				<Starfield seed="w8" drift={0.05} />
			</AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{PEOPLE_X.map((x, k) => (
					<g key={k} opacity={k === 1 ? 1 - star * 0.9 : 1 - Math.max(star, ip(f, [len - 110, len - 70], [0, 1]))}>
						<Person x={x} y={720} s={3} />
					</g>
				))}
				{/* the middle head becomes a star */}
				<circle cx={960} cy={570} r={39 * (1 - star) + 14 * star} fill={star > 0.5 ? '#FFF4D8' : C.bone} />
				<circle cx={960} cy={570} r={60 * star} fill="#FFF4D8" opacity={0.15 * star} />
			</svg>
			<At x={960} y={830} anchor="c">
				<div style={{opacity: Math.min(words, Math.max(0, 1 - star * 2))}}>
					<Tag size={56}>Players</Tag>
				</div>
			</At>
			<Fade at={len - 30}>
				<At x={960} y={650} anchor="c">
					<Tag size={40} color={C.eveIce} bg="transparent" border={false}>
						B-R5RB
					</Tag>
				</At>
			</Fade>
		</AbsoluteFill>
	);
};
