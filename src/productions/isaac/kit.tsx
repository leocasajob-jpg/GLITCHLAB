/**
 * GLITCHLAB · The Darkest Secrets of The Binding of Isaac
 * Shared visual kit: palette, paper/candle grounds, hand-drawn "boil" lines, labels, text reveals.
 * Everything is original artwork drawn in code. No game sprites, footage or logos are used.
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {evolvePath, getLength} from '@remotion/paths';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {theme} from '../../glitchlab';

const serif = loadSerif('normal', {weights: ['400'], subsets: ['latin']});
loadSerif('italic', {weights: ['400'], subsets: ['latin']});

export const P = {
	void: '#050404',
	soot: '#0E0B0A',
	earth: '#1A120D',
	clay: '#3A2618',
	bone: '#E9DEC6',
	boneDim: 'rgba(233,222,198,0.55)',
	boneFaint: 'rgba(233,222,198,0.18)',
	blood: '#8F1716',
	bloodHot: '#D8342B',
	tallow: '#F0B860',
	ember: '#FF7A2E',
	tv: '#9FE8EE',
	womb: '#5C86FF',
	paper: '#D9CBAE',
	ink: '#1B1410',
} as const;

export const F = {
	serif: serif.fontFamily,
	mono: theme.font.mono,
	sans: theme.font.sans,
	display: theme.font.display,
};

export const ease = {
	out: Easing.bezier(0.16, 1, 0.3, 1),
	inOut: Easing.bezier(0.65, 0, 0.35, 1),
	in: Easing.bezier(0.55, 0, 1, 0.45),
};

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Clamped interpolate with default ease-out. */
export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = ease.out) =>
	interpolate(f, i, o, {...C, easing: e});

/** Segment data from timeline.json. */
export type Line = {key: string; text: string; at: number; dur: number};
export type Seg = {id: string; ch: number; from: number; dur: number; lines: Line[]};
export type SceneProps = {seg: Seg};
/** Frame (relative to the segment) at which narration line i starts. */
export const at = (seg: Seg, i: number, off = 0) => (seg.lines[i]?.at ?? 0) + off;
export const lineEnd = (seg: Seg, i: number) => (seg.lines[i] ? seg.lines[i].at + seg.lines[i].dur : seg.dur);

/* ------------------------------------------------------------------ grounds */

/** Dark, stained paper/wall ground with a static noise texture and blotches. */
export const Ground: React.FC<{tone?: string; seed?: number; stain?: string; texture?: number}> = ({
	tone = P.soot,
	seed = 1,
	stain = 'rgba(120,40,20,0.12)',
	texture = 0.22,
}) => {
	const blots = new Array(6).fill(0).map((_, i) => ({
		x: random(`bx${seed}${i}`) * 100,
		y: random(`by${seed}${i}`) * 100,
		r: 18 + random(`br${seed}${i}`) * 30,
	}));
	return (
		<AbsoluteFill style={{background: tone}}>
			{blots.map((b, i) => (
				<AbsoluteFill key={i} style={{background: `radial-gradient(circle at ${b.x}% ${b.y}%, ${stain}, transparent ${b.r}%)`}} />
			))}
			<AbsoluteFill style={{opacity: texture, mixBlendMode: 'overlay'}}>
				<svg width="100%" height="100%">
					<filter id={`gr-${seed}`}>
						<feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={4} seed={seed} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width="100%" height="100%" filter={`url(#gr-${seed})`} />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Flickering candle / lantern light pool. */
export const Candle: React.FC<{x?: number; y?: number; r?: number; color?: string; power?: number; seed?: string; blend?: React.CSSProperties['mixBlendMode']}> = ({
	x = 50,
	y = 50,
	r = 55,
	color = P.tallow,
	power = 0.55,
	seed = 'c',
	blend = 'screen',
}) => {
	const f = useCurrentFrame();
	const fl = 0.82 + 0.12 * noise2D(seed, f * 0.09, 0) + 0.06 * noise2D(seed + 'b', f * 0.4, 1);
	const dx = noise2D(seed + 'x', f * 0.03, 0) * 1.2;
	return (
		<AbsoluteFill
			style={{
				mixBlendMode: blend,
				opacity: power * fl,
				background: `radial-gradient(ellipse ${r}% ${r * 1.15}% at ${x + dx}% ${y}%, ${color} 0%, ${color}55 30%, transparent 70%)`,
			}}
		/>
	);
};

/** Floating dust motes / ash. Deterministic. */
export const Dust: React.FC<{n?: number; color?: string; seed?: string; speed?: number; size?: number; opacity?: number; fall?: boolean}> = ({
	n = 60,
	color = P.bone,
	seed = 'd',
	speed = 1,
	size = 3,
	opacity = 0.5,
	fall = false,
}) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={width} height={height}>
				{new Array(n).fill(0).map((_, i) => {
					const bx = random(`${seed}x${i}`) * width;
					const by = random(`${seed}y${i}`) * height;
					const z = 0.3 + random(`${seed}z${i}`) * 0.7;
					const vy = (fall ? 1.4 : -0.35) * speed * z;
					const x = bx + noise2D(`${seed}n${i}`, f * 0.006 * speed, i) * 90 * z + f * 0.15 * speed * z;
					const y = (((by + f * vy * 1.5) % height) + height) % height;
					const tw = 0.5 + 0.5 * noise2D(`${seed}t${i}`, f * 0.05, 0);
					return <circle key={i} cx={((x % width) + width) % width} cy={y} r={size * z} fill={color} opacity={opacity * z * tw} />;
				})}
			</svg>
		</AbsoluteFill>
	);
};

/** Slow camera drift: push / pan / roll with a whisper of handheld noise. */
export const Cam: React.FC<{
	children: React.ReactNode;
	dur: number;
	s?: [number, number];
	x?: [number, number];
	y?: [number, number];
	r?: [number, number];
	hand?: number;
	origin?: string;
	e?: (t: number) => number;
}> = ({children, dur, s = [1, 1.06], x = [0, 0], y = [0, 0], r = [0, 0], hand = 1, origin = '50% 50%', e = ease.inOut}) => {
	const f = useCurrentFrame();
	const hx = noise2D('hx', f * 0.012, 0) * 6 * hand;
	const hy = noise2D('hy', f * 0.012, 3) * 4 * hand;
	return (
		<AbsoluteFill
			style={{
				transformOrigin: origin,
				scale: String(ip(f, [0, dur], s, e)),
				translate: `${ip(f, [0, dur], x, e) + hx}px ${ip(f, [0, dur], y, e) + hy}px`,
				rotate: `${ip(f, [0, dur], r, e)}deg`,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

/** Impact shake starting at `at` (frames). */
export const Shake: React.FC<{children: React.ReactNode; hits: number[]; amp?: number; decay?: number}> = ({children, hits, amp = 14, decay = 10}) => {
	const f = useCurrentFrame();
	let dx = 0;
	let dy = 0;
	for (const h of hits) {
		const t = f - h;
		if (t >= 0 && t < decay * 3) {
			const k = Math.exp(-t / decay) * amp;
			dx += noise2D('sx' + h, t * 0.7, 0) * k;
			dy += noise2D('sy' + h, t * 0.7, 2) * k;
		}
	}
	return <AbsoluteFill style={{translate: `${dx}px ${dy}px`}}>{children}</AbsoluteFill>;
};

/** Full-frame flash (white or colour) that decays quickly. */
export const Flash: React.FC<{at: number; color?: string; len?: number; peak?: number}> = ({at: a, color = '#fff', len = 10, peak = 0.85}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [a - 1, a, a + len], [0, peak, 0], C);
	return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

/** Fade a whole layer in/out (frames relative to the segment). */
export const Fade: React.FC<{children: React.ReactNode; inAt?: number; outAt?: number; len?: number; style?: React.CSSProperties}> = ({
	children,
	inAt = 0,
	outAt = 1e9,
	len = 12,
	style,
}) => {
	const f = useCurrentFrame();
	const o = Math.min(ip(f, [inAt, inAt + len], [0, 1]), ip(f, [outAt, outAt + len], [1, 0]));
	return <AbsoluteFill style={{opacity: o, ...style}}>{children}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ hand-drawn line language */

/** SVG displacement filter whose seed steps every few frames: the "boil" of hand-drawn animation. */
export const BoilDefs: React.FC<{id: string; scale?: number; freq?: number; step?: number}> = ({id, scale = 3, freq = 0.035, step = 4}) => {
	const f = useCurrentFrame();
	const seed = Math.floor(f / step) % 50;
	return (
		<svg width={0} height={0} style={{position: 'absolute'}}>
			<filter id={id} x="-10%" y="-10%" width="120%" height="120%">
				<feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={seed} result="n" />
				<feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
			</filter>
		</svg>
	);
};

/** A path that draws itself between frames [start, start+len]. */
export const Draw: React.FC<{
	d: string;
	start: number;
	len?: number;
	stroke?: string;
	w?: number;
	fill?: string;
	fillAt?: number;
	cap?: 'round' | 'butt';
	opacity?: number;
}> = ({d, start, len = 24, stroke = P.bone, w = 3, fill = 'none', fillAt, cap = 'round', opacity = 1}) => {
	const f = useCurrentFrame();
	const p = ip(f, [start, start + len], [0, 1], ease.inOut);
	const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
	const fo = fillAt !== undefined ? ip(f, [fillAt, fillAt + 12], [0, 1]) : 0;
	return (
		<g opacity={opacity}>
			{fill !== 'none' ? <path d={d} fill={fill} opacity={fo} /> : null}
			<path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap={cap} strokeLinejoin="round" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} opacity={p > 0 ? 1 : 0} />
		</g>
	);
};
export const pathLen = (d: string) => getLength(d);

/* ------------------------------------------------------------------ typography */

/** Words rise out of a mask, staggered. */
export const Words: React.FC<{
	text: string;
	start: number;
	size?: number;
	font?: string;
	color?: string;
	italic?: boolean;
	stagger?: number;
	weight?: number;
	tracking?: number;
	align?: 'left' | 'center' | 'right';
	lineHeight?: number;
	maxWidth?: number;
	upper?: boolean;
	style?: React.CSSProperties;
	highlight?: Record<string, string>;
}> = ({text, start, size = 80, font = F.serif, color = P.bone, italic = false, stagger = 3, weight = 400, tracking = 0, align = 'center', lineHeight = 1.08, maxWidth = 1600, upper = false, style, highlight = {}}) => {
	const f = useCurrentFrame();
	const words = text.split(' ');
	return (
		<div
			style={{
				fontFamily: font,
				fontSize: size,
				fontStyle: italic ? 'italic' : 'normal',
				fontWeight: weight,
				color,
				letterSpacing: tracking,
				textAlign: align,
				lineHeight,
				maxWidth,
				textTransform: upper ? 'uppercase' : 'none',
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
				columnGap: size * 0.26,
				...style,
			}}
		>
			{words.map((w, i) => {
				const s = start + i * stagger;
				const p = ip(f, [s, s + 16], [0, 1]);
				const clean = w.replace(/[^\w']/g, '');
				return (
					<span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12, marginBottom: -size * 0.12}}>
						<span style={{display: 'inline-block', translate: `0 ${(1 - p) * 105}%`, opacity: p, color: highlight[clean] ?? color}}>{w}</span>
					</span>
				);
			})}
		</div>
	);
};

/** Mono typewriter text. */
export const Type: React.FC<{text: string; start: number; cps?: number; size?: number; color?: string; cursor?: boolean; style?: React.CSSProperties}> = ({
	text,
	start,
	cps = 30,
	size = 28,
	color = P.boneDim,
	cursor = true,
	style,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const n = Math.max(0, Math.floor(((f - start) / fps) * cps));
	const shown = text.slice(0, n);
	const blink = Math.floor(f / 15) % 2 === 0;
	return (
		<div style={{fontFamily: F.mono, fontSize: size, color, letterSpacing: 1, whiteSpace: 'pre-wrap', ...style}}>
			{f >= start ? shown : ''}
			{cursor && f >= start && (n < text.length || blink) ? <span style={{opacity: 0.8}}>▌</span> : null}
		</div>
	);
};

/** Small archival date/place stamp. */
export const Stamp: React.FC<{top: string; bottom?: string; start: number; x?: number; y?: number; color?: string; align?: 'left' | 'right'}> = ({
	top,
	bottom,
	start,
	x = 120,
	y = 110,
	color = P.bone,
	align = 'left',
}) => {
	const f = useCurrentFrame();
	const p = ip(f, [start, start + 18], [0, 1]);
	const pos: React.CSSProperties = align === 'left' ? {left: x} : {right: x};
	return (
		<div style={{position: 'absolute', top: y, ...pos, opacity: p, textAlign: align}}>
			<div style={{fontFamily: F.mono, fontSize: 30, color, letterSpacing: 6, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>{top}</div>
			{bottom ? (
				<div style={{fontFamily: F.mono, fontSize: 18, color: P.boneDim, letterSpacing: 4, marginTop: 8, opacity: ip(f, [start + 10, start + 26], [0, 1])}}>{bottom}</div>
			) : null}
			<div style={{height: 2, background: P.bloodHot, marginTop: 12, width: ip(f, [start + 4, start + 30], [0, 1]) * 220, marginLeft: align === 'right' ? 'auto' : 0}} />
		</div>
	);
};

export type TagKind = 'confirmed' | 'developer' | 'community' | 'interpretation' | 'open' | 'reconstruction';
const TAGS: Record<TagKind, {label: string; color: string}> = {
	confirmed: {label: 'CONFIRMED', color: '#9BD27A'},
	developer: {label: 'DEVELOPER STATEMENT', color: P.tallow},
	community: {label: 'COMMUNITY RECORD', color: '#8FB8FF'},
	interpretation: {label: 'INTERPRETATION', color: '#E08AD8'},
	open: {label: 'OPEN QUESTION', color: '#E08AD8'},
	reconstruction: {label: 'ILLUSTRATIVE RECONSTRUCTION', color: P.boneDim},
};

/** Evidence-status label: tells the viewer how solid the claim on screen is. */
export const Tag: React.FC<{kind: TagKind; start?: number; end?: number; source?: string; x?: number; y?: number}> = ({kind, start = 6, end = 1e9, source, x = 120, y = 960}) => {
	const f = useCurrentFrame();
	const t = TAGS[kind];
	const o = Math.min(ip(f, [start, start + 14], [0, 1]), ip(f, [end, end + 10], [1, 0]));
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 14, fontFamily: F.mono}}>
			<div style={{width: 9, height: 9, borderRadius: 9, background: t.color, boxShadow: `0 0 14px ${t.color}`}} />
			<div style={{fontSize: 17, letterSpacing: 4, color: t.color}}>{t.label}</div>
			{source ? <div style={{fontSize: 15, letterSpacing: 1.5, color: P.boneDim, marginLeft: 8, clipPath: `inset(0 ${(1 - ip(f, [start + 8, start + 30], [0, 1])) * 100}% 0 0)`}}>— {source}</div> : null}
		</div>
	);
};

/** Subtle brand bug, bottom-right. */
export const Bug: React.FC = () => (
	<div style={{position: 'absolute', right: 70, bottom: 54, fontFamily: F.mono, fontSize: 15, letterSpacing: 6, color: P.bone, opacity: 0.28}}>
		GLITCH<span style={{color: P.bloodHot}}>LAB</span>
	</div>
);

/** Pinned paper card (evidence board element). */
export const Card: React.FC<{
	x: number;
	y: number;
	w: number;
	h: number;
	rot?: number;
	start: number;
	children?: React.ReactNode;
	paper?: string;
	pin?: boolean;
	drop?: number;
}> = ({x, y, w, h, rot = 0, start, children, paper = P.paper, pin = true, drop = 60}) => {
	const f = useCurrentFrame();
	const p = ip(f, [start, start + 16], [0, 1]);
	return (
		<div
			style={{
				position: 'absolute',
				left: x - w / 2,
				top: y - h / 2,
				width: w,
				height: h,
				rotate: `${rot + (1 - p) * 6}deg`,
				translate: `0 ${(1 - p) * -drop}px`,
				opacity: p,
				background: `linear-gradient(160deg, ${paper}, #b9a985)`,
				boxShadow: '0 18px 40px rgba(0,0,0,0.6)',
				color: P.ink,
			}}
		>
			{children}
			{pin ? (
				<div style={{position: 'absolute', left: w / 2 - 9, top: -6, width: 18, height: 18, borderRadius: 18, background: `radial-gradient(circle at 35% 35%, #ff6b5e, ${P.blood})`, boxShadow: '0 4px 8px rgba(0,0,0,0.6)'}} />
			) : null}
		</div>
	);
};

/** Red string between two points that draws itself. */
export const Thread: React.FC<{a: [number, number]; b: [number, number]; start: number; len?: number; sag?: number; color?: string}> = ({a, b, start, len = 18, sag = 40, color = P.bloodHot}) => {
	const mx = (a[0] + b[0]) / 2;
	const my = (a[1] + b[1]) / 2 + sag;
	const d = `M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`;
	return <Draw d={d} start={start} len={len} stroke={color} w={3} />;
};

/** Full-frame svg layer helper. */
export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties; filter?: string}> = ({children, style, filter}) => (
	<AbsoluteFill style={style}>
		<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{filter}}>
			{children}
		</svg>
	</AbsoluteFill>
);

/** Centered stack. */
export const Center: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', ...style}}>{children}</AbsoluteFill>
);

/** RGB-split jitter for glitch moments (applies to children while active). */
export const Glitch: React.FC<{children: React.ReactNode; from: number; to: number; amt?: number}> = ({children, from, to, amt = 10}) => {
	const f = useCurrentFrame();
	const on = f >= from && f < to;
	const k = on ? amt * (0.4 + random(`g${Math.floor(f / 2)}`)) : 0;
	const sl = on ? (random(`gs${Math.floor(f / 3)}`) - 0.5) * 40 : 0;
	return (
		<AbsoluteFill>
			{on ? (
				<>
					<AbsoluteFill style={{translate: `${-k}px 0`, mixBlendMode: 'screen', filter: 'sepia(1) hue-rotate(-50deg) saturate(6)', opacity: 0.7}}>{children}</AbsoluteFill>
					<AbsoluteFill style={{translate: `${k}px ${sl * 0.1}px`, mixBlendMode: 'screen', filter: 'sepia(1) hue-rotate(140deg) saturate(6)', opacity: 0.7}}>{children}</AbsoluteFill>
				</>
			) : null}
			<AbsoluteFill style={{translate: `${sl}px 0`}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};
