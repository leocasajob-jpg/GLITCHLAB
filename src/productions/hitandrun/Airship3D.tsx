/**
 * Original 3D concept illustration for the cancelled sequel's ideas (blimps, airships, planes, time travel),
 * as described by former Radical developers in MinnMax's 2023 oral history. Generic shapes on a blueprint grid:
 * not a game model, not footage, and labelled on screen as an illustration.
 */
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {C} from './kit';

const Blimp: React.FC<{t: number}> = ({t}) => {
	const fin = (rot: [number, number, number], pos: [number, number, number]) => (
		<mesh position={pos} rotation={rot}>
			<boxGeometry args={[0.9, 0.05, 0.6]} />
			<meshStandardMaterial color={C.magenta} roughness={0.35} metalness={0.2} />
		</mesh>
	);
	return (
		<group position={[Math.sin(t * 0.6) * 0.3, 1.2 + Math.sin(t * 1.1) * 0.12, 0]} rotation={[0, -0.5 + t * 0.12, Math.sin(t * 0.8) * 0.04]}>
			<mesh scale={[2.4, 0.85, 0.85]}>
				<sphereGeometry args={[1, 48, 32]} />
				<meshStandardMaterial color={C.yellow} roughness={0.28} metalness={0.05} />
			</mesh>
			{/* stripe */}
			<mesh scale={[2.42, 0.18, 0.87]} position={[0, 0.05, 0]}>
				<sphereGeometry args={[1, 48, 16]} />
				<meshStandardMaterial color={C.void} roughness={0.5} />
			</mesh>
			<mesh position={[0.2, -0.95, 0]}>
				<boxGeometry args={[0.9, 0.28, 0.36]} />
				<meshStandardMaterial color="#d9dde6" roughness={0.3} metalness={0.4} />
			</mesh>
			{fin([0, 0, 0], [-2.2, 0, 0.45])}
			{fin([0, 0, 0], [-2.2, 0, -0.45])}
			{fin([Math.PI / 2, 0, 0], [-2.2, 0.45, 0])}
			{fin([Math.PI / 2, 0, 0], [-2.2, -0.45, 0])}
			{/* propeller */}
			<mesh position={[-2.55, 0, 0]} rotation={[t * 14, 0, 0]}>
				<boxGeometry args={[0.04, 0.9, 0.08]} />
				<meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={0.6} />
			</mesh>
		</group>
	);
};

const Plane: React.FC<{t: number}> = ({t}) => {
	const x = -6 + ((t * 1.6) % 14);
	return (
		<group position={[x, 2.6 + Math.sin(t) * 0.2, -3]} rotation={[0, Math.PI / 2, Math.sin(t * 2) * 0.15]}>
			<mesh>
				<boxGeometry args={[0.18, 0.18, 1.2]} />
				<meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={0.3} />
			</mesh>
			<mesh>
				<boxGeometry args={[1.4, 0.04, 0.3]} />
				<meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={0.3} />
			</mesh>
		</group>
	);
};

const Clock: React.FC<{t: number}> = ({t}) => (
	<group position={[3.2, 0.9, -1.4]} rotation={[0, -0.6, 0]}>
		<mesh>
			<torusGeometry args={[0.75, 0.07, 16, 64]} />
			<meshStandardMaterial color={C.ink} emissive={C.magenta} emissiveIntensity={0.5} />
		</mesh>
		<mesh rotation={[0, 0, -t * 3]} position={[0, 0, 0.02]}>
			<boxGeometry args={[0.05, 0.6, 0.02]} />
			<meshStandardMaterial color={C.yellow} emissive={C.yellow} emissiveIntensity={0.6} />
		</mesh>
		<mesh rotation={[0, 0, -t * 0.4]} position={[0, 0, 0.03]}>
			<boxGeometry args={[0.07, 0.42, 0.02]} />
			<meshStandardMaterial color={C.yellow} emissive={C.yellow} emissiveIntensity={0.6} />
		</mesh>
	</group>
);

export const AirshipScene: React.FC<{lift?: boolean}> = ({lift = false}) => {
	const frame = useCurrentFrame();
	const {fps, width, height, durationInFrames} = useVideoConfig();
	const t = frame / fps;
	const grid = useMemo(() => {
		const g = new THREE.GridHelper(40, 40, C.cyan, '#2a6f8f');
		(g.material as THREE.Material).transparent = true;
		(g.material as THREE.Material).opacity = 0.55;
		return g;
	}, []);
	const camZ = interpolate(frame, [0, durationInFrames], [8.5, 7.2]);
	const rise = lift ? interpolate(frame, [0, durationInFrames], [-1.2, 1.4]) : 0;
	return (
		<ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0.5, 2.2, camZ]}} gl={{antialias: true}} style={{background: 'linear-gradient(180deg,#123b66 0%,#1f6fae 60%,#2b86c7 100%)'}}>
			<ambientLight intensity={0.75} />
			<hemisphereLight args={['#bfe8ff', '#1b2a44', 0.8]} />
			<directionalLight position={[4, 6, 5]} intensity={1.8} />
			<pointLight position={[-5, 2, 2]} intensity={25} color={C.magenta} />
			<pointLight position={[5, 1, 3]} intensity={25} color={C.cyan} />
			<primitive object={grid} position={[0, -0.8, 0]} />
			<group position={[0, rise, 0]}>
				<Blimp t={t} />
			</group>
			{lift ? null : <Plane t={t} />}
			{lift ? null : <Clock t={t} />}
		</ThreeCanvas>
	);
};
