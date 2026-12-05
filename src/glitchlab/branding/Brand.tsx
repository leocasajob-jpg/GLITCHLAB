/**
 * GLITCHLAB branding primitives (channel-wide, not tied to any production).
 * - <Wordmark>: the GLITCHLAB logotype with sliced scan-displacement, RGB split and an extruded depth stack.
 * - <SignalField>: animated dark background (scanlines, drifting data glyphs, light sweeps).
 * - <PowerLine>: the CRT "signal on/off" line that opens and closes the brand moments.
 * All motion is frame-driven; randomness is seeded.
 */
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {theme} from '../theme';

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const bip = (f: number, i: number[], o: number[], e = theme.ease.out) => interpolate(f, i, o, {...C, easing: e});

export const BRAND = {
	name: 'GLITCH',
	accent: 'LAB',
	tagline: 'DOCUMENTARIES ON THE SECRETS INSIDE GAMES',
	red: theme.color.signal,
	cyan: theme.color.cyan,
	ink: theme.color.ink,
	void: '#050507',
};

/** One copy of the logotype. */
const Type: React.FC<{size: number; color?: string; accent?: string; style?: React.CSSProperties}> = ({size, color = BRAND.ink, accent = BRAND.red, style}) => (
	<div style={{fontFamily: theme.font.display, fontSize: size, lineHeight: 1, letterSpacing: size * 0.04, whiteSpace: 'nowrap', color, ...style}}>
		{BRAND.name}
		<span style={{color: accent}}>{BRAND.accent}</span>
	</div>
);

/**
 * The wordmark. `glitch` 0..1 drives slice displacement + channel split; `reveal` 0..1 opens it from the
 * centre line (scaleY); `depth` 0..1 shows the extruded stack; `tilt` rotates it in 3D (degrees).
 */
export const Wordmark: React.FC<{size?: number; glitch?: number; reveal?: number; depth?: number; tilt?: number; seed?: string; slices?: number}> = ({
	size = 230,
	glitch = 0,
	reveal = 1,
	depth = 1,
	tilt = 0,
	seed = 'wm',
	slices = 16,
}) => {
	const f = useCurrentFrame();
	const step = Math.floor(f / 2); // glitches update on twos: reads as digital, not wobbly
	const split = glitch * size * 0.06;
	const layers = 12;
	return (
		<div style={{perspective: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
			<div style={{position: 'relative', transformStyle: 'preserve-3d', transform: `rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg) scaleY(${reveal})`}}>
				{/* extrusion */}
				{new Array(layers).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', inset: 0, transform: `translateZ(${-(i + 1) * 3.2 * depth}px)`, opacity: depth * (1 - i / layers) * 0.55}}>
						<Type size={size} color="#1a0a12" accent="#3a0614" />
					</div>
				))}
				{/* channel split */}
				<div style={{position: 'absolute', inset: 0, transform: `translate(${-split}px, 0)`, mixBlendMode: 'screen', opacity: glitch > 0.01 ? 0.9 : 0}}>
					<Type size={size} color={BRAND.red} accent={BRAND.red} />
				</div>
				<div style={{position: 'absolute', inset: 0, transform: `translate(${split}px, 0)`, mixBlendMode: 'screen', opacity: glitch > 0.01 ? 0.9 : 0}}>
					<Type size={size} color={BRAND.cyan} accent={BRAND.cyan} />
				</div>
				{/* sliced face */}
				<div style={{position: 'relative'}}>
					<Type size={size} style={{visibility: 'hidden'}} />
					{new Array(slices).fill(0).map((_, i) => {
						const a = (i / slices) * 100;
						const b = ((i + 1) / slices) * 100;
						const hit = random(`${seed}${i}:${step}`) < 0.35 + glitch * 0.4;
						const dx = hit ? (random(`${seed}x${i}:${step}`) - 0.5) * size * 0.9 * glitch : 0;
						return (
							<div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${a}% 0 ${100 - b}% 0)`, transform: `translateX(${dx}px)`}}>
								<Type size={size} />
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
};

/** Horizontal CRT line: `w` 0..1 width, `h` px thickness, with bloom. */
export const PowerLine: React.FC<{w: number; h?: number; color?: string; o?: number}> = ({w, h = 3, color = BRAND.ink, o = 1}) => (
	<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: o}}>
		<div style={{width: `${w * 100}%`, height: h, background: color, boxShadow: `0 0 ${12 + h * 6}px ${color}, 0 0 ${40 + h * 20}px ${BRAND.cyan}55`, borderRadius: h}} />
	</AbsoluteFill>
);

const GLYPHS = '01<>/\\[]{}#=+*:;'.split('');

/** Animated brand background: deep void, scanlines, depth-layered data glyphs, slow red/cyan sweeps. */
export const SignalField: React.FC<{intensity?: number; seed?: string; glyphs?: number}> = ({intensity = 1, seed = 'sf', glyphs = 90}) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const sweep = (f * 0.004) % 1;
	return (
		<AbsoluteFill style={{background: BRAND.void, overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 70% 55% at ${30 + noise2D(seed, f * 0.004, 0) * 20}% ${40 + noise2D(seed, 0, f * 0.004) * 15}%, ${BRAND.red}22, transparent 70%), radial-gradient(ellipse 60% 50% at ${70 + noise2D(seed + 'c', f * 0.004, 0) * 20}% ${60 + noise2D(seed + 'c', 0, f * 0.004) * 15}%, ${BRAND.cyan}18, transparent 70%)`,
					opacity: intensity,
				}}
			/>
			{new Array(glyphs).fill(0).map((_, i) => {
				const z = random(seed + 'z' + i);
				const x = random(seed + 'x' + i) * width;
				const y = ((random(seed + 'y' + i) * height + f * (0.4 + z * 1.6)) % (height + 60)) - 30;
				const ch = GLYPHS[Math.floor(random(`${seed}g${i}:${Math.floor(f / (6 + i % 7))}`) * GLYPHS.length)];
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							fontFamily: theme.font.mono,
							fontSize: 10 + z * 22,
							color: i % 9 === 0 ? BRAND.red : i % 7 === 0 ? BRAND.cyan : BRAND.ink,
							opacity: (0.05 + z * 0.16) * intensity,
							filter: `blur(${(1 - z) * 1.6}px)`,
						}}
					>
						{ch}
					</div>
				);
			})}
			{/* diagonal light sweep */}
			<AbsoluteFill style={{background: `linear-gradient(105deg, transparent ${sweep * 160 - 40}%, ${BRAND.ink}0d ${sweep * 160 - 30}%, transparent ${sweep * 160 - 20}%)`, opacity: intensity}} />
			{/* scanlines */}
			<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 4px)', opacity: intensity}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,0.75) 110%)'}} />
		</AbsoluteFill>
	);
};

/** Thin animated corner brackets around a rectangle (used to frame end-screen zones). */
export const Brackets: React.FC<{x: number; y: number; w: number; h: number; p: number; color?: string; len?: number; round?: boolean}> = ({x, y, w, h, p, color = BRAND.ink, len = 46, round}) => {
	const l = len * p;
	const s = {position: 'absolute' as const, background: color, boxShadow: `0 0 10px ${color}`};
	if (round) {
		const r = Math.min(w, h) / 2;
		return (
			<svg style={{position: 'absolute', left: x - 12, top: y - 12, overflow: 'visible'}} width={w + 24} height={h + 24}>
				<circle cx={r + 12} cy={r + 12} r={r + 8} fill="none" stroke={color} strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${r + 12} ${r + 12})`} />
			</svg>
		);
	}
	return (
		<>
			<div style={{...s, left: x, top: y, width: l, height: 2}} />
			<div style={{...s, left: x, top: y, width: 2, height: l}} />
			<div style={{...s, left: x + w - l, top: y, width: l, height: 2}} />
			<div style={{...s, left: x + w - 2, top: y, width: 2, height: l}} />
			<div style={{...s, left: x, top: y + h - 2, width: l, height: 2}} />
			<div style={{...s, left: x, top: y + h - l, width: 2, height: l}} />
			<div style={{...s, left: x + w - l, top: y + h - 2, width: l, height: 2}} />
			<div style={{...s, left: x + w - 2, top: y + h - l, width: 2, height: l}} />
		</>
	);
};
