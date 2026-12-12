import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/**
 * Authentic gameplay, straight from the generated clip table of a production
 * (src/productions/<slug>/clips.gen.ts, written by scripts/production/extract.py).
 *
 * - The source credit (longplayer + site) is drawn on every frame that shows the footage.
 * - A missing clip throws: a film is never rendered with a slate or a placeholder in place of gameplay
 *   (scripts/production/preflight.py blocks the render before it gets here).
 * - `from` is in seconds of the clip; stay clear of the clip's `black` spans (check_shots.py verifies).
 */
export type GameClip = {
	id: string;
	file: string;
	dur: number;
	fps: number | null;
	w: number;
	h: number;
	platform: string;
	src: string;
	what: string;
	credit: string;
	black: number[][];
};

export const clipAvailable = (clip: GameClip): boolean => getStaticFiles().some((f) => f.name === clip.file);

export const GameplayCredit: React.FC<{text: string; size?: number; style?: React.CSSProperties; delay?: number}> = ({text, size = 19, style, delay = 0}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				left: 34,
				bottom: 36,
				fontFamily: theme.font.mono,
				fontSize: Math.max(size, 17),
				letterSpacing: 0.5,
				color: theme.color.inkDim,
				textShadow: '0 1px 3px rgba(0,0,0,0.9)',
				opacity: interpolate(frame, [delay, delay + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				...style,
			}}
		>
			{text}
		</div>
	);
};

export const GameplayClip: React.FC<{
	clip: GameClip;
	/** Seconds into the clip. */
	from?: number;
	volume?: number | ((f: number) => number);
	rate?: number;
	/** contain: native aspect with a blurred fill behind; cover: fill the frame (crops). */
	fit?: 'contain' | 'cover';
	/** Slow push-in, 1 = none. */
	zoomTo?: number;
	credit?: boolean;
	creditStyle?: React.CSSProperties;
}> = ({clip, from = 0, volume = 1, rate = 1, fit = 'contain', zoomTo = 1, credit = true, creditStyle}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	if (!clipAvailable(clip)) {
		throw new Error(`Gameplay clip ${clip.id} missing at public/${clip.file}: run scripts/production/extract.py`);
	}
	const src = staticFile(clip.file);
	const trimBefore = Math.round(from * fps);
	const z = interpolate(frame, [0, durationInFrames], [1, zoomTo], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: theme.color.panel, overflow: 'hidden'}}>
			{fit === 'contain' ? (
				<AbsoluteFill style={{filter: 'blur(36px) brightness(0.45) saturate(1.2)', transform: 'scale(1.2)'}}>
					<Video src={src} muted trimBefore={trimBefore} playbackRate={rate} objectFit="cover" style={{width: '100%', height: '100%'}} />
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<Video src={src} trimBefore={trimBefore} playbackRate={rate} volume={volume} objectFit={fit} style={{width: '100%', height: '100%'}} />
			</AbsoluteFill>
			{credit ? <GameplayCredit text={clip.credit} style={creditStyle} /> : null}
		</AbsoluteFill>
	);
};

/** A fast montage (cold open): equal cuts from several clips, each with a punch-in that settles. */
export const GameplayMontage: React.FC<{cuts: {clip: GameClip; from: number}[]; punch?: number}> = ({cuts, punch = 1.08}) => {
	const {durationInFrames} = useVideoConfig();
	const len = Math.max(1, Math.floor(durationInFrames / cuts.length));
	const credits = Array.from(new Set(cuts.map((k) => k.clip.credit))).join('  ·  ');
	return (
		<AbsoluteFill>
			{cuts.map((c, i) => (
				<Sequence key={`${c.clip.id}-${i}`} from={i * len} durationInFrames={i === cuts.length - 1 ? durationInFrames - i * len : len}>
					<Punch from={punch}>
						<GameplayClip clip={c.clip} from={c.from} credit={false} fit="cover" />
					</Punch>
				</Sequence>
			))}
			<GameplayCredit text={credits} />
		</AbsoluteFill>
	);
};

const Punch: React.FC<{from: number; children: React.ReactNode}> = ({from, children}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const s = interpolate(frame, [0, durationInFrames], [from, 1], {extrapolateRight: 'clamp', easing: theme.ease.out});
	return <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};
