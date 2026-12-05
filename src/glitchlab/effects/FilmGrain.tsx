import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

/** Animated photographic grain (SVG turbulence, new seed every `every` frames). Deterministic. */
export const FilmGrain: React.FC<{opacity?: number; scale?: number; every?: number}> = ({
	opacity = 0.12,
	scale = 0.9,
	every = 1,
}) => {
	const frame = useCurrentFrame();
	const seed = Math.floor(frame / every) % 997;
	const id = `gl-grain-${seed}`;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
			<svg width="100%" height="100%">
				<filter id={id}>
					<feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves={2} seed={seed} stitchTiles="stitch" />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter={`url(#${id})`} />
			</svg>
		</AbsoluteFill>
	);
};
