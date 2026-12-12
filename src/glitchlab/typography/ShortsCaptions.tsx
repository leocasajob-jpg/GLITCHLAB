import React, {useMemo} from 'react';
import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption} from '@remotion/captions';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/**
 * Dynamic word-by-word captions for 9:16 Shorts. Feed it the Caption[] JSON written by
 * scripts/production/captions.py (word timings from the narration). Pages of a few words,
 * the active word highlighted with a pop; sized for phones (~84 px on a 1080x1920 canvas).
 */
export const ShortsCaptions: React.FC<{captions: Caption[]; combineMs?: number; y?: number; size?: number; accent?: string}> = ({
	captions,
	combineMs = 900,
	y = 0.68,
	size = 84,
	accent = theme.color.acid,
}) => {
	const {fps} = useVideoConfig();
	const {pages} = useMemo(() => createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: combineMs}), [captions, combineMs]);
	return (
		<AbsoluteFill>
			{pages.map((p, i) => {
				const from = Math.round((p.startMs / 1000) * fps);
				const end = i < pages.length - 1 ? pages[i + 1].startMs : p.startMs + p.durationMs;
				const dur = Math.max(1, Math.round(((end - p.startMs) / 1000) * fps));
				return (
					<Sequence key={i} from={from} durationInFrames={dur} layout="none">
						<Page tokens={p.tokens} startMs={p.startMs} y={y} size={size} accent={accent} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};

const Page: React.FC<{tokens: {text: string; fromMs: number; toMs: number}[]; startMs: number; y: number; size: number; accent: string}> = ({tokens, startMs, y, size, accent}) => {
	const frame = useCurrentFrame();
	const {fps, height} = useVideoConfig();
	const nowMs = startMs + (frame / fps) * 1000;
	const enter = interpolate(frame, [0, 5], [0.85, 1], {extrapolateRight: 'clamp', easing: theme.ease.out});
	return (
		<div
			style={{
				position: 'absolute',
				left: '7%',
				right: '7%',
				top: height * y,
				textAlign: 'center',
				fontFamily: theme.font.display,
				fontSize: size,
				lineHeight: 1.08,
				textTransform: 'uppercase',
				color: theme.color.ink,
				WebkitTextStroke: `${size * 0.07}px ${theme.color.void}`,
				paintOrder: 'stroke',
				textShadow: '0 6px 18px rgba(0,0,0,0.65)',
				transform: `scale(${enter})`,
			}}
		>
			{tokens.map((t, i) => {
				const active = nowMs >= t.fromMs && nowMs < t.toMs;
				const pop = active ? interpolate(nowMs - t.fromMs, [0, 90], [1.14, 1.06], {extrapolateRight: 'clamp'}) : 1;
				return (
					<span key={i} style={{display: 'inline-block', whiteSpace: 'pre', color: active ? accent : undefined, transform: `scale(${pop})`}}>
						{t.text}
					</span>
				);
			})}
		</div>
	);
};
