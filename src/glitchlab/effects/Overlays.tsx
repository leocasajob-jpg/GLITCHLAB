import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';

/** Cinematic letterbox bars. `ratio` = target aspect (2.39 scope). Animate with `progress` 0..1. */
export const Letterbox: React.FC<{ratio?: number; progress?: number; color?: string}> = ({
	ratio = 2.39,
	progress = 1,
	color = '#000',
}) => {
	const {width, height} = useVideoConfig();
	const bar = Math.max(0, (height - width / ratio) / 2) * progress;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: bar, background: color}} />
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: bar, background: color}} />
		</AbsoluteFill>
	);
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.7}) => (
	<AbsoluteFill
		style={{
			pointerEvents: 'none',
			background: `radial-gradient(ellipse 75% 70% at 50% 50%, transparent 50%, rgba(0,0,0,${strength}) 100%)`,
		}}
	/>
);

export const Scanlines: React.FC<{opacity?: number; pitch?: number}> = ({opacity = 0.18, pitch = 3}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill
			style={{
				pointerEvents: 'none',
				opacity,
				backgroundImage: `repeating-linear-gradient(to bottom, rgba(0,0,0,.9) 0 1px, transparent 1px ${pitch}px)`,
				backgroundPositionY: frame % pitch,
			}}
		/>
	);
};

/** CSS RGB-split on any children. `amount` in px; jitters with noise when `jitter` > 0. */
export const ChromaticAberration: React.FC<{amount?: number; jitter?: number; children: React.ReactNode}> = ({
	amount = 4,
	jitter = 0,
	children,
}) => {
	const frame = useCurrentFrame();
	const a = amount + jitter * noise2D('ca', frame * 0.3, 0) * amount;
	const layer = (dx: number, color: string): React.CSSProperties => ({
		transform: `translateX(${dx}px)`,
		mixBlendMode: 'screen',
		filter: `url(#gl-${color})`,
	});
	return (
		<AbsoluteFill style={{isolation: 'isolate', background: '#000'}}>
			<svg width="0" height="0" style={{position: 'absolute'}}>
				<filter id="gl-r"><feColorMatrix values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" /></filter>
				<filter id="gl-g"><feColorMatrix values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" /></filter>
				<filter id="gl-b"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" /></filter>
			</svg>
			<AbsoluteFill style={layer(-a, 'r')}>{children}</AbsoluteFill>
			<AbsoluteFill style={layer(0, 'g')}>{children}</AbsoluteFill>
			<AbsoluteFill style={layer(a, 'b')}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Handheld / impact camera shake driven by deterministic noise. */
export const CameraShake: React.FC<{
	intensity?: number;
	speed?: number;
	impactAt?: number;
	impactDecay?: number;
	children: React.ReactNode;
}> = ({intensity = 6, speed = 0.08, impactAt, impactDecay = 18, children}) => {
	const frame = useCurrentFrame();
	const impact =
		impactAt === undefined ? 0 : interpolate(frame - impactAt, [0, impactDecay], [4, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (frame >= impactAt ? 1 : 0);
	const k = intensity * (1 + impact);
	const x = noise2D('sx', frame * speed, 0) * k;
	const y = noise2D('sy', 0, frame * speed) * k;
	const r = noise2D('sr', frame * speed, 1) * k * 0.08;
	return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${1 + k / 400})`}}>{children}</AbsoluteFill>;
};

