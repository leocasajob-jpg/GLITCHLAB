import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Endless scrolling neon floor grid (frame-driven, render-safe). Use inside <ThreeStage>. */
export const RetroGrid: React.FC<{speed?: number; color?: string; size?: number}> = ({speed = 2, color = theme.color.signal, size = 60}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cell = size / 40;
	const z = ((frame / fps) * speed) % cell;
	return (
		<group position={[0, -1, z]}>
			<gridHelper args={[size, 40, color, color]} />
		</group>
	);
};
