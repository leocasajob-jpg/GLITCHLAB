/**
 * Isaac V2 · 3D world kit (original procedural art, not game assets).
 * Procedural canvas textures (stone, brick, wood, wallpaper), a basement room built on the game's
 * 13×7 tile proportions with arched doorways and a trapdoor shaft, a cloth-sheet ghost, falling coins,
 * a backlit silhouette, a home corridor of closet doors and a dollhouse floor map.
 * Everything is driven by useCurrentFrame and seeded randomness.
 */
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D, noise3D} from '@remotion/noise';
import {ease, ip} from '../kit';

export type V3 = [number, number, number];
export type Key = {f: number; pos: V3; look: V3};

/* ------------------------------------------------------------------ camera + stage */

export const Rig: React.FC<{keys: Key[]; hand?: number; fov?: number; roll?: number}> = ({keys, hand = 0.02, fov, roll = 0}) => {
	const f = useCurrentFrame();
	const {camera} = useThree();
	const fr = keys.map((k) => k.f);
	const get = (sel: (k: Key) => number) => (keys.length === 1 ? sel(keys[0]) : ip(f, fr, keys.map(sel), ease.inOut));
	const pos = [0, 1, 2].map((i) => get((k) => k.pos[i]) + noise2D('cam' + i, f * 0.012, i) * hand) as V3;
	const look = [0, 1, 2].map((i) => get((k) => k.look[i]) + noise2D('lk' + i, f * 0.01, i) * hand * 0.5) as V3;
	camera.position.set(...pos);
	camera.up.set(Math.sin(roll), Math.cos(roll), 0);
	camera.lookAt(...look);
	const pc = camera as THREE.PerspectiveCamera;
	if (fov && pc.fov !== fov) {
		pc.fov = fov;
		pc.updateProjectionMatrix();
	}
	return null;
};

export const Stage: React.FC<{children: React.ReactNode; bg?: string; fog?: [number, number]; fov?: number; shadows?: boolean; exposure?: number}> = ({
	children,
	bg = '#050404',
	fog = [6, 30],
	fov = 40,
	shadows = true,
	exposure = 1.1,
}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			shadows={shadows}
			camera={{fov, position: [0, 8, 6], near: 0.05, far: 400}}
			gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure}}
			style={{background: bg}}
		>
			<color attach="background" args={[bg]} />
			<fog attach="fog" args={[bg, fog[0], fog[1]]} />
			{children}
		</ThreeCanvas>
	);
};

export const flick = (f: number, seed: string) => 0.82 + 0.12 * noise2D(seed, f * 0.09, 0) + 0.06 * noise2D(seed + 'q', f * 0.43, 0);

/* ------------------------------------------------------------------ procedural textures */

const texCache = new Map<string, THREE.CanvasTexture>();
type Draw = (ctx: CanvasRenderingContext2D, r: (s: string | number) => number, S: number) => void;
const makeTex = (key: string, draw: Draw, repeat: [number, number] = [1, 1], S = 512, color = true) => {
	const k = `${key}|${repeat.join(',')}`;
	const hit = texCache.get(k);
	if (hit) return hit;
	const c = document.createElement('canvas');
	c.width = S;
	c.height = S;
	const ctx = c.getContext('2d') as CanvasRenderingContext2D;
	draw(ctx, (s) => random(`${key}:${s}`), S);
	const t = new THREE.CanvasTexture(c);
	t.wrapS = THREE.RepeatWrapping;
	t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(repeat[0], repeat[1]);
	t.anisotropy = 8;
	if (color) t.colorSpace = THREE.SRGBColorSpace;
	texCache.set(k, t);
	return t;
};

const speckle = (ctx: CanvasRenderingContext2D, r: (s: string | number) => number, S: number, n: number, a = 0.12) => {
	for (let i = 0; i < n; i++) {
		const v = r('sv' + i) > 0.5 ? 255 : 0;
		ctx.fillStyle = `rgba(${v},${v},${v},${r('sa' + i) * a})`;
		const s = 1 + r('ss' + i) * 2.5;
		ctx.fillRect(r('sx' + i) * S, r('sy' + i) * S, s, s);
	}
};
const blotch = (ctx: CanvasRenderingContext2D, r: (s: string | number) => number, S: number, n: number, dark = 0.35) => {
	for (let i = 0; i < n; i++) {
		const x = r('bx' + i) * S;
		const y = r('by' + i) * S;
		const rad = 20 + r('br' + i) * 110;
		const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
		g.addColorStop(0, `rgba(0,0,0,${r('bd' + i) * dark})`);
		g.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = g;
		ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
	}
};
const crack = (ctx: CanvasRenderingContext2D, r: (s: string | number) => number, S: number, n: number) => {
	ctx.strokeStyle = 'rgba(0,0,0,0.28)';
	for (let i = 0; i < n; i++) {
		ctx.lineWidth = 0.6 + r('cw' + i) * 0.8;
		ctx.beginPath();
		let x = r('cx' + i) * S;
		let y = r('cy' + i) * S;
		let a = r('ca' + i) * Math.PI * 2;
		ctx.moveTo(x, y);
		for (let k = 0; k < 9; k++) {
			a += (r(`ck${i}_${k}`) - 0.5) * 1.3;
			x += Math.cos(a) * 9;
			y += Math.sin(a) * 9;
			ctx.lineTo(x, y);
		}
		ctx.stroke();
	}
};

/** Grey stone floor: 8×8 worn tiles per texture (tint with material colour). */
export const stoneFloor = (rep: [number, number]) =>
	makeTex(
		'stone',
		(ctx, r, S) => {
			ctx.fillStyle = '#b8b2a8';
			ctx.fillRect(0, 0, S, S);
			const n = 8;
			const s = S / n;
			for (let i = 0; i < n; i++)
				for (let j = 0; j < n; j++) {
					const v = 150 + r(`t${i}_${j}`) * 70;
					ctx.fillStyle = `rgb(${v},${v * 0.97},${v * 0.93})`;
					ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
					const g = ctx.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
					g.addColorStop(0, 'rgba(255,255,255,0.10)');
					g.addColorStop(1, 'rgba(0,0,0,0.18)');
					ctx.fillStyle = g;
					ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
				}
			ctx.strokeStyle = 'rgba(20,16,12,0.85)';
			ctx.lineWidth = 3;
			for (let i = 0; i <= n; i++) {
				ctx.beginPath();
				ctx.moveTo(i * s, 0);
				ctx.lineTo(i * s, S);
				ctx.moveTo(0, i * s);
				ctx.lineTo(S, i * s);
				ctx.stroke();
			}
			speckle(ctx, r, S, 9000, 0.16);
			blotch(ctx, r, S, 16, 0.4);
			crack(ctx, r, S, 6);
		},
		rep,
	);

/** Irregular stone-brick wall. */
export const brickWall = (rep: [number, number]) =>
	makeTex(
		'brick',
		(ctx, r, S) => {
			ctx.fillStyle = '#3c3630';
			ctx.fillRect(0, 0, S, S);
			const rows = 12;
			const h = S / rows;
			for (let j = 0; j < rows; j++) {
				let x = r('o' + j) * 60;
				let k = 0;
				while (x < S + r('o' + j) * 60) {
					const w = 46 + r(`w${j}_${k}`) * 70;
					const v = 125 + r(`v${j}_${k}`) * 85;
					const g = ctx.createLinearGradient(0, j * h, 0, j * h + h);
					g.addColorStop(0, 'rgba(255,255,255,0.14)');
					g.addColorStop(1, 'rgba(0,0,0,0.3)');
					for (const dx of [0, -S, S]) {
						// drawn three times so the texture tiles horizontally without a seam
						ctx.fillStyle = `rgb(${v},${v * 0.95},${v * 0.9})`;
						ctx.beginPath();
						ctx.roundRect(x + dx + 3, j * h + 3, w - 6, h - 6, 6);
						ctx.fill();
						ctx.fillStyle = g;
						ctx.fill();
					}
					x += w;
					k++;
				}
			}
			speckle(ctx, r, S, 9000, 0.18);
			blotch(ctx, r, S, 14, 0.45);
			crack(ctx, r, S, 8);
		},
		rep,
	);

/** Old floorboards. */
export const woodFloor = (rep: [number, number]) =>
	makeTex(
		'wood',
		(ctx, r, S) => {
			const n = 8;
			const w = S / n;
			for (let i = 0; i < n; i++) {
				const v = 120 + r('p' + i) * 60;
				ctx.fillStyle = `rgb(${v},${v * 0.78},${v * 0.6})`;
				ctx.fillRect(i * w, 0, w, S);
				for (let k = 0; k < 40; k++) {
					ctx.strokeStyle = `rgba(40,24,12,${0.08 + r(`g${i}_${k}`) * 0.14})`;
					ctx.lineWidth = 1;
					ctx.beginPath();
					const x = i * w + r(`gx${i}_${k}`) * w;
					ctx.moveTo(x, 0);
					for (let y = 0; y <= S; y += 32) ctx.lineTo(x + Math.sin(y * 0.02 + k) * 3, y);
					ctx.stroke();
				}
				ctx.fillStyle = 'rgba(10,6,3,0.9)';
				ctx.fillRect(i * w, 0, 3, S);
				ctx.fillRect(i * w, r('j' + i) * S, w, 3);
			}
			speckle(ctx, r, S, 4000, 0.1);
			blotch(ctx, r, S, 10, 0.35);
		},
		rep,
	);

/** Faded striped wallpaper with a small repeating motif and water damage. */
export const wallpaper = (rep: [number, number]) =>
	makeTex(
		'paper',
		(ctx, r, S) => {
			ctx.fillStyle = '#b9a688';
			ctx.fillRect(0, 0, S, S);
			for (let i = 0; i < 16; i++) {
				ctx.fillStyle = i % 2 ? 'rgba(90,60,40,0.18)' : 'rgba(255,240,210,0.08)';
				ctx.fillRect(i * (S / 16), 0, S / 16, S);
			}
			ctx.fillStyle = 'rgba(80,40,30,0.22)';
			for (let i = 0; i < 8; i++)
				for (let j = 0; j < 8; j++) {
					const x = i * 64 + 32;
					const y = j * 64 + (i % 2) * 32 + 16;
					ctx.beginPath();
					ctx.ellipse(x, y, 5, 10, 0, 0, Math.PI * 2);
					ctx.fill();
				}
			for (let i = 0; i < 6; i++) {
				const x = r('dx' + i) * S;
				const g = ctx.createLinearGradient(0, 0, 0, S);
				g.addColorStop(0, 'rgba(60,40,20,0)');
				g.addColorStop(1, `rgba(60,40,20,${0.2 + r('da' + i) * 0.3})`);
				ctx.fillStyle = g;
				ctx.fillRect(x, 0, 10 + r('dw' + i) * 40, S);
			}
			speckle(ctx, r, S, 5000, 0.1);
			blotch(ctx, r, S, 12, 0.3);
		},
		rep,
	);

/** Soft radial sprite (light pools, glows, stains). */
export const radial = (key: string, stops: [number, string][]) =>
	makeTex(
		'rad' + key,
		(ctx, _r, S) => {
			const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
			for (const [o, c] of stops) g.addColorStop(o, c);
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, S, S);
		},
		[1, 1],
		256,
	);

/* ------------------------------------------------------------------ palettes */

export type Pal = {floor: string; wall: string; light: string; bg: string; fill: string; trim: string; glow: string};
export const PALS: Record<string, Pal> = {
	basement: {floor: '#8a6a52', wall: '#7a5a44', light: '#ffb36b', bg: '#070403', fill: '#5a4030', trim: '#3a281c', glow: '#ff9a4a'},
	cellar: {floor: '#7d7a72', wall: '#6a655c', light: '#e8d2a8', bg: '#050505', fill: '#3a3a40', trim: '#2a2724', glow: '#c7b48a'},
	caves: {floor: '#a07a48', wall: '#8a6438', light: '#ffc070', bg: '#080502', fill: '#5a3e20', trim: '#4a3018', glow: '#ffb060'},
	depths: {floor: '#5e5e68', wall: '#4c4b55', light: '#aab8ff', bg: '#030306', fill: '#262a40', trim: '#1c1c24', glow: '#8090ff'},
	womb: {floor: '#a03a34', wall: '#8a2a26', light: '#ff6a50', bg: '#0a0202', fill: '#5a1010', trim: '#4a0e0c', glow: '#ff3a2a'},
	dark: {floor: '#4a3a36', wall: '#3a2a28', light: '#ff4a3a', bg: '#030101', fill: '#2a0a08', trim: '#1a0a08', glow: '#ff2a1a'},
	home: {floor: '#a07850', wall: '#9a8466', light: '#ffd9a0', bg: '#060403', fill: '#4a3828', trim: '#3a2618', glow: '#ffc880'},
};

/* ------------------------------------------------------------------ basement room */

export const ROOM_W = 13;
export const ROOM_H = 7;
const WALL_T = 0.9;
const WALL_Y = 3.0;

const archShape = (w = 1.5, h = 1.1) => {
	const s = new THREE.Shape();
	s.moveTo(-w / 2, 0);
	s.lineTo(-w / 2, h);
	s.absarc(0, h, w / 2, Math.PI, 0, true);
	s.lineTo(w / 2, 0);
	s.lineTo(-w / 2, 0);
	return s;
};

const Doorway: React.FC<{pos: V3; rotY: number; pal: Pal; lit?: number; litColor?: string}> = ({pos, rotY, pal, lit = 0, litColor}) => {
	const geo = useMemo(() => new THREE.ShapeGeometry(archShape()), []);
	const trim = useMemo(() => new THREE.TorusGeometry(0.85, 0.16, 6, 18, Math.PI), []);
	const spill = radial('spill', [
		[0, 'rgba(255,255,255,0.9)'],
		[1, 'rgba(255,255,255,0)'],
	]);
	return (
		<group position={pos} rotation={[0, rotY, 0]}>
			<mesh geometry={geo} position={[0, 0, 0.01]}>
				<meshBasicMaterial color={lit > 0 ? new THREE.Color('#000').lerp(new THREE.Color(litColor ?? pal.glow), lit * 0.8) : '#000'} />
			</mesh>
			<mesh geometry={trim} position={[0, 1.1, 0.02]} castShadow>
				<meshStandardMaterial color={pal.trim} roughness={1} />
			</mesh>
			{[-0.85, 0.85].map((x) => (
				<mesh key={x} position={[x, 0.55, 0.02]} castShadow>
					<boxGeometry args={[0.3, 1.1, 0.3]} />
					<meshStandardMaterial color={pal.trim} roughness={1} />
				</mesh>
			))}
			{lit > 0 ? (
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.1]}>
					<planeGeometry args={[3, 2.6]} />
					<meshBasicMaterial map={spill} color={litColor ?? pal.glow} transparent opacity={0.35 * lit} blending={THREE.AdditiveBlending} depthWrite={false} />
				</mesh>
			) : null}
		</group>
	);
};

const Rock: React.FC<{p: V3; s: number; seed: string; color: string}> = ({p, s, seed, color}) => {
	const geo = useMemo(() => {
		const g = new THREE.IcosahedronGeometry(1, 1);
		const a = g.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < a.count; i++) {
			const v = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i));
			const k = 1 + noise3D(seed, v.x * 1.3, v.y * 1.3, v.z * 1.3) * 0.28;
			v.multiplyScalar(k);
			a.setXYZ(i, v.x, Math.max(-0.2, v.y) * 0.75, v.z);
		}
		g.computeVertexNormals();
		return g;
	}, [seed]);
	return (
		<mesh geometry={geo} position={p} scale={s} rotation={[0, random(seed) * 6, 0]} castShadow receiveShadow>
			<meshStandardMaterial color={color} roughness={0.95} flatShading />
		</mesh>
	);
};

export const CandleProp: React.FC<{p: V3; seed: string; color?: string; power?: number; light?: boolean}> = ({p, seed, color = '#ffb060', power = 1, light = true}) => {
	const f = useCurrentFrame();
	const fl = flick(f, seed);
	const glow = radial('cglow', [
		[0, 'rgba(255,255,255,1)'],
		[0.25, 'rgba(255,255,255,0.35)'],
		[1, 'rgba(255,255,255,0)'],
	]);
	return (
		<group position={p}>
			<mesh position={[0, 0.14, 0]} castShadow>
				<cylinderGeometry args={[0.06, 0.07, 0.28, 12]} />
				<meshStandardMaterial color="#e8dcc0" roughness={0.6} emissive="#3a2410" emissiveIntensity={0.4} />
			</mesh>
			<mesh position={[0, 0.33 + noise2D(seed, f * 0.2, 1) * 0.005, 0]} scale={[0.035, 0.07 * fl, 0.035]}>
				<sphereGeometry args={[1, 10, 10]} />
				<meshBasicMaterial color="#fff2c8" />
			</mesh>
			<sprite position={[0, 0.34, 0]} scale={0.9 * fl}>
				<spriteMaterial map={glow} color={color} transparent opacity={0.6 * power} blending={THREE.AdditiveBlending} depthWrite={false} />
			</sprite>
			{light ? <pointLight position={[0, 0.5, 0]} intensity={9 * fl * power} distance={7} decay={1.6} color={color} /> : null}
		</group>
	);
};

export const DustMotes: React.FC<{n?: number; box?: V3; center?: V3; color?: string; size?: number; seed?: string; opacity?: number}> = ({
	n = 260,
	box = [12, 3, 7],
	center = [0, 1.2, 0],
	color = '#ffd9a0',
	size = 0.035,
	seed = 'd',
	opacity = 0.55,
}) => {
	const f = useCurrentFrame();
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
		return g;
	}, [n]);
	const a = geo.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < n; i++) {
		const t = f * 0.004;
		a.setXYZ(
			i,
			center[0] + (random(seed + 'x' + i) - 0.5) * box[0] + noise2D(seed + 'nx' + i, t, 0) * 0.5,
			center[1] + (((random(seed + 'y' + i) + t * (0.2 + random(seed + 'v' + i) * 0.3)) % 1) - 0.5) * box[1],
			center[2] + (random(seed + 'z' + i) - 0.5) * box[2] + noise2D(seed + 'nz' + i, t, 1) * 0.5,
		);
	}
	a.needsUpdate = true;
	return (
		<points geometry={geo}>
			<pointsMaterial
				map={radial('mote', [
					[0, 'rgba(255,255,255,1)'],
					[0.4, 'rgba(255,255,255,0.5)'],
					[1, 'rgba(255,255,255,0)'],
				])}
				color={color}
				size={size * 1.8}
				transparent
				opacity={opacity}
				blending={THREE.AdditiveBlending}
				depthWrite={false}
				sizeAttenuation
			/>
		</points>
	);
};

/** Floor with an optional square hole for the trapdoor. */
const Floor: React.FC<{w: number; h: number; pal: Pal; hole?: number; wood?: boolean}> = ({w, h, pal, hole, wood}) => {
	const geo = useMemo(() => {
		const s = new THREE.Shape();
		s.moveTo(-w / 2, -h / 2);
		s.lineTo(w / 2, -h / 2);
		s.lineTo(w / 2, h / 2);
		s.lineTo(-w / 2, h / 2);
		s.lineTo(-w / 2, -h / 2);
		if (hole) {
			const p = new THREE.Path();
			p.moveTo(-hole / 2, -hole / 2);
			p.lineTo(-hole / 2, hole / 2);
			p.lineTo(hole / 2, hole / 2);
			p.lineTo(hole / 2, -hole / 2);
			p.lineTo(-hole / 2, -hole / 2);
			s.holes.push(p);
		}
		const g = new THREE.ShapeGeometry(s);
		g.rotateX(-Math.PI / 2);
		return g;
	}, [w, h, hole]);
	const map = wood ? woodFloor([1 / 4, 1 / 4]) : stoneFloor([1 / 8, 1 / 8]);
	return (
		<mesh geometry={geo} receiveShadow>
			<meshStandardMaterial color={pal.floor} map={map} bumpMap={map} bumpScale={1.2} roughness={0.92} />
		</mesh>
	);
};

const Walls: React.FC<{w: number; h: number; pal: Pal; height?: number; paper?: boolean}> = ({w, h, pal, height = WALL_Y, paper}) => {
	const long = paper ? wallpaper([w / 3, height / 3]) : brickWall([w / 4, height / 4]);
	const short = paper ? wallpaper([h / 3, height / 3]) : brickWall([h / 4, height / 4]);
	const T = WALL_T;
	const mat = (m: THREE.Texture) => <meshStandardMaterial color={pal.wall} map={m} bumpMap={m} bumpScale={2} roughness={0.95} />;
	return (
		<group>
			<mesh position={[0, height / 2, -h / 2 - T / 2]} castShadow receiveShadow>
				<boxGeometry args={[w + 2 * T, height, T]} />
				{mat(long)}
			</mesh>
			<mesh position={[0, height / 2, h / 2 + T / 2]} receiveShadow>
				<boxGeometry args={[w + 2 * T, height, T]} />
				{mat(long)}
			</mesh>
			<mesh position={[-w / 2 - T / 2, height / 2, 0]} castShadow receiveShadow>
				<boxGeometry args={[T, height, h]} />
				{mat(short)}
			</mesh>
			<mesh position={[w / 2 + T / 2, height / 2, 0]} castShadow receiveShadow>
				<boxGeometry args={[T, height, h]} />
				{mat(short)}
			</mesh>
			{/* dark wall-top cap so the overhead view reads like a cutaway */}
			{(
				[
					[0, -h / 2 - T / 2, w + 2 * T, T],
					[0, h / 2 + T / 2, w + 2 * T, T],
					[-w / 2 - T / 2, 0, T, h],
					[w / 2 + T / 2, 0, T, h],
				] as const
			).map(([x, z, a, b], i) => (
				<mesh key={i} position={[x, height + 0.005, z]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[a, b]} />
					<meshBasicMaterial color="#0b0807" />
				</mesh>
			))}
		</group>
	);
};

/** Trapdoor (two hinged leaves) and a shaft that drops `depth` below the floor. */
const Trapdoor: React.FC<{open: number; pal: Pal; depth?: number; glow?: string; plane?: boolean}> = ({open, pal, depth = 9, glow, plane = true}) => {
	const S = 1.4;
	const ang = open * 1.95;
	const wood = woodFloor([0.4, 0.4]);
	const shaft = brickWall([1.5, depth / 3]);
	const glowTex = radial('pitglow', [
		[0, 'rgba(255,255,255,0.9)'],
		[1, 'rgba(255,255,255,0)'],
	]);
	return (
		<group>
			{/* rim */}
			{(
				[
					[0, -S / 2 - 0.08, S + 0.32, 0.16],
					[0, S / 2 + 0.08, S + 0.32, 0.16],
					[-S / 2 - 0.08, 0, 0.16, S],
					[S / 2 + 0.08, 0, 0.16, S],
				] as const
			).map(([x, z, a, b], i) => (
				<mesh key={i} position={[x, 0.04, z]} castShadow receiveShadow>
					<boxGeometry args={[a, 0.08, b]} />
					<meshStandardMaterial color={pal.trim} roughness={0.8} metalness={0.2} />
				</mesh>
			))}
			{[-1, 1].map((side) => (
				<group key={side} position={[(side * S) / 2, 0.05, 0]} rotation={[0, 0, side * ang]}>
					<mesh position={[(-side * S) / 4, 0, 0]} castShadow receiveShadow>
						<boxGeometry args={[S / 2 - 0.02, 0.07, S - 0.02]} />
						<meshStandardMaterial color="#8a6a48" map={wood} roughness={0.85} />
					</mesh>
					<mesh position={[(-side * S) / 4 - side * 0.15, 0.05, 0]}>
						<torusGeometry args={[0.07, 0.015, 6, 14]} />
						<meshStandardMaterial color="#2a2420" metalness={0.8} roughness={0.4} />
					</mesh>
				</group>
			))}
			{/* shaft */}
			<mesh position={[0, -depth / 2, 0]} rotation={[0, Math.PI / 4, 0]}>
				<cylinderGeometry args={[S * 0.7071, S * 0.7071, depth, 4, 1, true]} />
				<meshStandardMaterial color={pal.wall} map={shaft} side={THREE.BackSide} roughness={1} />
			</mesh>
			{glow ? (
				<>
					<mesh position={[0, -depth + 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={plane}>
						<planeGeometry args={[S * 3, S * 3]} />
						<meshBasicMaterial map={glowTex} color={glow} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
					</mesh>
					<pointLight position={[0, -depth + 1.5, 0]} intensity={6} distance={depth} color={glow} />
				</>
			) : null}
		</group>
	);
};

export type RoomProps = {
	pal: Pal;
	seed?: string;
	trap?: number;
	trapGlow?: string;
	rocks?: number;
	candles?: V3[];
	lit?: number[];
	litColor?: string;
	wood?: boolean;
	paper?: boolean;
	keyLight?: number;
	stains?: number;
	shaftDepth?: number;
	glowPlane?: boolean;
};

/** A basement room on the game's 13×7 tile footprint (tile = 1 unit), centred on the origin. */
export const Room: React.FC<RoomProps> = ({
	pal,
	seed = 'r',
	trap,
	trapGlow,
	rocks = 9,
	candles = [],
	lit = [],
	litColor,
	wood,
	paper,
	keyLight = 1,
	stains = 6,
	shaftDepth = 9,
	glowPlane = true,
}) => {
	const rockList = useMemo(() => {
		const out: {p: V3; s: number}[] = [];
		for (let i = 0; out.length < rocks && i < 200; i++) {
			const x = Math.floor(random(seed + 'rx' + i) * ROOM_W) - (ROOM_W - 1) / 2;
			const z = Math.floor(random(seed + 'rz' + i) * ROOM_H) - (ROOM_H - 1) / 2;
			if (Math.abs(x) < 2.5 && Math.abs(z) < 2) continue;
			if (Math.abs(x) < 1.2 || Math.abs(z) < 1) continue; // keep door lanes clear
			if (out.some((o) => o.p[0] === x && o.p[2] === z)) continue;
			out.push({p: [x, 0.18, z], s: 0.38 + random(seed + 'rs' + i) * 0.14});
		}
		return out;
	}, [rocks, seed]);
	const stainTex = radial('stain', [
		[0, 'rgba(0,0,0,0.7)'],
		[0.6, 'rgba(0,0,0,0.25)'],
		[1, 'rgba(0,0,0,0)'],
	]);
	const doors: {pos: V3; rot: number}[] = [
		{pos: [0, 0, -ROOM_H / 2], rot: 0},
		{pos: [0, 0, ROOM_H / 2], rot: Math.PI},
		{pos: [-ROOM_W / 2, 0, 0], rot: Math.PI / 2},
		{pos: [ROOM_W / 2, 0, 0], rot: -Math.PI / 2},
	];
	return (
		<group>
			<Floor w={ROOM_W} h={ROOM_H} pal={pal} hole={trap !== undefined ? 1.4 : undefined} wood={wood} />
			<Walls w={ROOM_W} h={ROOM_H} pal={pal} paper={paper} />
			{doors.map((d, i) => (
				<Doorway key={i} pos={d.pos} rotY={d.rot} pal={pal} lit={lit[i] ?? 0} litColor={litColor} />
			))}
			{rockList.map((r, i) => (
				<Rock key={i} p={r.p} s={r.s} seed={seed + 'rk' + i} color={pal.wall} />
			))}
			{new Array(stains).fill(0).map((_, i) => (
				<mesh key={'s' + i} rotation={[-Math.PI / 2, 0, random(seed + 'sr' + i) * 6]} position={[(random(seed + 'sx' + i) - 0.5) * 11, 0.008 + i * 0.001, (random(seed + 'sz' + i) - 0.5) * 5.5]}>
					<planeGeometry args={[1 + random(seed + 'ss' + i) * 2.2, 0.8 + random(seed + 'st' + i) * 1.6]} />
					<meshBasicMaterial map={stainTex} transparent depthWrite={false} />
				</mesh>
			))}
			{candles.map((c, i) => (
				<CandleProp key={i} p={c} seed={seed + 'cd' + i} color={pal.light} light={i < 3} />
			))}
			{trap !== undefined ? <Trapdoor open={trap} pal={pal} glow={trapGlow} depth={shaftDepth} plane={glowPlane} /> : null}
			<ambientLight intensity={0.12} color={pal.fill} />
			<hemisphereLight args={[pal.light, '#000', 0.18 * keyLight]} />
			<spotLight
				position={[2.5, 9, 3]}
				angle={0.75}
				penumbra={0.9}
				intensity={60 * keyLight}
				distance={22}
				decay={1.4}
				color={pal.light}
				castShadow
				shadow-mapSize={[1024, 1024]}
				shadow-bias={-0.0004}
			/>
		</group>
	);
};

/* ------------------------------------------------------------------ the cloth ghost */

/** A draped-sheet ghost. `collapse` 0..1 lets the sheet fall flat; `rise` lifts it off the floor. */
export const Ghost: React.FC<{p?: V3; scale?: number; collapse?: number; tint?: string; eyes?: string; seed?: string; float?: number; glow?: number}> = ({
	p = [0, 0, 0],
	scale = 1,
	collapse = 0,
	tint = '#d8d2c6',
	eyes = '#050404',
	seed = 'g',
	float = 0.12,
	glow = 0.5,
}) => {
	const f = useCurrentFrame();
	const RS = 72;
	const VS = 44;
	const base = useMemo(() => {
		const pts: THREE.Vector2[] = [];
		for (let k = 0; k <= VS; k++) {
			const t = k / VS;
			const y = t * 1.35;
			const r = t < 0.6 ? 0.66 - 0.24 * (t / 0.6) ** 0.8 : 0.42 * Math.sqrt(Math.max(0, 1 - ((t - 0.6) / 0.4) ** 2));
			pts.push(new THREE.Vector2(Math.max(0.001, r), y));
		}
		return new THREE.LatheGeometry(pts, RS);
	}, []);
	const geo = useMemo(() => base.clone(), [base]);
	const src = base.attributes.position as THREE.BufferAttribute;
	const dst = geo.attributes.position as THREE.BufferAttribute;
	const c = Math.min(1, Math.max(0, collapse));
	const t = f * 0.03;
	for (let i = 0; i < src.count; i++) {
		const x = src.getX(i);
		const y = src.getY(i);
		const z = src.getZ(i);
		const th = Math.atan2(z, x);
		const r = Math.hypot(x, z);
		const low = Math.max(0, 1 - y / 0.95) ** 1.4;
		let fold = low * (0.07 * Math.sin(th * 7 + noise2D(seed + 'ph', th, 0) * 2) + 0.05 * noise3D(seed, Math.cos(th) * 1.5, y * 2, t));
		fold += 0.012 * noise3D(seed + 'w', Math.cos(th) * 4, y * 5, t * 0.6);
		const hem = y < 0.12 ? 0.06 * Math.sin(th * 5 + f * 0.11) * (1 - c) : 0;
		let nr = r + fold;
		let ny = y + hem;
		// collapse: the sheet settles into a crumpled pile
		const spread = c * (1.4 - y) * 0.42;
		nr = nr + spread;
		ny = ny * (1 - c) + c * (0.03 + 0.16 * Math.max(0, 1 - nr / 1.1) ** 1.5 + 0.06 * Math.abs(noise3D(seed + 'c', Math.cos(th) * 2.5, nr * 3, 0)));
		dst.setXYZ(i, Math.cos(th) * nr, ny, Math.sin(th) * nr);
	}
	dst.needsUpdate = true;
	geo.computeVertexNormals();
	const lift = (1 - c) * (0.08 + float * (0.5 + 0.5 * Math.sin(f * 0.05)));
	const eyeO = 1 - ip(c, [0, 0.4], [0, 1]);
	const halo = radial('ghalo', [
		[0, 'rgba(255,255,255,0.55)'],
		[1, 'rgba(255,255,255,0)'],
	]);
	return (
		<group position={[p[0], p[1] + lift, p[2]]} scale={scale}>
			<mesh geometry={geo} castShadow receiveShadow>
				<meshStandardMaterial color={tint} roughness={0.88} side={THREE.DoubleSide} emissive={tint} emissiveIntensity={0.03 + glow * 0.06} />
			</mesh>
			{eyeO > 0
				? [-0.33, 0.33].map((a) => {
						const yy = 1.02 * (1 - c);
						const rr = 0.4;
						return (
							<mesh key={a} position={[Math.sin(a) * rr, yy, Math.cos(a) * rr]} rotation={[-0.08, a, 0]} scale={[0.05, 0.078, 1]}>
								<circleGeometry args={[1, 24]} />
								<meshBasicMaterial color={eyes} transparent opacity={eyeO * 0.92} />
							</mesh>
						);
					})
				: null}
			<sprite position={[0, 0.8 * (1 - c) + 0.1, 0]} scale={[3.2, 3.2, 1]}>
				<spriteMaterial map={halo} color={tint} transparent opacity={0.18 * glow * (1 - c * 0.7)} blending={THREE.AdditiveBlending} depthWrite={false} />
			</sprite>
		</group>
	);
};

/* ------------------------------------------------------------------ coins */

export const Coins: React.FC<{start: number; n?: number; from?: V3; dir?: V3; seed?: string; every?: number}> = ({start, n = 40, from = [0, 1, 0], dir = [0, 0, 1], seed = 'cn', every = 1.5}) => {
	const f = useCurrentFrame();
	return (
		<group>
			{new Array(n).fill(0).map((_, i) => {
				const t0 = start + i * every;
				const t = (f - t0) / 30;
				if (t < 0) return null;
				const sp = 0.6 + random(seed + 'v' + i) * 1.2;
				const sx = (random(seed + 'x' + i) - 0.5) * 1.0;
				const vx = dir[0] * sp + sx;
				const vz = dir[2] * sp + (random(seed + 'z' + i) - 0.5) * 0.6;
				const vy = 1.0 + random(seed + 'y' + i) * 1.4;
				// one bounce then settle
				const tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * from[1])) / 9.8;
				let y: number;
				let tt = t;
				if (t < tl) y = from[1] + vy * t - 4.9 * t * t;
				else {
					const b = vy * 0.3;
					const t2 = t - tl;
					y = Math.max(0.015, b * t2 - 4.9 * t2 * t2);
					tt = tl + Math.min(t2, 0.4) * 0.4;
				}
				const x = from[0] + vx * tt;
				const z = from[2] + vz * tt;
				const settled = t > tl + 0.2;
				const spin = settled ? 0 : t * (8 + random(seed + 's' + i) * 10);
				return (
					<mesh key={i} position={[x, y + 0.012, z]} rotation={[settled ? 0 : spin, random(seed + 'r' + i) * 6, settled ? 0 : spin * 0.4]} castShadow>
						<cylinderGeometry args={[0.085, 0.085, 0.022, 20]} />
						<meshStandardMaterial color="#d8a840" metalness={0.85} roughness={0.32} emissive="#8a5a10" emissiveIntensity={0.7} />
					</mesh>
				);
			})}
		</group>
	);
};

/* ------------------------------------------------------------------ backlit silhouette */

/** A child-proportioned silhouette (no features), for backlit shots only. `split` jitters ghost copies. */
export const Silhouette: React.FC<{p?: V3; split?: number; seed?: string; color?: string; rot?: number}> = ({p = [0, 0, 0], split = 0, seed = 'sil', color = '#030202', rot = 0}) => {
	const f = useCurrentFrame();
	const make = (color: string, op = 1) => (
		<group>
			<mesh position={[0, 1.12, 0]} castShadow>
				<sphereGeometry args={[0.31, 24, 20]} />
				<meshStandardMaterial color={color} roughness={1} transparent={op < 1} opacity={op} />
			</mesh>
			<mesh position={[0, 0.58, 0]} castShadow>
				<capsuleGeometry args={[0.2, 0.32, 6, 14]} />
				<meshStandardMaterial color={color} roughness={1} transparent={op < 1} opacity={op} />
			</mesh>
			{[-0.1, 0.1].map((x) => (
				<mesh key={x} position={[x, 0.18, 0]} castShadow>
					<capsuleGeometry args={[0.075, 0.26, 4, 8]} />
					<meshStandardMaterial color={color} roughness={1} transparent={op < 1} opacity={op} />
				</mesh>
			))}
			{[-1, 1].map((s) => (
				<mesh key={s} position={[s * 0.27, 0.6, 0]} rotation={[0, 0, s * 0.18]} castShadow>
					<capsuleGeometry args={[0.06, 0.3, 4, 8]} />
					<meshStandardMaterial color={color} roughness={1} transparent={op < 1} opacity={op} />
				</mesh>
			))}
		</group>
	);
	return (
		<group position={p} rotation={[0, rot, 0]}>
			{make(color)}
			{split > 0
				? [1, 2, 3].map((k) => (
						<group
							key={k}
							position={[noise2D(seed + k, f * 0.3, 0) * 0.45 * split, noise2D(seed + 'y' + k, f * 0.3, 0) * 0.08 * split, 0.02 * k]}
							scale={[1 + noise2D(seed + 's' + k, f * 0.2, 0) * 0.15 * split, 1, 1]}
						>
							{make('#5a0804', 0.55)}
						</group>
					))
				: null}
		</group>
	);
};

/* ------------------------------------------------------------------ home corridor of closet doors */

/** Long hallway with `doors` closet doors per side. `cracks[i]` 0..1 lights a red seam at door i. */
export const Corridor: React.FC<{doors?: number; cracks?: number[]; openL?: number; openR?: number; endGlowL?: string; endGlowR?: string; dim?: number}> = ({
	doors = 9,
	cracks = [],
	openL = 0,
	openR = 0,
	endGlowL = '#dfe6ff',
	endGlowR = '#ffc860',
	dim = 1,
}) => {
	const f = useCurrentFrame();
	const W = 3.2;
	const L = doors * 3 + 6;
	const pal = PALS.home;
	const floor = woodFloor([W / 4, L / 4]);
	const paperL = wallpaper([L / 3, 1]);
	const wood = woodFloor([0.3, 0.6]);
	const total = doors * 2;
	const door = (i: number) => {
		const side = i % 2 ? 1 : -1;
		const k = Math.floor(i / 2);
		const z = -2 - k * 3 - (side > 0 ? 1.5 : 0);
		const c = cracks[i] ?? 0;
		return (
			<group key={i} position={[side * (W / 2 - 0.02), 0, z]} rotation={[0, -side * (Math.PI / 2), 0]}>
				<mesh position={[0, 1.15, 0.04]} castShadow receiveShadow>
					<boxGeometry args={[1.0, 2.3, 0.06]} />
					<meshStandardMaterial color="#6a4a30" map={wood} roughness={0.8} />
				</mesh>
				<mesh position={[0, 1.2, 0.01]}>
					<boxGeometry args={[1.22, 2.5, 0.04]} />
					<meshStandardMaterial color="#2a1a10" roughness={0.9} />
				</mesh>
				<mesh position={[0.42, 1.1, 0.09]}>
					<sphereGeometry args={[0.045, 10, 10]} />
					<meshStandardMaterial color="#c8a060" metalness={0.8} roughness={0.3} />
				</mesh>
				{c > 0 ? (
					<>
						<mesh position={[-0.5, 1.15, 0.08]}>
							<planeGeometry args={[0.035, 2.3 * Math.min(1, c * 1.4)]} />
							<meshBasicMaterial color={new THREE.Color('#ff2a1a').multiplyScalar(1.5 * c)} toneMapped={false} />
						</mesh>
						<mesh position={[0, 0.02, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
							<planeGeometry args={[1.4, 0.7]} />
							<meshBasicMaterial
								map={radial('crk', [
									[0, 'rgba(255,255,255,0.9)'],
									[1, 'rgba(255,255,255,0)'],
								])}
								color="#ff2a1a"
								transparent
								opacity={0.5 * c}
								blending={THREE.AdditiveBlending}
								depthWrite={false}
							/>
						</mesh>
					</>
				) : null}
			</group>
		);
	};
	// two doors in the end wall (Tainted Lost / Tainted Keeper)
	const endDoor = (x: number, open: number, glow: string, sign: number) => (
		<group position={[x, 0, -L + 0.05]}>
			<mesh position={[0, 1.2, 0.0]}>
				<planeGeometry args={[1.0, 2.3]} />
				<meshBasicMaterial color={new THREE.Color('#000').lerp(new THREE.Color(glow), open)} toneMapped={false} />
			</mesh>
			<group position={[sign * -0.5, 0, 0.05]} rotation={[0, sign * open * 1.6, 0]}>
				<mesh position={[sign * 0.5, 1.15, 0]} castShadow>
					<boxGeometry args={[1.0, 2.3, 0.06]} />
					<meshStandardMaterial color="#5a3c26" map={wood} roughness={0.8} />
				</mesh>
			</group>
			<pointLight position={[0, 1.3, 0.8]} intensity={18 * open} distance={8} color={glow} />
		</group>
	);
	const nLit = cracks.filter((c) => c > 0.2).length;
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -L / 2 + 2]} receiveShadow>
				<planeGeometry args={[W, L]} />
				<meshStandardMaterial color={pal.floor} map={floor} bumpMap={floor} bumpScale={0.8} roughness={0.7} />
			</mesh>
			{[-1, 1].map((s) => (
				<mesh key={s} position={[(s * W) / 2, 1.5, -L / 2 + 2]} rotation={[0, -s * (Math.PI / 2), 0]} receiveShadow>
					<planeGeometry args={[L, 3]} />
					<meshStandardMaterial color={pal.wall} map={paperL} roughness={0.95} />
				</mesh>
			))}
			<mesh position={[0, 3, -L / 2 + 2]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[W, L]} />
				<meshStandardMaterial color="#2a2018" roughness={1} />
			</mesh>
			<mesh position={[0, 1.5, -L]}>
				<planeGeometry args={[W, 3]} />
				<meshStandardMaterial color={pal.wall} map={wallpaper([1, 1])} roughness={0.95} />
			</mesh>
			{new Array(total).fill(0).map((_, i) => door(i))}
			{endDoor(-0.75, openL, endGlowL, -1)}
			{endDoor(0.75, openR, endGlowR, 1)}
			<ambientLight intensity={0.06 * dim} color="#4a3828" />
			{[0, 1, 2, 3].map((k) => (
				<pointLight key={k} position={[0, 2.7, -1 - k * (L / 4)]} intensity={5 * dim * flick(f, 'hl' + k)} distance={8} decay={1.5} color={pal.light} castShadow={k === 0} />
			))}
			{nLit > 0
				? [0, 1, 2].map((k) => <pointLight key={'r' + k} position={[0, 0.6, -3 - k * (L / 3)]} intensity={Math.min(nLit, 6) * 1.6} distance={9} color="#ff2a1a" />)
				: null}
		</group>
	);
};

/* ------------------------------------------------------------------ dollhouse floor map */

export type MapRoom = {c: [number, number]; kind?: 'n' | 's' | 'r' | 'u' | 'start' | 'boss'; at?: number};

const CELL_W = ROOM_W + 2 * WALL_T + 0.6;
const CELL_H = ROOM_H + 2 * WALL_T + 0.6;
export const cellPos = (c: [number, number], y = 0): V3 => [c[0] * CELL_W, y, c[1] * CELL_H];

/** A floor seen as a dollhouse cutaway. Rooms with `at` pop in at that frame. */
export const FloorMap: React.FC<{rooms: MapRoom[]; pal: Pal; y?: number; dim?: number; seed?: string; detail?: boolean}> = ({rooms, pal, y = 0, dim = 1, seed = 'm', detail = true}) => {
	const f = useCurrentFrame();
	const red = PALS.dark;
	return (
		<group position={[0, y, 0]}>
			{rooms.map((r, i) => {
				const pop = r.at === undefined ? 1 : ip(f, [r.at, r.at + 14], [0, 1], ease.out);
				if (pop <= 0) return null;
				const isRed = r.kind === 'r' || r.kind === 'u';
				const p = isRed ? (r.kind === 'u' ? {...red, floor: '#d04030', wall: '#902018'} : {...red, floor: '#a83a2c', wall: '#6a1a14'}) : pal;
				const pulse = r.kind === 'u' ? 0.6 + 0.4 * Math.sin(f * 0.12) : 1;
				return (
					<group key={i} position={cellPos(r.c)} scale={[1, pop, 1]}>
						<Floor w={ROOM_W} h={ROOM_H} pal={p} />
						<Walls w={ROOM_W} h={ROOM_H} pal={p} height={1.4} />
						{detail
							? new Array(5).fill(0).map((_, k) => (
									<Rock key={k} p={[Math.round((random(`${seed}${i}x${k}`) - 0.5) * 9), 0.15, Math.round((random(`${seed}${i}z${k}`) - 0.5) * 4) + 0.5]} s={0.35} seed={`${seed}${i}k${k}`} color={p.wall} />
								))
							: null}
						{/* room glow (cheap stand-in for a light per room) */}
						<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
							<planeGeometry args={[ROOM_W * 1.1, ROOM_H * 1.6]} />
							<meshBasicMaterial
								map={radial('roomglow', [
									[0, 'rgba(255,255,255,0.8)'],
									[1, 'rgba(255,255,255,0)'],
								])}
								color={isRed ? '#ff2a1a' : r.kind === 's' ? '#ffd890' : p.glow}
								transparent
								opacity={Math.min(1, (isRed ? 0.9 * pulse : r.kind === 's' ? 0.45 : r.kind === 'start' ? 0.3 : 0.16) * dim)}
								blending={THREE.AdditiveBlending}
								depthWrite={false}
							/>
						</mesh>
					</group>
				);
			})}
		</group>
	);
};
