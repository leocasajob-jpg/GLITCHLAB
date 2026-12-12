import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {CamPose, ContactShadow, Mannequin, smooth, Stage3D, useCanvasTexture} from './common';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

const R = 9; // panorama cylinder radius
type Prop = {kind: 'pillar' | 'lantern' | 'tree' | 'mountain'; a: number; r: number; s: number};

const PROPS: Prop[] = (() => {
	const out: Prop[] = [];
	for (let i = 0; i < 12; i++) out.push({kind: 'pillar', a: (i / 12) * Math.PI * 2 + 0.13, r: 5.2, s: 1});
	for (let i = 0; i < 8; i++) out.push({kind: 'lantern', a: (i / 8) * Math.PI * 2 + 0.4, r: 4.0, s: 1});
	for (let i = 0; i < 16; i++) out.push({kind: 'tree', a: random(`ta${i}`) * Math.PI * 2, r: 6.5 + random(`tr${i}`) * 1.8, s: 0.8 + random(`ts${i}`) * 0.6});
	for (let i = 0; i < 9; i++) out.push({kind: 'mountain', a: (i / 9) * Math.PI * 2 + random(`ma${i}`), r: 8.4, s: 1 + random(`ms${i}`) * 0.8});
	return out;
})();

const PropMesh: React.FC<{p: Prop; flat: number; wire: number}> = ({p, flat, wire}) => {
	// flat: 0 = full 3D object in place, 1 = pushed onto the panorama wall and squashed to nothing
	const r = p.r + (R - 0.05 - p.r) * flat;
	const x = Math.sin(p.a) * r;
	const z = Math.cos(p.a) * r;
	const depthScale = Math.max(0.001, 1 - flat);
	const opacity = interpolate(flat, [0.6, 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const stone = '#8b8478';
	const mat = (c: string) => (
		<meshStandardMaterial color={c} roughness={0.85} transparent={opacity < 1} opacity={opacity} />
	);
	const wireMat = <meshBasicMaterial color={P.orange} wireframe transparent opacity={wire * opacity} toneMapped={false} />;
	const body = (() => {
		switch (p.kind) {
			case 'pillar':
				return [
					<cylinderGeometry key="g" args={[0.22, 0.26, 3.2, 14]} />,
					[0, 1.6, 0] as [number, number, number],
					stone,
				] as const;
			case 'lantern':
				return [<boxGeometry key="g" args={[0.4, 1.1, 0.4]} />, [0, 0.55, 0] as [number, number, number], '#6f675c'] as const;
			case 'tree':
				return [<coneGeometry key="g" args={[0.7 * p.s, 2.4 * p.s, 9]} />, [0, 1.6 * p.s, 0] as [number, number, number], '#2f3f2a'] as const;
			default:
				return [<coneGeometry key="g" args={[3.5 * p.s, 4.2 * p.s, 7]} />, [0, 2.0 * p.s, 0] as [number, number, number], '#3a3f52'] as const;
		}
	})();
	return (
		<group position={[x, 0, z]} rotation={[0, p.a, 0]} scale={[1, 1, depthScale]}>
			<mesh position={body[1]}>
				{body[0]}
				{mat(body[2])}
			</mesh>
			{wire > 0 ? (
				<mesh position={body[1]}>
					{body[0]}
					{wireMat}
				</mesh>
			) : null}
		</group>
	);
};

const usePanorama = () =>
	useCanvasTexture('pano', 2048, 512, (c) => {
		// painted equivalent of the 3D props: sky, mountains, trees, pillars (as seen from the arena centre)
		const g = c.createLinearGradient(0, 0, 0, 512);
		g.addColorStop(0, '#0e1a3a');
		g.addColorStop(0.55, '#c0602a');
		g.addColorStop(0.62, '#e48a3c');
		g.addColorStop(1, '#2a2420');
		c.fillStyle = g;
		c.fillRect(0, 0, 2048, 512);
		const ang = (a: number) => ((a / (Math.PI * 2)) * 2048 + 2048 * 10) % 2048;
		const horizon = 330;
		PROPS.filter((p) => p.kind === 'mountain').forEach((p) => {
			const cx = ang(p.a);
			c.fillStyle = '#3a3f52';
			c.beginPath();
			c.moveTo(cx - 260 * p.s, horizon);
			c.lineTo(cx, horizon - 150 * p.s);
			c.lineTo(cx + 260 * p.s, horizon);
			c.fill();
		});
		PROPS.filter((p) => p.kind === 'tree').forEach((p) => {
			const cx = ang(p.a);
			c.fillStyle = '#2f3f2a';
			c.beginPath();
			c.moveTo(cx - 30 * p.s, horizon + 10);
			c.lineTo(cx, horizon - 110 * p.s);
			c.lineTo(cx + 30 * p.s, horizon + 10);
			c.fill();
		});
		PROPS.filter((p) => p.kind === 'pillar').forEach((p) => {
			const cx = ang(p.a);
			c.fillStyle = '#8b8478';
			c.fillRect(cx - 16, horizon - 150, 32, 190);
			c.fillStyle = 'rgba(0,0,0,0.25)';
			c.fillRect(cx + 6, horizon - 150, 10, 190);
		});
		PROPS.filter((p) => p.kind === 'lantern').forEach((p) => {
			const cx = ang(p.a);
			c.fillStyle = '#6f675c';
			c.fillRect(cx - 18, horizon - 20, 36, 70);
		});
		c.fillStyle = 'rgba(0,0,0,0.18)';
		for (let y = 0; y < 512; y += 4) c.fillRect(0, y, 2048, 1);
	});

const Floor: React.FC = () => {
	const tex = useCanvasTexture('stone', 512, 512, (c) => {
		c.fillStyle = '#4a453f';
		c.fillRect(0, 0, 512, 512);
		for (let i = 0; i < 64; i++) {
			const x = (i % 8) * 64, y = Math.floor(i / 8) * 64;
			const v = 60 + random(`st${i}`) * 30;
			c.fillStyle = `rgb(${v + 10},${v + 5},${v})`;
			c.fillRect(x + 2, y + 2, 60, 60);
		}
	}, [6, 6]);
	return (
		<mesh rotation={[-Math.PI / 2, 0, 0]}>
			<circleGeometry args={[R, 64]} />
			<meshStandardMaterial map={tex} roughness={0.8} />
		</mesh>
	);
};

const FIGHT_A = {lean: -0.05, armL: 1.0, armR: 0.8, elbowL: 1.5, elbowR: 1.8, hipL: -0.35, hipR: 0.25, kneeL: 0.3, kneeR: 0.35, turn: Math.PI / 2};
const FIGHT_B = {lean: 0.05, armL: 0.9, armR: 1.1, elbowL: 1.7, elbowR: 1.4, hipL: -0.3, hipR: 0.3, kneeL: 0.25, kneeR: 0.45, turn: -Math.PI / 2};

export const BgTrickScene: React.FC<{v: string}> = ({v}) => {
	const frame = useCurrentFrame();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const pano = usePanorama();
	pano.wrapS = THREE.RepeatWrapping;
	let flat = 0;
	let wire = 0;
	let pose: CamPose;
	const orbit = (a: number, r: number, y: number, fov = 42): CamPose => ({pos: [Math.sin(a) * r, y, Math.cos(a) * r], look: [0, 1.0, 0], fov});
	if (v === 'wire') {
		wire = interpolate(t, [0.15, 0.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		pose = orbit(0.4 + t * 0.6, 4.2, 1.6);
	} else if (v === 'flatten') {
		flat = smooth(interpolate(t, [0.3, 0.72], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
		const e = smooth(t);
		pose = orbit(-0.6 + t * 1.3, 3.6 + e * 0.6, 1.35 + Math.sin(t * Math.PI) * 0.9);
	} else if (v === 'reverse') {
		flat = 1 - smooth(interpolate(t, [0.25, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
		pose = orbit(1.2 + t * 0.8, 4.0, 1.5);
	} else {
		// orbit at fighter height, then crane up and out to reveal the cylinder
		flat = 1;
		const up = smooth(interpolate(t, [0.5, 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
		pose = {pos: [Math.sin(t * 1.6) * (3.4 + up * 13), 1.1 + up * 12, Math.cos(t * 1.6) * (3.4 + up * 13)], look: [0, 1.0 - up * 0.5, 0], fov: 44 + up * 6};
	}
	const panoOpacity = interpolate(flat, [0.35, 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const geo = useMemo(() => new THREE.CylinderGeometry(R, R, 7, 96, 1, true), []);
	const label = (text: string, show: number, color: string, x: string, y: string) => (
		<div style={{position: 'absolute', left: x, top: y, opacity: show, fontFamily: P.font.mono, fontSize: 30, letterSpacing: 4, color: P.bone, display: 'flex', alignItems: 'center', gap: 14, textShadow: '0 2px 12px rgba(0,0,0,0.9)'}}>
			<div style={{width: 14, height: 14, background: color}} />
			{text}
		</div>
	);
	const isOrbit = v === 'orbit';
	return (
		<AbsoluteFill style={{background: '#06070a'}}>
			<Stage3D pose={pose} bg="#06070a" fog={isOrbit ? undefined : [9, 26]}>
				<ambientLight intensity={0.35} />
				<directionalLight position={[-6, 8, 4]} intensity={2.2} color="#ffd2a8" />
				<hemisphereLight args={['#6f86c4', '#2a1a10', 0.5]} />
				<Floor />
				<Mannequin pos={[-0.75, 0, 0]} color="#b9b3a8" pose={FIGHT_A} />
				<Mannequin pos={[0.75, 0, 0]} color="#8f2a22" pose={FIGHT_B} />
				<ContactShadow pos={[-0.75, 0.01, 0]} w={1} d={0.8} />
				<ContactShadow pos={[0.75, 0.01, 0]} w={1} d={0.8} />
				{PROPS.map((p, i) => (flat < 0.999 ? <PropMesh key={i} p={p} flat={flat} wire={wire} /> : null))}
				<mesh geometry={geo} position={[0, 3.0, 0]}>
					<meshBasicMaterial map={pano} side={THREE.BackSide} transparent opacity={panoOpacity} toneMapped={false} depthWrite={panoOpacity > 0.99} />
				</mesh>
				{isOrbit ? (
					<mesh geometry={geo} position={[0, 3.0, 0]}>
						<meshBasicMaterial color={P.orange} wireframe transparent opacity={interpolate(t, [0.55, 0.8], [0, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
					</mesh>
				) : null}
			</Stage3D>
			{v === 'wire' ? label('3D STAGE · EVERY OBJECT REDRAWN, EVERY FRAME', wire, P.orange, '6%', '10%') : null}
			{v === 'flatten' || v === 'reverse' ? (
				<>
					{label('3D SCENERY', 1 - panoOpacity, P.orange, '6%', '10%')}
					{label('PANORAMIC IMAGE', panoOpacity, P.blue, '6%', '10%')}
					{label('FLOOR + FIGHTERS: REAL GEOMETRY', 1, P.red, '6%', '15%')}
				</>
			) : null}
			{isOrbit ? label('THE "WORLD": ONE IMAGE WRAPPED AROUND THE ARENA', interpolate(t, [0.55, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), P.blue, '6%', '10%') : null}
			<ReconTag text="Illustrative visualization · not game assets" />
		</AbsoluteFill>
	);
};
