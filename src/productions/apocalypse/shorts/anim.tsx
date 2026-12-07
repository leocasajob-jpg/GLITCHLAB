/**
 * Mechanism animations for the vertical Shorts (1080×1920). All schematic and labelled as such;
 * frame-driven only. Each receives `dur` (shot length in frames) plus props from shots.json.
 */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {C, Checkbox, F, PaperBg, SourceCard, Tag, ip, inOut} from '../kit';
import {Bag, Chest, Pool, Sheep, Shirt, YarnBall} from '../uo';
import {Person, Pet, Status} from '../wow';
import {TitanGlyph} from '../eve';
import {H, SCHEMATIC_NOTE, W, WORLD_BG} from './kit';

type P = {dur: number; [k: string]: unknown};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
		{children}
	</svg>
);
const Big: React.FC<{y: number; at: number; color?: string; children: string; size?: number}> = ({y, at, color = C.bone, children, size = 56}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<Tag size={size} at={at} color={color} bg="rgba(8,8,10,0.8)">
				{children}
			</Tag>
		</div>
	);
};
const pop = (f: number, at: number) => ip(f, [at, at + 8], [0, 1], inOut);

// ---------------------------------------------------------------- shared backgrounds
const UoBg: React.FC<{note?: string}> = ({note = "SCHEMATIC · KOSTER'S ACCOUNT"}) => (
	<>
		<PaperBg color={WORLD_BG.uo} />
		<SCHEMATIC_NOTE text={note} />
	</>
);
const WowBg: React.FC<{note?: string}> = ({note = 'SCHEMATIC'}) => (
	<>
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, #2C3326 0%, ${WORLD_BG.wow} 70%)`}} />
		<SCHEMATIC_NOTE text={note} />
	</>
);
const Stars: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<Svg>
			{Array.from({length: 260}, (_, i) => (
				<circle key={i} cx={random(`sx${i}`) * W} cy={(random(`sy${i}`) * H + f * 0.15 * (0.3 + random(`sz${i}`))) % H} r={0.6 + random(`sr${i}`) * 1.6} fill={C.eveIce} opacity={0.25 + random(`so${i}`) * 0.5} />
			))}
		</Svg>
	);
};
const EveBg: React.FC<{note?: string}> = ({note = 'SCHEMATIC'}) => (
	<>
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #12203A 0%, ${WORLD_BG.eve} 72%)`}} />
		<Stars />
		<SCHEMATIC_NOTE text={note} />
	</>
);

// ================================================================ ULTIMA ONLINE
export const UoHook: React.FC<P> = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<UoBg note="ULTIMA ONLINE · SCHEMATIC" />
			<Svg>
				<g transform={`translate(330,${780 + ip(f, [0, 8], [40, 0])}) scale(${4.2 * pop(f, 0)})`}>
					<Sheep />
				</g>
				<g transform={`translate(760,${ip(f, [16, 26], [430, 760], inOut)}) scale(${3.1 * pop(f, 16)})`}>
					<Shirt />
				</g>
				<text x={540} y={1060} textAnchor="middle" fontFamily={F.display} fontSize={110} fill={C.uoInk} opacity={pop(f, 30)}>
					SHEEP ≠ SHIRTS?
				</text>
			</Svg>
		</AbsoluteFill>
	);
};

export const UoPool: React.FC<P> = () => {
	const f = useCurrentFrame();
	const spots: [number, number, number][] = [[260, 520, 24], [540, 480, 40], [820, 520, 56]];
	return (
		<AbsoluteFill>
			<UoBg />
			<Svg>
				{spots.map(([x, y, at]) => (
					<g key={x}>
						<line x1={540} y1={800} x2={x} y2={y + 60} stroke={C.uoInk} strokeWidth={5} strokeDasharray="14 12" opacity={pop(f, at - 10) * 0.6} />
						<g transform={`translate(${x},${y}) scale(${2.4 * pop(f, at)})`}>
							<Sheep flip={x > 540} />
						</g>
					</g>
				))}
				<g transform="translate(540,900) scale(2.1)">
					<Pool level={1} label="CLOSED POOL" />
				</g>
			</Svg>
		</AbsoluteFill>
	);
};

export const UoWool: React.FC<P> = () => {
	const f = useCurrentFrame();
	const t = ip(f, [44, 64], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<UoBg />
			<Svg>
				<g transform={`translate(540,800) scale(${5 * (1 - t * 0.7)})`} opacity={1 - t}>
					<Sheep />
				</g>
				<g transform={`translate(540,780) scale(${4 * pop(f, 60)})`}>
					<YarnBall />
				</g>
				<text x={540} y={1110} textAnchor="middle" fontFamily={F.display} fontSize={96} fill={C.uoInk}>
					{t < 0.5 ? 'AN ANIMAL' : 'WOOL'}
				</text>
			</Svg>
		</AbsoluteFill>
	);
};

export const UoKeep: React.FC<P> = () => {
	const f = useCurrentFrame();
	const open = ip(f, [0, 6, 28, 36], [0.2, 0.9, 0.9, 0]);
	return (
		<AbsoluteFill>
			<UoBg note="SCHEMATIC" />
			<Svg>
				<g transform="translate(540,900) scale(3.4)">
					<Chest open={open} />
				</g>
				<g transform={`translate(540,${ip(f, [0, 14], [420, 820], inOut)}) scale(${2.4 * (1 - ip(f, [12, 16], [0, 1]))})`}>
					<Shirt />
				</g>
			</Svg>
			<Big y={1120} at={30} color={C.bone}>
				KEPT
			</Big>
		</AbsoluteFill>
	);
};

export const UoCard: React.FC<P> = () => (
	<AbsoluteFill>
		<PaperBg color="#2A241C" />
		<SourceCard id="S02" author="Raph Koster" work="Did players destroy the UO ecology? (updated 2024)" outlet="RAPHKOSTER.COM" note="Ultima Online's original lead designer" x={540} y={800} w={960} tilt={-1} />
	</AbsoluteFill>
);

export const UoLocked: React.FC<P> = () => {
	const f = useCurrentFrame();
	const lvl = ip(f, [10, 86], [1, 0.22]);
	return (
		<AbsoluteFill>
			<UoBg />
			<Svg>
				<g transform="translate(540,500) scale(2.3)">
					<Chest open={0} />
				</g>
				{Array.from({length: 6}, (_, k) => {
					const p = ((f - 10 - k * 9) % 40) / 40;
					if (f < 10 + k * 9 || f > 90) return null;
					return <circle key={k} cx={540} cy={780 - p * 150} r={14} fill={C.uoInk} opacity={1 - p * 0.4} />;
				})}
				<g transform="translate(540,900) scale(1.9)">
					<Pool level={lvl} label="" />
				</g>
				<text x={540} y={670} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.uoInk}>
					MATERIAL IN STORED ITEMS
				</text>
			</Svg>
			<Big y={1110} at={92} color={C.red} size={56}>
				RESOURCE LOCKED
			</Big>
		</AbsoluteFill>
	);
};

export const UoFewer: React.FC<P> = () => {
	const f = useCurrentFrame();
	const sheep: [number, number][] = [[250, 12], [540, 1e9], [830, 30]];
	return (
		<AbsoluteFill>
			<UoBg />
			<Svg>
				{sheep.map(([x, at]) => (
					<g key={x} transform={`translate(${x},820) scale(2.8)`} opacity={1 - ip(f, [at, at + 10], [0, 0.85])}>
						<Sheep flip={x > 540} />
					</g>
				))}
			</Svg>
			<Big y={1000} at={36} size={60}>
				FEWER SPAWNS
			</Big>
		</AbsoluteFill>
	);
};

export const UoBags: React.FC<P> = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<UoBg note="SCHEMATIC · NOT DATA" />
			<Svg>
				{Array.from({length: 9}, (_, k) => {
					const x = 60 + (k % 3) * 330;
					const y = 430 + Math.floor(k / 3) * 270;
					const shirts = Math.min(6, Math.floor(ip(f, [10 + (k % 5) * 12, 70 + k * 4], [1, 6])));
					return <Bag key={k} x={x} y={y} w={300} items={6} shirts={shirts} seed={`bag${k}`} />;
				})}
			</Svg>
		</AbsoluteFill>
	);
};

export const UoBeta: React.FC<P & {causes: number}> = ({causes}) => {
	const f = useCurrentFrame();
	const nodes: [string, number][] = [['ALPHA', 200], ['BETA', 540], ['LAUNCH · 1997', 880]];
	return (
		<AbsoluteFill>
			<UoBg note="KOSTER'S ACCOUNT" />
			<Svg>
				<line x1={140} y1={620} x2={940} y2={620} stroke={C.uoInk} strokeWidth={8} />
				{nodes.map(([t, x], i) => (
					<g key={t}>
						<circle cx={x} cy={620} r={i === 1 ? 30 : 20} fill={i === 1 ? C.red : C.uoInk} opacity={pop(f, i * 10)} />
						<text x={x} y={i === 1 ? 560 : 700} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={i === 1 ? C.red : C.uoInk}>
							{t}
						</text>
					</g>
				))}
				<text x={540} y={830} textAnchor="middle" fontFamily={F.display} fontSize={78} fill={C.red} opacity={pop(f, 50)}>
					ECOLOGY REMOVED
				</text>
			</Svg>
			<div style={{position: 'absolute', top: 900, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
				{f >= causes ? (
					<Tag size={42} at={causes} color={C.bone} bg="rgba(58,46,30,0.92)">
						1 · RESOURCES LOCKED IN ITEMS
					</Tag>
				) : null}
				{f >= causes + 14 ? (
					<Tag size={42} at={causes + 14} color={C.bone} bg="rgba(58,46,30,0.92)">
						2 · COST OF SIMULATING CREATURES
					</Tag>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

export const UoEnd: React.FC<P> = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<UoBg note="SCHEMATIC" />
			<Svg>
				<g transform="translate(540,820) scale(4)">
					<Chest open={ip(f, [0, 30, 40], [0.7, 0.7, 0])} />
				</g>
				{[0, 1, 2].map((k) => (
					<g key={k} transform={`translate(${470 + k * 70},${ip(f, [k * 6, k * 6 + 16], [440, 760], inOut)}) scale(${1.6 * (1 - ip(f, [k * 6 + 14, k * 6 + 18], [0, 1]))})`}>
						<Shirt color={['#D8C8A2', '#B9785A', '#7F8F6A'][k]} />
					</g>
				))}
			</Svg>
		</AbsoluteFill>
	);
};

// ================================================================ WARCRAFT
const CLUSTER: [number, number][] = [[540, 700], [400, 790], [680, 790], [470, 930], [610, 930], [540, 1060]];
export const WowSpread: React.FC<P> = () => {
	const f = useCurrentFrame();
	const at = [0, 14, 46, 46, 78, 78];
	return (
		<AbsoluteFill>
			<WowBg note="SCHEMATIC · HOW THE EFFECT SPREAD" />
			<Svg>
				{CLUSTER.map(([x, y], i) => {
					const hit = f >= at[i];
					const src = i === 0 ? null : CLUSTER[[0, 0, 1, 2, 3, 4][i]];
					const k = ip(f, [at[i] - 10, at[i]], [0, 1]);
					return (
						<g key={i}>
							{src && f < at[i] + 10 && f > at[i] - 12 ? <line x1={src[0]} y1={src[1] - 40} x2={src[0] + (x - src[0]) * k} y2={src[1] - 40 + (y - src[1]) * k} stroke={C.red} strokeWidth={6} /> : null}
							<Person x={x} y={y} s={2} hit={hit ? 1 : 0} ring={hit ? C.red : undefined} />
							{hit ? (
								<g transform={`translate(${x + 46},${y - 150})`}>
									<Status s={0.55 * pop(f, at[i])} />
								</g>
							) : null}
						</g>
					);
				})}
			</Svg>
			<Big y={1150} at={20}>
				CORRUPTED BLOOD
			</Big>
		</AbsoluteFill>
	);
};

export const WowPet: React.FC<P & {dismissAt: number}> = ({dismissAt}) => {
	const f = useCurrentFrame();
	const d = ip(f, [dismissAt, dismissAt + 18], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<WowBg note="SCHEMATIC · AS BLIZZARD'S DEVELOPERS DESCRIBED IT" />
			<Svg>
				<rect x={330} y={600} width={420} height={420} rx={20} fill="none" stroke={C.bone} strokeWidth={4} strokeDasharray="18 14" opacity={d * 0.6} />
				<g transform={`translate(540,${810 + d * 10}) scale(${2.4 * pop(f, 0)})`}>
					<Pet ghost={d} />
				</g>
				<g transform={`translate(${690 - d * 150},${640 + d * 30}) scale(${1.3 * pop(f, 30)})`}>
					<Status glow={d * (0.6 + 0.4 * Math.sin(f / 4))} />
				</g>
			</Svg>
			<Big y={1150} at={dismissAt + 10} color={C.red}>
				DISMISSED · STATUS KEPT
			</Big>
			{f < dismissAt ? (
				<Big y={1150} at={34}>
					PET + EFFECT
				</Big>
			) : null}
		</AbsoluteFill>
	);
};

export const WowRule: React.FC<P> = () => {
	const f = useCurrentFrame();
	const x = ip(f, [26, 34], [0, 1]);
	return (
		<AbsoluteFill>
			<WowBg note="SCHEMATIC" />
			<Svg>
				<g transform="translate(540,820) scale(2.4)">
					<Pet ghost={0} />
				</g>
				<g transform="translate(690,650) scale(1.3)" opacity={1 - ip(f, [40, 56], [0, 0.8])}>
					<Status />
				</g>
				<g transform="translate(690,650)" opacity={x}>
					<line x1={-70} y1={-70} x2={70} y2={70} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
					<line x1={70} y1={-70} x2={-70} y2={70} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
				</g>
			</Svg>
			<Big y={1110} at={34} size={50}>
				RULE CHANGED
			</Big>
		</AbsoluteFill>
	);
};

export const HealCard: React.FC<P> = () => (
	<AbsoluteFill>
		<PaperBg color="#1C2016" />
		<SourceCard id="S06" author="Lofgren & Fefferman" work="The untapped potential of virtual game worlds to shed light on real world epidemics" outlet="LANCET INFECT. DIS. · 2007" x={540} y={800} w={960} tilt={-1} />
	</AbsoluteFill>
);

const GROUPS: [number, number][] = [[290, 640], [790, 640], [540, 1040]];
const Group: React.FC<{x: number; y: number; red: number; f: number}> = ({x, y, red}) => (
	<g>
		{[[-60, 0], [60, 0], [0, 70]].map(([dx, dy], k) => (
			<Person key={k} x={x + dx} y={y + dy} s={1.5} ring={k < red ? C.red : undefined} hit={k < red ? 1 : 0} />
		))}
	</g>
);
export const HealNet: React.FC<P & {keep: number; carry: number}> = ({keep, carry}) => {
	const f = useCurrentFrame();
	const hx = ip(f, [0, 40], [540, 330], inOut);
	const hy = ip(f, [0, 40], [1300, 720], inOut);
	const cx = ip(f, [carry + 10, carry + 60], [hx, 540], inOut);
	const cy = ip(f, [carry + 10, carry + 60], [hy, 1000], inOut);
	const carrying = f >= carry + 6;
	const pulse = ip(f, [20, 30, 44], [0, 1, 0]);
	return (
		<AbsoluteFill>
			<WowBg note="SCHEMATIC · NOT DATA · AS THE AUTHORS SUGGEST" />
			<Svg>
				<Group x={GROUPS[0][0]} y={GROUPS[0][1]} red={3} f={f} />
				<Group x={GROUPS[1][0]} y={GROUPS[1][1]} red={f >= keep + 50 ? 1 : 0} f={f} />
				<Group x={GROUPS[2][0]} y={GROUPS[2][1]} red={f >= carry + 60 ? 1 : 0} f={f} />
				{f >= keep ? <path d={`M 360 600 Q 540 520 720 600`} stroke={C.red} strokeWidth={6} fill="none" strokeDasharray="16 14" opacity={ip(f, [keep, keep + 12], [0, 1])} /> : null}
				<circle cx={GROUPS[0][0]} cy={GROUPS[0][1] - 20} r={150 + pulse * 40} fill="none" stroke={C.heal} strokeWidth={6} opacity={pulse} />
				<g>
					<Person x={carrying ? cx : hx} y={carrying ? cy : hy} s={1.9} color={C.heal} ring={carrying ? C.red : C.heal} />
				</g>
			</Svg>
			{f >= keep ? (
				<Big y={1190} at={keep + 4} color={C.red} size={48}>
					{f < carry ? 'KEPT ALIVE → POSSIBLE SPREAD' : 'CARRIED BETWEEN GROUPS → POSSIBLE'}
				</Big>
			) : (
				<Big y={1190} at={10} color={C.heal} size={48}>
					HEALERS MOVE IN TO HELP
				</Big>
			)}
		</AbsoluteFill>
	);
};

export const HealBranch: React.FC<P> = () => {
	const f = useCurrentFrame();
	const a = ip(f, [16, 36], [0, 1], inOut);
	const b = ip(f, [46, 66], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<WowBg note="SCHEMATIC" />
			<Svg>
				<g transform="translate(540,560)" opacity={pop(f, 0)}>
					<circle r={90} fill="#1E3A24" stroke={C.heal} strokeWidth={8} />
					<rect x={-14} y={-50} width={28} height={100} fill={C.heal} />
					<rect x={-50} y={-14} width={100} height={28} fill={C.heal} />
				</g>
				<line x1={500} y1={660} x2={500 - 230 * a} y2={660 + 330 * a} stroke={C.heal} strokeWidth={10} strokeLinecap="round" />
				<line x1={580} y1={660} x2={580 + 230 * b} y2={660 + 330 * b} stroke={C.red} strokeWidth={10} strokeLinecap="round" strokeDasharray="22 16" />
				<text x={270} y={1070} textAnchor="middle" fontFamily={F.display} fontSize={76} fill={C.heal} opacity={a}>
					HELPED
				</text>
				<text x={810} y={1070} textAnchor="middle" fontFamily={F.display} fontSize={76} fill={C.red} opacity={b}>
					POSSIBLE
				</text>
				<text x={810} y={1140} textAnchor="middle" fontFamily={F.display} fontSize={76} fill={C.red} opacity={b}>
					SPREAD
				</text>
			</Svg>
		</AbsoluteFill>
	);
};

// ================================================================ EVE
export const EveSystem: React.FC<P> = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<EveBg note="SCHEMATIC · NOT GEOGRAPHIC" />
			<Svg>
				{[180, 300, 420].map((r, i) => (
					<circle key={r} cx={540} cy={780} r={r} fill="none" stroke={C.eveIce} strokeWidth={2} opacity={0.18 + i * 0.05} />
				))}
				<circle cx={540} cy={780} r={130} fill="none" stroke={C.eveIce} strokeWidth={8} opacity={pop(f, 4)} />
				<circle cx={540} cy={780} r={26} fill={C.bone} />
				<text x={540} y={990} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={60} fill={C.eveIce}>
					B-R5RB
				</text>
			</Svg>
			<Big y={420} at={60} color={C.eveIce} size={46}>
				HALLOWEEN WAR · ALREADY UNDERWAY
			</Big>
			<Big y={1180} at={10} color={C.eveIce} size={50}>
				STAGING · PANDEMIC LEGION
			</Big>
		</AbsoluteFill>
	);
};

export const EveCheckbox: React.FC<P & {clickAt: number}> = ({clickAt}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<EveBg note="SCHEMATIC · NOT CCP'S INTERFACE" />
			<Checkbox cx={150} cy={800} scale={0.78} label labelAt={6} pressAt={clickAt} panel={0} off={ip(f, [clickAt + 8, clickAt + 14], [0, 1])} color={C.eveIce} />
			<Big y={420} at={4} color={C.eveIce} size={46}>
				ACCORDING TO CCP
			</Big>
		</AbsoluteFill>
	);
};

export const EveSovDrop: React.FC<P> = () => {
	const f = useCurrentFrame();
	const gap = ip(f, [6, 30], [0, 0.45], inOut);
	const c = 2 * Math.PI * 130;
	return (
		<AbsoluteFill>
			<EveBg note="SCHEMATIC" />
			<Svg>
				<circle cx={540} cy={780} r={130} fill="none" stroke={C.eveIce} strokeWidth={8} strokeDasharray={`${c * (1 - gap)} ${c * gap}`} transform="rotate(-60 540 780)" />
				<circle cx={540} cy={780} r={26} fill={C.bone} />
				<text x={540} y={990} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={60} fill={C.eveIce}>
					B-R5RB
				</text>
			</Svg>
			<Big y={1120} at={14} color={C.red} size={60}>
				SOVEREIGNTY DROPPED
			</Big>
		</AbsoluteFill>
	);
};

/** Exactly 75 symbols, 5 × 15: one per Titan destroyed (CCP, 2014). */
export const EveGrid: React.FC<P> = () => {
	const f = useCurrentFrame();
	const shown = ip(f, [8, 74], [0, 75]);
	return (
		<AbsoluteFill>
			<EveBg note="1 SYMBOL = 1 TITAN · SOURCE: CCP, 2014" />
			<Svg>
				<g transform="translate(540,850)">
					{Array.from({length: 75}, (_, k) => {
						const r = Math.floor(k / 5);
						const c = k % 5;
						const o = Math.max(0, Math.min(1, shown - k));
						return (
							<g key={k} transform="scale(1.45)">
								<TitanGlyph x={(c - 2) * 128} y={(r - 7) * 36} o={o} s={0.9 + o * 0.1} />
							</g>
						);
					})}
				</g>
			</Svg>
			<Big y={330} at={70} color={C.eveIce} size={64}>
				75 TITANS
			</Big>
		</AbsoluteFill>
	);
};

export const TidiLoad: React.FC<P> = ({dur}) => {
	const f = useCurrentFrame();
	const n = Math.round(ip(f, [0, dur - 20], [12, 420]));
	const load = ip(f, [0, dur - 20], [0.15, 1]);
	return (
		<AbsoluteFill>
			<EveBg note="SCHEMATIC · NOT DATA" />
			<Svg>
				<circle cx={540} cy={760} r={330} fill="rgba(143,184,232,0.05)" stroke={C.eveIce} strokeWidth={4} />
				{Array.from({length: n}, (_, i) => {
					const a = random(`pa${i}`) * Math.PI * 2;
					const r = Math.sqrt(random(`pr${i}`)) * 310;
					return <circle key={i} cx={540 + Math.cos(a) * r} cy={760 + Math.sin(a) * r} r={4} fill={i % 2 ? C.eveIce : '#E28A5A'} />;
				})}
				<text x={540} y={1150} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={40} fill={C.eveIce}>
					ONE SYSTEM · ONE SIMULATION
				</text>
				<rect x={140} y={1190} width={800} height={34} fill="none" stroke={C.eveIce} strokeWidth={3} />
				<rect x={144} y={1194} width={792 * load} height={26} fill={load > 0.85 ? C.red : C.eveIce} />
			</Svg>
		</AbsoluteFill>
	);
};

export const TidiGauge: React.FC<P & {from?: number; to?: number; big?: boolean}> = ({from = 1, to = 0.1, big = false}) => {
	const f = useCurrentFrame();
	const v = ip(f, [16, 90], [from, to], inOut);
	const ang = -120 + v * 240;
	return (
		<AbsoluteFill>
			<EveBg note="TIME DILATION · SCHEMATIC" />
			<Svg>
				<g transform="translate(540,860)">
					<path d="M -340 196 A 392 392 0 1 1 340 196" fill="none" stroke="rgba(207,227,247,0.25)" strokeWidth={22} />
					{[0, 0.1, 0.25, 0.5, 0.75, 1].map((t) => (
						<line key={t} x1={0} y1={-330} x2={0} y2={-380} stroke={t === 0.1 ? C.red : C.eveIce} strokeWidth={t === 0.1 ? 10 : 5} transform={`rotate(${-120 + t * 240})`} />
					))}
					<line x1={0} y1={30} x2={0} y2={-320} stroke={v < 0.2 ? C.red : C.bone} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang})`} />
					<circle r={22} fill={C.bone} />
					<text y={big ? 300 : 270} textAnchor="middle" fontFamily={F.display} fontSize={big ? 220 : 170} fill={v < 0.2 ? C.red : C.bone}>
						{Math.round(v * 100)}%
					</text>
				</g>
				<text x={540} y={430} textAnchor="middle" fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.eveIce}>
					SIMULATION SPEED
				</text>
			</Svg>
		</AbsoluteFill>
	);
};

const Dial: React.FC<{cy: number; t: number; label: string; color: string; secs: number}> = ({cy, t, label, color, secs}) => (
	<g transform={`translate(540,${cy})`}>
		<circle r={190} fill="rgba(143,184,232,0.06)" stroke={color} strokeWidth={6} />
		{Array.from({length: 10}, (_, i) => (
			<line key={i} x1={0} y1={-170} x2={0} y2={-150} stroke={color} strokeWidth={4} transform={`rotate(${i * 36})`} />
		))}
		<line x1={0} y1={16} x2={0} y2={-160} stroke={color} strokeWidth={9} strokeLinecap="round" transform={`rotate(${t * 36})`} />
		<circle r={11} fill={color} />
		<text x={-230} y={14} textAnchor="end" fontFamily={F.mono} fontWeight={700} fontSize={38} fill={color}>
			{label}
		</text>
		<text x={230} y={14} fontFamily={F.mono} fontWeight={700} fontSize={50} fill={color}>
			{secs.toFixed(1)}s
		</text>
	</g>
);
/** Real time ticks once a second; game time moves at 10 %. */
export const TidiClocks: React.FC<P> = () => {
	const f = useCurrentFrame();
	const real = Math.floor(f / 30);
	return (
		<AbsoluteFill>
			<EveBg note="AT 10 % · SCHEMATIC" />
			<div style={{position: 'absolute', inset: 0, scale: '0.82'}}>
				<Svg>
					<Dial cy={560} t={real} label="REAL" color={C.eveIce} secs={real} />
					<Dial cy={1020} t={f / 30 / 10} label="GAME" color={C.red} secs={f / 30 / 10} />
				</Svg>
			</div>
		</AbsoluteFill>
	);
};

export const TidiBars: React.FC<P> = () => {
	const f = useCurrentFrame();
	const a = ip(f, [6, 46], [0, 1], inOut);
	const b = ip(f, [56, 80], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<EveBg note="SOURCE: CCP, 2014" />
			<Svg>
				<text x={90} y={620} fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.eveIce}>
					FIGHTING · ~21 HOURS
				</text>
				<rect x={90} y={650} width={900 * a} height={110} fill={C.eveIce} />
				<text x={90} y={920} fontFamily={F.mono} fontWeight={700} fontSize={44} fill={C.red} opacity={b}>
					SIMULATED · JUST OVER 2 HOURS
				</text>
				<rect x={90} y={950} width={(900 * 2.1 * b) / 21} height={110} fill={C.red} />
			</Svg>
		</AbsoluteFill>
	);
};

export const ANIMS = {
	uoHook: UoHook,
	uoPool: UoPool,
	uoWool: UoWool,
	uoKeep: UoKeep,
	uoCard: UoCard,
	uoLocked: UoLocked,
	uoFewer: UoFewer,
	uoBags: UoBags,
	uoBeta: UoBeta,
	uoEnd: UoEnd,
	wowSpread: WowSpread,
	wowPet: WowPet,
	wowRule: WowRule,
	healCard: HealCard,
	healNet: HealNet,
	healBranch: HealBranch,
	eveSystem: EveSystem,
	eveCheckbox: EveCheckbox,
	eveSovDrop: EveSovDrop,
	eveGrid: EveGrid,
	tidiLoad: TidiLoad,
	tidiGauge: TidiGauge,
	tidiClocks: TidiClocks,
	tidiBars: TidiBars,
} as unknown as Record<string, React.FC<P & Record<string, unknown>>>;
