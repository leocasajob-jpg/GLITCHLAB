import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

export type MaskShape = 'wipe-right' | 'wipe-up' | 'iris' | 'diagonal' | 'bars';

/** Reveal any layer through an animated clip-path mask. */
export const MaskReveal: React.FC<{
	shape?: MaskShape;
	start?: number;
	duration?: number;
	bars?: number;
	children: React.ReactNode;
}> = ({shape = 'wipe-right', start = 0, duration = 24, bars = 6, children}) => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [start, start + duration], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: theme.ease.snap,
	});
	let clipPath: string;
	switch (shape) {
		case 'wipe-up':
			clipPath = `inset(${(1 - p) * 100}% 0 0 0)`;
			break;
		case 'iris':
			clipPath = `circle(${p * 75}% at 50% 50%)`;
			break;
		case 'diagonal': {
			const e = p * 200;
			clipPath = `polygon(0 0, ${e}% 0, ${e - 100}% 100%, 0 100%)`;
			break;
		}
		case 'bars': {
			const h = 100 / bars;
			const pts: string[] = [];
			for (let i = 0; i < bars; i++) {
				const local = Math.min(1, Math.max(0, p * 1.6 - i * (0.6 / bars)));
				const w = local * 100;
				pts.push(`M0 ${i * h}H${w}V${(i + 1) * h}H0Z`);
			}
			clipPath = `path('${pts.join('')}')`;
			return (
				<AbsoluteFill>
					<svg width="0" height="0" style={{position: 'absolute'}}>
						<clipPath id="gl-bars" clipPathUnits="objectBoundingBox" transform="scale(0.01)">
							<path d={pts.join('')} />
						</clipPath>
					</svg>
					<AbsoluteFill style={{clipPath: 'url(#gl-bars)'}}>{children}</AbsoluteFill>
				</AbsoluteFill>
			);
		}
		default:
			clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
	}
	return <AbsoluteFill style={{clipPath}}>{children}</AbsoluteFill>;
};
