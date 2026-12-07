/**
 * GLITCHLAB · When Players Become the Apocalypse: shared kit.
 * Timing comes from timeline.json (real narration lengths). Everything is frame-driven.
 */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {theme} from '../../glitchlab';
import TL from './timeline.json';

export const FPS = 30;
export type Line = {key: string; text: string; at: number; dur: number};
export type Seg = {id: string; from: number; dur: number; lines: Line[]};
export const SEGS = TL.segs as Seg[];
export const TOTAL = TL.total as number;

// ---------------------------------------------------------------- palette
export const C = {
	black: '#0C0908',
	paper: '#E3D4B0',
	bone: '#F2EBD8',
	red: '#E24A4A',
	// Ultima: warm, desaturated green, parchment
	uoGround: '#7E8A5A',
	uoGround2: '#6F7B4E',
	uoDark: '#2B2A1C',
	uoWarm: '#D9A75B',
	uoInk: '#3A2E1E',
	// Warcraft: stone, foliage, status red
	wowStone: '#8C8478',
	wowStone2: '#6E675D',
	wowLeaf: '#4E6B3A',
	wowNight: '#1B2118',
	heal: '#7BE08E',
	// EVE: cold, deep
	eveDeep: '#05080D',
	eveBlue: '#8FB8E8',
	eveIce: '#CFE3F7',
	eveDim: '#3A5272',
} as const;

export const F = theme.font;

// ---------------------------------------------------------------- timing helpers
const SegCtx = createContext<Seg | null>(null);
export const SegProvider: React.FC<{seg: Seg; children: React.ReactNode}> = ({seg, children}) => (
	<SegCtx.Provider value={seg}>{children}</SegCtx.Provider>
);
export const useSeg = (): Seg => {
	const s = useContext(SegCtx);
	if (!s) throw new Error('useSeg outside SegProvider');
	return s;
};
/** Start frame (scene-relative) of line i; negative i counts from the end; i >= length = scene end. */
export const useL = () => {
	const s = useSeg();
	return (i: number, off = 0) => {
		if (i >= s.lines.length) return s.dur + off;
		const l = s.lines[i < 0 ? s.lines.length + i : i];
		return l.at + off;
	};
};

/** Frame of the word at `word` (0-based) of line i, by word count: for cues on a specific word. */
export const useW = () => {
	const s = useSeg();
	return (i: number, word: number) => {
		const l = s.lines[i];
		const n = l.text.split(/\s+/).length;
		return Math.round(l.at + (l.dur * word) / n);
	};
};

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** clamped interpolate with an ease-out default */
export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = theme.ease.out) =>
	interpolate(f, i, o, {...CL, easing: e});
export const ipl = (f: number, i: number[], o: number[]) => interpolate(f, i, o, CL);
export const EASE = theme.ease;
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/** A shot: a Sequence from `at` to `to` (scene-relative frames). Children see frame 0 at the cut. */
export const Cut: React.FC<{at: number; to?: number; children: React.ReactNode; name?: string}> = ({at, to, children, name}) => {
	const s = useSeg();
	const end = to ?? s.dur;
	if (end <= at) return null;
	return (
		<Sequence from={at} durationInFrames={end - at} name={name} layout="absolute-fill">
			{children}
		</Sequence>
	);
};

// ---------------------------------------------------------------- type
/** Big title. Words rise out of a mask, staggered. */
export const Title: React.FC<{
	text: string;
	size?: number;
	color?: string;
	at?: number;
	style?: React.CSSProperties;
	align?: 'left' | 'center' | 'right';
	font?: string;
	tracking?: number;
}> = ({text, size = 128, color = C.bone, at = 0, style, align = 'center', font = F.display, tracking = 0.01}) => {
	const f = useCurrentFrame() - at;
	const words = text.split(' ');
	return (
		<div
			style={{
				fontFamily: font,
				fontSize: size,
				lineHeight: 1.02,
				color,
				textTransform: 'uppercase',
				letterSpacing: `${tracking}em`,
				textAlign: align,
				display: 'flex',
				flexWrap: 'wrap',
				gap: `0 ${size * 0.26}px`,
				justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
				...style,
			}}
		>
			{words.map((w, i) => (
				<span key={i} style={{overflow: 'hidden', display: 'inline-block', paddingBottom: size * 0.04}}>
					<span
						style={{
							display: 'inline-block',
							translate: `0 ${ip(f, [i * 3, i * 3 + 14], [105, 0])}%`,
						}}
					>
						{w}
					</span>
				</span>
			))}
		</div>
	);
};

/** Mono label in a box. 36px minimum so it survives a phone screen. */
export const Tag: React.FC<{
	children: React.ReactNode;
	color?: string;
	bg?: string;
	size?: number;
	at?: number;
	style?: React.CSSProperties;
	border?: boolean;
}> = ({children, color = C.bone, bg = 'rgba(12,9,8,0.72)', size = 36, at = 0, style, border = true}) => {
	const f = useCurrentFrame() - at;
	return (
		<div
			style={{
				fontFamily: F.mono,
				fontWeight: 700,
				fontSize: size,
				letterSpacing: '0.08em',
				textTransform: 'uppercase',
				color,
				background: bg,
				padding: `${size * 0.28}px ${size * 0.5}px`,
				border: border ? `3px solid ${color}` : undefined,
				opacity: ip(f, [0, 6], [0, 1]),
				clipPath: `inset(0 ${ip(f, [0, 10], [100, 0])}% 0 0)`,
				whiteSpace: 'nowrap',
				...style,
			}}
		>
			{children}
		</div>
	);
};

/** Positioned label wrapper. */
export const At: React.FC<{x: number; y: number; children: React.ReactNode; anchor?: 'tl' | 'tr' | 'bl' | 'br' | 'c'; style?: React.CSSProperties}> = ({
	x,
	y,
	children,
	anchor = 'tl',
	style,
}) => {
	const tr = {tl: '0 0', tr: '-100% 0', bl: '0 -100%', br: '-100% -100%', c: '-50% -50%'}[anchor];
	return <div style={{position: 'absolute', left: x, top: y, translate: tr, width: 'max-content', ...style}}>{children}</div>;
};

/** Source card: author, work, outlet, year. Paper, never a full page of text. */
export const SourceCard: React.FC<{
	id: string;
	author: string;
	work: string;
	outlet: string;
	at?: number;
	x?: number;
	y?: number;
	w?: number;
	tilt?: number;
	note?: string;
}> = ({id, author, work, outlet, at = 0, x = 960, y = 540, w = 1180, tilt = -1.2, note}) => {
	const f = useCurrentFrame() - at;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				translate: `-50% ${ip(f, [0, 16], [-44, -50])}%`,
				rotate: `${tilt}deg`,
				opacity: ip(f, [0, 8], [0, 1]),
				background: C.paper,
				color: C.uoInk,
				padding: '46px 56px 50px',
				boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
				backgroundImage: 'repeating-linear-gradient(0deg, rgba(58,46,30,0.05) 0 2px, transparent 2px 6px)',
			}}
		>
			<div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 34, fontWeight: 700, letterSpacing: '0.08em'}}>
				<span>SOURCE · {id}</span>
				<span style={{color: C.red}}>{outlet}</span>
			</div>
			<div style={{height: 4, background: C.uoInk, margin: '22px 0 26px', opacity: 0.8}} />
			<div style={{fontFamily: F.display, fontSize: 92, lineHeight: 1, textTransform: 'uppercase'}}>{author}</div>
			<div style={{fontFamily: F.sans, fontSize: 46, lineHeight: 1.2, marginTop: 18, fontWeight: 500}}>{work}</div>
			{note ? <div style={{fontFamily: F.mono, fontSize: 34, marginTop: 22, opacity: 0.75}}>{note}</div> : null}
		</div>
	);
};

// ---------------------------------------------------------------- media
export type Focus = {x: number; y: number; s: number};
/**
 * Cover-fit still with a slow, frame-driven move between two focus points (x/y = 0..1 of the image,
 * s = scale). `dur` = frames of the move.
 */
export const Photo: React.FC<{
	src: string;
	from?: Focus;
	to?: Focus;
	dur?: number;
	filter?: string;
	fit?: 'cover' | 'contain';
	style?: React.CSSProperties;
	ease?: (t: number) => number;
}> = ({src, from = {x: 0.5, y: 0.5, s: 1.04}, to = {x: 0.5, y: 0.5, s: 1.1}, dur = 180, filter, fit = 'cover', style, ease = inOut}) => {
	const f = useCurrentFrame();
	const p = ip(f, [0, dur], [0, 1], ease);
	const x = from.x + (to.x - from.x) * p;
	const y = from.y + (to.y - from.y) * p;
	const s = from.s + (to.s - from.s) * p;
	return (
		<AbsoluteFill style={{overflow: 'hidden', ...style}}>
			<Img
				src={staticFile(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: fit,
					transformOrigin: `${x * 100}% ${y * 100}%`,
					scale: String(s),
					filter,
				}}
			/>
		</AbsoluteFill>
	);
};

/** Credit / provenance line for authentic imagery. Always visible while the image is on screen. */
export const Credit: React.FC<{children: React.ReactNode; side?: 'left' | 'right'; y?: number}> = ({children, side = 'left', y = 1004}) => (
	<div
		style={{
			position: 'absolute',
			top: y,
			[side]: 64,
			fontFamily: F.mono,
			fontSize: 34,
			fontWeight: 700,
			letterSpacing: '0.06em',
			color: C.bone,
			background: 'rgba(12,9,8,0.7)',
			padding: '8px 16px',
			textTransform: 'uppercase',
			translate: '0 -100%',
		}}
	>
		{children}
	</div>
);

/** A printed image on a surface (document insert), for small/low-resolution sources. */
export const Print: React.FC<{src: string; x: number; y: number; w: number; tilt?: number; at?: number; caption?: string}> = ({
	src,
	x,
	y,
	w,
	tilt = 0,
	at = 0,
	caption,
}) => {
	const f = useCurrentFrame() - at;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				translate: `-50% ${ip(f, [0, 14], [-46, -50])}%`,
				rotate: `${tilt}deg`,
				opacity: ip(f, [0, 6], [0, 1]),
				background: C.bone,
				padding: 14,
				boxShadow: '0 40px 90px rgba(0,0,0,0.6)',
			}}
		>
			<Img src={staticFile(src)} style={{width: '100%', display: 'block'}} />
			{caption ? (
				<div style={{fontFamily: F.mono, fontSize: 32, fontWeight: 700, color: C.uoInk, padding: '14px 4px 2px', letterSpacing: '0.05em'}}>{caption}</div>
			) : null}
		</div>
	);
};

// ---------------------------------------------------------------- the checkbox (signature motif)
/**
 * Identical geometry everywhere it appears (hook, E01, F02). Centre (cx, cy), box side 150 at scale 1.
 * label: the setting name; context: shows the whole row as a settings panel.
 * pressAt: frame of the click (a short press + ring). It never becomes checked: the point is that it was off.
 */
export const BOX = 150;
export const Checkbox: React.FC<{
	cx?: number;
	cy?: number;
	scale?: number;
	label?: boolean;
	labelAt?: number;
	pressAt?: number;
	panel?: number; // 0..1 opacity of the panel/row chrome
	off?: number; // 0..1 shows "OFF"
	color?: string;
}> = ({cx = 960, cy = 540, scale = 1, label = false, labelAt = 0, pressAt, panel = 0, off = 0, color = C.bone}) => {
	const f = useCurrentFrame();
	const press = pressAt === undefined ? 0 : ip(f, [pressAt, pressAt + 2, pressAt + 9], [0, 1, 0], Easing.linear);
	const ring = pressAt === undefined ? 0 : ip(f, [pressAt, pressAt + 22], [0, 1]);
	const lf = f - labelAt;
	return (
		<div style={{position: 'absolute', left: cx, top: cy, width: 0, height: 0, scale: String(scale)}}>
			{/* settings row */}
			<div
				style={{
					position: 'absolute',
					left: -BOX / 2 - 60,
					top: -BOX / 2 - 60,
					width: 1240,
					height: BOX + 120,
					border: `3px solid ${color}`,
					opacity: panel * 0.55,
					background: 'rgba(143,184,232,0.06)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: -BOX / 2,
					top: -BOX / 2,
					width: BOX,
					height: BOX,
					border: `10px solid ${color}`,
					boxSizing: 'border-box',
					scale: String(1 - press * 0.06),
				}}
			/>
			{pressAt !== undefined && ring > 0 && ring < 1 ? (
				<div
					style={{
						position: 'absolute',
						left: -BOX / 2,
						top: -BOX / 2,
						width: BOX,
						height: BOX,
						border: `3px solid ${color}`,
						scale: String(1 + ring * 0.7),
						opacity: 1 - ring,
					}}
				/>
			) : null}
			{label ? (
				<div
					style={{
						position: 'absolute',
						left: BOX / 2 + 50,
						top: 0,
						translate: '0 -50%',
						fontFamily: F.mono,
						fontWeight: 700,
						fontSize: 72,
						letterSpacing: '0.06em',
						color,
						whiteSpace: 'nowrap',
						opacity: ip(lf, [0, 8], [0, 1]),
						clipPath: `inset(0 ${ip(lf, [0, 14], [100, 0])}% 0 0)`,
					}}
				>
					AUTO PAYMENT
					<span style={{color: C.red, marginLeft: 40, opacity: off}}>OFF</span>
				</div>
			) : null}
		</div>
	);
};

/** SCHEMATIC stamp that marks every invented interface/diagram. */
export const Schematic: React.FC<{text?: string; x?: number; y?: number; color?: string; at?: number}> = ({
	text = 'SCHEMATIC',
	x = 64,
	y = 64,
	color = C.bone,
	at = 0,
}) => (
	<At x={x} y={x > 960 && y > 900 ? y - 64 : y} anchor={x > 960 ? (y > 540 ? 'br' : 'tr') : y > 540 ? 'bl' : 'tl'}>
		<Tag color={color} at={at} size={34} bg={color === C.uoInk ? 'rgba(227,212,176,0.92)' : 'rgba(12,9,8,0.72)'}>
			{text}
		</Tag>
	</At>
);

// ---------------------------------------------------------------- backdrops
export const Starfield: React.FC<{seed?: string; n?: number; drift?: number; tint?: string; depth?: number}> = ({
	seed = 'sf',
	n = 420,
	drift = 0.15,
	tint = C.eveIce,
	depth = 1,
}) => {
	const f = useCurrentFrame();
	const stars = Array.from({length: n}, (_, i) => {
		const r = random(`${seed}-${i}`);
		const z = 0.2 + random(`${seed}-z-${i}`) * 0.8;
		return {
			x: (random(`${seed}-x-${i}`) * 2100 - 90 + f * drift * z * depth) % 2100,
			y: random(`${seed}-y-${i}`) * 1080,
			s: 1 + z * 2.6 * (r > 0.97 ? 1.8 : 1),
			o: 0.25 + z * 0.65,
		};
	});
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 60% 40%, #0D1624 0%, ${C.eveDeep} 70%)`}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				{stars.map((s, i) => (
					<circle key={i} cx={s.x} cy={s.y} r={s.s / 2} fill={tint} opacity={s.o} />
				))}
			</svg>
		</AbsoluteFill>
	);
};

/** Subtle paper/film texture for the warm world (static, seeded). */
export const PaperBg: React.FC<{color?: string}> = ({color = C.paper}) => (
	<AbsoluteFill
		style={{
			background: color,
			backgroundImage:
				'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.18), transparent 60%), repeating-linear-gradient(90deg, rgba(58,46,30,0.035) 0 1px, transparent 1px 5px)',
		}}
	/>
);

/** Small GLITCHLAB mark, bottom-right. Off in the hook and the finale. */
export const Bug: React.FC<{opacity?: number}> = ({opacity = 0.7}) => (
	<div
		style={{
			position: 'absolute',
			right: 56,
			bottom: 44,
			fontFamily: F.display,
			fontSize: 34,
			letterSpacing: '0.12em',
			color: C.bone,
			opacity,
			textShadow: '0 2px 10px rgba(0,0,0,0.6)',
		}}
	>
		GLITCH<span style={{color: C.red}}>LAB</span>
	</div>
);

/** Chapter opener: index + name integrated over the world's own picture (not a black card). */
export const ChapterMark: React.FC<{n: string; name: string; sub: string; color?: string; at?: number; bottom?: number}> = ({n, name, sub, color = C.bone, at = 0, bottom = 150}) => {
	const f = useCurrentFrame() - at;
	return (
		<div style={{position: 'absolute', left: 110, bottom, color}}>
			<div style={{fontFamily: F.mono, fontSize: 40, fontWeight: 700, letterSpacing: '0.16em', opacity: ip(f, [0, 8], [0, 1])}}>CASE {n}</div>
			<div style={{height: 6, width: ip(f, [2, 22], [0, 520]), background: C.red, margin: '14px 0 18px'}} />
			<Title text={name} size={140} color={color} at={at + 4} align="left" />
			<div style={{fontFamily: F.mono, fontSize: 40, fontWeight: 700, letterSpacing: '0.1em', marginTop: 10, opacity: ip(f, [14, 26], [0, 1])}}>{sub}</div>
		</div>
	);
};

/** Fades its children in at `at` and out before `out` (frames, shot-relative). */
export const Fade: React.FC<{at?: number; out?: number; len?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	at = 0,
	out,
	len = 8,
	children,
	style,
}) => {
	const f = useCurrentFrame();
	const o = Math.min(ip(f, [at, at + len], [0, 1]), out === undefined ? 1 : ip(f, [out - len, out], [1, 0]));
	return <AbsoluteFill style={{opacity: o, ...style}}>{children}</AbsoluteFill>;
};

/** Seeded jitter for organic movement, frame-driven. */
export const wob = (seed: string, f: number, amp = 1, speed = 0.03) =>
	(Math.sin(f * speed + random(seed) * 6.28) + Math.sin(f * speed * 1.7 + random(`${seed}b`) * 6.28) * 0.5) * amp;
