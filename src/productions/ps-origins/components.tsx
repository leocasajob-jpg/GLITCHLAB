import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, interpolate, random, useCurrentFrame, useVideoConfig, type EasingFunction} from 'remotion';
import {noise2D} from '@remotion/noise';
import {clamp, look} from './look';

/* ------------------------------------------------------------------ camera rig (2.5D parallax) */

export type CamKey = {f: number; x?: number; y?: number; z?: number; r?: number};
type Cam = {x: number; y: number; z: number; r: number};
const CamCtx = createContext<Cam>({x: 0, y: 0, z: 1, r: 0});

const track = (frame: number, keys: CamKey[], prop: keyof Omit<CamKey, 'f'>, fallback: number, ease: EasingFunction) => {
	const ks = keys.filter((k) => k[prop] !== undefined);
	if (ks.length === 0) return fallback;
	if (ks.length === 1) return ks[0][prop] as number;
	return interpolate(
		frame,
		ks.map((k) => k.f),
		ks.map((k) => k[prop] as number),
		{...clamp, easing: ease},
	);
};

/**
 * A virtual camera. Children <Plane depth> layers move against it: depth 0 = infinity, 1 = subject, >1 = foreground.
 * x/y in px at the subject plane, z = zoom at the subject plane, r = roll (deg). `handheld` adds noise sway.
 */
/** Camera state at a frame without handheld noise (for projecting points into screen space). */
export const camAt = (frame: number, keys: CamKey[], ease: EasingFunction = look.ease.drift): Cam => ({
	x: track(frame, keys, 'x', 0, ease),
	y: track(frame, keys, 'y', 0, ease),
	z: track(frame, keys, 'z', 1, ease),
	r: track(frame, keys, 'r', 0, ease),
});

/** Screen position of a subject-plane point (depth 1) seen through the camera. */
export const project = (p: {x: number; y: number}, cam: Cam) => ({x: 960 + (p.x - 960) * cam.z - cam.x, y: 540 + (p.y - 540) * cam.z - cam.y});

export const Camera: React.FC<{keys: CamKey[]; handheld?: number; ease?: EasingFunction; children: React.ReactNode}> = ({
	keys,
	handheld = 0,
	ease = look.ease.drift,
	children,
}) => {
	const frame = useCurrentFrame();
	const hx = noise2D('cam-x', frame * 0.012, 0) * handheld;
	const hy = noise2D('cam-y', 0, frame * 0.014) * handheld * 0.6;
	const hr = noise2D('cam-r', frame * 0.01, 3) * handheld * 0.012;
	const cam = {
		x: track(frame, keys, 'x', 0, ease) + hx,
		y: track(frame, keys, 'y', 0, ease) + hy,
		z: track(frame, keys, 'z', 1, ease),
		r: track(frame, keys, 'r', 0, ease) + hr,
	};
	return (
		<CamCtx.Provider value={cam}>
			<AbsoluteFill style={{overflow: 'hidden'}}>{children}</AbsoluteFill>
		</CamCtx.Provider>
	);
};

export const Plane: React.FC<{depth: number; style?: React.CSSProperties; children: React.ReactNode}> = ({depth, style, children}) => {
	const cam = useContext(CamCtx);
	const s = 1 + (cam.z - 1) * depth;
	return (
		<AbsoluteFill
			style={{
				transform: `translate(${-cam.x * depth}px, ${-cam.y * depth}px) scale(${s}) rotate(${cam.r * Math.min(depth, 1)}deg)`,
				...style,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ atmosphere */

/** Low-key studio: graded void, a soft key-light pool, slow volumetric haze. */
export const Atmosphere: React.FC<{keyX?: number; keyY?: number; tint?: string; haze?: number; intensity?: number}> = ({
	keyX = 0.5,
	keyY = 0.45,
	tint = look.light,
	haze = 0.35,
	intensity = 1,
}) => {
	const frame = useCurrentFrame();
	const drift = noise2D('haze', frame * 0.004, 1) * 120;
	return (
		<AbsoluteFill style={{background: look.void}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 55% 60% at ${keyX * 100}% ${keyY * 100}%, ${tint}33 0%, ${tint}10 40%, transparent 75%)`,
					opacity: intensity,
				}}
			/>
			<AbsoluteFill style={{opacity: haze * intensity, mixBlendMode: 'screen', transform: `translateX(${drift}px) scale(1.3)`}}>
				<svg width="100%" height="100%">
					<filter id="ps-haze">
						<feTurbulence type="fractalNoise" baseFrequency="0.0016 0.004" numOctaves={3} seed={7} />
						<feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.65  0 0 0 0 0.85  0 0 0 0.9 -0.32" />
					</filter>
					<rect width="100%" height="100%" filter="url(#ps-haze)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Volumetric light shaft from above, slowly breathing. */
export const LightShaft: React.FC<{x?: number; angle?: number; width?: number; opacity?: number; color?: string}> = ({
	x = 0.5,
	angle = 12,
	width = 520,
	opacity = 0.35,
	color = look.light,
}) => {
	const frame = useCurrentFrame();
	const breathe = 0.75 + 0.25 * noise2D('shaft', frame * 0.02, x * 10);
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					left: `${x * 100}%`,
					top: '-30%',
					width,
					height: '160%',
					marginLeft: -width / 2,
					transform: `rotate(${angle}deg)`,
					transformOrigin: '50% 0%',
					background: `linear-gradient(90deg, transparent, ${color} 50%, transparent)`,
					opacity: opacity * breathe,
					filter: 'blur(40px)',
					WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 35%, transparent 90%)',
					maskImage: 'linear-gradient(180deg, #000 0%, #000 35%, transparent 90%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/** Floating dust / bokeh motes with depth of field. Deterministic. */
export const Dust: React.FC<{count?: number; seed?: string; near?: boolean; color?: string; opacity?: number}> = ({
	count = 40,
	seed = 'dust',
	near = false,
	color = '#DDE8FF',
	opacity = 1,
}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity}}>
			{Array.from({length: count}, (_, i) => {
				const r = (k: string) => random(`${seed}-${i}-${k}`);
				const size = near ? 18 + r('s') * 60 : 2 + r('s') * 5;
				const blur = near ? 6 + r('b') * 14 : r('b') * 1.5;
				const speed = 0.15 + r('v') * 0.5;
				const x = ((r('x') * width + frame * speed * (near ? 2.2 : 1) + noise2D(seed, i, frame * 0.01) * 30) % (width + 100)) - 50;
				const y = r('y') * height - frame * speed * 0.35 + noise2D(seed + 'y', frame * 0.008, i) * 20;
				const tw = 0.35 + 0.65 * Math.abs(noise2D(seed + 't', i, frame * 0.03));
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: ((y % height) + height) % height,
							width: size,
							height: size,
							borderRadius: '50%',
							background: `radial-gradient(circle, ${color} 0%, ${color}00 70%)`,
							filter: `blur(${blur}px)`,
							opacity: (near ? 0.18 : 0.55) * tw,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ photography */

/**
 * A photographic plate. `src` should be a cutout PNG (alpha) or a graded plate.
 * `sweep` (0..1 progress) passes a specular highlight across the object, masked to its alpha.
 */
export const Photo: React.FC<{
	src: string;
	width: number;
	x: number;
	y: number;
	grade?: string;
	sweep?: number;
	sweepColor?: string;
	shadow?: boolean;
	reflection?: number;
	style?: React.CSSProperties;
}> = ({src, width, x, y, grade, sweep, sweepColor = '#FFFFFF', shadow = true, reflection = 0, style}) => {
	const mask: React.CSSProperties = {
		WebkitMaskImage: `url(${src})`,
		maskImage: `url(${src})`,
		WebkitMaskSize: '100% 100%',
		maskSize: '100% 100%',
	};
	return (
		<div style={{position: 'absolute', left: x, top: y, width, transform: 'translate(-50%, -50%)', ...style}}>
			{shadow ? (
				<div
					style={{
						position: 'absolute',
						left: '6%',
						right: '6%',
						bottom: '-3%',
						height: '14%',
						background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.85), transparent 70%)',
						filter: 'blur(18px)',
					}}
				/>
			) : null}
			<Img src={src} style={{width: '100%', display: 'block', filter: grade}} />
			{sweep !== undefined ? (
				<div style={{position: 'absolute', inset: 0, ...mask, mixBlendMode: 'screen'}}>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background: `linear-gradient(105deg, transparent ${sweep * 160 - 40}%, ${sweepColor}AA ${sweep * 160 - 25}%, transparent ${sweep * 160 - 10}%)`,
						}}
					/>
				</div>
			) : null}
			{reflection > 0 ? (
				<Img
					src={src}
					style={{
						position: 'absolute',
						top: '100%',
						left: 0,
						width: '100%',
						transform: 'scaleY(-1)',
						filter: `${grade ?? ''} blur(3px)`,
						opacity: reflection,
						WebkitMaskImage: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, transparent 35%)',
						maskImage: 'linear-gradient(0deg, rgba(0,0,0,0.6) 0%, transparent 35%)',
					}}
				/>
			) : null}
		</div>
	);
};

/* ------------------------------------------------------------------ typography */

/** Mono kicker with a drawn rule: "1991 ─── CES · CHICAGO". */
export const Kicker: React.FC<{text: string; at?: number; color?: string; size?: number; out?: number}> = ({
	text,
	at = 0,
	color = look.dim,
	size = 22,
	out,
}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [at, at + 22], [0, 1], {...clamp, easing: look.ease.out});
	const o = out === undefined ? 1 : interpolate(frame, [out, out + 10], [1, 0], clamp);
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: o}}>
			<div style={{width: 56 * p, height: 1.5, background: look.light}} />
			<div
				style={{
					fontFamily: look.mono,
					fontSize: size,
					letterSpacing: `${0.32 + (1 - p) * 0.3}em`,
					color,
					clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
					whiteSpace: 'nowrap',
				}}
			>
				{text}
			</div>
		</div>
	);
};

/** Editorial serif statement: words rise through a mask with a blur-to-sharp focus pull, then exit upward. */
export const Statement: React.FC<{
	text: string;
	at?: number;
	out?: number;
	size?: number;
	color?: string;
	stagger?: number;
	italic?: boolean;
	align?: 'left' | 'center' | 'right';
	emphasis?: string[];
	maxWidth?: number;
}> = ({text, at = 0, out, size = 84, color = look.ink, stagger = 3, italic = true, align = 'left', emphasis = [], maxWidth = 1300}) => {
	const frame = useCurrentFrame();
	const words = text.split(' ');
	return (
		<div
			style={{
				fontFamily: look.serif,
				fontStyle: italic ? 'italic' : 'normal',
				fontSize: size,
				lineHeight: 1.04,
				color,
				textAlign: align,
				width: maxWidth,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start',
				columnGap: size * 0.24,
				letterSpacing: '-0.01em',
			}}
		>
			{words.map((w, i) => {
				const s = at + i * stagger;
				const p = interpolate(frame, [s, s + 20], [0, 1], {...clamp, easing: look.ease.out});
				const e = out === undefined ? 0 : interpolate(frame, [out + i * 1.5, out + i * 1.5 + 12], [0, 1], {...clamp, easing: look.ease.inOut});
				const em = emphasis.includes(w.replace(/[.,]/g, ''));
				return (
					<span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12, marginBottom: -size * 0.12}}>
						<span
							style={{
								display: 'inline-block',
								transform: `translateY(${(1 - p) * 105 - e * 105}%)`,
								filter: `blur(${(1 - p) * 8 + e * 6}px)`,
								opacity: Math.min(p, 1 - e),
								color: em ? look.warm : undefined,
							}}
						>
							{w}
						</span>
					</span>
				);
			})}
		</div>
	);
};

/* ------------------------------------------------------------------ callouts */

/** Technical callout: target ring, leader line drawn from the point, label slides out of the line. */
export const SpecCallout: React.FC<{
	x: number;
	y: number;
	dx: number;
	dy: number;
	at: number;
	out?: number;
	title: string;
	value: string;
}> = ({x, y, dx, dy, at, out, title, value}) => {
	const frame = useCurrentFrame();
	const ring = interpolate(frame, [at, at + 12], [0, 1], {...clamp, easing: look.ease.out});
	const line = interpolate(frame, [at + 6, at + 22], [0, 1], {...clamp, easing: look.ease.inOut});
	const label = interpolate(frame, [at + 16, at + 34], [0, 1], {...clamp, easing: look.ease.out});
	const o = out === undefined ? 1 : interpolate(frame, [out, out + 10], [1, 0], clamp);
	const ex = x + dx;
	const ey = y + dy;
	const len = Math.hypot(dx, dy * 0.0001) + Math.abs(dy);
	const right = dx >= 0;
	return (
		<AbsoluteFill style={{opacity: o, pointerEvents: 'none'}}>
			<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<circle cx={x} cy={y} r={26 * ring} fill="none" stroke={look.light} strokeWidth={1.5} opacity={0.9} />
				<circle cx={x} cy={y} r={4} fill={look.ink} opacity={ring} />
				<circle cx={x} cy={y} r={46 * ring} fill="none" stroke={look.light} strokeWidth={1} opacity={0.35 * (1 - ring) + 0.15} />
				<path
					d={`M ${x} ${y} L ${x} ${ey} L ${ex} ${ey}`}
					fill="none"
					stroke={look.light}
					strokeWidth={1.5}
					strokeDasharray={len}
					strokeDashoffset={len * (1 - line)}
				/>
			</svg>
			<div
				style={{
					position: 'absolute',
					left: right ? ex + 18 : undefined,
					right: right ? undefined : 1920 - ex + 18,
					top: ey - 46,
					clipPath: right ? `inset(0 ${(1 - label) * 100}% 0 0)` : `inset(0 0 0 ${(1 - label) * 100}%)`,
					textAlign: right ? 'left' : 'right',
					padding: '10px 16px',
					background: 'rgba(4,6,10,0.72)',
					backdropFilter: 'blur(6px)',
				}}
			>
				<div style={{fontFamily: look.mono, fontSize: 20, letterSpacing: '0.3em', color: look.light}}>{title}</div>
				<div style={{fontFamily: look.sans, fontWeight: 500, fontSize: 40, color: look.ink, marginTop: 4, whiteSpace: 'nowrap'}}>{value}</div>
			</div>
		</AbsoluteFill>
	);
};
