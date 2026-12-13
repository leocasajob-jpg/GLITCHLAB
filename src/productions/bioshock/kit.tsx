/**
 * BioShock documentary look: Art Deco graphics in petrol, brass, gold, black and teal.
 * Everything is frame-driven (useCurrentFrame); no CSS animation, no Math.random.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadDeco} from '@remotion/google-fonts/Limelight';
import {loadFont as loadThin} from '@remotion/google-fonts/PoiretOne';
import {loadFont as loadSans} from '@remotion/google-fonts/JosefinSans';
import {theme} from '../../glitchlab';

const deco = loadDeco('normal', {weights: ['400'], subsets: ['latin']});
const thin = loadThin('normal', {weights: ['400'], subsets: ['latin']});
const sans = loadSans('normal', {weights: ['400', '600', '700'], subsets: ['latin']});

export const C = {
	black: '#04080A',
	petrol: '#0B3640',
	deep: '#06202A',
	teal: '#3FD2C0',
	aqua: '#8FF2E4',
	brass: '#B48A4E',
	gold: '#E2BE6A',
	ivory: '#F1E8D4',
	blood: '#B3372B',
	ice: '#BFE3F2',
};
export const F = {deco: deco.fontFamily, thin: thin.fontFamily, sans: sans.fontFamily, mono: theme.font.mono};
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = theme.ease;
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease.out) => interpolate(f, [a, b], [from, to], {...CL, easing: e});

/** In / out envelope for an overlay that lives `dur` frames. */
export const useLife = (dur: number, inF = 14, outF = 12) => {
	const f = useCurrentFrame();
	return Math.min(ramp(f, 0, inF), ramp(f, dur - outF, dur, 1, 0, ease.inOut));
};

/** Thin gold rule with a diamond in the middle: the recurring Deco ornament. */
export const DecoRule: React.FC<{w: number; p: number; color?: string}> = ({w, p, color = C.gold}) => (
	<div style={{position: 'relative', width: w, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
		<div style={{position: 'absolute', left: (w / 2) * (1 - p), right: (w / 2) * (1 - p), top: 8, height: 2, background: color}} />
		<div style={{position: 'absolute', left: (w / 2) * (1 - p), right: (w / 2) * (1 - p), top: 13, height: 1, background: color, opacity: 0.6}} />
		<div style={{width: 16, height: 16, transform: `rotate(45deg) scale(${p})`, border: `2px solid ${color}`, background: C.black}} />
	</div>
);

/** Sunburst fan (Deco) drawn with SVG, opening with p. */
export const Sunburst: React.FC<{size: number; p: number; color?: string; rays?: number; opacity?: number}> = ({size, p, color = C.gold, rays = 17, opacity = 0.5}) => (
	<svg width={size} height={size / 2} viewBox="-100 -100 200 100" style={{overflow: 'visible', opacity}}>
		{Array.from({length: rays}).map((_, i) => {
			const a = Math.PI + (Math.PI * (i + 0.5)) / rays;
			const r = 100 * p;
			return <line key={i} x1={0} y1={0} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={color} strokeWidth={i % 2 ? 0.6 : 1.3} />;
		})}
		<circle cx={0} cy={0} r={14 * p} fill="none" stroke={color} strokeWidth={1.5} />
	</svg>
);

/** Corner brackets in brass: a Deco frame around the whole picture. */
export const DecoCorners: React.FC<{p: number; inset?: number; color?: string}> = ({p, inset = 54, color = C.gold}) => {
	const {width, height} = useVideoConfig();
	const L = 90 * p;
	const s = (x: number, y: number, sx: number, sy: number) => (
		<svg key={`${x}${y}`} style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={1} height={1}>
			<path d={`M ${sx * L} 0 L 0 0 L 0 ${sy * L}`} stroke={color} strokeWidth={2.5} fill="none" />
			<path d={`M ${sx * (L - 22)} ${sy * 10} L ${sx * 10} ${sy * 10} L ${sx * 10} ${sy * (L - 22)}`} stroke={color} strokeWidth={1} fill="none" opacity={0.7} />
		</svg>
	);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{s(inset, inset, 1, 1)}
			{s(width - inset, inset, -1, 1)}
			{s(inset, height - inset, 1, -1)}
			{s(width - inset, height - inset, -1, -1)}
		</AbsoluteFill>
	);
};

/** Chapter card: Roman numeral, sunburst, title, over the (darkened) shot underneath. */
export const ChapterTitle: React.FC<{num: string; title: string; dur: number}> = ({num, title, dur}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 16, 18);
	const p = ramp(f, 4, 40);
	const words = title.split(' ');
	return (
		<AbsoluteFill style={{opacity: life}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, ${C.deep}cc 0%, ${C.black}e6 75%)`}} />
			<DecoCorners p={p} />
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 18}}>
				<div style={{marginBottom: -40}}>
					<Sunburst size={520} p={p} opacity={0.42} />
				</div>
				<div style={{fontFamily: F.deco, color: C.gold, fontSize: 64, letterSpacing: 18, transform: `translateY(${(1 - p) * 20}px)`}}>{num}</div>
				<DecoRule w={720} p={p} />
				<div style={{display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 1600}}>
					{words.map((w, i) => {
						const q = ramp(f, 10 + i * 4, 34 + i * 4);
						return (
							<span key={i} style={{fontFamily: F.deco, fontSize: 104, color: C.ivory, letterSpacing: 4, opacity: q, transform: `translateY(${(1 - q) * 26}px)`, textShadow: `0 0 30px ${C.teal}55, 0 4px 18px #000`}}>
								{w.toUpperCase()}
							</span>
						);
					})}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Kinetic title over footage (cold open words, years, places). */
export const Kicker: React.FC<{text: string; sub?: string; dur: number; size?: number; y?: number; color?: string}> = ({text, sub, dur, size = 150, y = 0.5, color = C.ivory}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 10, 14);
	const tr = ramp(f, 0, 50);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: life}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 60% ${size * 0.28 + (sub ? 8 : 0)}% at 50% ${y * 100}%, ${C.black}b8, ${C.black}00)`}} />
			<div style={{position: 'absolute', top: `${y * 100}%`, transform: 'translateY(-50%)', textAlign: 'center', width: '100%'}}>
				<div style={{fontFamily: F.deco, fontSize: size, color, letterSpacing: interpolate(tr, [0, 1], [30, 12]), textShadow: `0 0 40px ${C.black}, 0 0 18px ${C.teal}66`, lineHeight: 1}}>{text}</div>
				{sub ? (
					<div style={{marginTop: 22, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}>
						<DecoRule w={140} p={tr} />
						<span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 36, letterSpacing: 10, color: C.gold, textShadow: '0 2px 10px #000'}}>{sub.toUpperCase()}</span>
						<DecoRule w={140} p={tr} />
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/** Lower third for a person or a place (Art Deco plate). */
export const NameTag: React.FC<{name: string; role: string; dur: number; right?: boolean}> = ({name, role, dur, right}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 14, 14);
	const p = ramp(f, 0, 26);
	return (
		<div style={{position: 'absolute', bottom: 360, [right ? 'right' : 'left']: 110, opacity: life, transform: `translateX(${(right ? 1 : -1) * (1 - p) * 40}px)`}}>
			<div style={{borderLeft: `4px solid ${C.gold}`, padding: '14px 30px 16px 26px', background: `linear-gradient(90deg, ${C.black}e0, ${C.deep}b0 70%, transparent)`}}>
				<div style={{fontFamily: F.deco, fontSize: 58, color: C.ivory, letterSpacing: 3, lineHeight: 1.05}}>{name}</div>
				<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 28, color: C.gold, letterSpacing: 6, marginTop: 8}}>{role.toUpperCase()}</div>
			</div>
		</div>
	);
};

/** Small source chip in a corner: what the viewer is looking at (gameplay of which game, official still, etc.). */
export const Chip: React.FC<{text: string; tone?: 'gold' | 'teal' | 'ice' | 'blood'; dur: number; pos?: 'tl' | 'tr'}> = ({text, tone = 'gold', dur, pos = 'tl'}) => {
	const life = useLife(dur, 10, 10);
	const col = {gold: C.gold, teal: C.teal, ice: C.ice, blood: '#FF6B5B'}[tone];
	return (
		<div style={{position: 'absolute', top: 64, [pos === 'tl' ? 'left' : 'right']: 70, opacity: life, display: 'flex', alignItems: 'center', gap: 12, padding: '9px 18px', background: `${C.black}c8`, border: `1.5px solid ${col}`, fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: col}}>
			<div style={{width: 9, height: 9, transform: 'rotate(45deg)', background: col}} />
			{text.toUpperCase()}
		</div>
	);
};

/** A quotation set in Deco type, with attribution. */
export const QuoteCard: React.FC<{text: string; by: string; dur: number; size?: number}> = ({text, by, dur, size = 70}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 18, 16);
	const p = ramp(f, 6, 40);
	return (
		<AbsoluteFill style={{opacity: life, alignItems: 'center', justifyContent: 'center'}}>
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${C.black}70, ${C.black}e0 35%, ${C.black}e0 65%, ${C.black}70)`}} />
			<div style={{position: 'relative', maxWidth: 1450, textAlign: 'center'}}>
				<div style={{fontFamily: F.deco, fontSize: 120, color: C.gold, lineHeight: 0.6, opacity: p}}>“</div>
				<div style={{fontFamily: F.sans, fontWeight: 400, fontSize: size, color: C.ivory, lineHeight: 1.3, letterSpacing: 0.5, textShadow: '0 3px 16px #000'}}>{text}</div>
				<div style={{marginTop: 30, display: 'flex', justifyContent: 'center'}}>
					<DecoRule w={420} p={p} />
				</div>
				<div style={{marginTop: 14, fontFamily: F.sans, fontWeight: 600, fontSize: 30, letterSpacing: 7, color: C.gold}}>{by.toUpperCase()}</div>
			</div>
		</AbsoluteFill>
	);
};

/** Official still with a slow camera move (press kit image). */
export const Still: React.FC<{src: string; dur: number; from?: [number, number, number]; to?: [number, number, number]}> = ({src, dur, from = [0.5, 0.5, 1.04], to = [0.52, 0.48, 1.14]}) => {
	const f = useCurrentFrame();
	const t = interpolate(f, [0, dur], [0, 1], {...CL, easing: ease.inOut});
	const x = interpolate(t, [0, 1], [from[0], to[0]]);
	const y = interpolate(t, [0, 1], [from[1], to[1]]);
	const s = interpolate(t, [0, 1], [from[2], to[2]]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: C.black}}>
			<Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: `${x * 100}% ${y * 100}%`}} />
		</AbsoluteFill>
	);
};

/** Floating particles (silt in the water) for depth on graphics and footage. */
export const Silt: React.FC<{n?: number; opacity?: number; seed?: string}> = ({n = 60, opacity = 0.5, seed = 'silt'}) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity}}>
			{Array.from({length: n}).map((_, i) => {
				const z = random(`${seed}z${i}`);
				const x = (random(`${seed}x${i}`) * width + Math.sin(f / (90 + z * 60) + i) * 30) % width;
				const y = (random(`${seed}y${i}`) * height - f * (0.15 + z * 0.5) + height * 4) % height;
				const s = 1.5 + z * 4;
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: C.aqua, opacity: 0.2 + z * 0.5, filter: `blur(${(1 - z) * 2}px)`}} />;
			})}
		</AbsoluteFill>
	);
};

/** Small channel watermark (existing GLITCHLAB identity: wordmark + signal dot). */
export const Watermark: React.FC<{opacity?: number}> = ({opacity = 0.5}) => (
	<div style={{position: 'absolute', right: 58, top: 50, opacity, display: 'flex', alignItems: 'center', gap: 10, fontFamily: theme.font.display, fontSize: 30, letterSpacing: 5, color: theme.color.ink, textShadow: '0 1px 6px rgba(0,0,0,0.8)'}}>
		<div style={{width: 10, height: 10, borderRadius: 10, background: theme.color.signal, boxShadow: `0 0 10px ${theme.color.signal}`}} />
		GLITCHLAB
	</div>
);
