import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBox} from '@react-three/drei';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {CamPose, ContactShadow, Glow, lerp3, projectPoints, quadMatrix, smooth, Stage3D, useCanvasTexture, V3} from './common';
import {GameFrame, VolumeFn} from '../Gameplay';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

const STAND_TOP = 0.5;
const TV = {c: [0, STAND_TOP + 0.33, -2.4] as V3, w: 0.8, h: 0.66, d: 0.58};
const SCR = {w: 0.58, h: 0.435, z: TV.c[2] + TV.d / 2 + 0.006, y: TV.c[1] + 0.03};
const screenCorners = (): V3[] => [
	[-SCR.w / 2, SCR.y + SCR.h / 2, SCR.z],
	[SCR.w / 2, SCR.y + SCR.h / 2, SCR.z],
	[SCR.w / 2, SCR.y - SCR.h / 2, SCR.z],
	[-SCR.w / 2, SCR.y - SCR.h / 2, SCR.z],
];

/** PlayStation SCPH-1000 reconstruction, proportions from the 270 x 60 x 188 mm unit (labelled as reconstruction). */
export const PS1Model: React.FC<{pos: V3; rot?: number}> = ({pos, rot = 0}) => {
	const grey = <meshStandardMaterial color="#c4c4c8" roughness={0.55} />;
	const dark = <meshStandardMaterial color="#77787e" roughness={0.6} />;
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<RoundedBox args={[0.27, 0.06, 0.188]} radius={0.008} smoothness={3} position={[0, 0.03, 0]}>
				{grey}
			</RoundedBox>
			{/* disc lid */}
			<mesh position={[-0.035, 0.0615, -0.005]}>
				<cylinderGeometry args={[0.068, 0.068, 0.004, 48]} />
				<meshStandardMaterial color="#bdbdc2" roughness={0.5} />
			</mesh>
			<mesh position={[-0.035, 0.0635, -0.005]}>
				<torusGeometry args={[0.068, 0.0015, 6, 48]} />
				{dark}
			</mesh>
			{/* open / reset / power buttons */}
			{[
				{x: 0.085, z: 0.035, r: 0.016},
				{x: 0.085, z: -0.03, r: 0.01},
				{x: 0.112, z: -0.03, r: 0.01},
			].map((b, i) => (
				<mesh key={i} position={[b.x, 0.062, b.z]}>
					<cylinderGeometry args={[b.r, b.r, 0.006, 24]} />
					{i === 0 ? dark : <meshStandardMaterial color="#9a9aa0" roughness={0.5} />}
				</mesh>
			))}
			{/* front controller ports */}
			{[-0.06, 0.03].map((x) => (
				<mesh key={x} position={[x, 0.022, 0.0945]}>
					<boxGeometry args={[0.05, 0.016, 0.002]} />
					<meshStandardMaterial color="#2a2a2e" roughness={0.7} />
				</mesh>
			))}
		</group>
	);
};

const Controller: React.FC<{pos: V3; rot: number}> = ({pos, rot}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<RoundedBox args={[0.15, 0.025, 0.07]} radius={0.012} smoothness={3}>
			<meshStandardMaterial color="#b9b9bd" roughness={0.55} />
		</RoundedBox>
		{[-0.06, 0.06].map((x) => (
			<mesh key={x} position={[x, -0.002, 0.045]} rotation={[0.35, 0, x > 0 ? -0.25 : 0.25]}>
				<capsuleGeometry args={[0.02, 0.05, 4, 12]} />
				<meshStandardMaterial color="#b3b3b8" roughness={0.55} />
			</mesh>
		))}
		{[
			[0.04, 0, -0.01, '#3aa38f'],
			[0.055, 0, 0.004, '#d8261c'],
			[0.04, 0, 0.018, '#5a6fd8'],
			[0.025, 0, 0.004, '#d76bb0'],
		].map(([x, , z, c], i) => (
			<mesh key={i} position={[x as number, 0.014, z as number]}>
				<cylinderGeometry args={[0.006, 0.006, 0.004, 16]} />
				<meshStandardMaterial color={c as string} roughness={0.4} />
			</mesh>
		))}
	</group>
);

const Room: React.FC<{frame: number; lamp: number}> = ({frame, lamp}) => {
	const wood = useCanvasTexture('wood', 512, 512, (c) => {
		for (let i = 0; i < 8; i++) {
			const base = 60 + random(`wb${i}`) * 25;
			c.fillStyle = `rgb(${base + 30},${base},${base * 0.6})`;
			c.fillRect(0, i * 64, 512, 64);
			for (let k = 0; k < 40; k++) {
				c.fillStyle = `rgba(30,15,5,${random(`wg${i}${k}`) * 0.25})`;
				c.fillRect(0, i * 64 + random(`wy${i}${k}`) * 64, 512, 1);
			}
			c.fillStyle = 'rgba(0,0,0,0.5)';
			c.fillRect(0, i * 64, 512, 2);
			c.fillRect(random(`wx${i}`) * 512, i * 64, 2, 64);
		}
	}, [3, 3]);
	const paper = useCanvasTexture('paper', 256, 256, (c) => {
		c.fillStyle = '#3b3530';
		c.fillRect(0, 0, 256, 256);
		c.strokeStyle = 'rgba(255,230,200,0.06)';
		c.lineWidth = 6;
		for (let x = 0; x < 256; x += 32) {
			c.beginPath();
			c.moveTo(x, 0);
			c.lineTo(x, 256);
			c.stroke();
		}
	}, [6, 3]);
	const rug = useCanvasTexture('rug', 256, 256, (c) => {
		c.fillStyle = '#5a1712';
		c.fillRect(0, 0, 256, 256);
		c.strokeStyle = '#c4762f';
		c.lineWidth = 6;
		c.strokeRect(16, 16, 224, 224);
		c.strokeStyle = 'rgba(30,20,60,0.8)';
		c.lineWidth = 3;
		c.strokeRect(32, 32, 192, 192);
		for (let i = 0; i < 3000; i++) {
			c.fillStyle = `rgba(0,0,0,${random(`r${i}`) * 0.15})`;
			c.fillRect(random(`rx${i}`) * 256, random(`ry${i}`) * 256, 2, 2);
		}
	});
	const windowTex = useCanvasTexture('win', 256, 256, (c) => {
		const g = c.createLinearGradient(0, 0, 0, 256);
		g.addColorStop(0, '#0d1d44');
		g.addColorStop(0.7, '#2b4f9a');
		g.addColorStop(1, '#e07a3a');
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 256);
		c.fillStyle = 'rgba(10,10,14,0.9)';
		for (let i = 0; i < 9; i++) c.fillRect(0, 10 + i * 28, 256, 8);
		c.fillRect(124, 0, 8, 256);
	});
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]}>
				<planeGeometry args={[7, 7]} />
				<meshStandardMaterial map={wood} roughness={0.45} />
			</mesh>
			<mesh position={[0, 1.4, -3]}>
				<planeGeometry args={[7, 2.8]} />
				<meshStandardMaterial map={paper} roughness={0.9} />
			</mesh>
			<mesh position={[-2.6, 1.4, -0.5]} rotation={[0, Math.PI / 2, 0]}>
				<planeGeometry args={[7, 2.8]} />
				<meshStandardMaterial map={paper} roughness={0.9} />
			</mesh>
			{/* window on the left wall */}
			<mesh position={[-2.59, 1.55, -1.2]} rotation={[0, Math.PI / 2, 0]}>
				<planeGeometry args={[1.2, 1.1]} />
				<meshBasicMaterial map={windowTex} toneMapped={false} />
			</mesh>
			<pointLight position={[-2.2, 1.6, -1.2]} intensity={2.2} distance={5} color="#4f74d8" />
			{/* rug */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.9]}>
				<planeGeometry args={[2.2, 1.6]} />
				<meshStandardMaterial map={rug} roughness={1} />
			</mesh>
			{/* TV stand */}
			<RoundedBox args={[1.5, STAND_TOP, 0.5]} radius={0.015} position={[0, STAND_TOP / 2, -2.55]}>
				<meshStandardMaterial color="#3a2516" roughness={0.6} />
			</RoundedBox>
			<mesh position={[0, 0.2, -2.299]}>
				<planeGeometry args={[1.3, 0.26]} />
				<meshStandardMaterial color="#120b07" roughness={0.9} />
			</mesh>
			{/* CD / VHS shelf boxes */}
			{new Array(9).fill(0).map((_, i) => (
				<mesh key={i} position={[0.15 + i * 0.055, 0.2, -2.38]}>
					<boxGeometry args={[0.03, 0.19, 0.14]} />
					<meshStandardMaterial color={['#1f2f5e', '#5b1a14', '#2d2d2d', '#7a5a1a', '#173f3a'][i % 5]} roughness={0.6} />
				</mesh>
			))}
			{/* floor lamp, warm key light */}
			<group position={[1.6, 0, -2.3]}>
				<mesh position={[0, 0.75, 0]}>
					<cylinderGeometry args={[0.015, 0.015, 1.5, 12]} />
					<meshStandardMaterial color="#222" metalness={0.6} roughness={0.4} />
				</mesh>
				<mesh position={[0, 1.55, 0]}>
					<cylinderGeometry args={[0.16, 0.24, 0.3, 32, 1, true]} />
					<meshStandardMaterial color="#e8b37a" emissive="#ff9a4a" emissiveIntensity={0.35 * lamp} side={THREE.DoubleSide} />
				</mesh>
				<pointLight position={[0, 1.45, 0.1]} intensity={4.5 * lamp} distance={6} color="#ffab5e" />
				<Glow pos={[0, 1.5, 0.05]} size={1.4} color="#ff9a4a" opacity={0.25 * lamp} />
			</group>
			{/* framed poster (abstract) */}
			<mesh position={[-1.25, 1.75, -2.98]}>
				<planeGeometry args={[0.6, 0.85]} />
				<meshStandardMaterial color="#141418" roughness={0.4} />
			</mesh>
			<mesh position={[-1.25, 1.75, -2.975]}>
				<planeGeometry args={[0.52, 0.77]} />
				<meshStandardMaterial color={P.red} roughness={0.8} />
			</mesh>
			<ambientLight intensity={0.12} />
			<hemisphereLight args={['#3c4a70', '#2a160b', 0.25]} />
			{/* soft noise variation for "life" */}
			<pointLight position={[0.6, 2.6, 0.5]} intensity={0.6 + noise2D('room', frame / 200, 0) * 0.1} distance={6} color="#d8cdb8" />
		</group>
	);
};

const TVSet: React.FC<{frame: number}> = ({frame}) => {
	const flick = 0.85 + 0.15 * noise2D('tv', frame / 6, 0);
	return (
		<group>
			<RoundedBox args={[TV.w, TV.h, TV.d]} radius={0.04} smoothness={4} position={TV.c}>
				<meshStandardMaterial color="#1b1b1e" roughness={0.45} metalness={0.15} />
			</RoundedBox>
			{/* tapered rear housing */}
			<mesh position={[TV.c[0], TV.c[1], TV.c[2] - TV.d / 2 - 0.12]} rotation={[Math.PI / 2, 0, 0]}>
				<cylinderGeometry args={[0.24, 0.32, 0.26, 4, 1]} />
				<meshStandardMaterial color="#18181b" roughness={0.6} />
			</mesh>
			{/* screen glass (gameplay is composited on top in 2D) */}
			<mesh position={[0, SCR.y, SCR.z - 0.002]}>
				<planeGeometry args={[SCR.w + 0.02, SCR.h + 0.02]} />
				<meshBasicMaterial color="#030304" />
			</mesh>
			{/* front speaker grille + power led */}
			<mesh position={[0, TV.c[1] - TV.h / 2 + 0.05, SCR.z]}>
				<planeGeometry args={[0.5, 0.04]} />
				<meshStandardMaterial color="#0d0d0f" roughness={0.9} />
			</mesh>
			<mesh position={[0.33, TV.c[1] - TV.h / 2 + 0.05, SCR.z + 0.001]}>
				<circleGeometry args={[0.006, 16]} />
				<meshBasicMaterial color="#ff3b1a" toneMapped={false} />
			</mesh>
			<pointLight position={[0, SCR.y, SCR.z + 0.6]} intensity={2.4 * flick} distance={4} color="#9fb8ff" />
			<Glow pos={[0, SCR.y, SCR.z + 0.02]} size={1.3} color="#7fa2ff" opacity={0.18 * flick} />
		</group>
	);
};

const SOFA = '#8c3a26';
const SOFA2 = '#9a4430';
const Sofa: React.FC = () => (
	<group position={[0.2, 0, 1.55]}>
		<pointLight position={[0.3, 1.9, 1.3]} intensity={2.4} distance={3.2} color="#ffb070" />
		{/* backrest */}
		<RoundedBox args={[2.2, 0.85, 0.3]} radius={0.1} smoothness={4} position={[0, 0.62, 0.25]}>
			<meshStandardMaterial color={SOFA} roughness={0.9} />
		</RoundedBox>
		{/* seat cushions */}
		{[-0.5, 0.5].map((x) => (
			<RoundedBox key={x} args={[0.96, 0.2, 0.72]} radius={0.08} smoothness={4} position={[x, 0.56, -0.12]}>
				<meshStandardMaterial color={SOFA2} roughness={0.9} />
			</RoundedBox>
		))}
		<RoundedBox args={[2.2, 0.42, 0.9]} radius={0.06} smoothness={4} position={[0, 0.25, -0.1]}>
			<meshStandardMaterial color={SOFA} roughness={0.95} />
		</RoundedBox>
		{/* arms */}
		{[-1.17, 1.17].map((x) => (
			<RoundedBox key={x} args={[0.26, 0.68, 1.0]} radius={0.1} smoothness={4} position={[x, 0.36, 0]}>
				<meshStandardMaterial color={SOFA} roughness={0.9} />
			</RoundedBox>
		))}
	</group>
);

export const LivingRoomScene: React.FC<{v: string; gameplayId?: string; srcFrom?: number; volume?: VolumeFn}> = ({v, gameplayId = 'G02', srcFrom = 0, volume}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const tvLook: V3 = [0, SCR.y, SCR.z];
	const hand = (k: string) => noise2D(k, frame / 100, 0) * 0.01;
	let pose: CamPose;
	if (v === 'reveal') {
		const e = smooth(t);
		pose = {pos: lerp3([1.7, 1.55, 2.9], [0.35, 1.05, -0.6], e), look: lerp3([0, 0.9, -2.4], tvLook, e), fov: 42 - e * 6};
	} else if (v === 'couch') {
		pose = {pos: [1.05 + hand('cx'), 1.62 + hand('cy'), 3.35 - t * 0.35], look: [0.05, 0.7, -2.4], fov: 44};
	} else {
		const e = smooth(t);
		pose = {pos: lerp3([0.12, 0.98, -1.2], [1.2, 1.45, 2.6], e), look: lerp3(tvLook, [-0.1, 0.9, -2.4], e), fov: 36 + e * 6};
	}
	const lamp = v === 'final' ? interpolate(t, [0.5, 1], [1, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	const corners = projectPoints(pose, screenCorners(), width, height);
	const SW = 1024, SH = 768;
	const cable = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(-0.56, 0.52, -2.3), new THREE.Vector3(-0.4, 0.02, -2.0), new THREE.Vector3(-0.25, 0.01, -1.2), new THREE.Vector3(-0.05, 0.03, -0.75)]), []);
	return (
		<AbsoluteFill style={{background: '#050506'}}>
			<Stage3D pose={pose} bg="#070608" fog={[4, 11]}>
				<Room frame={frame} lamp={lamp} />
				<TVSet frame={frame} />
				<ContactShadow pos={[0, STAND_TOP + 0.002, -2.4]} w={1.2} d={0.9} opacity={0.6} />
				<PS1Model pos={[-0.56, STAND_TOP, -2.4]} rot={0.1} />
				<pointLight position={[-0.45, 0.95, -1.9]} intensity={0.9} distance={1.6} color="#fff1dc" />
				<Controller pos={[-0.05, 0.03, -0.72]} rot={0.5} />
				<mesh>
					<tubeGeometry args={[cable, 40, 0.004, 6, false]} />
					<meshStandardMaterial color="#9a9aa0" roughness={0.6} />
				</mesh>
				<ContactShadow pos={[0, 0.003, -2.5]} w={2.0} d={1.0} opacity={0.8} />
				{v === 'couch' ? <Sofa /> : null}
			</Stage3D>
			<div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: quadMatrix(SW, SH, corners)}}>
				<GameFrame id={gameplayId} box={{x: 0, y: 0, w: SW, h: SH}} srcFrom={srcFrom} volume={volume} />
				<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 2px, transparent 2px, transparent 4px)'}} />
				<div style={{position: 'absolute', inset: 0, borderRadius: 40, boxShadow: 'inset 0 0 90px 30px rgba(0,0,0,0.75)'}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 28% 18%, rgba(255,255,255,0.16), transparent 45%)'}} />
			</div>
			<ReconTag text="Reconstruction · a late-90s living room (illustrative)" />
		</AbsoluteFill>
	);
};
