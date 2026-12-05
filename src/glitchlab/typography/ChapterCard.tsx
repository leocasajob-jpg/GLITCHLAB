import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Documentary chapter card: index, title, optional subtitle; tracked-out mono kicker. */
export const ChapterCard: React.FC<{index: number | string; title: string; subtitle?: string; accent?: string}> = ({
	index,
	title,
	subtitle,
	accent = theme.color.signal,
}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const enter = spring({frame, fps, config: {damping: 200}, durationInFrames: 30});
	const exit = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const rule = interpolate(frame, [6, 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: theme.ease.out});
	return (
		<AbsoluteFill style={{background: theme.color.void, justifyContent: 'center', padding: '0 9%', opacity: exit}}>
			<div style={{fontFamily: theme.font.mono, color: accent, fontSize: 28, letterSpacing: '0.4em', opacity: enter}}>
				CHAPTER {typeof index === 'number' ? String(index).padStart(2, '0') : index}
			</div>
			<div style={{height: 3, background: accent, width: `${rule * 18}%`, margin: '22px 0 30px'}} />
			<div
				style={{
					fontFamily: theme.font.display,
					color: theme.color.ink,
					fontSize: 150,
					lineHeight: 0.92,
					textTransform: 'uppercase',
					clipPath: `inset(0 0 ${(1 - enter) * 100}% 0)`,
					transform: `translateY(${(1 - enter) * 40}px)`,
				}}
			>
				{title}
			</div>
			{subtitle ? (
				<div style={{fontFamily: theme.font.sans, color: theme.color.inkDim, fontSize: 40, marginTop: 28, opacity: interpolate(frame, [18, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
					{subtitle}
				</div>
			) : null}
		</AbsoluteFill>
	);
};
