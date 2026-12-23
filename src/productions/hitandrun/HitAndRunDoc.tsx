/**
 * The Simpsons: Hit & Run - The Sequel We Never Got (GLITCHLAB long-form, 60 fps).
 * Hook (<10 s) -> official GLITCHLAB intro (3 s, unchanged) -> body. Timing: timeline.json (from the narration),
 * shots: edit.json, footage: clips.gen.ts (World of Longplays + the official trailer), graphics: kit.tsx.
 */
import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {Finish, GameplayClip, GameplayCredit, introDuck, LongForm, longFormMarks, theme} from '../../glitchlab';
import type {GameClip} from '../../glitchlab';
import {CLIPS} from './clips.gen';
import TL from './timeline.json';
import EDIT from './edit.json';
import {AirshipScene} from './Airship3D';
import {
	BeforeAfter, BigWord, Brackets, C, ChapterCard, Chip, Counter, DealMemo, Formula, Graphite, ip, ListPanel, MeterOverlay, Platforms,
	QuoteCard, SkyBackdrop, Source, Splits, Stamp, TermsCard, Timeline, VsSplit, Watermark,
} from './kit';

export const FPS = 60;
const fr = (s: number) => Math.round(s * FPS);
type Shot = {x?: string; at?: number; g?: string; o?: string; w?: number; rate?: number};
const E = EDIT as unknown as {hook: Shot[]; cards: Record<string, Shot>; beats: Record<string, Shot[]>};
export const HOOK_FRAMES = TL.hook_frames;
export const BODY_FRAMES = TL.body_frames;
const K03 = TL.beats.find((b) => b.id === 'k03')!;
/** Frames, from the start of the end screen, until the closing line has been spoken. */
const OUTRO_VO = fr(K03.start + K03.dur) - fr(TL.outro.start);

// ------------------------------------------------------------------ footage lookup
const GAME: Record<string, string> = {
	hr: 'The Simpsons: Hit & Run (PS2, 2003)',
	rr: 'The Simpsons: Road Rage (Xbox, 2001)',
	g3: 'Grand Theft Auto III (PS2, 2001)',
};
export const findClip = (x: string, at: number): {clip: GameClip; from: number} => {
	const cands = CLIPS.filter((c) => c.id.startsWith(x + '-') && /^\d{5}$/.test(c.id.slice(x.length + 1)));
	for (const c of cands) {
		const start = Number(c.id.slice(x.length + 1)) / 10;
		if (at >= start && at < start + c.dur) return {clip: c, from: at - start};
	}
	throw new Error(`no clip covers ${x} @ ${at}s: run scripts/hitandrun/clipplan.py + extract.py`);
};
export const creditOf = (x: string, clip: GameClip) =>
	x === 'hr-trailer-announce' ? 'The Simpsons: Hit & Run (2027 remaster) · official announce trailer · Activision / Beenox' : `${GAME[x.slice(0, 2)]} · ${clip.credit}`;

/** Narration spans in body frames, for ducking game sound under the voice. */
const VO_SPANS = TL.beats.map((b) => [fr(b.start) - 9, fr(b.end) + 12]);
const speaking = (bodyFrame: number) => VO_SPANS.some(([a, z]) => bodyFrame >= a && bodyFrame <= z);

const Foot: React.FC<{x: string; at: number; rate?: number; bodyFrom?: number; fit?: 'cover' | 'contain'; zoom?: number; credit?: boolean; mute?: boolean}> = ({
	x, at, rate = 1, bodyFrom, fit = 'cover', zoom = 1.06, credit = true, mute = false,
}) => {
	const {clip, from} = findClip(x, at);
	const vol = (f: number) => {
		if (mute) return 0;
		const base = x === 'hr-trailer-announce' ? 0.5 : 0.7;
		if (bodyFrom === undefined) return base * 0.3;
		return speaking(bodyFrom + f) ? base * 0.22 : base;
	};
	return (
		<AbsoluteFill>
			<GameplayClip clip={clip} from={from} rate={rate} fit={fit} zoomTo={zoom} credit={false} volume={vol} />
			{credit ? <GameplayCredit text={creditOf(x, clip)} size={19} /> : null}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ overlays on footage
const PlaceTag: React.FC<{text: string}> = ({text}) => (
	<div style={{position: 'absolute', left: 70, top: 70}}>
		<Chip text={text} size={36} delay={4} />
	</div>
);

const Overlay: React.FC<{o: string}> = ({o}) => {
	if (o.startsWith('p:')) return <PlaceTag text={o.slice(2)} />;
	switch (o) {
		case 'year2003':
			return <BigWord text="2003" sub="RADICAL ENTERTAINMENT · VIVENDI UNIVERSAL GAMES" />;
		case 'sales3m':
			return (
				<>
					<Counter to={3000000} suffix="+" label="COPIES SOLD BY JULY 2007" at={4} y={560} />
					<Source text="sales reported by Vivendi, via Wikipedia (The Simpsons: Hit & Run)" delay={10} />
				</>
			);
		case 'tgaChip':
			return (
				<div style={{position: 'absolute', left: 70, top: 70, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start'}}>
					<Chip text="OFFICIAL REVEAL · THE GAME AWARDS · DEC 10, 2026" color={C.cyan} delay={4} size={32} />
					<Chip text="REMASTER TRAILER · ACTIVISION / BEENOX" color={C.void} ink={C.ink} delay={14} size={26} />
				</div>
			);
		case 'rrChip':
			return (
				<div style={{position: 'absolute', left: 70, top: 70, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start'}}>
					<Chip text="THE SIMPSONS: ROAD RAGE · 2001" size={38} delay={4} />
					<Chip text="RADICAL ENTERTAINMENT · FOX INTERACTIVE / EA" color={C.void} ink={C.ink} size={26} delay={14} />
				</div>
			);
		case 'team60':
			return (
				<>
					<Counter to={60} prefix="~" label="DEVELOPERS · LATE 2001: START OVER" at={4} y={600} />
					<Source text="MinnMax, The Oral History of The Simpsons: Hit & Run (Nov 2023)" delay={10} />
				</>
			);
		case 'gtaChip':
			return (
				<div style={{position: 'absolute', left: 70, top: 70}}>
					<Chip text="GRAND THEFT AUTO III · 2001 · ROCKSTAR GAMES" size={36} color={C.magenta} ink={C.ink} delay={4} />
				</div>
			);
		case 'gtaKids':
			return (
				<>
					<BigWord text={'"GTA FOR KIDS"'} sub="HOW HIT & RUN WAS PITCHED · JOE McGINN, LEAD DESIGNER" size={170} y={360} />
					<Source text="GamesRadar+, interview with Joe McGinn (2023)" delay={10} />
				</>
			);
		case 'meter':
			return (
				<>
					<MeterOverlay at={8} fillDur={170} />
					<div style={{position: 'absolute', right: 150, top: 640, width: 420, textAlign: 'center', fontFamily: theme.font.mono, fontSize: 24, color: C.ink, background: 'rgba(6,6,8,0.7)', padding: 8}}>
						DIAGRAM · THE GAME&apos;S POLICE GAUGE
					</div>
				</>
			);
		case 'coins50':
			return <BigWord text="−50 COINS" sub="BUSTED. NOBODY DIES IN SPRINGFIELD." color={C.yellow} size={170} y={360} at={6} />;
		case 'lines12231':
			return (
				<>
					<Counter to={12231} label="RECORDED LINES OF DIALOGUE" at={4} y={600} />
					<Source text="Wikipedia (The Simpsons: Hit & Run), citing the game's production notes" delay={10} />
				</>
			);
		case 'yeardley':
			return (
				<div style={{position: 'absolute', left: 70, bottom: 150, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start'}}>
					<Chip text="YEARDLEY SMITH · LISA" size={40} delay={4} />
					<Chip text="MORE LINES THAN A FULL SEASON OF THE SHOW" color={C.void} ink={C.yellow} size={30} delay={16} />
				</div>
			);
		case 'kang':
			return (
				<div style={{position: 'absolute', left: 70, top: 70, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start'}}>
					<Chip text="KANG & KODOS" size={40} color={C.green} delay={4} />
					<Chip text={'ALIEN REALITY SHOW: "FOOLISH EARTHLINGS"'} color={C.void} ink={C.ink} size={30} delay={16} />
				</div>
			);
		case 'cards49':
			return <Counter to={49} label="COLLECTOR CARDS · 7 PER LEVEL" at={10} y={600} />;
		case 'splits':
			return <Splits />;
		case 'waspcam':
			return (
				<div style={{position: 'absolute', left: 70, top: 70}}>
					<Chip text="THE REVEAL OPENS IN WASP-CAMERA VIEW" color={C.yellow} size={34} delay={6} />
				</div>
			);
		default:
			return null;
	}
};

// ------------------------------------------------------------------ graphics
const Dim: React.FC<{x: string; at: number; children: React.ReactNode; amount?: number}> = ({x, at, children, amount = 0.55}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{filter: `blur(10px) brightness(${1 - amount})`, transform: 'scale(1.08)'}}>
			<Foot x={x} at={at} credit={false} mute />
		</AbsoluteFill>
		{children}
	</AbsoluteFill>
);

const Graphic: React.FC<{g: string; bodyFrom: number}> = ({g, bodyFrom}) => {
	const f = useCurrentFrame();
	const {durationInFrames: D} = useVideoConfig();
	switch (g) {
		case 'gap':
			return (
				<Graphite>
					<div style={{position: 'absolute', left: 160, right: 160, top: 520, height: 10, background: C.grey, opacity: 0.4}} />
					<div style={{position: 'absolute', left: 160, top: 520, height: 10, width: `${ip(f, [6, D - 20], [0, 1600 / 16], theme.ease.inOut)}%`, maxWidth: 1600, background: `linear-gradient(90deg, ${C.yellow}, ${C.magenta})`}} />
					<div style={{position: 'absolute', left: 160, top: 380, fontFamily: theme.font.display, fontSize: 120, color: C.yellow}}>2003</div>
					<div style={{position: 'absolute', right: 160, top: 380, fontFamily: theme.font.display, fontSize: 120, color: C.cyan, opacity: ip(f, [D - 50, D - 30], [0.15, 1])}}>2026</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: theme.font.mono, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.ink}}>
						{Math.max(0, Math.round(ip(f, [6, D - 20], [0, 23], theme.ease.inOut)))} YEARS · NO SEQUEL
					</div>
				</Graphite>
			);
		case 'lawsuit':
			return (
				<Dim x="rr" at={1596}>
					<DealMemo x={560} w={800} title="SEGA OF AMERICA v. FOX INTERACTIVE ET AL." from="Sega (Crazy Taxi, 1999)"
						to="Fox Interactive · Electronic Arts · Radical Entertainment"
						lines={[['CLAIM', 'Patent infringement', 30], ['GAME', 'The Simpsons: Road Rage', 60], ['OUTCOME', 'SETTLED PRIVATELY', 100, true]]} />
					<Source text="Wikipedia (The Simpsons: Road Rage), case settled in private mediation" delay={30} />
				</Dim>
			);
		case 'vsRR':
			return (
				<VsSplit a={<Foot x="rr" at={1356} credit={false} bodyFrom={bodyFrom} />} b={<Foot x="hr-b" at={30} credit={false} mute />}
					la="ROAD RAGE · 2001" lb="HIT & RUN · 2003" na="KEPT: THE DRIVING" nb="NEW: ON FOOT · OPEN TOWN · STORY" />
			);
		case 'formula':
			return (
				<Formula result="HIT & RUN" items={[
					{name: 'GTA III', year: '2001', gave: 'THE OPEN CITY', child: <Foot x="g3-a" at={20} credit={false} mute />},
					{name: 'Driver', year: '1999', gave: 'DRIFTING + CAR PHYSICS'},
					{name: 'Super Mario 64', year: '1996', gave: 'JUMPING + CAMERA'},
				]} />
			);
		case 'vsPolice':
			return (
				<VsSplit a={<Foot x="g3-c" at={22} credit={false} mute />} b={<Foot x="hr-g" at={74} credit={false} bodyFrom={bodyFrom} />}
					la="GTA III · WANTED LEVEL" lb="HIT & RUN · HIT & RUN METER" na="CRIME HAS CONSEQUENCES" nb="BUSTED = A 50-COIN FINE" />
			);
		case 'mapStats':
			return (
				<Dim x="hr-c" at={90} amount={0.45}>
					<div style={{position: 'absolute', left: 120, top: 150, display: 'flex', gap: 60}}>
						{[['3', 'MAPS'], ['7', 'LEVELS'], ['5', 'PLAYABLE CHARACTERS']].map(([n, l], i) => (
							<div key={l} style={{opacity: ip(f, [i * 10, i * 10 + 14], [0, 1]), transform: `translateY(${ip(f, [i * 10, i * 10 + 14], [40, 0])}px)`}}>
								<div style={{fontFamily: theme.font.display, fontSize: 230, color: C.yellow, lineHeight: 1}}>{n}</div>
								<div style={{fontFamily: theme.font.mono, fontWeight: 700, fontSize: 34, color: C.ink, letterSpacing: 4}}>{l}</div>
							</div>
						))}
					</div>
					<div style={{position: 'absolute', left: 120, top: 560, display: 'flex', gap: 18, flexWrap: 'wrap', width: 1600}}>
						{['HOMER', 'BART', 'LISA', 'MARGE', 'APU'].map((n, i) => (
							<Chip key={n} text={n} size={40} delay={36 + i * 6} color={i % 2 ? C.cyan : C.yellow} />
						))}
					</div>
					<div style={{position: 'absolute', left: 120, top: 700, display: 'flex', gap: 16, flexWrap: 'wrap', width: 1700}}>
						{["KWIK-E-MART", "MOE'S TAVERN", 'SPRINGFIELD ELEMENTARY', "THE ANDROID'S DUNGEON"].map((n, i) => (
							<Chip key={n} text={n} size={30} delay={70 + i * 6} color={C.void} ink={C.ink} />
						))}
					</div>
				</Dim>
			);
		case 'writers':
			return (
				<Dim x="hr-h" at={22}>
					<ListPanel title="WRITTEN BY THE SHOW'S WRITERS" x={120} y={170} w={1000}
						items={[['Matt Selman', 'writer'], ['Tim Long', 'writer'], ['Matt Warburton', 'writer']]}
						note="Voices: the real Simpsons cast" />
				</Dim>
			);
		case 'tlSequel':
			return <Timeline from={2002.4} to={2004.2} focus={[2003, 2004]} dur={D} title="AFTER LAUNCH · SEPT 2003" />;
		case 'minnmax':
			return (
				<Dim x="hr-h" at={128} amount={0.6}>
					<QuoteCard quote="Blimps. Airships. Planes. And time travel." who="John Melchior & Chris Mitchell" role="producer / designer, Radical"
						source="MinnMax, 'The Oral History Of The Simpsons: Hit & Run' (Nov 20, 2023) · paraphrased" size={78} />
				</Dim>
			);
		case 'airship3d':
		case 'airshipLift':
			return (
				<AbsoluteFill>
					<AirshipScene lift={g === 'airshipLift'} />
					{g === 'airship3d' ? (
						<>
							<div style={{position: 'absolute', left: 80, top: 80, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start'}}>
								<Chip text="THE SEQUEL'S IDEAS" size={40} delay={4} />
								{['BLIMPS & AIRSHIPS', 'PLANES', 'TIME TRAVEL'].map((t, i) => <Chip key={t} text={t} size={34} delay={20 + i * 14} color={[C.yellow, C.cyan, C.magenta][i]} ink={i === 2 ? C.ink : C.void} />)}
							</div>
							<div style={{position: 'absolute', right: 70, bottom: 150, fontFamily: theme.font.mono, fontSize: 24, color: C.ink, background: 'rgba(6,6,8,0.7)', padding: '8px 14px'}}>
								GLITCHLAB 3D ILLUSTRATION · NOT GAME FOOTAGE
							</div>
						</>
					) : (
						<div style={{position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', fontFamily: theme.font.display, fontSize: 110, color: C.ink,
							textShadow: '0 8px 30px rgba(0,0,0,0.5)', opacity: ip(f, [10, 30], [0, 1])}}>
							MAYBE, JUST MAYBE…
						</div>
					)}
				</AbsoluteFill>
			);
		case 'deal5':
			return (
				<Dim x="hr-j" at={4}>
					<DealMemo x={140} w={880} title="FIVE MORE SIMPSONS GAMES" from="per producer John Melchior (MinnMax, 2023)" to="Vivendi Universal Games"
						lines={[['GAMES', '5', 24, true], ['PRICE', 'Less than the first game cost', 60], ['DECISION', 'Turned down', 110]]} stampAt={150} stamp="REJECTED" />
					<div style={{position: 'absolute', right: 120, top: 330, width: 700}}>
						<QuoteCardMini q="Why? “I don't know.”" who="John Melchior, producer" at={190} />
					</div>
				</Dim>
			);
		case 'mcginn':
			return (
				<SkyBackdrop dim={0.35}>
				</SkyBackdrop>
			);
		case 'deal3':
			return (
				<Dim x="hr-p" at={20} amount={0.5}>
					<DealMemo x={160} w={860} title="THREE SEQUELS" from="Gracie Films (producer of The Simpsons)" to="the publisher (Vivendi Universal Games)"
						lines={[['SEQUELS', '3', 30, true], ['RIGHTS', 'All Simpsons rights', 80], ['CAST', 'Voice actors included', 130], ['LICENCE FEE', '$0', 190, true]]} />
					<div style={{position: 'absolute', right: 110, top: 200, width: 640}}>
						<Chip text="JOE McGINN'S ACCOUNT" size={36} delay={20} />
						<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 44, color: C.ink, marginTop: 24, lineHeight: 1.2, opacity: ip(f, [30, 44], [0, 1])}}>
							Lead designer, The Simpsons: Hit &amp; Run (Radical Entertainment)
						</div>
					</div>
					<Source text="Joe McGinn, YouTube comment (Nov 2024), reported by GamesRadar+ and GameSpot" delay={40} />
				</Dim>
			);
		case 'quoteZero':
			return (
				<Dim x="hr-p" at={20} amount={0.7}>
					<QuoteCard quote="“The preferred price of zero dollars.” … “Some crazy person at the publisher – we never found out who – said no.”" who="Joe McGinn"
						role="lead designer" source="YouTube comment, Nov 2024 · GamesRadar+ (Nov 22, 2024) · GameSpot (Nov 25, 2024)" size={66} />
					<Stamp text="NO" at={D - fr(1.6)} x={1550} y={760} size={170} />
				</Dim>
			);
		case 'knowDont':
			return (
				<Graphite>
					<ListPanel title="WHAT DEVELOPERS SAY" accent={C.yellow} x={110} y={170} w={820}
						items={[['A sequel was in the works', 'Radical, from 2003'], ['5-game deal turned down', 'John Melchior, MinnMax 2023'], ['3 sequels at $0 turned down', 'Joe McGinn, 2024']]} />
					<ListPanel title="WHAT WE DON'T KNOW" accent={C.magenta} x={990} y={170} w={820} at={30}
						items={[['Why the publisher said no', 'Vivendi never explained it publicly'], ['Who made the call', '"we never found out who" (McGinn)']]} />
				</Graphite>
			);
		case 'tlAfter':
			return <Timeline from={2006.4} to={2012.6} focus={[2007, 2012]} dur={D} title="WHAT HAPPENED NEXT" />;
		case 'mods':
			return (
				<Dim x="hr-n" at={52}>
					<ListPanel title="KEPT ALIVE BY FANS" x={120} y={170} w={1000} accent={C.cyan}
						items={[['Fully Connected Map Mod', 'every level stitched into one Springfield'], ['Futurama: Hit & Run', 'total-conversion fan mod, praised by McGinn'], ['Unofficial patches', 'PC community fixes']]}
						note="Fan projects named for context; not shown here." />
				</Dim>
			);
		case 'quoteSpeed':
			return (
				<Dim x="hr-k" at={30}>
					<QuoteCard quote="“I don't think we knew about a single one of these optimizations.”" who="Joe McGinn" role="lead designer, on the speedrun community"
						source="GamesRadar+ (Nov 22, 2024)" size={72} accent={C.green} />
				</Dim>
			);
		case 'ue5':
			return (
				<Dim x="hr-q" at={50}>
					<DealMemo x={160} w={900} kicker="FAN PROJECT · CASE FILE" stampY={290} stampSize={92} title="UE5 FAN REMAKE" from="Reuben 'Reubs' Ward (fan project, from 2021)"
						lines={[['STATUS', 'Unofficial fan project', 30], ['RELEASE', 'Never released to the public', 70]]} stampAt={130} stamp="UNRELEASED" />
					<Source text="PC Gamer · NME · Nintendo Life (2021–2023)" delay={30} />
				</Dim>
			);
		case 'tl2026':
			return (
				<Graphite>
					<ListPanel title="2026: THE HINTS" x={120} y={150} w={1680} accent={C.yellow}
						items={[['March · Matt Selman, showrunner', '"Never say never." (People)'], ['August · D23', 'Matt Groening: "I think the original game is coming back in some form."']]} />
				</Graphite>
			);
		case 'groening':
			return (
				<SkyBackdrop dim={0.2}>
				</SkyBackdrop>
			);
		case 'beenox':
			return (
				<Dim x="hr-trailer-announce" at={15} amount={0.5}>
					<div style={{position: 'absolute', left: 120, top: 220, display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start'}}>
						<Chip text="DEVELOPER · BEENOX" size={60} delay={4} />
						<Chip text="Crash Team Racing Nitro-Fueled · Tony Hawk's · Call of Duty" color={C.void} ink={C.ink} size={32} delay={16} />
						<Chip text="PUBLISHER · ACTIVISION" size={60} color={C.cyan} delay={30} />
						<Chip text="with 20th Century Games" color={C.void} ink={C.ink} size={32} delay={42} />
					</div>
					<Source text="Activision blog, Dan Noel, 'The Rumors Are True' (Dec 10, 2026)" delay={30} />
				</Dim>
			);
		case 'terms':
			return (
				<Dim x="hr-trailer-announce" at={13} amount={0.6}>
					<TermsCard />
					<Source text="Activision: 'fully remastered and modernized' · Steam: 'completely rebuilt… reimagined from the ground up'" delay={40} />
				</Dim>
			);
		case 'beforeAfter':
			return (
				<BeforeAfter la="2003 · PS2" lb="2027 · REMASTER (OFFICIAL SCREENSHOT)"
					before={<Foot x="hr-a" at={62} credit={false} mute fit="cover" zoom={1} />}
					after={<Img src={staticFile('hitandrun/stills/remaster-house.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />} />
			);
		case 'platforms':
			return (
				<AbsoluteFill>
					<SkyBackdrop dim={0.15} />
					<Platforms />
					<Source text="Activision blog (Dec 10, 2026) · Steam store page" delay={40} />
				</AbsoluteFill>
			);
		case 'tlAll':
			return <Timeline from={2001.2} to={2027.3} dur={D} title="2001 → 2027" />;
		case 'callback':
			return (
				<Graphite grid={false}>
					<div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: theme.font.display, fontSize: 170, color: C.grey, opacity: ip(f, [0, 12], [0, 1])}}>
						2003: <span style={{color: C.red}}>NO.</span>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: theme.font.display, fontSize: 170, color: C.yellow, opacity: ip(f, [fr(2.2), fr(2.6)], [0, 1]),
						textShadow: `6px 0 0 ${C.magenta}, -6px 0 0 ${C.cyan}`}}>
						2027: ANOTHER SHOT.
					</div>
				</Graphite>
			);
		default:
			return <Graphite />;
	}
};

const QuoteCardMini: React.FC<{q: string; who: string; at: number}> = ({q, who, at}) => {
	const f = useCurrentFrame() - at;
	return (
		<div style={{opacity: ip(f, [0, 12], [0, 1]), transform: `translateY(${ip(f, [0, 14], [30, 0])}px)`, background: 'rgba(6,6,8,0.85)', borderLeft: `8px solid ${C.yellow}`, padding: '26px 30px'}}>
			<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 58, color: C.ink}}>{q}</div>
			<div style={{fontFamily: theme.font.mono, fontSize: 28, color: C.yellow, marginTop: 12}}>{who}</div>
		</div>
	);
};

// McGinn / Groening title cards use SkyBackdrop + text: render text over it here
const McGinnCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SkyBackdrop dim={0.35} />
			<Brackets inset={60} color={C.yellow} />
			<div style={{position: 'absolute', left: 160, top: 300}}>
				<div style={{fontFamily: theme.font.mono, fontWeight: 700, fontSize: 36, letterSpacing: 8, color: C.yellow, opacity: ip(f, [0, 10], [0, 1])}}>ONE YEAR LATER · NOVEMBER 2024</div>
				<div style={{fontFamily: theme.font.display, fontSize: 200, color: C.ink, lineHeight: 1.02, opacity: ip(f, [6, 18], [0, 1]), textShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>JOE McGINN</div>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 50, color: C.ink, opacity: ip(f, [14, 26], [0, 1])}}>Lead designer · The Simpsons: Hit &amp; Run</div>
			</div>
		</AbsoluteFill>
	);
};
const GroeningCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<SkyBackdrop dim={0.25} />
			<QuoteCard quote="“I think the original game is coming back in some form.”" who="Matt Groening" role="creator of The Simpsons, D23 (Aug 2026)"
				source="D23, August 2026 · reported by PC Gamer and VGC" size={76} backed />
			<div style={{position: 'absolute', right: 170, bottom: 200, opacity: ip(f, [fr(5), fr(5.4)], [0, 1])}}>
				<Chip text={'MATT SELMAN: "OR NOT."'} size={44} color={C.magenta} ink={C.ink} delay={fr(5)} />
			</div>
		</AbsoluteFill>
	);
};

const ShotView: React.FC<{s: Shot; bodyFrom: number}> = ({s, bodyFrom}) => {
	if (s.g === 'mcginn') return <McGinnCard />;
	if (s.g === 'groening') return <GroeningCard />;
	if (s.g) return <Graphic g={s.g} bodyFrom={bodyFrom} />;
	return (
		<AbsoluteFill>
			<Foot x={s.x!} at={s.at!} rate={s.rate} bodyFrom={bodyFrom} />
			{s.o ? <Overlay o={s.o} /> : null}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ hook
const Hook: React.FC = () => {
	const f = useCurrentFrame();
	const cut = fr(0.62);
	const shots = E.hook;
	const i = Math.min(shots.length - 1, Math.floor(f / cut));
	const stampAt = fr(TL.hook.end - 0.45);
	const memoIn = fr(1.0);
	return (
		<AbsoluteFill style={{background: C.void}}>
			<AbsoluteFill style={{transform: `scale(${ip(f % cut, [0, cut], [1.12, 1.02])})`}}>
				{shots.map((s, k) => (
					<Sequence key={k} from={k * cut} durationInFrames={k === shots.length - 1 ? HOOK_FRAMES - k * cut : cut} layout="none">
						{k === i ? <Foot x={s.x!} at={s.at!} credit={false} /> : null}
					</Sequence>
				))}
			</AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(90deg, rgba(6,6,8,0) 30%, rgba(6,6,8,0.65) 60%)`}} />
			<Sequence from={memoIn} layout="none">
				<DealMemo x={1010} w={780} title="THE OFFER" from="Gracie Films" to="the publisher"
					lines={[['SEQUELS', '3', 0, true], ['RIGHTS', 'All Simpsons rights', fr(0.95)], ['CAST', 'Voice cast included', fr(2.2)], ['LICENCE FEE', '$0', fr(3.3), true]]}
					stampAt={stampAt - memoIn} stamp="DECLINED" />
			</Sequence>
			<Sequence from={fr(5.6)} layout="none">
				<Source text="Joe McGinn, lead designer (2024) · reported by GamesRadar+ and GameSpot" />
			</Sequence>
			<GameplayCredit text="The Simpsons: Hit & Run (PS2, 2003) · Gameplay: Spazbo4 · World of Longplays · longplays.org · trailer: Activision" />
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ body
const Body: React.FC = () => {
	const out = fr(TL.outro.start);
	const items: React.ReactNode[] = [];
	for (const s of TL.sections) {
		const c = E.cards[s.id];
		items.push(
			<Sequence key={`card-${s.id}`} from={fr(s.start)} durationInFrames={fr(s.card_end) - fr(s.start)} name={`Card ${s.num}`}>
				<ChapterCard num={s.num} title={s.title} sub={s.sub}>
					<Foot x={c.x!} at={c.at!} bodyFrom={fr(s.start)} />
				</ChapterCard>
			</Sequence>,
		);
	}
	for (const b of TL.beats) {
		const shots = E.beats[b.id] ?? [];
		if (!shots.length) continue;
		const a = b.id === 'c01' ? 0 : fr(b.start);
		const z = fr(b.vis_end);
		const W = shots.reduce((t, s) => t + (s.w ?? 1), 0);
		let t = a;
		shots.forEach((s, k) => {
			const len = k === shots.length - 1 ? z - t : Math.round(((z - a) * (s.w ?? 1)) / W);
			items.push(
				<Sequence key={`${b.id}-${k}`} from={t} durationInFrames={len} name={`${b.id}.${k} ${s.g ?? s.x}`}>
					<ShotView s={s} bodyFrom={t} />
				</Sequence>,
			);
			t += len;
		});
	}
	return (
		<AbsoluteFill style={{background: C.void}}>
			{items}
			<Sequence from={out} name="End screen">
				<Video
					src={staticFile('hitandrun/brand/outro.mp4')}
					style={{width: '100%', height: '100%'}}
					// The end screen's own sound stays low under the closing line (k03), then comes up.
					volume={(f) => interpolate(f, [OUTRO_VO - 12, OUTRO_VO + 24], [0.12, 0.8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
				/>
			</Sequence>
			{TL.beats.map((b) => (
				<Sequence key={`vo-${b.id}`} from={fr(b.start)} durationInFrames={fr(b.dur) + 30} name={`VO ${b.id}`} layout="none">
					<Audio src={staticFile(`hitandrun/vo/${b.id}.wav`)} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ whole film
export const HitAndRunDoc: React.FC = () => {
	const frame = useCurrentFrame();
	const {introFrom, bodyFrom} = longFormMarks(HOOK_FRAMES);
	const outroAt = bodyFrom + fr(TL.outro.start);
	return (
		<AbsoluteFill style={{background: C.void}}>
			<LongForm
					hookFrames={HOOK_FRAMES}
					hook={
						<>
							<Finish grain={0.05} vignette={0.25} grade="contrast(1.05) saturate(1.08)"><Hook /></Finish>
							<Sequence from={fr(TL.hook.start)} layout="none">
								<Audio src={staticFile(`hitandrun/vo/${TL.hook.id}.wav`)} />
							</Sequence>
						</>
					}
					music={{src: 'hitandrun/audio/score.wav', volume: 1, loop: false}}
				>
					<Finish grain={0.05} vignette={0.25} grade="contrast(1.05) saturate(1.08)"><Body /></Finish>
				</LongForm>
			<Audio src={staticFile('hitandrun/audio/sfx.wav')} volume={() => introDuck(frame, HOOK_FRAMES)} name="SFX" />
			<Sequence durationInFrames={introFrom} layout="none"><Watermark /></Sequence>
			<Sequence from={bodyFrom} durationInFrames={outroAt - bodyFrom} layout="none"><Watermark /></Sequence>
		</AbsoluteFill>
	);
};

export const HIT_AND_RUN_FRAMES = TL.hook_frames + 180 + TL.body_frames;
