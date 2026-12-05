import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Interview / source lower third with accent bar and mono role line. Place inside a <Sequence>. */
export const LowerThird: React.FC<{name: string; role?: string; accent?: string}> = ({name, role, accent = theme.color.signal}) => {
	const frame = useCurrentFrame();
	const {durationInFrames, width, height} = useVideoConfig();
	const inP = interpolate(frame, [0, 18], [0, 1], {extrapolateRight: 'clamp', easing: theme.ease.out});
	const outP = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: theme.ease.inOut});
	const p = Math.min(inP, outP);
	return (
		<div style={{position: 'absolute', left: width * theme.safe.x, bottom: height * theme.safe.y * 1.6, display: 'flex', gap: 22}}>
			<div style={{width: 8, background: accent, transform: `scaleY(${p})`, transformOrigin: 'bottom'}} />
			<div style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}}>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 54, color: theme.color.ink}}>{name}</div>
				{role ? <div style={{fontFamily: theme.font.mono, fontSize: 26, color: theme.color.inkDim, letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 6}}>{role}</div> : null}
			</div>
		</div>
	);
};
