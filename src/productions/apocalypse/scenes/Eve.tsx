import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {At, C, ChapterMark, Checkbox, Credit, Cut, F, Fade, ip, inOut, Photo, Print, Schematic, Starfield, Tag, Title, useL, useSeg, useW} from '../kit';
import {Planes, SIDE_A, SIDE_B, SovMap, TidiClocks, TitanGrid} from '../eve';
import {Choice, Wreck} from './Hook';

const IMG = 'productions/apocalypse/img/';
const ICE = C.eveIce;
const useWS = () => {
	const W = useW();
	return (i: number, w: number, start: number) => W(i, w) - start;
};

// ------------------------------------------------------------------ E01 · before the wrecks
export const E01: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Cut at={0} to={L(1)} name="wreck panorama + chapter">
				<Panorama dur={L(1)} />
				<ChapterMark n="03" name="EVE ONLINE" sub="2014 · SYSTEM B-R5RB" color={ICE} at={24} bottom={40} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="date">
				<Starfield seed="e1" drift={0.08} />
				<At x={960} y={540} anchor="c">
					<Title text="27 JANUARY 2014" size={150} color={ICE} at={4} />
				</At>
			</Cut>
			<Cut at={L(2)} to={L(4)} name="the system in a war">
				<SystemInWar />
			</Cut>
			<Cut at={L(4)} to={L(5)} name="sovereignty bill">
				<SovBill />
			</Cut>
			<Cut at={L(5)} name="the checkbox, in context">
				<CheckboxContext />
			</Cut>
		</AbsoluteFill>
	);
};

/** Wreck_New_08 (CCP) whole, marks intact, in the upper part of the frame; title space below. */
const Panorama: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Starfield seed="pano" drift={0.04} />
			<Img
				src={staticFile(`${IMG}Wreck_New_08.jpg`)}
				style={{position: 'absolute', left: 0, top: 20, width: 1920, scale: String(ip(f, [0, dur], [1.0, 1.03], inOut)), boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}
			/>
			<Credit side="right" y={950}>
				CCP Games · official wreck model
			</Credit>
		</AbsoluteFill>
	);
};

const SystemInWar: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const start = s.lines[2].at;
	const staging = s.lines[3].at - start;
	return (
		<AbsoluteFill>
			<Starfield seed="e1b" drift={0.04} />
			<SovMap push={ip(f, [0, 120], [0.8, 1.0], inOut)} sides={0} />
			<At x={110} y={110}>
				<Tag size={48} color={ICE} at={20}>
					Halloween War · already underway
				</Tag>
			</At>
			<Fade at={staging}>
				<At x={960} y={860} anchor="c">
					<Tag size={48} color={SIDE_B} at={staging}>
						Staging system · Pandemic Legion
					</Tag>
				</At>
			</Fade>
			<Schematic text="SCHEMATIC · NOT GEOGRAPHIC" x={1856} y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

const SovBill: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Starfield seed="e1b" drift={0.04} />
			<SovMap push={ip(f, [0, 90], [1.0, 1.35], inOut)} sides={0} />
			<At x={110} y={110}>
				<Title text="SOVEREIGNTY" size={110} color={ICE} align="left" at={4} />
				<div style={{marginTop: 12}}>
					<Tag size={44} color={ICE} at={14}>
						Control depends on a payment
					</Tag>
				</div>
			</At>
			<Schematic text="SCHEMATIC · NOT GEOGRAPHIC" x={1856} y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

/** The hook's empty box, same size, same click, now pulled back to show its row. */
const CheckboxContext: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const WS = useWS();
	const start = s.lines[5].at;
	const off = WS(5, 12, start); // "disabled"
	const p = ip(f, [16, 50], [0, 1], inOut);
	return (
		<AbsoluteFill style={{background: '#070B12'}}>
			<Checkbox cx={960 - p * 520} cy={540} scale={1.75 - p * 0.75} pressAt={4} label={p > 0.6} labelAt={40} panel={p} off={ip(f, [off, off + 6], [0, 1])} color={ICE} />
			<At x={110} y={110}>
				<Tag size={40} color={ICE} at={30}>
					Per CCP's 2014 account
				</Tag>
			</At>
			<Schematic text="SCHEMATIC · NOT CCP'S INTERFACE" x={1856} y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E02 · the opening
export const E02: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Starfield seed="e2" drift={0.04} />
			<Cut at={0} to={L(1)} name="control lost">
				<RingOpens />
			</Cut>
			<Cut at={L(1)} to={L(3)} name="opponents">
				<Opponents />
			</Cut>
			<Cut at={L(3)} name="push into the point">
				<PushIn />
			</Cut>
		</AbsoluteFill>
	);
};

const RingOpens: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SovMap open={ip(f, [10, 40], [0, 1], inOut)} sides={0} push={1.15} />
			<At x={110} y={110}>
				<Title text="CONTROL LOST" size={110} color={C.red} align="left" at={24} />
			</At>
			<Schematic text="SCHEMATIC · NOT GEOGRAPHIC" x={1856} y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

const Opponents: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const bill = s.lines[2].at - s.lines[1].at;
	return (
		<AbsoluteFill>
			<SovMap open={1} sides={1} waves={ip(f, [0, 80], [0, 1], inOut)} push={1.0} />
			<Fade at={bill}>
				<At x={960} y={960} anchor="c">
					<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
						<Tag size={48} color={ICE} at={bill}>
							A missed bill
						</Tag>
						<span style={{fontFamily: F.mono, fontWeight: 700, fontSize: 60, color: C.red}}>→</span>
						<Tag size={48} color={C.red} at={bill + 8}>
							An opening
						</Tag>
					</div>
				</At>
			</Fade>
			<Schematic text="SCHEMATIC · NOT GEOGRAPHIC" color={ICE} />
		</AbsoluteFill>
	);
};

const PushIn: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SovMap open={1} sides={1} waves={1} push={ip(f, [0, 110], [1.0, 1.9], inOut)} labels={ip(f, [0, 40], [1, 0])} />
			<At x={960} y={900} anchor="c">
				<Tag size={52} color={ICE} at={20}>
					Then: a human decision
				</Tag>
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E03 · the player's decision
export const E03: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Starfield seed="e3" drift={0.03} />
			<Cut at={0} to={L(1)} name="stay or withdraw">
				<At x={960} y={420} anchor="c">
					<Title text="STAY OR WITHDRAW?" size={140} color={ICE} at={6} />
				</At>
				<Choice a="STAY" b="WITHDRAW" color={ICE} y={700} at={16} />
				<Schematic text="HYPOTHETICAL" color={ICE} />
			</Cut>
			<Cut at={L(1)} to={L(3)} name="two reasons">
				<TwoReasons />
			</Cut>
			<Cut at={L(3)} to={L(4)} name="the opponent too">
				<TwoReasons mirror />
			</Cut>
			<Cut at={L(4)} name="both commit more">
				<BothCommit />
			</Cut>
		</AbsoluteFill>
	);
};

const TwoReasons: React.FC<{mirror?: boolean}> = ({mirror}) => {
	const f = useCurrentFrame();
	const L = useL();
	const s = useSeg();
	const second = mirror ? 10 : L(2) - s.lines[1].at;
	const col = (title: string, body: string, at: number, x: number, color: string) => (
		<div style={{position: 'absolute', left: x, top: 300, width: 720, opacity: ip(f, [at, at + 8], [0, 1]), translate: `0 ${ip(f, [at, at + 14], [30, 0])}px`}}>
			<div style={{fontFamily: F.display, fontSize: 130, color, lineHeight: 1}}>{title}</div>
			<div style={{height: 6, background: color, width: 200, margin: '20px 0'}} />
			<div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 56, color: C.bone, lineHeight: 1.2}}>{body}</div>
		</div>
	);
	const a = mirror ? SIDE_A : SIDE_B;
	return (
		<AbsoluteFill style={{background: mirror ? 'rgba(226,138,90,0.06)' : undefined}}>
			{col('WITHDRAW', 'save the ships already on the field', 0, mirror ? 1060 : 160, a)}
			{col('STAY', 'protect what the wider war needs', second, mirror ? 160 : 1060, a)}
			<At x={960} y={160} anchor="c">
				<Tag size={44} color={a}>
					{mirror ? 'Your opponent: the same calculation' : 'You are defending'}
				</Tag>
			</At>
			<Schematic text="HYPOTHETICAL" x={1856} y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

const BothCommit: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SovMap open={1} sides={1} waves={ip(f, [0, 150], [1, 3.2], inOut)} push={1.0} />
			<At x={960} y={980} anchor="c">
				<Tag size={48} color={ICE} at={20}>
					Both sides commit more
				</Tag>
			</At>
			<Schematic text="SCHEMATIC · DENSITY ILLUSTRATIVE" color={ICE} />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E04 · escalation
export const E04: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Starfield seed="e4" drift={0.03} />
			<Cut at={0} to={L(1)} name="CCP: both thought they could win">
				<Print src={`${IMG}src-extra/br_image_2.jpg`} x={820} y={500} w={1240} tilt={-0.6} caption="IN-GAME UI · IMAGE FROM CCP'S B-R5RB REPORT, 2014" />
				<At x={1856} y={180} anchor="tr">
					<div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12}}>
						<Tag size={40} color={ICE} at={10}>
							CCP: both sides
						</Tag>
						<Tag size={40} color={ICE} at={18}>
							thought they could win
						</Tag>
					</div>
				</At>
			</Cut>
			<Cut at={L(1)} to={L(2)} name="escalation">
				<Escalation />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="opportunity vs decisions">
				<CauseCard />
			</Cut>
			<Cut at={L(3)} name="reinforcement (CCP image)">
				<Print src={`${IMG}src-extra/br_image_1.jpg`} x={960} y={480} w={1360} tilt={0.5} caption="IMAGE FROM CCP'S B-R5RB REPORT, 2014" />
			</Cut>
		</AbsoluteFill>
	);
};

const Escalation: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SovMap open={1} sides={1} waves={ip(f, [0, 60], [3.2, 6], inOut)} push={ip(f, [0, 60], [1.0, 1.08])} labels={0.6} />
			<At x={960} y={540} anchor="c">
				<div style={{background: 'rgba(5,8,13,0.8)', padding: '10px 40px 0'}}>
					<Title text="ESCALATION" size={150} color={ICE} at={6} />
				</div>
			</At>
			<Schematic text="SCHEMATIC · DENSITY ILLUSTRATIVE" color={ICE} />
		</AbsoluteFill>
	);
};

const CauseCard: React.FC = () => {
	const f = useCurrentFrame();
	const W = useW();
	const s = useSeg();
	const base = s.lines[2].at;
	const second = W(2, 6) - base; // "the decisions afterwards"
	const row = (a: string, b: string, at: number, y: number) => (
		<At x={960} y={y} anchor="c">
			<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
				<Tag size={60} color={ICE} at={at}>
					{a}
				</Tag>
				<span style={{fontFamily: F.mono, fontWeight: 700, fontSize: 70, color: C.red, opacity: f >= at ? 1 : 0}}>→</span>
				<Tag size={60} color={C.red} at={at + 8}>
					{b}
				</Tag>
			</div>
		</At>
	);
	return (
		<AbsoluteFill>
			{row('MISSED PAYMENT', 'OPPORTUNITY', 4, 400)}
			{row('DECISIONS', 'SCALE', second, 640)}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E05 · the size of the loss (signature 6)
export const E05: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Cut at={0} to={L(1)} name="21 hours">
				<Starfield seed="e5" drift={0.03} />
				<At x={960} y={540} anchor="c">
					<Title text="21 HOURS" size={200} color={ICE} at={6} />
				</At>
				<At x={960} y={720} anchor="c">
					<Tag size={40} color={ICE} at={20}>
						Around · per CCP
					</Tag>
				</At>
			</Cut>
			<Cut at={L(1)} to={L(2)} name="75 titans: 5 x 15">
				<Seventy5 />
			</Cut>
			<Cut at={L(2)} to={L(3)} name="11 trillion ISK">
				<Starfield seed="e5" drift={0.03} />
				<At x={960} y={480} anchor="c">
					<Title text="11 TRILLION ISK" size={170} color={ICE} at={6} />
				</At>
				<At x={960} y={680} anchor="c">
					<Tag size={48} color={ICE} at={24}>
						ISK = the game's currency
					</Tag>
				</At>
			</Cut>
			<Cut at={L(3)} name="virtual assets">
				<Wreck src="Wreck_New_08.jpg" dur={200} />
				<At x={960} y={150} anchor="c">
					<Tag size={48} color={ICE} at={10}>
						Virtual assets · not a cash receipt
					</Tag>
				</At>
			</Cut>
		</AbsoluteFill>
	);
};

const Seventy5: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Starfield seed="e5" drift={0.03} />
			<At x={960} y={150} anchor="c">
				<Title text="75 TITANS LOST" size={130} color={ICE} at={0} />
			</At>
			<TitanGrid reveal={ip(f, [14, 74], [0, 1], inOut)} cy={560} />
			<At x={960} y={900} anchor="c">
				<Tag size={44} color={ICE} at={60}>
					1 symbol = 1 Titan destroyed
				</Tag>
			</At>
			<At x={960} y={985} anchor="c">
				<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 34, color: ICE, opacity: ip(f, [70, 80], [0, 0.85])}}>OTHER CAPITAL SHIPS NOT SHOWN · SOURCE: CCP, 2014</div>
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E06 · the server slows the world
export const E06: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Starfield seed="e6" drift={0.01} />
			<Cut at={0} to={L(2)} name="time dilation clocks">
				<Clocks />
			</Cut>
			<Cut at={L(2)} name="21 h vs 2 h">
				<HoursFact />
			</Cut>
		</AbsoluteFill>
	);
};

const Clocks: React.FC = () => {
	const s = useSeg();
	const ten = s.lines[1].at;
	return (
		<AbsoluteFill>
			<TidiClocks period={90} />
			<At x={960} y={110} anchor="c">
				<Title text="10% SIMULATION SPEED" size={110} color={ICE} at={ten} />
			</At>
			<Schematic text="DEMONSTRATION · RATIO 10:1" y={1016} color={ICE} />
		</AbsoluteFill>
	);
};

const HoursFact: React.FC = () => {
	const f = useCurrentFrame();
	const W = 1500;
	const real = ip(f, [6, 60], [0, 1], inOut);
	const sim = ip(f, [30, 84], [0, 1], inOut);
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<rect x={210} y={360} width={W * real} height={90} fill={ICE} />
				<rect x={210} y={600} width={W * (2.1 / 21) * sim} height={90} fill={C.red} />
			</svg>
			<At x={210} y={340} anchor="bl">
				<Tag size={48} color={ICE} at={6}>
					About 21 hours of fighting
				</Tag>
			</At>
			<At x={210} y={580} anchor="bl">
				<Tag size={48} color={C.red} at={30}>
					Just over 2 hours of simulation
				</Tag>
			</At>
			<At x={210} y={760}>
				<div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 36, color: ICE, opacity: 0.85}}>CCP, 2014 · TIME DILATION FLOOR: 10%</div>
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E07 · a costly event worth preserving
export const E07: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Cut at={0} to={L(1)} name="Titanomachy (CCP screenshot)">
				<Photo src={`${IMG}Titanomachy.png`} from={{x: 0.3, y: 0.45, s: 1.0}} to={{x: 0.32, y: 0.45, s: 1.12}} dur={L(1)} />
				<At x={1856} y={110} anchor="tr">
					<Tag size={56} color={ICE} at={10}>
						Memorial
					</Tag>
				</At>
				<Credit y={1016}>CCP Games · in-game screenshot, 2014</Credit>
			</Cut>
			<Cut at={L(1)} to={L(2)} name="wreck model (CCP)">
				<Photo src={`${IMG}Titanomachy.png`} from={{x: 0.3, y: 0.9, s: 2.0}} to={{x: 0.3, y: 0.9, s: 2.15}} dur={90} />
				<Credit y={1016}>CCP Games · in-game screenshot, 2014</Credit>
				<At x={960} y={70} anchor="c">
					<Tag size={40} color={ICE} at={6}>
						A place players could visit
					</Tag>
				</At>
			</Cut>
			<Cut at={L(2)} name="depth: the memorial">
				<Depth />
			</Cut>
		</AbsoluteFill>
	);
};

const Depth: React.FC = () => {
	const s = useSeg();
	const len = s.dur - s.lines[2].at;
	return (
		<AbsoluteFill>
			<Planes dur={len} far={`${IMG}Titanomachy.png`} near={`${IMG}Wreck_New_02.jpg`} nearStyle={{scale: '0.66', translate: '0 -60px', boxShadow: '0 40px 120px rgba(0,0,0,0.8)'}} />
			<At x={960} y={960} anchor="c">
				<Title text="TITANOMACHY" size={140} color={ICE} at={20} />
			</At>
			<Credit side="right" y={110}>
				CCP images, composited in depth
			</Credit>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ E08 · the third verdict
export const E08: React.FC = () => {
	const L = useL();
	return (
		<AbsoluteFill style={{background: C.eveDeep}}>
			<Starfield seed="e8" drift={0.02} />
			<Cut at={0} to={L(2)} name="the map becomes a chronology">
				<Chronology />
			</Cut>
			<Cut at={L(2)} name="player-made history">
				<SovMap open={0} sides={0} clear={1} memorial={1} push={1.0} labels={0.4} />
				<At x={960} y={540} anchor="c">
					<div style={{background: 'rgba(5,8,13,0.82)', padding: '14px 50px 2px'}}>
						<Title text="PLAYER-MADE HISTORY" size={140} color={ICE} at={6} />
					</div>
				</At>
			</Cut>
		</AbsoluteFill>
	);
};

const Chronology: React.FC = () => {
	const f = useCurrentFrame();
	const clear = ip(f, [10, 50], [0, 1]);
	const steps = ['HALLOWEEN WAR', 'BATTLE · 27–28 JAN 2014', 'TITANOMACHY'];
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{translate: `0 ${-ip(f, [40, 90], [0, 140], inOut)}px`}}>
				<SovMap open={1 - clear} sides={1} waves={6} clear={clear} memorial={ip(f, [40, 60], [0, 1])} push={0.9} />
			</AbsoluteFill>
			<At x={960} y={900} anchor="c">
				<div style={{display: 'flex', alignItems: 'center', gap: 22}}>
					{steps.map((t, i) => (
						<React.Fragment key={t}>
							{i ? <span style={{fontFamily: F.mono, fontWeight: 700, fontSize: 50, color: ICE, opacity: ip(f, [50 + i * 12, 58 + i * 12], [0, 1])}}>→</span> : null}
							<Tag size={42} color={i === 1 ? C.red : ICE} at={50 + i * 12}>
								{t}
							</Tag>
						</React.Fragment>
					))}
				</div>
			</At>
			<At x={960} y={1010} anchor="c">
				<Tag size={36} color={ICE} at={90} border={false}>
					The game kept running
				</Tag>
			</At>
		</AbsoluteFill>
	);
};
