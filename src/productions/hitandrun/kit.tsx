/**
 * 'Springfield Signal': the visual identity of the Hit & Run episode.
 * Suburban-cartoon colour (donut yellow, sky blue, clouds) driven through GLITCHLAB's retro-tech language
 * (mono labels, signal magenta/cyan, scan brackets, short glitch bursts). No Simpsons logo type, no show artwork:
 * every graphic here is original; the game itself only appears as authentic footage.
 * All motion is frame-driven.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../../glitchlab';

export const C = {
	yellow: '#FFD90F',
	yellowDeep: '#F5B700',
	sky: '#5CC8FF',
	skyDeep: '#1E7FD8',
	cloud: '#F4F8FF',
	magenta: '#FF2E7E',
	cyan: '#00E0FF',
	void: '#060608',
	ink: '#F4F4F2',
	grey: '#8A8A93',
	graphite: 'linear-gradient(160deg, #22232d 0%, #15161d 55%, #1b1c26 100%)',
	paper: '#FBF7E9',
	red: '#E8283C',
	green: '#3BD16F',
};
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ip = (f: number, i: number[], o: number[], e = theme.ease.out) => interpolate(f, i, o, {...CL, easing: e});
const F = {
	d: theme.font.display,
	s: theme.font.sans,
	m: theme.font.mono,
};

/** Seconds -> frames at the composition's fps. */
export const useS = () => {
	const {fps} = useVideoConfig();
	return (s: number) => Math.round(s * fps);
};

// ---------------------------------------------------------------- small pieces
export const Chip: React.FC<{text: string; color?: string; ink?: string; size?: number; delay?: number; style?: React.CSSProperties; icon?: string}> = ({
	text, color = C.yellow, ink = C.void, size = 30, delay = 0, style, icon,
}) => {
	const f = useCurrentFrame() - delay;
	const p = ip(f, [0, 14], [0, 1]);
	return (
		<div style={{display: 'inline-flex', alignItems: 'center', gap: 12, background: color, color: ink, fontFamily: F.m, fontWeight: 700, fontSize: size,
			letterSpacing: 1.5, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: 6, boxShadow: '0 8px 30px rgba(0,0,0,0.45)',
			clipPath: `inset(0 ${100 - p * 100}% 0 0)`, opacity: p > 0 ? 1 : 0, whiteSpace: 'nowrap', ...style}}>
			{icon ? <span style={{fontSize: size * 0.9}}>{icon}</span> : null}
			{text}
		</div>
	);
};

/** Source line: who said it, where. Shown with every claim that comes from a person or an outlet. */
export const Source: React.FC<{text: string; delay?: number; style?: React.CSSProperties}> = ({text, delay = 0, style}) => {
	const f = useCurrentFrame() - delay;
	return (
		<div style={{position: 'absolute', left: 64, bottom: 78, fontFamily: F.m, fontSize: 23, color: C.ink, background: 'rgba(6,6,8,0.72)',
			padding: '8px 14px', borderLeft: `4px solid ${C.cyan}`, opacity: ip(f, [0, 12], [0, 1]), letterSpacing: 0.4, ...style}}>
			SOURCE · {text}
		</div>
	);
};

/** Corner scan brackets, as in the logo's 'lab' frame. */
export const Brackets: React.FC<{inset?: number; color?: string; p?: number}> = ({inset = 40, color = C.yellow, p = 1}) => {
	const L = 70 * p;
	const s = (pos: React.CSSProperties, b: React.CSSProperties) => <div style={{position: 'absolute', width: L, height: L, ...pos, ...b}} />;
	const b = `5px solid ${color}`;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{s({left: inset, top: inset}, {borderLeft: b, borderTop: b})}
			{s({right: inset, top: inset}, {borderRight: b, borderTop: b})}
			{s({left: inset, bottom: inset}, {borderLeft: b, borderBottom: b})}
			{s({right: inset, bottom: inset}, {borderRight: b, borderBottom: b})}
		</AbsoluteFill>
	);
};

/** A 6-frame RGB split burst (the only glitch the brand allows: one split and one cut). */
export const GlitchBurst: React.FC<{at?: number; children: React.ReactNode}> = ({at = 0, children}) => {
	const f = useCurrentFrame() - at;
	const on = f >= 0 && f < 6;
	const dx = on ? (random(`gb${f}`) - 0.5) * 30 : 0;
	return (
		<AbsoluteFill>
			{on ? <AbsoluteFill style={{transform: `translateX(${dx}px)`, mixBlendMode: 'screen', filter: 'drop-shadow(6px 0 0 #FF2E7E) drop-shadow(-6px 0 0 #00E0FF)'}}>{children}</AbsoluteFill> : children}
			{on ? <div style={{position: 'absolute', left: 0, right: 0, top: `${random(`gy${f}`) * 80}%`, height: 26, background: 'rgba(0,224,255,0.25)'}} /> : null}
		</AbsoluteFill>
	);
};

/** Soft sky backdrop with drifting original clouds (bright, never black). */
export const SkyBackdrop: React.FC<{dim?: number}> = ({dim = 0}) => {
	const f = useCurrentFrame();
	const clouds = [0, 1, 2, 3, 4, 5].map((i) => ({x: (random(`cx${i}`) * 2200 + f * (0.6 + i * 0.15)) % 2400 - 300, y: 80 + random(`cy${i}`) * 700, s: 0.6 + random(`cs${i}`) * 0.9}));
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${C.skyDeep} 0%, ${C.sky} 70%, #9fe0ff 100%)`}}>
			{clouds.map((c, i) => (
				<div key={i} style={{position: 'absolute', left: c.x, top: c.y, transform: `scale(${c.s})`, opacity: 0.9}}>
					{[0, 1, 2].map((k) => (
						<div key={k} style={{position: 'absolute', left: k * 70, top: k === 1 ? -40 : 0, width: k === 1 ? 170 : 140, height: k === 1 ? 170 : 120, borderRadius: '50%', background: C.cloud}} />
					))}
				</div>
			))}
			{dim > 0 ? <AbsoluteFill style={{background: `rgba(6,6,8,${dim})`}} /> : null}
		</AbsoluteFill>
	);
};

export const Graphite: React.FC<{children?: React.ReactNode; grid?: boolean}> = ({children, grid = true}) => (
	<AbsoluteFill style={{background: C.graphite}}>
		{grid ? (
			<AbsoluteFill style={{opacity: 0.12, backgroundImage: `linear-gradient(${C.cyan} 1px, transparent 1px), linear-gradient(90deg, ${C.cyan} 1px, transparent 1px)`, backgroundSize: '60px 60px'}} />
		) : null}
		{children}
	</AbsoluteFill>
);

// ---------------------------------------------------------------- watermark
/** Official GLITCHLAB watermark: white mono symbol, 78% opacity, bottom right, margin = 3% of frame height. */
export const Watermark: React.FC = () => {
	const {height} = useVideoConfig();
	const m = Math.round(height * 0.03);
	return <Img src={staticFile('glitchlab/brand/watermark-white.svg')} style={{position: 'absolute', right: m, bottom: m, width: 96, height: 96, opacity: 0.78}} />;
};

// ---------------------------------------------------------------- chapter card
export const ChapterCard: React.FC<{num: string; title: string; sub: string; children?: React.ReactNode}> = ({num, title, sub, children}) => {
	const f = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const inP = ip(f, [0, 16], [0, 1], theme.ease.snap);
	const out = ip(f, [durationInFrames - 10, durationInFrames], [0, 1], theme.ease.inOut);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: `blur(${6 * (1 - out)}px) brightness(${0.75 + 0.25 * out})`}}>{children}</AbsoluteFill>
			<GlitchBurst at={0}>
				<AbsoluteFill style={{justifyContent: 'center', transform: `translateY(${-out * 40}px)`, opacity: 1 - out}}>
					<div style={{position: 'absolute', left: 0, top: 380, height: 300, width: `${inP * 100}%`, background: C.yellow, boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}} />
					<div style={{position: 'absolute', left: 140, top: 404, fontFamily: F.m, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: C.void, opacity: ip(f, [8, 20], [0, 1])}}>
						CHAPTER {num} <span style={{color: C.magenta}}>■</span> {sub.toUpperCase()}
					</div>
					<div style={{position: 'absolute', left: 134, top: 452, fontFamily: F.d, fontSize: title.length > 20 ? 136 : 168, whiteSpace: 'nowrap', lineHeight: 1, color: C.void, letterSpacing: 1,
						clipPath: `inset(0 ${100 - ip(f, [10, 30], [0, 100])}% 0 0)`}}>
						{title.toUpperCase()}
					</div>
					<div style={{position: 'absolute', right: 120, top: 404, fontFamily: F.d, fontSize: 230, lineHeight: 1, color: 'rgba(6,6,8,0.13)'}}>{num}</div>
				</AbsoluteFill>
			</GlitchBurst>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- kinetic year / big words
export const BigWord: React.FC<{text: string; sub?: string; color?: string; at?: number; size?: number; y?: number}> = ({text, sub, color = C.yellow, at = 0, size = 220, y = 330}) => {
	const f = useCurrentFrame() - at;
	const s = ip(f, [0, 12], [1.35, 1], theme.ease.out);
	return (
		<AbsoluteFill style={{alignItems: 'center', pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: y, fontFamily: F.d, fontSize: size, color, transform: `scale(${s})`, opacity: ip(f, [0, 6], [0, 1]),
				textShadow: '0 10px 40px rgba(0,0,0,0.65), 5px 0 0 rgba(255,46,126,0.55), -5px 0 0 rgba(0,224,255,0.55)', letterSpacing: 2}}>
				{text}
			</div>
			{sub ? <div style={{position: 'absolute', top: y + size * 1.05, fontFamily: F.m, fontWeight: 700, fontSize: 36, color: C.ink, letterSpacing: 6,
				background: 'rgba(6,6,8,0.7)', padding: '8px 18px', opacity: ip(f, [8, 18], [0, 1])}}>{sub}</div> : null}
		</AbsoluteFill>
	);
};

/** Number that counts up, for stats with a source. */
export const Counter: React.FC<{to: number; prefix?: string; suffix?: string; label: string; at?: number; dur?: number; color?: string; x?: number; y?: number; size?: number}> = ({
	to, prefix = '', suffix = '', label, at = 0, dur = 40, color = C.yellow, x = 120, y = 640, size = 150,
}) => {
	const f = useCurrentFrame() - at;
	const v = Math.round(ip(f, [0, dur], [0, to], theme.ease.out));
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: ip(f, [0, 8], [0, 1])}}>
			<div style={{fontFamily: F.d, fontSize: size, color, lineHeight: 1, textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>{prefix}{v.toLocaleString('en-US')}{suffix}</div>
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 32, color: C.ink, letterSpacing: 4, background: 'rgba(6,6,8,0.72)', padding: '6px 14px', display: 'inline-block'}}>{label}</div>
		</div>
	);
};

// ---------------------------------------------------------------- documents
const PaperLine: React.FC<{label: string; value: string; at: number; strong?: boolean; color?: string}> = ({label, value, at, strong, color = C.void}) => {
	const f = useCurrentFrame() - at;
	const n = Math.floor(ip(f, [0, Math.max(8, value.length * 1.2)], [0, value.length], (t) => t));
	return (
		<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 28, borderBottom: '2px dashed rgba(6,6,8,0.25)', padding: '14px 0', opacity: f >= 0 ? 1 : 0}}>
			<span style={{fontFamily: F.m, fontSize: 26, color: '#55545c', letterSpacing: 2, flexShrink: 0}}>{label}</span>
			<span style={{fontFamily: strong ? F.d : F.m, fontSize: strong ? 64 : 36, fontWeight: 700, color, letterSpacing: strong ? 1 : 0.5, textAlign: 'right'}}>{value.slice(0, n)}{n < value.length && f >= 0 ? '▌' : ''}</span>
		</div>
	);
};

export const Stamp: React.FC<{text: string; at: number; color?: string; x?: number; y?: number; rot?: number; size?: number}> = ({text, at, color = C.red, x = 420, y = 600, rot = -14, size = 120}) => {
	const f = useCurrentFrame() - at;
	if (f < 0) return null;
	const s = ip(f, [0, 7], [2.2, 1], theme.ease.snap);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: ip(f, [0, 4], [0, 0.95]),
			border: `10px solid ${color}`, color, fontFamily: F.d, fontSize: size, padding: '6px 34px', letterSpacing: 6, borderRadius: 14, mixBlendMode: 'multiply',
			maskImage: 'radial-gradient(circle at 30% 40%, black 60%, rgba(0,0,0,0.75) 100%)'}}>
			{text}
		</div>
	);
};

/** The offer, as a deal memo. Lines: [label, value, atFrame, strong?]. */
export const DealMemo: React.FC<{title: string; from?: string; to?: string; lines: [string, string, number, boolean?][]; stampAt?: number; stamp?: string; x?: number; w?: number; scale?: number; kicker?: string; stampY?: number; stampSize?: number}> = ({
	title, from, to, lines, stampAt, stamp = 'DECLINED', x = 1000, w = 800, scale = 1, kicker = 'DEAL MEMO · RECONSTRUCTED', stampY = 330, stampSize = 120,
}) => {
	const f = useCurrentFrame();
	const enter = ip(f, [0, 18], [0, 1], theme.ease.out);
	return (
		<div style={{position: 'absolute', left: x, top: 120, width: w, transform: `translateY(${(1 - enter) * 120}px) rotate(${(1 - enter) * 4 + 1.2}deg) scale(${scale})`, transformOrigin: 'top left',
			opacity: enter, background: C.paper, borderRadius: 10, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', padding: '34px 44px 40px', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 16, background: `repeating-linear-gradient(90deg, ${C.yellow} 0 40px, ${C.void} 40px 80px)`}} />
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 26, color: C.magenta, letterSpacing: 5, marginTop: 12}}>{kicker}</div>
			<div style={{fontFamily: F.d, fontSize: 70, color: C.void, lineHeight: 1.05, marginTop: 6}}>{title}</div>
			{from ? <div style={{fontFamily: F.m, fontSize: 25, color: '#3c3b44', marginTop: 8}}>FROM: {from}{to ? <><br />TO: {to}</> : null}</div> : null}
			<div style={{marginTop: 16}}>
				{lines.map(([l, v, a, s]) => <PaperLine key={l} label={l} value={v} at={a} strong={s} />)}
			</div>
			{stampAt !== undefined ? <Stamp text={stamp} at={stampAt} x={w / 2 + 20} y={stampY} size={stampSize} /> : null}
		</div>
	);
};

/** Quote card with clear attribution (never imitate the person: the narrator reads it). */
export const QuoteCard: React.FC<{quote: string; who: string; role: string; source: string; at?: number; accent?: string; size?: number; backed?: boolean}> = ({
	quote, who, role, source, at = 0, accent = C.yellow, size = 64, backed = false,
}) => {
	const f = useCurrentFrame() - at;
	const words = quote.split(' ');
	const shown = Math.floor(ip(f, [6, 6 + words.length * 3.2], [0, words.length], (t) => t));
	return (
		<AbsoluteFill style={{padding: '120px 150px', justifyContent: 'center'}}>
			<div style={{position: 'absolute', left: 110, top: 150, fontFamily: F.d, fontSize: 300, color: accent, opacity: 0.25 * ip(f, [0, 10], [0, 1]), lineHeight: 1}}>“</div>
			<div style={{fontFamily: F.s, fontWeight: 700, fontSize: size, color: C.ink, lineHeight: 1.18, maxWidth: 1550, textShadow: '0 6px 24px rgba(0,0,0,0.6)'}}>
				{words.map((w, i) => <span key={i} style={{opacity: i < shown ? 1 : 0.08}}>{w} </span>)}
			</div>
			<div style={{marginTop: 46, display: 'flex', gap: 18, alignItems: 'center', opacity: ip(f, [10, 22], [0, 1]), ...(backed ? {alignSelf: 'flex-start', background: 'rgba(6,6,8,0.72)', padding: '10px 18px', borderRadius: 6} : {})}}>
				<div style={{width: 70, height: 6, background: accent}} />
				<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 40, color: accent}}>{who}</div>
				<div style={{fontFamily: F.m, fontSize: 30, color: C.ink, opacity: 0.85}}>· {role}</div>
			</div>
			<div style={{marginTop: 18, fontFamily: F.m, fontSize: 26, color: C.ink, opacity: (backed ? 1 : 0.8) * ip(f, [16, 28], [0, 1]), letterSpacing: 0.5, ...(backed ? {alignSelf: 'flex-start', background: 'rgba(6,6,8,0.72)', padding: '8px 18px', borderRadius: 6} : {})}}>SOURCE · {source}</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- timeline 2001 -> 2027
export type TLEvent = {y: number; m?: number; label: string; sub?: string; color?: string; up?: boolean};
export const TIMELINE: TLEvent[] = [
	{y: 2001, m: 11, label: 'Road Rage', sub: 'Radical · Fox · EA', up: true},
	{y: 2003, m: 9, label: 'Hit & Run', sub: 'Sept 16 · Vivendi', color: C.yellow},
	{y: 2004, m: 2, label: 'Sequel work', sub: 'cancelled', color: C.magenta, up: true},
	{y: 2007, m: 10, label: 'The Simpsons Game', sub: 'Electronic Arts'},
	{y: 2008, m: 7, label: 'Vivendi Games + Activision', sub: 'merger', up: true},
	{y: 2012, m: 6, label: 'Radical stops', sub: 'own games'},
	{y: 2021, m: 8, label: 'UE5 fan remake', sub: 'never released', up: true},
	{y: 2023, m: 11, label: 'MinnMax oral history', sub: '5-game deal'},
	{y: 2024, m: 11, label: 'McGinn: 3 sequels', sub: '$0 licence', color: C.magenta, up: true},
	{y: 2026, m: 12, label: 'The Game Awards', sub: 'remaster revealed', color: C.cyan},
	{y: 2027, m: 7, label: 'Summer 2027', sub: 'release window', color: C.yellow, up: true},
];
/** Animated timeline; the camera travels from `from` to `to` (years). `focus` highlights the events in that range. */
export const Timeline: React.FC<{from: number; to: number; focus?: [number, number]; at?: number; dur?: number; title?: string}> = ({from, to, focus, at = 0, dur = 120, title}) => {
	const f = useCurrentFrame() - at;
	const PX = 300; // px per year
	const cx = ip(f, [0, dur], [from, to], theme.ease.inOut);
	const X = (y: number, m = 6) => 960 + (y + (m - 1) / 12 - cx) * PX;
	const yr = Array.from({length: 2028 - 2000 + 1}, (_, i) => 2000 + i);
	return (
		<Graphite>
			{title ? <div style={{position: 'absolute', left: 120, top: 110, fontFamily: F.m, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: C.cyan}}>{title}</div> : null}
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, height: 8, background: `linear-gradient(90deg, ${C.yellow}, ${C.magenta} 55%, ${C.cyan})`}} />
			{yr.map((y) => (
				<div key={y} style={{position: 'absolute', left: X(y, 1) - 1, top: 540, width: 3, height: 48, background: C.ink, opacity: 0.5}}>
					<div style={{position: 'absolute', top: 60, left: -40, width: 80, textAlign: 'center', fontFamily: F.m, fontSize: 26, color: C.ink, opacity: 0.85}}>{y}</div>
				</div>
			))}
			{TIMELINE.map((e, i) => {
				const x = X(e.y, e.m);
				const on = !focus || (e.y >= focus[0] && e.y <= focus[1]);
				const vis = ip(Math.abs(x - 960), [700, 1100], [1, 0]);
				const col = e.color ?? C.ink;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: 564, opacity: vis * (on ? 1 : 0.35)}}>
						<div style={{position: 'absolute', left: -14, top: -14, width: 28, height: 28, borderRadius: '50%', background: col, boxShadow: on ? `0 0 26px ${col}` : 'none'}} />
						<div style={{position: 'absolute', left: -1, top: e.up ? -150 : 20, width: 3, height: 130, background: col, opacity: 0.6}} />
						<div style={{position: 'absolute', left: -200, width: 400, textAlign: 'center', top: e.up ? -270 : 160}}>
							<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 38, color: col, lineHeight: 1.05}}>{e.label}</div>
							{e.sub ? <div style={{fontFamily: F.m, fontSize: 26, color: C.ink, opacity: 0.85, marginTop: 6}}>{e.sub}</div> : null}
						</div>
					</div>
				);
			})}
		</Graphite>
	);
};

// ---------------------------------------------------------------- formula: GTA III + Driver + Mario 64 = Hit & Run
export const Formula: React.FC<{items: {name: string; year: string; gave: string; child?: React.ReactNode}[]; result: string; at?: number}> = ({items, result, at = 0}) => {
	const f = useCurrentFrame() - at;
	return (
		<Graphite>
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', gap: 50, alignItems: 'center'}}>
				{items.map((it, i) => {
					const a = 10 + i * 34;
					const p = ip(f, [a, a + 16], [0, 1]);
					return (
						<React.Fragment key={it.name}>
							{i > 0 ? <div style={{fontFamily: F.d, fontSize: 110, color: C.yellow, opacity: p}}>+</div> : null}
							<div style={{width: 430, opacity: p, transform: `translateY(${(1 - p) * 60}px)`}}>
								<div style={{height: 300, borderRadius: 12, overflow: 'hidden', background: '#2a2b36', border: `4px solid ${C.ink}`, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
									{it.child ?? <div style={{fontFamily: F.d, fontSize: 92, color: C.ink, textAlign: 'center', lineHeight: 0.95, padding: 20}}>{it.name.toUpperCase()}</div>}
								</div>
								<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 42, color: C.ink, marginTop: 18}}>{it.name} <span style={{fontFamily: F.m, fontSize: 28, opacity: 0.75}}>{it.year}</span></div>
								<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 31, color: C.void, background: C.yellow, display: 'inline-block', padding: '6px 14px', marginTop: 10}}>{it.gave}</div>
							</div>
						</React.Fragment>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: ip(f, [10 + items.length * 34, 26 + items.length * 34], [0, 1])}}>
				<span style={{fontFamily: F.d, fontSize: 120, color: C.yellow}}>= </span>
				<span style={{fontFamily: F.d, fontSize: 120, color: C.ink, textShadow: `6px 0 0 ${C.magenta}, -6px 0 0 ${C.cyan}`}}>{result}</span>
			</div>
		</Graphite>
	);
};

// ---------------------------------------------------------------- Hit & Run meter (the game's police gauge, redrawn as a diagram)
export const MeterOverlay: React.FC<{at?: number; fillDur?: number}> = ({at = 0, fillDur = 150}) => {
	const f = useCurrentFrame() - at;
	const p = ip(f, [0, fillDur], [0, 1], (t) => t);
	const full = p >= 1;
	const flash = full && Math.floor(f / 6) % 2 === 0;
	const R = 120, L = 2 * Math.PI * R;
	return (
		<div style={{position: 'absolute', right: 150, top: 170, width: 420, textAlign: 'center', opacity: ip(f, [0, 10], [0, 1])}}>
			<svg width={300} height={300} viewBox="0 0 300 300" style={{filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.6))'}}>
				<circle cx={150} cy={150} r={R} fill="rgba(6,6,8,0.75)" stroke="#333" strokeWidth={26} />
				<circle cx={150} cy={150} r={R} fill="none" stroke={full ? (flash ? C.red : C.cyan) : C.yellow} strokeWidth={26} strokeDasharray={`${L * p} ${L}`} transform="rotate(-90 150 150)" strokeLinecap="round" />
				<text x={150} y={168} textAnchor="middle" fontFamily={F.d} fontSize={64} fill={C.ink}>{Math.round(p * 100)}%</text>
			</svg>
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 32, color: C.void, background: full ? C.red : C.yellow, padding: '8px 14px', marginTop: 10, display: 'inline-block'}}>
				{full ? 'POLICE INCOMING' : 'HIT & RUN METER'}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- speedrun splits UI (original design)
export const Splits: React.FC<{at?: number}> = ({at = 0}) => {
	const f = useCurrentFrame() - at;
	const {fps} = useVideoConfig();
	const t = Math.max(0, f) / fps + 1234.56;
	const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}`;
	const rows = [['LEVEL 1', '-4.12'], ['LEVEL 2', '-2.87'], ['LEVEL 3', '-6.40'], ['LEVEL 4', '-1.03']];
	return (
		<div style={{position: 'absolute', right: 70, top: 120, width: 470, background: 'rgba(6,6,8,0.82)', border: `3px solid ${C.cyan}`, borderRadius: 8, padding: 22, opacity: ip(f, [0, 10], [0, 1])}}>
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 26, color: C.cyan, letterSpacing: 3}}>SPEEDRUN · ILLUSTRATION</div>
			{rows.map(([n, d], i) => (
				<div key={n} style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.m, fontSize: 30, color: C.ink, marginTop: 12, opacity: ip(f, [10 + i * 12, 20 + i * 12], [0, 1])}}>
					<span>{n}</span><span style={{color: C.green}}>{d}</span>
				</div>
			))}
			<div style={{fontFamily: F.d, fontSize: 84, color: C.green, textAlign: 'right', marginTop: 10}}>{fmt(t)}</div>
		</div>
	);
};

// ---------------------------------------------------------------- terms card (remaster vs sequel vs remake vs fan project)
export const TermsCard: React.FC<{at?: number}> = ({at = 0}) => {
	const f = useCurrentFrame() - at;
	const rows: [string, string, string, string][] = [
		['REMASTER', 'The 2003 game, rebuilt by Beenox', '✓ THIS ONE', C.green],
		['SEQUEL', 'A new Hit & Run story', '✗ NOT ANNOUNCED', C.red],
		['FAN REMAKE', 'Unreal Engine 5 project (2021)', '✗ UNOFFICIAL', C.grey],
	];
	return (
		<div style={{position: 'absolute', left: 120, top: 210, width: 1680}}>
			{rows.map(([k, d, v, col], i) => {
				const p = ip(f, [i * 14, i * 14 + 16], [0, 1]);
				return (
					<div key={k} style={{display: 'flex', alignItems: 'center', gap: 40, background: i === 0 ? 'rgba(255,217,15,0.95)' : 'rgba(20,20,28,0.88)', borderRadius: 10, padding: '30px 40px', marginBottom: 26,
						opacity: p, transform: `translateX(${(1 - p) * -80}px)`}}>
						<div style={{fontFamily: F.d, fontSize: 84, width: 520, color: i === 0 ? C.void : C.ink}}>{k}</div>
						<div style={{fontFamily: F.s, fontWeight: 500, fontSize: 40, flex: 1, color: i === 0 ? C.void : C.ink}}>{d}</div>
						<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 34, color: i === 0 ? C.void : col}}>{v}</div>
					</div>
				);
			})}
		</div>
	);
};

// ---------------------------------------------------------------- platforms
export const Platforms: React.FC<{at?: number}> = ({at = 0}) => {
	const f = useCurrentFrame() - at;
	const P = ['PlayStation 5', 'Xbox Series X|S', 'Nintendo Switch 2', 'PC · Steam'];
	return (
		<AbsoluteFill style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 170, fontFamily: F.m, fontWeight: 700, fontSize: 36, letterSpacing: 10, color: C.void, background: C.yellow, padding: '10px 26px', opacity: ip(f, [0, 10], [0, 1])}}>
				COMING SUMMER 2027
			</div>
			<div style={{position: 'absolute', top: 330, display: 'flex', gap: 34}}>
				{P.map((p, i) => {
					const q = ip(f, [10 + i * 9, 26 + i * 9], [0, 1]);
					return (
						<div key={p} style={{width: 380, height: 220, borderRadius: 14, background: 'rgba(6,6,8,0.82)', border: `4px solid ${i % 2 ? C.cyan : C.magenta}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
							textAlign: 'center', fontFamily: F.s, fontWeight: 700, fontSize: 46, color: C.ink, padding: 20, opacity: q, transform: `translateY(${(1 - q) * 50}px)`}}>
							{p}
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', top: 610, fontFamily: F.m, fontSize: 30, color: C.ink, background: 'rgba(6,6,8,0.75)', padding: '10px 20px', opacity: ip(f, [50, 62], [0, 1])}}>
				Developer: Beenox · Publisher: Activision · Wishlists open
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- before / after wipe
export const BeforeAfter: React.FC<{before: React.ReactNode; after: React.ReactNode; la: string; lb: string; at?: number}> = ({before, after, la, lb, at = 0}) => {
	const f = useCurrentFrame() - at;
	const x = ip(f, [20, 70], [100, 50], theme.ease.inOut);
	return (
		<AbsoluteFill>
			<AbsoluteFill>{after}</AbsoluteFill>
			<AbsoluteFill style={{clipPath: `inset(0 ${100 - x}% 0 0)`}}>{before}</AbsoluteFill>
			<div style={{position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 8, marginLeft: -4, background: C.yellow, boxShadow: '0 0 30px rgba(0,0,0,0.6)'}} />
			<div style={{position: 'absolute', left: 70, top: 70}}><Chip text={la} color={C.void} ink={C.yellow} delay={at + 10} /></div>
			<div style={{position: 'absolute', right: 70, top: 70}}><Chip text={lb} color={C.yellow} ink={C.void} delay={at + 40} /></div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- split comparison with annotation chips and punch-in
export const VsSplit: React.FC<{a: React.ReactNode; b: React.ReactNode; la: string; lb: string; na?: string; nb?: string}> = ({a, b, la, lb, na, nb}) => {
	const f = useCurrentFrame();
	const p = ip(f, [0, 16], [0, 1], theme.ease.snap);
	const z = ip(f, [40, 140], [1, 1.12], theme.ease.inOut);
	return (
		<AbsoluteFill style={{background: C.void}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 954, height: 1080, overflow: 'hidden', transform: `translateX(${(1 - p) * -200}px)`}}>
				<AbsoluteFill style={{transform: `scale(${z})`}}>{a}</AbsoluteFill>
			</div>
			<div style={{position: 'absolute', right: 0, top: 0, width: 954, height: 1080, overflow: 'hidden', transform: `translateX(${(1 - p) * 200}px)`}}>
				<AbsoluteFill style={{transform: `scale(${z})`}}>{b}</AbsoluteFill>
			</div>
			<div style={{position: 'absolute', left: 954, top: 0, width: 12, height: 1080, background: C.yellow}} />
			<div style={{position: 'absolute', left: 50, top: 60}}><Chip text={la} color={C.void} ink={C.ink} delay={8} /></div>
			<div style={{position: 'absolute', left: 1016, top: 60}}><Chip text={lb} color={C.yellow} ink={C.void} delay={14} /></div>
			{na ? <div style={{position: 'absolute', left: 50, bottom: 140}}><Chip text={na} color={C.magenta} ink={C.ink} size={31} delay={40} /></div> : null}
			{nb ? <div style={{position: 'absolute', left: 1016, bottom: 140}}><Chip text={nb} color={C.cyan} ink={C.void} size={31} delay={52} /></div> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- list panel (mods, ideas, facts)
export const ListPanel: React.FC<{title: string; items: [string, string][]; at?: number; x?: number; y?: number; w?: number; accent?: string; note?: string}> = ({
	title, items, at = 0, x = 110, y = 150, w = 900, accent = C.yellow, note,
}) => {
	const f = useCurrentFrame() - at;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, background: 'rgba(10,10,14,0.86)', borderRadius: 12, padding: '30px 36px', borderTop: `10px solid ${accent}`,
			boxShadow: '0 20px 60px rgba(0,0,0,0.5)', opacity: ip(f, [0, 12], [0, 1]), transform: `translateY(${ip(f, [0, 14], [40, 0])}px)`}}>
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 34, letterSpacing: 5, color: accent}}>{title}</div>
			{items.map(([a, b], i) => (
				<div key={a} style={{marginTop: 22, opacity: ip(f, [14 + i * 16, 26 + i * 16], [0, 1]), transform: `translateX(${ip(f, [14 + i * 16, 28 + i * 16], [-30, 0])}px)`}}>
					<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 54, color: C.ink, lineHeight: 1.1}}>{a}</div>
					<div style={{fontFamily: F.m, fontSize: 32, color: C.ink, opacity: 0.85, marginTop: 4}}>{b}</div>
				</div>
			))}
			{note ? <div style={{fontFamily: F.m, fontSize: 24, color: C.ink, opacity: 0.7 * ip(f, [30, 40], [0, 1]), marginTop: 24}}>{note}</div> : null}
		</div>
	);
};
