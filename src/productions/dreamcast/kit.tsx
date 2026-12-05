import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {theme} from '../../glitchlab';

/** Episode palette: GLITCHLAB tokens + a Dreamcast-era orange accent. */
export const C = {...theme.color, orange: '#FF6A13', deep: '#0B0B12', blueprint: '#3FD8FF'};
export const F = theme.font;
export const E = theme.ease;

export const img = (name: string) => staticFile(`dreamcast/img/${name}.webp`);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0..1 eased progress between two local frames. */
export const prog = (frame: number, a: number, b: number, ease: (t: number) => number = E.out) =>
	interpolate(frame, [a, b], [0, 1], {...clamp, easing: ease});

/** Photo cut-out with soft contact shadow. */
export const Cutout: React.FC<{name: string; width: number; style?: React.CSSProperties; shadow?: number}> = ({
	name,
	width,
	style,
	shadow = 0.55,
}) => (
	<Img
		src={img(name)}
		style={{width, position: 'absolute', filter: `drop-shadow(0 40px 60px rgba(0,0,0,${shadow}))`, ...style}}
	/>
);

/** Background: deep gradient + perspective floor grid + glow. */
export const StageBg: React.FC<{glow?: string; grid?: number; drift?: number}> = ({glow = C.orange, grid = 0.12, drift = 0}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 60% at 50% 45%, ${glow}22 0%, ${C.deep} 55%, #030305 100%)`}}>
			<AbsoluteFill style={{perspective: 900, overflow: 'hidden'}}>
				<div
					style={{
						position: 'absolute',
						left: '-50%',
						width: '200%',
						top: '55%',
						height: '120%',
						transform: 'rotateX(72deg)',
						transformOrigin: 'top',
						backgroundImage: `linear-gradient(${C.ink} 1px, transparent 1px), linear-gradient(90deg, ${C.ink} 1px, transparent 1px)`,
						backgroundSize: '80px 80px',
						backgroundPosition: `${frame * drift}px ${frame * 1.2}px`,
						opacity: grid,
						maskImage: 'linear-gradient(to bottom, black, transparent 70%)',
					}}
				/>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Floating dust / bokeh for foreground depth. */
export const Dust: React.FC<{count?: number; seed?: string; color?: string; depth?: number}> = ({
	count = 40,
	seed = 'dust',
	color = C.ink,
	depth = 1,
}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const z = random(`${seed}z${i}`);
				const size = 2 + z * 10 * depth;
				const x = random(`${seed}x${i}`) * 1920 + noise2D(seed, i, frame * 0.004) * 60 + frame * 0.3 * z;
				const y = ((random(`${seed}y${i}`) * 1200 - frame * (0.4 + z * 1.2)) % 1200 + 1200) % 1200 - 60;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x % 1980,
							top: y,
							width: size,
							height: size,
							borderRadius: '50%',
							background: color,
							opacity: 0.08 + z * 0.25,
							filter: `blur(${z > 0.7 ? z * 5 : 0.5}px)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** Mono HUD label that types on with a cursor block. */
export const Tag: React.FC<{
	text: string;
	at: number;
	x: number;
	y: number;
	color?: string;
	size?: number;
	box?: boolean;
	align?: 'left' | 'right';
	out?: number;
}> = ({text, at, x, y, color = C.ink, size = 28, box = true, align = 'left', out}) => {
	const frame = useCurrentFrame();
	const n = Math.floor(interpolate(frame, [at, at + Math.max(8, text.length * 0.9)], [0, text.length], clamp));
	if (frame < at) return null;
	const fade = out === undefined ? 1 : interpolate(frame, [out, out + 8], [1, 0], clamp);
	const cursor = n < text.length || Math.floor(frame / 8) % 2 === 0;
	return (
		<div
			style={{
				position: 'absolute',
				left: align === 'left' ? x : undefined,
				right: align === 'right' ? 1920 - x : undefined,
				top: y,
				fontFamily: F.mono,
				fontSize: size,
				letterSpacing: '0.14em',
				color,
				padding: box ? '8px 16px' : 0,
				border: box ? `1px solid ${color}88` : 'none',
				background: box ? 'rgba(7,7,10,0.55)' : 'none',
				backdropFilter: box ? 'blur(6px)' : undefined,
				whiteSpace: 'nowrap',
				opacity: fade,
			}}
		>
			{text.slice(0, n)}
			<span style={{opacity: cursor ? 1 : 0, color: C.orange}}>▌</span>
		</div>
	);
};

/** Callout: pulsing anchor dot + self-drawing elbow line + label. */
export const Callout: React.FC<{at: number; from: [number, number]; to: [number, number]; text: string; color?: string}> = ({
	at,
	from,
	to,
	text,
	color = C.orange,
}) => {
	const frame = useCurrentFrame();
	const p = prog(frame, at, at + 14);
	if (frame < at) return null;
	const mid: [number, number] = [to[0], from[1]];
	const len = Math.abs(mid[0] - from[0]) + Math.abs(to[1] - mid[1]);
	const pulse = (frame - at) % 30;
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<circle cx={from[0]} cy={from[1]} r={8} fill={color} />
				<circle cx={from[0]} cy={from[1]} r={8 + pulse * 1.4} fill="none" stroke={color} strokeWidth={2} opacity={1 - pulse / 30} />
				<polyline
					points={`${from[0]},${from[1]} ${mid[0]},${mid[1]} ${to[0]},${to[1]}`}
					fill="none"
					stroke={color}
					strokeWidth={3}
					strokeDasharray={len}
					strokeDashoffset={len * (1 - p)}
				/>
			</svg>
			<Tag text={text} at={at + 10} x={to[0] - 4} y={to[1] + (to[1] < from[1] ? -64 : 8)} color={C.ink} />
		</AbsoluteFill>
	);
};

/** Chapter kicker (top-left), part of the GLITCHLAB episode template. */
export const Kicker: React.FC<{index: string; title: string}> = ({index, title}) => {
	const frame = useCurrentFrame();
	const p = prog(frame, 4, 22);
	return (
		<div style={{position: 'absolute', left: 96, top: 72, display: 'flex', alignItems: 'center', gap: 18, opacity: p}}>
			<div style={{width: 56 * p, height: 4, background: C.signal}} />
			<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: '0.3em', color: C.inkDim}}>
				<span style={{color: C.orange}}>{index}</span> / {title}
			</div>
		</div>
	);
};

/** Display type with a line-by-line mask-up reveal and decaying RGB split. */
export const MaskLines: React.FC<{
	lines: string[];
	at: number;
	size: number;
	color?: string;
	accent?: number;
	stagger?: number;
	style?: React.CSSProperties;
	align?: 'left' | 'center' | 'right';
}> = ({lines, at, size, color = C.ink, accent = -1, stagger = 6, style, align = 'left'}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', textAlign: align, ...style}}>
			{lines.map((l, i) => {
				const p = prog(frame, at + i * stagger, at + i * stagger + 16, E.snap);
				const split = interpolate(frame, [at + i * stagger, at + i * stagger + 20], [14, 0], clamp);
				return (
					<div key={i} style={{overflow: 'hidden', lineHeight: 1.02, paddingBottom: 4}}>
						<div
							style={{
								fontFamily: F.display,
								fontSize: size,
								color: i === accent ? C.orange : color,
								transform: `translateY(${(1 - p) * 110}%)`,
								textShadow: `${split}px 0 0 rgba(255,42,90,0.7), ${-split}px 0 0 rgba(0,224,255,0.7)`,
								textTransform: 'uppercase',
								whiteSpace: 'nowrap',
							}}
						>
							{l}
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Horizontal slice glitch for any layer (deterministic). */
export const SliceGlitch: React.FC<{amount: number; seed: string; slices?: number; children: React.ReactNode}> = ({
	amount,
	seed,
	slices = 10,
	children,
}) => {
	const frame = useCurrentFrame();
	if (amount <= 0.001) return <AbsoluteFill>{children}</AbsoluteFill>;
	const f = Math.floor(frame / 2);
	return (
		<AbsoluteFill>
			{new Array(slices).fill(0).map((_, i) => {
				const top = (i / slices) * 100;
				const dx = (random(`${seed}${f}-${i}`) - 0.5) * 2 * amount * 120 * (random(`${seed}on${f}-${i}`) > 0.5 ? 1 : 0);
				return (
					<AbsoluteFill key={i} style={{clipPath: `inset(${top}% 0 ${100 - top - 100 / slices}% 0)`, transform: `translateX(${dx}px)`}}>
						{children}
					</AbsoluteFill>
				);
			})}
		</AbsoluteFill>
	);
};

/** Procedural night-town skyline (original artwork, generated). */
export const Skyline: React.FC<{seed: string; height: number; color: string; lights: number; count?: number; offset?: number}> = ({
	seed,
	height,
	color,
	lights,
	count = 22,
	offset = 0,
}) => {
	const frame = useCurrentFrame();
	let x = -40;
	const blocks: React.ReactNode[] = [];
	for (let i = 0; i < count; i++) {
		const w = 70 + random(`${seed}w${i}`) * 140;
		const h = height * (0.35 + random(`${seed}h${i}`) * 0.65);
		const cols = Math.max(2, Math.floor(w / 26));
		const rows = Math.floor(h / 34);
		const wins: React.ReactNode[] = [];
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				const k = `${seed}${i}-${r}-${c}`;
				const threshold = random(k);
				const on = threshold < lights * 0.75 && random(`${k}f${Math.floor(frame / 40)}`) > 0.04;
				wins.push(
					<div
						key={k}
						style={{
							position: 'absolute',
							left: 10 + c * ((w - 20) / cols),
							top: 14 + r * 34,
							width: (w - 20) / cols - 8,
							height: 16,
							background: on ? (random(`${k}c`) > 0.8 ? '#9BE7FF' : '#FFC46B') : 'rgba(255,255,255,0.04)',
							boxShadow: on ? '0 0 12px rgba(255,190,90,0.6)' : 'none',
						}}
					/>,
				);
			}
		}
		blocks.push(
			<div key={i} style={{position: 'absolute', left: x + offset, bottom: 0, width: w, height: h, background: color}}>
				{wins}
				{random(`${seed}sign${i}`) > 0.75 ? (
					<div style={{position: 'absolute', left: w * 0.3, top: -46, width: 18, height: 46, background: C.signal, boxShadow: `0 0 24px ${C.signal}`, opacity: lights}} />
				) : null}
			</div>,
		);
		x += w + 6;
	}
	return <AbsoluteFill style={{overflow: 'hidden'}}>{blocks}</AbsoluteFill>;
};
