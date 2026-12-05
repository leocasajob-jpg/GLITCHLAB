import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

type Focus = {x: number; y: number; scale: number};

/** Pan/zoom on a still between two focus points (x/y 0..1 = point kept centred). */
export const KenBurns: React.FC<{src: string; from?: Focus; to?: Focus; durationInFrames?: number}> = ({
	src,
	from = {x: 0.5, y: 0.5, scale: 1.05},
	to = {x: 0.55, y: 0.45, scale: 1.25},
	durationInFrames,
}) => {
	const frame = useCurrentFrame();
	const {durationInFrames: d} = useVideoConfig();
	const t = interpolate(frame, [0, durationInFrames ?? d], [0, 1], {extrapolateRight: 'clamp', easing: theme.ease.inOut});
	const lerp = (a: number, b: number) => a + (b - a) * t;
	const s = lerp(from.scale, to.scale);
	const x = (0.5 - lerp(from.x, to.x)) * 100;
	const y = (0.5 - lerp(from.y, to.y)) * 100;
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s}) translate(${x}%, ${y}%)`}} />
		</AbsoluteFill>
	);
};
