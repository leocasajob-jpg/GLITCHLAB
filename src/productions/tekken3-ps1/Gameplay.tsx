import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clipSpec, footagePath, footageSrc, hasFootage, Platform} from './footage';
import {P} from './palette';
import {useShotDuration} from './shot';

type Box = {x: number; y: number; w: number; h: number};
export type VolumeFn = number | ((f: number) => number);

const ASPECT = 4 / 3;
/** Largest 4:3 rectangle inside a box, centred. */
export const fit43 = (b: Box): Box => {
	const w = Math.min(b.w, b.h * ASPECT);
	const h = w / ASPECT;
	return {x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h};
};

export const PlatformTag: React.FC<{platform: Platform; style?: React.CSSProperties; size?: number}> = ({platform, style, size = 22}) => (
	<div
		style={{
			position: 'absolute',
			display: 'flex',
			alignItems: 'center',
			gap: size * 0.45,
			fontFamily: P.font.mono,
			fontSize: size,
			letterSpacing: size * 0.18,
			color: P.bone,
			textTransform: 'uppercase',
			...style,
		}}
	>
		<div style={{width: size * 0.5, height: size * 0.5, background: platform === 'ARCADE' ? P.arcade : P.ps1, boxShadow: `0 0 ${size * 0.6}px ${platform === 'ARCADE' ? P.arcade : P.ps1}`}} />
		{platform === 'ARCADE' ? 'Arcade · System 12' : 'PlayStation'}
	</div>
);

/** Credit required by World of Longplays: longplayer + site/channel on every frame that shows their footage. */
export const LONGPLAYER: Record<Platform, string> = {ARCADE: 'Darius320', PS1: 'Spazbo4'};
export const GameCredit: React.FC<{platforms: Platform[]; style?: React.CSSProperties; size?: number; stacked?: boolean; delay?: number}> = ({platforms, style, size = 16, stacked, delay = 0}) => {
	const frame = useCurrentFrame();
	const names = Array.from(new Set(platforms.map((p) => LONGPLAYER[p])));
	// Fades in after `delay` frames (e.g. once a chapter label in the same corner has gone).
	const o = interpolate(frame, [delay, delay + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const line = {display: 'block'} as const;
	return (
		<div style={{position: 'absolute', fontFamily: P.font.mono, fontSize: size, letterSpacing: size * 0.1, color: 'rgba(238,233,224,0.74)', textTransform: 'uppercase', lineHeight: 1.5, textShadow: '0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)', opacity: o, ...style}}>
			<span style={{...line, color: 'rgba(238,233,224,0.5)'}}>Gameplay</span>
			<span style={line}>{names.join(' & ')}</span>
			{stacked ? (
				<>
					<span style={line}>World of Longplays</span>
					<span style={line}>longplays.org</span>
				</>
			) : (
				<span style={line}>World of Longplays · longplays.org</span>
			)}
		</div>
	);
};

/** Clearly labelled stand-in for a gameplay clip that has not been supplied yet. */
const Slate: React.FC<{id: string; w: number; srcFrom: number}> = ({id, w, srcFrom}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const spec = clipSpec(id);
	const s = w / 1440;
	const tc = srcFrom + frame / fps;
	const accent = spec.platform === 'ARCADE' ? P.arcade : P.ps1;
	return (
		<AbsoluteFill
			style={{
				background: `repeating-linear-gradient(135deg, ${P.graphite} 0px, ${P.graphite} ${18 * s}px, #1B1C21 ${18 * s}px, #1B1C21 ${36 * s}px)`,
				border: `${2 * s}px solid ${P.steel}`,
				justifyContent: 'center',
				alignItems: 'center',
				flexDirection: 'column',
				gap: 18 * s,
				color: P.bone,
				textAlign: 'center',
			}}
		>
			<div style={{fontFamily: P.font.mono, fontSize: 26 * s, letterSpacing: 6 * s, color: accent}}>AUTHENTIC GAMEPLAY REQUIRED</div>
			<div style={{fontFamily: P.font.display, fontSize: 210 * s, lineHeight: 1, letterSpacing: 4 * s}}>{id}</div>
			<div style={{fontFamily: P.font.sans, fontSize: 40 * s, maxWidth: w * 0.8, lineHeight: 1.25, fontWeight: 500}}>{spec.what}</div>
			<div style={{fontFamily: P.font.mono, fontSize: 22 * s, color: P.dim, marginTop: 12 * s}}>
				public/{footagePath(id)} · {spec.platform} · use from {srcFrom.toFixed(1)} s · ≥ {spec.minSec} s
			</div>
			<div style={{position: 'absolute', right: 26 * s, bottom: 20 * s, fontFamily: P.font.mono, fontSize: 22 * s, color: P.dim}}>
				TC {tc.toFixed(2)}
			</div>
		</AbsoluteFill>
	);
};

/** One gameplay picture at its original 4:3 aspect inside `box`. */
export const GameFrame: React.FC<{
	id: string;
	box: Box;
	srcFrom?: number;
	volume?: VolumeFn;
	muted?: boolean;
	zoom?: {from: number; to: number; ox: number; oy: number};
}> = ({id, box, srcFrom = 0, volume = 0.3, muted = false, zoom}) => {
	const {fps} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const frame = useCurrentFrame();
	const r = fit43(box);
	const z = zoom
		? interpolate(frame, [0, durationInFrames], [zoom.from, zoom.to], {extrapolateRight: 'clamp', easing: P.ease.inOut})
		: 1;
	return (
		<div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', background: '#000'}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: zoom ? `${zoom.ox * 100}% ${zoom.oy * 100}%` : '50% 50%'}}>
				{hasFootage(id) ? (
					<Video
						src={footageSrc(id)}
						trimBefore={Math.round(srcFrom * fps)}
						volume={volume}
						muted={muted}
						objectFit="contain"
						style={{width: '100%', height: '100%'}}
					/>
				) : (
					<Slate id={id} w={r.w} srcFrom={srcFrom} />
				)}
			</div>
		</div>
	);
};

/** Full-screen gameplay: original 4:3 picture full height, graphite side panels (no stretching, no frame gimmicks). */
export const FullGameplay: React.FC<{id: string; srcFrom?: number; volume?: VolumeFn; zoom?: boolean; creditDelay?: number}> = ({id, srcFrom = 0, volume, zoom, creditDelay = 0}) => {
	const {width, height} = useVideoConfig();
	const spec = clipSpec(id);
	const r = fit43({x: 0, y: 0, w: width, h: height});
	return (
		<AbsoluteFill style={{background: `linear-gradient(90deg, #0B0B0D, ${P.black} 20%, ${P.black} 80%, #0B0B0D)`}}>
			<GameFrame id={id} box={{x: 0, y: 0, w: width, h: height}} srcFrom={srcFrom} volume={volume} zoom={zoom ? {from: 1, to: 1.45, ox: 0.5, oy: 0.25} : undefined} />
			<div style={{position: 'absolute', left: r.x - 1, top: 0, width: 1, height, background: 'rgba(255,255,255,0.07)'}} />
			<div style={{position: 'absolute', left: r.x + r.w, top: 0, width: 1, height, background: 'rgba(255,255,255,0.07)'}} />
			<PlatformTag platform={spec.platform} size={17} style={{left: 34, top: 40, flexDirection: 'row', width: r.x - 50, flexWrap: 'wrap'}} />
			{zoom ? (
				<div style={{position: 'absolute', left: 34, top: 100, width: r.x - 60, fontFamily: P.font.mono, fontSize: 15, letterSpacing: 2, color: P.dim, lineHeight: 1.5}}>
					ZOOM ON THE BACKDROP
				</div>
			) : null}
			{hasFootage(id) ? <GameCredit platforms={[spec.platform]} size={15} stacked delay={creditDelay} style={{left: 34, bottom: 40, width: r.x - 44}} /> : null}
		</AbsoluteFill>
	);
};

/** Synchronised arcade vs PlayStation comparison. Opens on the left picture full-frame, then splits (match cut). */
export const VsSplit: React.FC<{a: string; b: string; srcFrom?: number; srcFromB?: number; volume?: VolumeFn; creditDelay?: number}> = ({a, b, srcFrom = 0, srcFromB, volume, creditDelay = 0}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const t = interpolate(frame, [6, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.inOut});
	const gap = 24;
	const half = (width - gap * 3) / 2;
	const boxA = {x: interpolate(t, [0, 1], [(width - height * ASPECT) / 2, gap]), y: interpolate(t, [0, 1], [0, 150]), w: interpolate(t, [0, 1], [height * ASPECT, half]), h: interpolate(t, [0, 1], [height, half / ASPECT])};
	const boxB = {x: width - gap - half, y: 150, w: half, h: half / ASPECT};
	const specA = clipSpec(a);
	const specB = clipSpec(b);
	const labelY = 150 + half / ASPECT + 26;
	return (
		<AbsoluteFill style={{background: P.black}}>
			<div style={{opacity: t, position: 'absolute', inset: 0}}>
				<GameFrame id={b} box={boxB} srcFrom={srcFromB ?? srcFrom} volume={volume} />
			</div>
			<GameFrame id={a} box={boxA} srcFrom={srcFrom} muted />
			<div style={{position: 'absolute', left: width / 2 - 1, top: 150, width: 2, height: (half / ASPECT) * t, background: P.red, opacity: t}} />
			<div style={{opacity: t}}>
				<div style={{opacity: interpolate(frame, [creditDelay, creditDelay + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
					<PlatformTag platform={specA.platform} size={22} style={{left: gap, top: labelY}} />
				</div>
				<PlatformTag platform={specB.platform} size={22} style={{left: boxB.x, top: labelY}} />
				<div style={{position: 'absolute', right: gap, top: labelY, fontFamily: P.font.mono, fontSize: 18, color: P.dim, letterSpacing: 3}}>SIDE BY SIDE · SEPARATE PLAYTHROUGHS</div>
				{hasFootage(a) || hasFootage(b) ? <GameCredit platforms={[specA.platform, specB.platform]} size={16} delay={creditDelay} style={{left: gap, top: labelY + 48}} /> : null}
			</div>
		</AbsoluteFill>
	);
};
