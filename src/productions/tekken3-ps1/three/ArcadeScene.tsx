import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {ContactShadow, Glow, lerp3, projectPoints, quadMatrix, smooth, Stage3D, useCanvasTexture, V3, CamPose} from './common';
import {GameFrame, VolumeFn} from '../Gameplay';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

// ---- cabinet geometry (generic Japanese-style sit-down "candy" cabinet; illustrative) ----
const W = 0.82;
const SCREEN = {c: [0, 1.14, 0.15] as V3, w: 0.62, h: 0.465, tilt: Math.atan2(0.2, 0.48)};

const sideShape = () => {
	const s = new THREE.Shape();
	s.moveTo(0.42, 0);
	s.lineTo(0.42, 0.62);
	s.lineTo(0.6, 0.72);
	s.lineTo(0.6, 0.79);
	s.lineTo(0.27, 0.87);
	s.lineTo(0.25, 0.9);
	s.lineTo(0.05, 1.38);
	s.lineTo(0.13, 1.43);
	s.lineTo(0.13, 1.56);
	s.quadraticCurveTo(0.0, 1.66, -0.3, 1.6);
	s.lineTo(-0.46, 1.5);
	s.lineTo(-0.46, 0);
	s.lineTo(0.42, 0);
	return s;
};

type Cab = {pos: V3; rot: number; i: number};
const toWorld = (p: V3, cab: Cab): V3 => {
	const c = Math.cos(cab.rot), s = Math.sin(cab.rot);
	return [cab.pos[0] + p[0] * c + p[2] * s, cab.pos[1] + p[1], cab.pos[2] - p[0] * s + p[2] * c];
};
const screenCorners = (cab: Cab): V3[] => {
	const {c, w, h, tilt} = SCREEN;
	const up: V3 = [0, Math.cos(tilt) * (h / 2), -Math.sin(tilt) * (h / 2)];
	const n: V3 = [0, Math.sin(tilt) * 0.016, Math.cos(tilt) * 0.016];
	const at = (sx: number, sy: number): V3 => [c[0] + sx * (w / 2) + n[0], c[1] + sy * up[1] + n[1], c[2] + sy * up[2] + n[2]];
	return [at(-1, 1), at(1, 1), at(1, -1), at(-1, -1)].map((p) => toWorld(p, cab));
};

const PALS = [
	['#ff7a1a', '#d8261c'],
	['#2f8cff', '#7a2cff'],
	['#d8261c', '#ffb000'],
	['#00b3a4', '#2f8cff'],
	['#ff2a5a', '#ff7a1a'],
];

const Cabinet: React.FC<{cab: Cab; hero?: boolean; frame: number}> = ({cab, hero, frame}) => {
	const geo = useMemo(() => new THREE.ExtrudeGeometry(sideShape(), {depth: W, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10}), []);
	const pal = PALS[cab.i % PALS.length];
	const screenTex = useCanvasTexture(`scr${cab.i}`, 256, 192, (c) => {
		const g = c.createLinearGradient(0, 0, 0, 192);
		g.addColorStop(0, pal[1]);
		g.addColorStop(0.55, '#0a0a14');
		g.addColorStop(1, pal[0]);
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 192);
		for (let k = 0; k < 9; k++) {
			c.fillStyle = `rgba(255,255,255,${0.08 + random(`b${cab.i}${k}`) * 0.25})`;
			const x = random(`x${cab.i}${k}`) * 230, y = 40 + random(`y${cab.i}${k}`) * 120;
			c.fillRect(x, y, 10 + random(`w${cab.i}${k}`) * 50, 6 + random(`h${cab.i}${k}`) * 22);
		}
		c.fillStyle = 'rgba(0,0,0,0.35)';
		for (let y = 0; y < 192; y += 3) c.fillRect(0, y, 256, 1);
	});
	const marqTex = useCanvasTexture(`mq${cab.i}`, 256, 64, (c) => {
		const g = c.createLinearGradient(0, 0, 256, 0);
		g.addColorStop(0, pal[0]);
		g.addColorStop(1, pal[1]);
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 64);
		c.fillStyle = 'rgba(255,255,255,0.5)';
		c.fillRect(0, 28, 256, 3);
	});
	screenTex.offset.y = (frame * 0.004 * (1 + (cab.i % 3))) % 1;
	const flick = 1.4 + 0.25 * Math.sin(frame * 0.9 + cab.i) + noise2D(`f${cab.i}`, frame / 20, 0) * 0.2;
	const {c, w, h, tilt} = SCREEN;
	return (
		<group position={cab.pos} rotation={[0, cab.rot, 0]}>
			<mesh geometry={geo} rotation={[0, -Math.PI / 2, 0]} position={[W / 2, 0, 0]}>
				<meshStandardMaterial color="#1d1e24" roughness={0.42} metalness={0.25} />
			</mesh>
			{/* bezel */}
			<mesh position={[c[0], c[1], c[2] + 0.004]} rotation={[-tilt, 0, 0]}>
				<planeGeometry args={[W - 0.08, h + 0.12]} />
				<meshStandardMaterial color="#060608" roughness={0.3} />
			</mesh>
			{/* screen */}
			<mesh position={[c[0], c[1] + Math.sin(tilt) * 0.01, c[2] + 0.012]} rotation={[-tilt, 0, 0]}>
				<planeGeometry args={[w, h]} />
				{hero ? <meshBasicMaterial color="#020203" /> : <meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={screenTex} emissiveIntensity={flick} />}
			</mesh>
			{/* marquee lightbox */}
			<mesh position={[0, 1.495, 0.136]}>
				<planeGeometry args={[W - 0.1, 0.11]} />
				<meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={marqTex} emissiveIntensity={3.2} />
			</mesh>
			{/* control panel: sticks and buttons */}
			{[-0.2, 0.2].map((x) => (
				<group key={x} position={[x, 0.83, 0.45]} rotation={[-0.23, 0, 0]}>
					<mesh position={[0, 0.06, 0]}>
						<cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
						<meshStandardMaterial color="#111" metalness={0.6} roughness={0.3} />
					</mesh>
					<mesh position={[0, 0.115, 0]}>
						<sphereGeometry args={[0.024, 16, 12]} />
						<meshStandardMaterial color={x < 0 ? P.red : P.blue} roughness={0.25} />
					</mesh>
					{[0, 1, 2, 3].map((b) => (
						<mesh key={b} position={[0.07 + (b % 2) * 0.045, 0.012, -0.02 + Math.floor(b / 2) * 0.045 - 0.02]}>
							<cylinderGeometry args={[0.015, 0.015, 0.016, 16]} />
							<meshStandardMaterial color={b % 2 ? '#e8e8e8' : pal[0]} roughness={0.3} />
						</mesh>
					))}
				</group>
			))}
			<pointLight position={[0, 1.15, 0.7]} intensity={hero ? 1.6 : 1.1} distance={3} color={pal[1]} />
		</group>
	);
};

const CABS: Cab[] = [];
for (let k = 0; k < 7; k++) {
	CABS.push({pos: [-1.45, 0, -k * 1.0], rot: Math.PI / 2, i: k});
	CABS.push({pos: [1.45, 0, -k * 1.0 - 0.5], rot: -Math.PI / 2, i: k + 7});
}
const HERO = CABS[2]; // left row, z = -2

const Room: React.FC<{frame: number; dim: number}> = ({frame, dim}) => {
	const floor = useCanvasTexture('floor', 512, 512, (c) => {
		c.fillStyle = '#0d0d10';
		c.fillRect(0, 0, 512, 512);
		for (let i = 0; i < 4000; i++) {
			c.fillStyle = `rgba(255,255,255,${random(`fs${i}`) * 0.05})`;
			c.fillRect(random(`fx${i}`) * 512, random(`fy${i}`) * 512, 2, 2);
		}
		c.strokeStyle = 'rgba(255,255,255,0.05)';
		for (let i = 0; i <= 512; i += 128) {
			c.beginPath();
			c.moveTo(i, 0);
			c.lineTo(i, 512);
			c.moveTo(0, i);
			c.lineTo(512, i);
			c.stroke();
		}
	}, [8, 14]);
	const neon = 0.85 + 0.15 * Math.sin(frame * 0.07);
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]}>
				<planeGeometry args={[8, 14]} />
				<meshStandardMaterial map={floor} roughness={0.3} metalness={0.35} />
			</mesh>
			<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.9, -3]}>
				<planeGeometry args={[8, 14]} />
				<meshStandardMaterial color="#060607" roughness={0.9} />
			</mesh>
			{/* back wall with neon */}
			<mesh position={[0, 1.5, -8.5]}>
				<planeGeometry args={[8, 3]} />
				<meshStandardMaterial color="#0b0b0e" roughness={0.8} />
			</mesh>
			{[
				{y: 2.45, c: P.red, w: 3.2},
				{y: 2.3, c: P.orange, w: 2.4},
				{y: 0.25, c: P.blue, w: 6},
			].map((n, i) => (
				<group key={i}>
					<mesh position={[0, n.y, -8.45]} rotation={[0, 0, Math.PI / 2]}>
						<capsuleGeometry args={[0.018, n.w, 4, 12]} />
						<meshBasicMaterial color={n.c} toneMapped={false} />
					</mesh>
					<Glow pos={[0, n.y, -8.3]} size={n.w * 1.1} color={n.c} opacity={0.35 * neon * dim} />
				</group>
			))}
			{/* ceiling light panels + haze shafts */}
			{[0, -2.5, -5].map((z) => (
				<group key={z}>
					<mesh position={[0, 2.88, z]} rotation={[Math.PI / 2, 0, 0]}>
						<planeGeometry args={[0.5, 1.6]} />
						<meshBasicMaterial color="#d9d4c8" toneMapped={false} />
					</mesh>
					<Glow pos={[0, 2.6, z]} size={2.6} color="#cfd8ff" opacity={0.07 * dim} />
					<pointLight position={[0, 2.6, z]} intensity={2.2 * dim} distance={5} color="#f3e9d6" />
				</group>
			))}
			<ambientLight intensity={0.18} />
			<hemisphereLight args={['#4a5a80', '#1a0c08', 0.35 * dim]} />
			<pointLight position={[0, 1.2, -8]} intensity={3 * dim} distance={9} color={P.red} />
		</group>
	);
};

export const ArcadeScene: React.FC<{v: string; gameplayId?: string; srcFrom?: number; volume?: VolumeFn}> = ({v, gameplayId = 'G01', srcFrom = 0, volume}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const hs = (k: string) => noise2D(k, frame / 90, 0) * 0.012;
	const heroScreen = toWorld(SCREEN.c, HERO);
	let pose: CamPose;
	if (v === 'pull') {
		// start square-on to the hero screen, pull back and swing down the aisle
		const e = smooth(t * 1.15);
		const close: V3 = [heroScreen[0] + 0.62, heroScreen[1] + 0.05, heroScreen[2]];
		const wide: V3 = [0.55, 1.35, 2.2];
		pose = {pos: lerp3(close, wide, e), look: lerp3(heroScreen, [-0.6, 1.0, -3.2], e), fov: 38 + e * 6};
	} else if (v === 'aisle') {
		pose = {pos: [0.15 + hs('ax'), 1.42 + hs('ay'), 2.6 - t * 2.6], look: [-0.1, 1.05, -6], fov: 44};
	} else if (v === 'fade') {
		pose = {pos: [-0.35 + hs('fx'), 1.3, 0.2 + t * 2.2], look: [0.2, 1.05, -6], fov: 40};
	} else {
		pose = {pos: [0.35 + hs('px'), 1.3 + hs('py'), 1.8 - t * 1.6], look: [-0.5, 1.05, -4], fov: 42};
	}
	const dim = v === 'fade' ? interpolate(t, [0.3, 1], [1, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
	const portal = v === 'pull';
	const corners = projectPoints(pose, screenCorners(HERO), width, height);
	const SW = 1024, SH = 768;
	return (
		<AbsoluteFill style={{background: '#050506'}}>
			<Stage3D pose={pose} bg="#050506" fog={[3, 12]}>
				<Room frame={frame} dim={dim} />
				{CABS.map((c) => (
					<group key={c.i}>
						<Cabinet cab={c} hero={portal && c === HERO} frame={frame} />
						<ContactShadow pos={[c.pos[0], 0.003, c.pos[2]]} w={1.3} d={1.5} />
					</group>
				))}
				{CABS.map((c) => {
					const s = toWorld(SCREEN.c, c);
					return <Glow key={`g${c.i}`} pos={[s[0] * 0.92, 0.02, s[2]]} size={0.9} color={PALS[c.i % PALS.length][1]} opacity={0.18 * dim} />;
				})}
			</Stage3D>
			{/* real gameplay composited onto the hero cabinet's screen */}
			{portal ? (
			<div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: quadMatrix(SW, SH, corners)}}>
				<GameFrame id={gameplayId} box={{x: 0, y: 0, w: SW, h: SH}} srcFrom={srcFrom} volume={volume} />
				<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)'}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.12), transparent 55%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,0.55))'}} />
			</div>
			) : null}
			<ReconTag text="Reconstruction · a 1990s game center (illustrative)" />
		</AbsoluteFill>
	);
};
