/** Chapters 1-3: the missing hit, the vocabulary, the spin, and the two lines you can count. */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {theme} from '../../glitchlab';
import {Bench, C, Chip, F, Foot, GP, ip, lin, on, Panel, Px, SP, Src, Tag, Txt} from './kit';

const Tick: React.FC<{x: number; y: number; o?: number; color?: string; h?: number; s?: number; glow?: number}> = ({x, y, o = 1, color = C.cyan, h = 130, s = 1, glow = 0}) => (
	<div style={{position: 'absolute', left: x - 13, top: y - h / 2, width: 26, height: h, background: color, opacity: o, transform: `scaleY(${s})`, boxShadow: glow ? `0 0 ${40 * glow}px ${color}` : 'none'}} />
);
const Swinger: React.FC<{x: number; y: number; s: number; hits: number[]; dummy?: boolean; f: number}> = ({x, y, s, hits, dummy = true, f}) => {
	const last = hits.filter((h) => f >= h).pop();
	const t = last === undefined ? 99 : f - last;
	const hit = t < 11;
	return (
		<div style={{position: 'absolute', left: x, top: y}}>
			<Px map={hit ? SP.guyHit : SP.guy} s={s} style={{transform: `translateX(${hit ? 1.5 * s : 0}px)`}} />
			{dummy ? (
				<div style={{position: 'absolute', left: 15.5 * s, top: 0, transform: `translateX(${t < 16 ? Math.sin(t * 1.4) * (16 - t) * 0.09 * s : 0}px)`}}>
					<Px map={SP.dummy} s={s} tint={t < 4 ? '#ffffff' : undefined} />
				</div>
			) : null}
			{t < 14 ? <div style={{position: 'absolute', left: 14 * s, top: 5 * s, opacity: 1 - t / 14}}>
				{[0, 45, 90, 135].map((a) => <div key={a} style={{position: 'absolute', left: 0, top: 0, width: (3 + t * 0.35) * s * 2, height: s * 0.6, background: C.amber, transform: `translate(-50%,-50%) rotate(${a}deg)`}} />)}
			</div> : null}
		</div>
	);
};

/** Cold open: one little guy, one row of marks, no totals. */
const Open: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const hits = [2, c.sw, c.sw + 60, c.extra, c.extra + 24];
	const crowd = on(f, c.crowd, 20);
	const card = on(f, c.card, 18) * (1 - on(f, c.sw - 14, 12));
	const xs = [0, 1, 2, 3, 3.4].map((v) => 560 + v * 235);
	return (
		<Bench>
			<AbsoluteFill style={{transform: `scale(${1 - 0.28 * crowd})`, transformOrigin: '50% 60%'}}>
				<Swinger x={610} y={250} s={25} hits={hits} f={f} />
				<div style={{position: 'absolute', left: 420, top: 604, width: 1080, height: 10, background: C.line}} />
				<div style={{opacity: 1 - crowd}}>
					<div style={{position: 'absolute', left: 480, top: 826, width: 1010, height: 6, background: C.line}} />
					{hits.map((h, i) => <Tick key={i} x={xs[i]} y={828} o={f >= h ? 1 : 0} color={i === 4 ? C.magenta : C.cyan} s={ip(f, [h, h + 8], [1.7, 1])} glow={f >= h ? 1 - on(f, h, 26) : 0} />)}
				</div>
			</AbsoluteFill>
			{crowd > 0 ? Array.from({length: 30}, (_, i) => {
				const a = random(`a${i}`) * Math.PI * 2, r = 560 + random(`r${i}`) * 420, p = on(f, c.crowd + i * 2.2, 10);
				const bob = Math.abs(Math.sin(f * 0.11 + i)) * 16, close = ip(f, [c.crowd, c.crowd + 200], [1.25, 0.86], lin);
				const x = 960 + Math.cos(a) * r * close * 1.12, y = 520 + Math.sin(a) * r * 0.62 * close;
				return <Px key={i} map={i % 5 === 0 ? SP.foe : SP.blob} s={11} style={{position: 'absolute', left: x - 55, top: y - 44 - bob, opacity: p}} pal={i % 3 === 0 ? {n: '#c65ad8', N: '#7a2f8c'} : undefined} />;
			}) : null}
			{card > 0 ? (
				<div style={{position: 'absolute', left: 1180, top: 190, transform: `translateY(${(1 - card) * -120}px) rotate(2deg)`, opacity: card, background: C.panel, border: `6px solid ${C.magenta}`, width: 400, height: 520, textAlign: 'center'}}>
					<div style={{display: 'flex', justifyContent: 'center', marginTop: 54, gap: 26}}><Px map={SP.blade} s={24} /><Px map={SP.blade} s={24} tint={C.magenta} /></div>
					<div style={{fontFamily: F.d, fontSize: 92, color: C.ink, lineHeight: 1.02, marginTop: 46}}>EXTRA<br />ATTACK</div>
				</div>
			) : null}
			<div style={{opacity: on(f, c.extra + 4, 8) * (1 - crowd)}}><Chip text="EXTRA ATTACK" color={C.magenta} ink={C.ink} size={44} style={{position: 'absolute', left: 1192, top: 660}} /></div>
			<Tag text="ILLUSTRATION" />
		</Bench>
	);
};

/** 'Did you catch what went wrong?' Replays the close pair; keeps the count for chapter 3. */
const Replay: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const X = (t: number) => 470 + t * 330;
	const pair = on(f, c.pair, 12), gone = on(f, c.gone, 26);
	return (
		<Bench>
			<Tag text="ILLUSTRATION" />
			<Swinger x={760} y={170} s={18} hits={[c.pair + 4, c.pair + 28]} f={f} />
			<div style={{position: 'absolute', left: 400, top: 700, width: 1120, height: 8, background: C.line}} />
			<Tick x={X(0)} y={704} h={170} glow={pair * (1 - gone)} />
			<Tick x={X(0.4)} y={704} h={170} color={C.magenta} glow={pair * (1 - gone)} />
			<Tick x={X(1)} y={704} h={170} o={1 - gone * 0.86} color={gone > 0.5 ? C.grey : C.cyan} />
			<div style={{position: 'absolute', left: X(0) - 50, top: 590, width: 230, height: 228, border: `8px solid ${C.ink}`, opacity: pair}} />
			<Txt x={X(0.4) - 70} y={840} size={40} color={C.magenta} o={on(f, c.gone - 20)}>the extra one</Txt>
			<Txt x={X(1) + 40} y={600} size={40} color={C.ink} o={on(f, c.gone)}>the next regular one</Txt>
			<svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}><path d={`M ${X(0.4)} 610 C ${X(0.5)} 520, ${X(0.9)} 520, ${X(1)} 606`} fill="none" stroke={C.magenta} strokeWidth={8} pathLength={1} strokeDasharray={`${gone} 1`} /></svg>
			<Txt x={960} y={930} size={48} align="center" w={1400} o={on(f, c.same)}>You got an upgrade. <span style={{color: C.amber}}>You hit about as often as before.</span></Txt>
		</Bench>
	);
};

/** 'two little lines on a screen' */
const TwoLines: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const p = ip(f, [c.lines, c.lines + 40], [0, 1]);
	return (
		<Bench>
			<div style={{position: 'absolute', left: 260, top: 430, width: 1400 * p, height: 22, background: C.cyan}} />
			<div style={{position: 'absolute', left: 260, top: 610, width: 1400 * ip(f, [c.lines + 10, c.lines + 52], [0, 1]), height: 22, background: C.magenta}} />
		</Bench>
	);
};

const TOOLS: [string, string, string, string][] = [['CLAUDE', C.amber, 'Spaceshooter 3', 'Casmo'], ['CHATGPT', C.green, 'A Última Chama', 'LaddasOriginal'], ['CODEX', C.cyan, 'Slotbound · BX3D', 'Optima Arch · Benj Edwards']];
const Tools: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	return (
		<Bench>
			<Txt x={960} y={150} size={96} font="d" align="center" w={1700} o={on(f, 2)}>PEOPLE MAKING GAMES WITH…</Txt>
			{TOOLS.map(([t, col, g, by], i) => {
				const p = on(f, [c.t0, c.t1, c.t2][i], 14);
				return (
					<Panel key={t} x={130 + i * 570} y={360 + (1 - p) * 60} w={520} h={440} o={p} color={col}>
						<div style={{background: col, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.d, fontSize: 104, color: C.void}}>{t}</div>
						<div style={{padding: '46px 34px'}}><div style={{fontFamily: F.s, fontWeight: 700, fontSize: 50, color: C.ink, lineHeight: 1.1}}>{g}</div><div style={{fontFamily: F.m, fontSize: 31, color: C.grey, marginTop: 20, lineHeight: 1.25}}>{by}</div></div>
					</Panel>
				);
			})}
		</Bench>
	);
};

const Question: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Foot {...(p.foot as {x: string; from: number})} dim={0.45} />
			<Txt x={960} y={330} size={150} font="d" align="center" w={1900} o={on(f, 0, 10)} style={{textShadow: '0 10px 50px rgba(0,0,0,.8)', lineHeight: 1.04}}>WHY WOULD ANYBODY START</Txt>
			<Txt x={960} y={530} size={230} font="d" align="center" w={1800} color={C.magenta} o={on(f, c.second, 8)} style={{transform: `scale(${ip(f, [c.second, c.second + 12], [1.25, 1])})`, textShadow: '0 10px 50px rgba(0,0,0,.8)', lineHeight: 1.04}}>A SECOND RUN?</Txt>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- chapter 2
const Karpathy: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const v = on(f, c.vibe, 12);
	return (
		<Bench tint={C.magenta}>
			<Txt x={140} y={190} size={54} font="m" color={C.cyan} o={on(f, c.date)}>FEBRUARY 2025</Txt>
			<Txt x={134} y={266} size={150} font="d" o={on(f, c.name, 16)}>ANDREJ KARPATHY</Txt>
			<Txt x={134} y={476} size={300} font="d" color={C.magenta} o={v} style={{transform: `scale(${ip(f, [c.vibe, c.vibe + 12], [1.18, 1])})`, transformOrigin: 'left center', letterSpacing: 2}}>VIBE CODING</Txt>
		</Bench>
	);
};
const STEPS = ['DESCRIBE', 'LET IT CHANGE', 'RUN IT', 'SAY WHAT BROKE'];
/** Three actions on the creator's own build: request, test, correction. */
const Loop: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const cu = [c.s0, c.s1, c.s2, c.s3];
	const act = cu.reduce((a, k, i) => (f >= k ? i : a), -1);
	const q = on(f, c.quote ?? 1e9, 18);
	return (
		<Bench>
			<Tag text="ILLUSTRATION · ORIGINAL TEXT, NOT A REAL CHAT" />
			{STEPS.map((s, i) => (
				<div key={s} style={{position: 'absolute', left: 64, top: 160 + i * 150, width: 560, height: 122, background: act === i ? C.magenta : C.panel, border: `4px solid ${act >= i ? C.magenta : C.line}`, opacity: 0.25 + 0.75 * on(f, cu[i]), display: 'flex', alignItems: 'center', gap: 24, paddingLeft: 26, boxSizing: 'border-box'}}>
					<span style={{fontFamily: F.d, fontSize: 62, color: act === i ? C.ink : C.magenta, width: 44}}>{i + 1}</span><span style={{fontFamily: F.s, fontWeight: 700, fontSize: 44, color: C.ink}}>{s}</span>
				</div>
			))}
			<div style={{position: 'absolute', left: 690, top: 160, width: 1166, height: 572, overflow: 'hidden', border: `4px solid ${C.line}`, background: C.void}}>
				<div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.6073)', transformOrigin: '0 0'}}>
					<Foot {...(p.foot as {x: string})} from={act >= 3 ? (p.from3 as number) : (p.from as number)} credit={null} dim={act >= 2 ? 0 : 0.72} />
				</div>
				{act < 2 ? <div style={{position: 'absolute', left: 60, top: 170, right: 60, fontFamily: F.s, fontWeight: 700, fontSize: 56, color: C.ink, lineHeight: 1.18}}>
					{act >= 1 ? <span style={{color: C.cyan}}>working on it…</span> : (p.t1 as string) ?? 'Make the exit door open when the room is clear.'}
				</div> : null}
				{act >= 3 ? <Chip text={(p.t3 as string) ?? '“It opens. Now it’s too easy to miss.”'} color={C.magenta} ink={C.ink} size={36} style={{position: 'absolute', left: 30, bottom: 30}} o={on(f, c.s3 + 8)} /> : null}
				<Chip text="MY GAME · CREATOR’S OWN BUILD" color={C.amber} size={26} style={{position: 'absolute', right: 0, top: 0}} />
			</div>
			{q > 0 ? <div style={{position: 'absolute', left: 64, right: 64, top: 800, opacity: q, borderLeft: `12px solid ${C.cyan}`, paddingLeft: 30}}>
				<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 62, color: C.ink}}>“…forget that the code even exists”</div>
				<div style={{fontFamily: F.m, fontSize: 29, color: C.grey, marginTop: 10}}>Andrej Karpathy, Feb 2025 · quoted by Simon Willison, “Vibe coding” (19 Mar 2025)</div>
			</div> : null}
		</Bench>
	);
};
/** Same window, two very different people. */
const TwoPeople: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const same = on(f, c.same), split = on(f, c.reads) * (1 - same);
	const Win: React.FC<{x: number; read: boolean}> = ({x, read}) => (
		<Panel x={x} y={200} w={780} h={560}>
			<div style={{height: 54, background: C.line, display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 18}}>{[0, 1, 2].map((i) => <span key={i} style={{width: 18, height: 18, background: C.grey}} />)}</div>
			{[0, 1, 2, 3, 4, 5].map((i) => {
				const mine = i % 2 === 0, w = [420, 560, 340, 600, 380, 520][i];
				const scan = read && split > 0 ? ip((((f - c.reads) / 26) % 8) - i, [0, 0.3, 1.2, 1.6], [0, 1, 1, 0.25], lin) : 0;
				return <div key={i} style={{position: 'absolute', left: mine ? 780 - w - 40 : 30, top: 90 + i * 74, width: w, height: 50, background: mine ? '#46506e' : '#343850', opacity: on(f, 10 + i * 24, 10), outline: scan ? `6px solid rgba(0,224,255,${scan})` : undefined}} />;
			})}
		</Panel>
	);
	return (
		<Bench>
			<Tag text="ILLUSTRATION" />
			<Win x={150} read /><Win x={990} read={false} />
			<Txt x={540} y={800} size={52} align="center" w={800} o={Math.max(on(f, c.reads) * (1 - same), 0)} color={C.cyan}>reads every change</Txt>
			<Txt x={1380} y={800} size={52} align="center" w={800} o={on(f, c.reads) * (1 - same)} color={C.magenta}>just runs it</Txt>
			<Txt x={960} y={800} size={60} align="center" w={1500} o={same}>Same tool. Same screenshot. <span style={{color: C.amber}}>Which is which?</span></Txt>
			<Txt x={960} y={900} size={46} align="center" w={1600} o={on(f, c.pure)} color={C.grey}>Not every project here is “pure” vibe coding.</Txt>
		</Bench>
	);
};
const Slots: React.FC<{x: number; y: number; s?: number; icons: string[][]; hi?: number; f: number; stop: number}> = ({x, y, s = 1, icons, hi, f, stop}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', background: C.void, border: `8px solid ${C.grey}`, padding: 14, display: 'grid', gridTemplateColumns: 'repeat(3, 150px)', gap: 12}}>
		{icons.map((ic, i) => {
			const col = i % 3, end = stop + col * 14, sp = f < end;
			const show = sp ? icons[Math.floor(random(`sl${col}${Math.floor(f / 3)}${i}`) * icons.length)] : ic;
			return <div key={i} style={{height: 150, background: '#e9e7ee', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', outline: hi !== undefined && Math.floor(i / 3) === hi && !sp ? `8px solid ${C.amber}` : undefined}}><Px map={show} s={11} /></div>;
		})}
	</div>
);
/** Feed the recruit to the warrior, or keep the ability? An imagined choice. */
const Fork: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const r = on(f, c.recruit, 18), ab = on(f, c.ability), qn = on(f, c.sac, 12);
	return (
		<Bench>
			<Tag text="IMAGINED CHOICE · EDITORIAL ILLUSTRATION" />
			<div style={{position: 'absolute', left: 300, top: 250}}><Px map={SP.guy} s={34} /></div>
			<Txt x={520} y={760} size={52} align="center" w={700}>your favourite warrior</Txt>
			<div style={{position: 'absolute', left: 330, top: 836, width: 380, height: 26, background: C.line}}><div style={{width: `${ip(f, [c.built, c.built + 90], [20, 86])}%`, height: 26, background: C.cyan}} /></div>
			<div style={{position: 'absolute', left: 1180 + (1 - r) * 300, top: 330, opacity: r}}><Px map={SP.recruit} s={32} /></div>
			<Txt x={1380} y={760} size={52} align="center" w={700} o={r}>the new arrival</Txt>
			<Chip text="USEFUL ABILITY" color={C.amber} size={38} o={ab} style={{position: 'absolute', left: 1220, top: 250}} />
			<svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
				<path d="M 1130 480 L 880 480" stroke={C.magenta} strokeWidth={16} pathLength={1} strokeDasharray={`${on(f, c.feed, 20)} 1`} /><path d="M 910 440 L 850 480 L 910 520 Z" fill={C.magenta} opacity={on(f, c.feed + 14, 8)} />
			</svg>
			<Txt x={1000} y={380} size={44} align="center" w={400} color={C.magenta} o={on(f, c.feed)}>feed?</Txt>
			<Txt x={960} y={900} size={92} font="d" align="center" w={1700} o={qn}>POWER NOW, OR THE ABILITY?</Txt>
		</Bench>
	);
};
/** Absorption: the weak recruit makes another unit stronger. */
const Absorb: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const m = ip(f, [c.go, c.go + 44], [0, 1], theme.ease.inOut), st = on(f, c.strong, 16);
	return (
		<Bench>
			<Tag text="ILLUSTRATION · ABSORPTION" />
			<div style={{position: 'absolute', left: 1120, top: 250, transform: `scale(${1 + 0.18 * st})`, transformOrigin: '40% 100%'}}><Px map={SP.guy} s={36} /></div>
			<div style={{position: 'absolute', left: 300 + m * 900, top: 440, opacity: 1 - ip(m, [0.8, 1], [0, 1], lin), transform: `scale(${1 - 0.5 * m})`}}><Px map={SP.recruit} s={28} /></div>
			<Txt x={468} y={790} size={54} align="center" w={600} o={1 - m}>weak recruit</Txt>
			<Txt x={1370} y={820} size={54} align="center" w={800} color={st ? C.amber : C.ink}>{st > 0.5 ? 'stronger unit' : 'your unit'}</Txt>
			{[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 1680, top: 620 - i * 110, width: 0, height: 0, borderLeft: '46px solid transparent', borderRight: '46px solid transparent', borderBottom: `60px solid ${C.amber}`, opacity: on(f, c.strong + i * 6, 8)}} />)}
		</Bench>
	);
};
/** One symbol gets a job. */
const Job: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const j = on(f, c.job, 20);
	const ic = [SP.gem, SP.heart, SP.card, SP.recruit, SP.recruit, SP.recruit, SP.card, SP.gem, SP.heart];
	return (
		<Bench>
			<Tag text="ILLUSTRATION" />
			<Slots x={170} y={230} icons={ic} hi={1} f={f} stop={c.stop} s={1.08} />
			<Txt x={440} y={850} size={48} align="center" w={700} o={on(f, c.stop + 30)}>three of a kind</Txt>
			<svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}><path d="M 760 510 L 1060 510" stroke={C.amber} strokeWidth={14} pathLength={1} strokeDasharray={`${j} 1`} /></svg>
			<div style={{position: 'absolute', left: 1080, top: 300, width: 700, opacity: j}}>
				<div style={{display: 'flex', gap: 24, alignItems: 'flex-end'}}>{[SP.guy, SP.recruit, SP.guy].map((m, i) => <Px key={i} map={m} s={15} style={{opacity: i === 1 ? 1 : on(f, c.army + i * 8)}} />)}</div>
				<div style={{height: 10, background: C.line, marginTop: 14}} />
				<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 56, color: C.ink, marginTop: 40, lineHeight: 1.15}}>…with a job<br /><span style={{color: C.amber, opacity: on(f, c.army)}}>in the army you already have</span></div>
			</div>
		</Bench>
	);
};
const Months: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const n = Math.round(ip(f, [c.eight, c.eight + 60], [0, 8], lin));
	return (
		<Bench>
			<div style={{position: 'absolute', left: 150, top: 250, display: 'flex', gap: 18}}>{Array.from({length: 8}, (_, i) => <div key={i} style={{width: 184, height: 150, background: i < n ? C.cyan : C.panel, border: `4px solid ${C.line}`, boxSizing: 'border-box'}} />)}</div>
			<Txt x={150} y={440} size={190} font="d" o={on(f, c.eight + 30)}>8 MONTHS TO DEMO</Txt>
			<Txt x={150} y={720} size={96} font="d" color={C.amber} o={on(f, c.nov)}>FULL GAME · STEAM · NOVEMBER 12, 2026</Txt>
			<Src text="Optima Arch, r/aigamedev · Steam store page" at={c.eight + 40} />
		</Bench>
	);
};

// ---------------------------------------------------------------- chapter 3
/** The film's key diagram. A: 0 1 2 3. B: 0 .4 1 2 3 -> the hit at 1 goes -> 0 .4 2 3. */
const Lanes: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const X = (t: number) => 520 + t * 330;
	const A = [0, 1, 2, 3], B = [0, 0.4, 1, 2, 3];
	const rowB = on(f, c.under, 16), bonus = on(f, c.bonus, 14), take = on(f, c.take, 30);
	const cnt = f >= c.count2 ? c.count2 : c.count1; // playhead sweep during each silent count
	const ph = ip(f, [cnt + 6, cnt + 6 + 156], [-0.15, 3.2], lin);
	const sweep = (f >= c.count1 && f < c.count1 + 176) || (f >= c.count2 && f < c.count2 + 176);
	const pulse = (t: number) => (sweep ? Math.max(0, 1 - Math.abs(ph - t) * 5) : 0);
	const totA = Math.max(on(f, c.four, 8) * (1 - on(f, c.take, 8)), on(f, c.both, 8));
	const five = on(f, c.five, 8) * (1 - on(f, c.take, 8)), four2 = on(f, c.both, 8);
	const quick = on(f, c.quick, 10) * (1 - on(f, c.end, 10));
	const Tot: React.FC<{y: number; n: number; o: number; color: string}> = ({y, n, o, color}) => <div style={{position: 'absolute', left: 1640, top: y - 118, width: 190, textAlign: 'center', fontFamily: F.d, fontSize: 210, lineHeight: 1.1, color, opacity: o, transform: `scale(${1 + 0.3 * (1 - o)})`}}>{n}</div>;
	return (
		<Bench>
			<Tag text="ILLUSTRATION • PRE-FIX BEHAVIOR" />
			<Txt x={64} y={330} size={44} o={on(f, c.top)}>NORMAL</Txt><Txt x={64} y={384} size={30} font="m" color={C.grey} o={on(f, c.top)}>one mark = one hit</Txt>
			<div style={{position: 'absolute', left: 470, top: 366, width: 1100, height: 8, background: C.line, opacity: on(f, c.top)}} />
			{A.map((t, i) => { const a = c.top + 10 + i * 22; return <Tick key={t} x={X(t)} y={370} h={170} o={f >= a ? 1 : 0} s={ip(f, [a, a + 8], [1.5, 1]) + pulse(t) * 0.25} glow={pulse(t)} />; })}
			<Txt x={64} y={670} size={44} color={C.magenta} o={bonus}>EXTRA ATTACK</Txt><Txt x={64} y={724} size={30} font="m" color={C.grey} o={bonus}>bonus swing</Txt>
			<div style={{position: 'absolute', left: 470, top: 706, width: 1100, height: 8, background: C.line, opacity: rowB}} />
			{B.map((t) => {
				const isBonus = t === 0.4, gone = t === 1 ? take : 0;
				const o = isBonus ? bonus : rowB * (1 - gone);
				return <Tick key={t} x={X(t)} y={710 + gone * 130} h={170} o={o} color={isBonus ? C.magenta : C.cyan} s={(isBonus ? ip(f, [c.bonus, c.bonus + 10], [1.8, 1]) : 1) + (gone ? 0 : pulse(t) * 0.25)} glow={gone ? 0 : pulse(t)} />;
			})}
			<div style={{position: 'absolute', left: X(1) - 13, top: 625, width: 26, height: 170, border: `4px dashed ${C.grey}`, boxSizing: 'border-box', opacity: take}} />
			<div style={{position: 'absolute', left: X(0) - 46, top: 596, width: 224, height: 228, border: `8px solid ${C.ink}`, boxSizing: 'border-box', opacity: quick}} />
			{sweep ? <div style={{position: 'absolute', left: X(ph) - 3, top: 250, width: 6, height: 580, background: C.amber}} /> : null}
			<Tot y={370} n={4} o={totA} color={C.cyan} />
			<Tot y={710} n={5} o={five} color={C.magenta} /><Tot y={710} n={4} o={four2} color={C.magenta} />
			<div style={{position: 'absolute', left: 520, top: 890, opacity: on(f, c.top), fontFamily: F.m, fontSize: 28, color: C.grey, width: 1100}}>
				{[0, 1, 2, 3].map((t) => <span key={t} style={{position: 'absolute', left: X(t) - 520 - 30, width: 60, textAlign: 'center'}}>{t}s</span>)}
				<span style={{position: 'absolute', top: 60, left: -50, whiteSpace: 'nowrap'}}>hypothetical timing</span>
			</div>
		</Bench>
	);
};
const NOTES = [
	['VOLLEY', 'The Volley imprint’s extra attack was ', 'lost at high attack speed', ', and on melee units it ', 'replaced the next basic attack', ', so it added almost nothing.'],
	['CURSED MUSHROOM', 'Damage passed on by the Cursed Mushroom item ', 'grew with every jump', ', and late in Endless Mode it was ', 'stronger than other poisons', '.'],
];
const Patch: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const k = p.k as number;
	const hl = (t: string, at: number) => <span style={{backgroundImage: `linear-gradient(${C.magenta},${C.magenta})`, backgroundRepeat: 'no-repeat', backgroundSize: `${on(f, at, 24) * 100}% 100%`}}>{t}</span>;
	return (
		<Bench tint={C.magenta}>
			<Chip text="SLOTBOUND · HOTFIX v1.0.4 (1)" size={40} style={{position: 'absolute', left: 64, top: 110}} />
			<Txt x={1856} y={122} size={30} font="m" color={C.green} align="right" w={760}>FIXED IN THIS UPDATE</Txt>
			{NOTES.map((n, i) => {
				const me = i === k;
				return (
					<div key={i} style={{position: 'absolute', left: 64, right: 64, top: i === 0 ? 220 : me ? 430 : 740, opacity: me ? 1 : 0.22, borderLeft: `12px solid ${me ? C.magenta : C.line}`, background: C.panel, padding: me ? '34px 44px 40px' : '18px 44px', height: me ? undefined : 170, overflow: 'hidden'}}>
						<div style={{fontFamily: F.d, fontSize: me ? 64 : 40, color: C.ink, letterSpacing: 1}}>{n[0]}</div>
						<div style={{fontFamily: F.s, fontWeight: 500, fontSize: me ? 58 : 32, color: C.ink, lineHeight: 1.32, marginTop: me ? 14 : 4}}>{n[1]}{me ? hl(n[2], c.h0) : n[2]}{n[3]}{me ? hl(n[4], c.h1) : n[4]}{n[5]}</div>
					</div>
				);
			})}
			<Src text="Slotbound patch notes on Steam, quoted word for word" />
		</Bench>
	);
};
/** The mushroom: one target, then two lines of different length. No invented damage numbers. */
const Mush: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const mode = p.mode as string;
	const Row: React.FC<{y: number; n: number; at: number; gap: number; s?: number; read?: number}> = ({y, n, at, gap, s = 11, read}) => (
		<>
			<Px map={SP.mush} s={12} style={{position: 'absolute', left: 90, top: y - 60, opacity: on(f, at - 10)}} />
			{Array.from({length: n}, (_, i) => {
				const a = at + 16 + i * (mode === 'chain' ? 26 : 13), hit = on(f, a, 8), x = 330 + i * gap;
				const r = 26 + i * (mode === 'chain' ? 15 : 9);
				return (
					<React.Fragment key={i}>
						<Px map={SP.blob} s={s} style={{position: 'absolute', left: x, top: y - 44, opacity: on(f, at)}} tint={hit > 0 && f < a + 5 ? '#fff' : undefined} />
						<div style={{position: 'absolute', left: x + 5 * s - r, top: y - 110 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: C.magenta, opacity: hit * 0.9, transform: `scale(${0.5 + 0.5 * hit})`}} />
						{read !== undefined && (i === 0 || i === n - 1) ? <Chip text={i === 0 ? 'FIRST' : 'LAST'} color={C.amber} size={30} o={on(f, read + (i ? 26 : 0))} style={{position: 'absolute', left: x - 4, top: y + 62}} /> : null}
					</React.Fragment>
				);
			})}
		</>
	);
	return (
		<Bench tint={C.magenta}>
			<Tag text="ILLUSTRATION · NO REAL DAMAGE VALUES" />
			{mode === 'chain' ? <><Row y={560} n={8} at={6} gap={190} /><Txt x={960} y={760} size={52} align="center" w={1600} o={on(f, c.endless ?? 1e9)}>The longer the line, <span style={{color: C.magenta}}>the bigger the last hit.</span></Txt></> : null}
			{mode === 'single' ? <>
				<Txt x={960} y={170} size={60} align="center" w={1600} o={on(f, c.who)}>Who wrote the bug? <span style={{color: C.amber}}>The notes don’t say.</span></Txt>
				<div style={{opacity: on(f, c.who + 24, 20) * (1 - on(f, c.one - 16, 14))}}>
					<Px map={SP.person} s={30} style={{position: 'absolute', left: 390, top: 400}} />
					<Panel x={1130} y={400} w={480} h={360}><div style={{height: 54, background: C.line}} /><div style={{padding: '40px 36px', fontFamily: F.m, fontWeight: 700, fontSize: 64, color: C.cyan}}>&gt; {f % 60 < 34 ? '▌' : ''}</div></Panel>
					<Px map={SP.question} s={20} style={{position: 'absolute', left: 860, top: 500 + Math.round(Math.sin(f * 0.06) * 2) * 8}} />
					<Txt x={570} y={800} size={46} align="center" w={600} color={C.grey}>a person?</Txt><Txt x={1370} y={800} size={46} align="center" w={600} color={C.grey}>the model?</Txt>
				</div>
				<div style={{position: 'absolute', left: 520, top: 0, width: 900, height: 1080, opacity: on(f, c.one)}}><Row y={560} n={1} at={c.one} gap={0} /></div>
				<Txt x={960} y={760} size={56} align="center" w={1600} o={on(f, c.never)}>One target. <span style={{color: C.green}}>Everything looks fine.</span></Txt>
			</> : null}
			{mode === 'lines' ? <>
				<Row y={390} n={4} at={c.line} gap={180} read={c.first} /><Row y={740} n={8} at={c.twice} gap={180} read={c.twice + 130} />
				<Txt x={1230} y={330} size={46} o={on(f, c.write)} color={C.amber}>write both down</Txt>
				<Txt x={330} y={890} size={46} o={on(f, c.twice + 20)}>then again, twice as many</Txt>
			</> : null}
		</Bench>
	);
};
const Keyboard: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const n = on(f, c.second, 20);
	return (
		<Bench>
			<div style={{position: 'absolute', left: 170, top: 300}}><Px map={SP.person} s={40} /></div>
			<Txt x={410} y={830} size={46} align="center" w={700} color={C.grey}>the person at the keyboard</Txt>
			{[0, 1].map((r) => Array.from({length: 6}, (_, i) => <Px key={`${r}${i}`} map={SP.blob} s={13} style={{position: 'absolute', left: 860 + i * 165, top: 380 + r * 230, opacity: r ? n * on(f, c.second + i * 5) : 1}} pal={r ? {n: C.magenta, N: '#9c1a4c'} : undefined} />))}
			<Txt x={860} y={760} size={64} color={C.magenta} o={n}>“What about a second line?”</Txt>
		</Bench>
	);
};

export const G1: Record<string, React.FC<GP>> = {open: Open, replay: Replay, twolines: TwoLines, tools: Tools, question: Question, karpathy: Karpathy, loop: Loop, twopeople: TwoPeople, fork: Fork, job: Job, absorb: Absorb, months: Months, lanes: Lanes, patch: Patch, mush: Mush, keyboard: Keyboard};
