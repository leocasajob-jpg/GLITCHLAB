import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {clipSpec, footageSrc, hasFootage, Platform} from '../tekken3-ps1/footage';
import {LONGPLAYER} from '../tekken3-ps1/Gameplay';
import {P} from '../tekken3-ps1/palette';
import prerender from '../tekken3-ps1/prerender.json';

/** 1080x1920 layout. Platform UI (Shorts / TikTok / Reels) covers roughly the top 180 px, the bottom ~420 px
 * and a column of buttons on the right from y~1000: everything that matters lives in x 40..980, y 190..1500. */
export const VW = 1080;
export const VH = 1920;
export const SINGLE = {x: 0, y: 300, w: 1080, h: 810};
export const STACK_A = {x: 140, y: 292, w: 800, h: 600};
export const STACK_B = {x: 140, y: 930, w: 800, h: 600};
export const CROP_BOX = {x: 150, y: 290, w: 780, h: 900};
export const CAPTION_Y = {single: 1300, stack: 911} as const;
export const YELLOW = '#FFD23F';

type Box = {x: number; y: number; w: number; h: number};
const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...C, easing: P.ease.out});

export const VBackdrop: React.FC<{accent?: string}> = ({accent = P.red}) => {
	const f = useCurrentFrame();
	const drift = (f * 0.25) % 60;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #1d1e25 0%, #131419 55%, #0d0d11 100%)'}}>
			<AbsoluteFill
				style={{
					backgroundImage: 'linear-gradient(rgba(238,233,224,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(238,233,224,0.045) 1px, transparent 1px)',
					backgroundSize: '60px 60px',
					backgroundPosition: `0 ${drift}px`,
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(70% 35% at 50% 30%, ${accent}30, transparent 70%)`}} />
		</AbsoluteFill>
	);
};

/** Small platform marker, e.g. "PLAYSTATION" with a blue square. */
export const VTag: React.FC<{platform: Platform; style?: React.CSSProperties; size?: number}> = ({platform, style, size = 30}) => {
	const c = platform === 'ARCADE' ? P.arcade : P.ps1;
	return (
		<div style={{position: 'absolute', display: 'flex', alignItems: 'center', gap: 12, fontFamily: P.font.mono, fontWeight: 700, fontSize: size, letterSpacing: size * 0.14, color: P.bone, textTransform: 'uppercase', textShadow: '0 2px 6px #000', ...style}}>
			<div style={{width: size * 0.5, height: size * 0.5, background: c, boxShadow: `0 0 ${size * 0.6}px ${c}`}} />
			{platform === 'ARCADE' ? 'Arcade' : 'PlayStation'}
		</div>
	);
};

/** World of Longplays credit: on every frame that shows their footage. */
export const VCredit: React.FC<{platforms: Platform[]; style?: React.CSSProperties}> = ({platforms, style}) => {
	const names = Array.from(new Set(platforms.map((p) => LONGPLAYER[p])));
	return (
		<div style={{position: 'absolute', fontFamily: P.font.mono, fontSize: 22, letterSpacing: 1.5, color: 'rgba(238,233,224,0.78)', textTransform: 'uppercase', lineHeight: 1.4, textShadow: '0 1px 4px #000', ...style}}>
			Gameplay: {names.join(' & ')} · World of Longplays · longplays.org
		</div>
	);
};

export const Watermark: React.FC = () => (
	<div style={{position: 'absolute', right: 60, top: 206, fontFamily: P.font.display, fontSize: 40, letterSpacing: 2, opacity: 0.72, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
		<span style={{color: P.bone}}>GLITCH</span>
		<span style={{color: P.red}}>LAB</span>
	</div>
);

/** Annotation chip: bold, phone-legible, slides in. */
export const Chip: React.FC<{text: string; color?: string; at?: number; style?: React.CSSProperties; size?: number}> = ({text, color = YELLOW, at = 6, style, size = 40}) => {
	const f = useCurrentFrame();
	const t = ease(f, at, at + 12);
	return (
		<div
			style={{
				position: 'absolute',
				fontFamily: P.font.sans,
				fontWeight: 700,
				fontSize: size,
				lineHeight: 1.1,
				color: P.bone,
				background: 'rgba(10,10,14,0.86)',
				borderLeft: `8px solid ${color}`,
				padding: '12px 22px 14px 18px',
				opacity: t,
				transform: `translateX(${(1 - t) * -30}px)`,
				boxShadow: '0 6px 22px rgba(0,0,0,0.5)',
				...style,
			}}
		>
			{text}
		</div>
	);
};

/** Highlight box drawn on the picture (coordinates as fractions of the source frame). */
const Highlight: React.FC<{box: number[]; at: number; color?: string}> = ({box, at, color = YELLOW}) => {
	const f = useCurrentFrame();
	const t = ease(f, at, at + 16);
	const [cx, cy, w, h] = box;
	return (
		<svg viewBox="0 0 400 300" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible'}}>
			<rect x={(cx - w / 2) * 400} y={(cy - h / 2) * 300} width={w * 400} height={h * 300} fill="none" stroke={color} strokeWidth={2.2} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} style={{strokeWidth: 6}} />
		</svg>
	);
};

export type Punch = {s: number; cx: number; cy: number};
/** Scale/origin for a punch-in that keeps the picture covering its box. */
const punchStyle = (p: Punch | undefined, k: number): React.CSSProperties => {
	if (!p) return {};
	const s = 1 + (p.s - 1) * k;
	if (s < 1.001) return {};
	const half = 0.5 / p.s;
	const cx = Math.min(1 - half, Math.max(half, p.cx));
	const cy = Math.min(1 - half, Math.max(half, p.cy));
	return {transform: `scale(${s})`, transformOrigin: `${((0.5 - s * cx) / (1 - s)) * 100}% ${((0.5 - s * cy) / (1 - s)) * 100}%`};
};

/**
 * Authentic gameplay in its original 4:3 (never stretched). `crop` shows a region of the source
 * (fractions x, y, w, h) at the same pixel aspect; `punch` zooms in on a detail after `punchAt` frames.
 */
export const VGame: React.FC<{
	id: string;
	box: Box;
	src: number;
	volume: (f: number) => number;
	punch?: Punch;
	punchAt?: number;
	highlight?: number[];
	crop?: number[];
	rate?: number;
	shake?: number;
}> = ({id, box, src, volume, punch, punchAt = 10, highlight, crop, rate = 1, shake = 0}) => {
	const f = useCurrentFrame();
	const k = punch ? interpolate(f, [punchAt, punchAt + 24], [0, 1], {...C, easing: P.ease.inOut}) : 0;
	const inner: React.CSSProperties = crop
		? {position: 'absolute', width: box.w / crop[2], height: box.h / crop[3], left: (-crop[0] * box.w) / crop[2], top: (-crop[1] * box.h) / crop[3]}
		: {position: 'absolute', inset: 0};
	const sx = shake ? Math.sin(f * 2.3) * shake : 0;
	const sy = shake ? Math.cos(f * 1.9) * shake : 0;
	return (
		<div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden', background: '#000', boxShadow: '0 20px 60px rgba(0,0,0,0.55)', outline: '2px solid rgba(238,233,224,0.12)'}}>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${sx}px, ${sy}px)`}}>
				<div style={{position: 'absolute', inset: 0, ...punchStyle(punch, k)}}>
					<div style={inner}>
						{hasFootage(id) ? (
							<Video src={footageSrc(id)} trimBefore={Math.round(src * 60)} volume={volume} muted={rate !== 1} playbackRate={rate} objectFit="fill" style={{width: '100%', height: '100%'}} />
						) : null}
						{highlight ? <Highlight box={highlight} at={punchAt + 4} /> : null}
					</div>
				</div>
			</div>
		</div>
	);
};

/** A clip of the documentary's 3D render cache (1920x1080), cropped to a vertical-friendly window. */
const PR = prerender as Record<string, {file: string; sig: string}>;
export const prerenderFrames = (key: string): number => Number(PR[key].sig.split('|').pop());
export const VCached: React.FC<{file: string; src: number; box: {y: number}; cx: number; cw: number}> = ({file, src, box, cx, cw}) => {
	const s = VW / cw;
	const h = 1080 * s;
	const left = -Math.min(1920 - cw, Math.max(0, cx * 1920 - cw / 2)) * s;
	return (
		<div style={{position: 'absolute', left: 0, top: box.y, width: VW, height: h, overflow: 'hidden', background: '#000', boxShadow: '0 20px 60px rgba(0,0,0,0.55)'}}>
			<div style={{position: 'absolute', left, top: 0, width: 1920 * s, height: h}}>
				<Video src={staticFile(`tekken3/prerender/${PR[file].file}`)} trimBefore={Math.round(src * 60)} muted objectFit="fill" style={{width: '100%', height: '100%'}} />
			</div>
			{/* hides the 16:9 scene's own small corner labels, which the vertical crop would cut in half */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, background: 'linear-gradient(180deg, rgba(10,10,14,0.97) 70%, rgba(10,10,14,0))'}} />
		</div>
	);
};
export const cachedHeight = (cw: number) => (1080 * VW) / cw;

export const Illustrative: React.FC<{y: number; text?: string}> = ({y, text = 'Illustrative visualization · not game assets'}) => (
	<div style={{position: 'absolute', right: 24, top: y, fontFamily: P.font.mono, fontSize: 22, letterSpacing: 1.5, color: 'rgba(238,233,224,0.82)', textTransform: 'uppercase', background: 'rgba(10,10,14,0.7)', padding: '6px 12px'}}>
		● {text}
	</div>
);

/** Big kinetic word(s) slammed over the picture. */
export const VKinetic: React.FC<{txt: string; y: number; at?: number}> = ({txt, y, at = 10}) => {
	const f = useCurrentFrame();
	const t = ease(f, at, at + 10);
	const s = interpolate(f, [at, at + 10], [1.35, 1], {...C, easing: P.ease.out});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: P.font.display, fontSize: 150, lineHeight: 1, color: P.bone, textTransform: 'uppercase', opacity: t, transform: `scale(${s})`, filter: `blur(${(1 - t) * 8}px)`, textShadow: `0 0 40px rgba(0,0,0,0.9), 0 6px 0 ${P.red}`}}>
			{txt}
		</div>
	);
};

export const platformOf = (id: string): Platform => clipSpec(id).platform;
