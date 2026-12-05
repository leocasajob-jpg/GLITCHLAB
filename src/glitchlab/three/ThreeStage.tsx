import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Full-frame Three.js stage with sensible cinematic defaults. Children are R3F nodes. */
export const ThreeStage: React.FC<{
	children: React.ReactNode;
	background?: string;
	fov?: number;
	cameraPosition?: [number, number, number];
	fog?: [number, number] | false;
}> = ({children, background = theme.color.void, fov = 40, cameraPosition = [0, 1.2, 6], fog = [6, 22]}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas width={width} height={height} style={{backgroundColor: background}} camera={{fov, position: cameraPosition}} gl={{antialias: true}}>
			<color attach="background" args={[background]} />
			{fog ? <fog attach="fog" args={[background, fog[0], fog[1]]} /> : null}
			<ambientLight intensity={0.35} />
			<directionalLight position={[4, 6, 5]} intensity={1.4} />
			<pointLight position={[-4, 2, -2]} intensity={30} color={theme.color.signal} />
			<pointLight position={[4, 1, 2]} intensity={30} color={theme.color.cyan} />
			{children}
		</ThreeCanvas>
	);
};
