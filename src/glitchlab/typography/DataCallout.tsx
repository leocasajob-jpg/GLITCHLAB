import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

/** Animated number callout (sales figures, dates, player counts). */
export const DataCallout: React.FC<{
	value: number;
	label: string;
	prefix?: string;
	suffix?: string;
	decimals?: number;
	duration?: number;
	color?: string;
}> = ({value, label, prefix = '', suffix = '', decimals = 0, duration = 45, color = theme.color.acid}) => {
	const frame = useCurrentFrame();
	const t = interpolate(frame, [0, duration], [0, 1], {extrapolateRight: 'clamp', easing: theme.ease.out});
	const shown = (value * t).toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
	return (
		<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
			<div style={{fontFamily: theme.font.display, fontSize: 180, color, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
				{prefix}
				{shown}
				{suffix}
			</div>
			<div style={{fontFamily: theme.font.mono, fontSize: 30, color: theme.color.inkDim, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: t}}>{label}</div>
		</div>
	);
};
