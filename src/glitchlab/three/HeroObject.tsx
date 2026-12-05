import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Slowly orbiting "hero" mesh: placeholder for a cartridge, console, logo or GLTF model. */
export const HeroObject: React.FC<{
	shape?: 'box' | 'icosa' | 'torusKnot';
	color?: string;
	wireframe?: boolean;
	spin?: number;
}> = ({shape = 'icosa', color = theme.color.ink, wireframe = false, spin = 0.6}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const rise = interpolate(frame, [0, 40], [-0.6, 0], {extrapolateRight: 'clamp', easing: theme.ease.out});
	return (
		<mesh position={[0, rise + Math.sin(t * 1.4) * 0.08, 0]} rotation={[t * spin * 0.4, t * spin, 0]}>
			{shape === 'box' ? <boxGeometry args={[1.6, 2.2, 0.35]} /> : shape === 'torusKnot' ? <torusKnotGeometry args={[0.9, 0.28, 160, 24]} /> : <icosahedronGeometry args={[1.2, 1]} />}
			<meshStandardMaterial color={color} metalness={0.6} roughness={0.25} wireframe={wireframe} />
		</mesh>
	);
};
