/**
 * Three.js environments (original reconstructions, not game assets):
 * DigScene (night dig site), HallScene (Home hallway + closet), BasementScene (room grid), LakeScene (final arena).
 */
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D, noise3D} from '@remotion/noise';
import {ip, ease, P} from './kit';

type V3 = [number, number, number];
type Key = {f: number; pos: V3; look: V3};

/** Keyframed camera driven by the current frame. */
const Rig: React.FC<{keys: Key[]; hand?: number; fov?: number}> = ({keys, hand = 0.02, fov}) => {
	const f = useCurrentFrame();
	const {camera} = useThree();
	const fr = keys.map((k) => k.f);
	const get = (sel: (k: Key) => number) => (keys.length === 1 ? sel(keys[0]) : ip(f, fr, keys.map(sel), ease.inOut));
	const pos = [0, 1, 2].map((i) => get((k) => k.pos[i]) + noise2D('cam' + i, f * 0.01, i) * hand) as V3;
	const look = [0, 1, 2].map((i) => get((k) => k.look[i])) as V3;
	camera.position.set(...pos);
	camera.lookAt(...look);
	if (fov && (camera as THREE.PerspectiveCamera).fov !== fov) {
		(camera as THREE.PerspectiveCamera).fov = fov;
		(camera as THREE.PerspectiveCamera).updateProjectionMatrix();
	}
	return null;
};

const Stage: React.FC<{children: React.ReactNode; bg?: string; fog?: [number, number]; fov?: number}> = ({children, bg = P.void, fog = [4, 18], fov = 38}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas width={width} height={height} camera={{fov, position: [0, 2, 6]}} gl={{antialias: true}} style={{background: bg}}>
			<color attach="background" args={[bg]} />
			<fog attach="fog" args={[bg, fog[0], fog[1]]} />
			{children}
		</ThreeCanvas>
	);
};

const flick = (f: number, seed: string) => 0.8 + 0.14 * noise2D(seed, f * 0.1, 0) + 0.06 * noise2D(seed + 'q', f * 0.45, 0);

/* ------------------------------------------------------------------ dig site */

const Soil: React.FC<{depth: number}> = ({depth}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(14, 14, 120, 120);
		g.rotateX(-Math.PI / 2);
		const p = g.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i);
			const z = p.getZ(i);
			let y = noise2D('soil', x * 0.35, z * 0.35) * 0.18 + noise2D('soil2', x * 1.7, z * 1.7) * 0.04;
			const r = Math.hypot(x, z - 0.2);
			// crater + spoil heap
			y -= depth * Math.max(0, 1 - (r / 0.95) ** 2) * (1 + noise2D('cr', x * 3, z * 3) * 0.15);
			y += depth * 0.35 * Math.exp(-(((x - 1.3) ** 2 + (z + 0.1) ** 2) / 0.35));
			p.setY(i, y);
		}
		g.computeVertexNormals();
		return g;
	}, [depth]);
	return (
		<mesh geometry={geo} receiveShadow>
			<meshStandardMaterial color="#6b4c34" roughness={1} flatShading />
		</mesh>
	);
};

const Rocks: React.FC = () => {
	const rocks = useMemo(
		() =>
			new Array(46).fill(0).map((_, i) => {
				const a = random('ra' + i) * Math.PI * 2;
				const d = 1.3 + random('rd' + i) * 5;
				return {p: [Math.cos(a) * d, 0.02, Math.sin(a) * d] as V3, s: 0.04 + random('rs' + i) * 0.12, r: random('rr' + i) * 3};
			}),
		[],
	);
	return (
		<>
			{rocks.map((r, i) => (
				<mesh key={i} position={r.p} rotation={[r.r, r.r * 2, 0]} scale={r.s}>
					<dodecahedronGeometry args={[1, 0]} />
					<meshStandardMaterial color="#4a3f36" roughness={1} flatShading />
				</mesh>
			))}
		</>
	);
};

const Shovel: React.FC<{hits: number[]}> = ({hits}) => {
	const f = useCurrentFrame();
	// each strike: raise (-14..0) then plunge (0..5)
	let lift = 1;
	for (const h of hits) {
		const t = f - h;
		if (t > -16 && t <= 0) lift = Math.min(lift, ip(t, [-16, -4, 0], [1, 1.6, 0]));
		if (t > 0 && t < 26) lift = Math.min(lift, ip(t, [0, 8, 26], [0, 0, 1]));
	}
	const y = 0.1 + lift * 0.9;
	return (
		<group position={[0.55, y, 0.35]} rotation={[0.35 - lift * 0.15, 0.4, -0.25]}>
			<mesh position={[0, 0.9, 0]}>
				<cylinderGeometry args={[0.028, 0.032, 1.6, 8]} />
				<meshStandardMaterial color="#5a3b22" roughness={0.8} />
			</mesh>
			<mesh position={[0, 0.0, 0]}>
				<boxGeometry args={[0.26, 0.34, 0.025]} />
				<meshStandardMaterial color="#8b8f93" metalness={0.7} roughness={0.35} />
			</mesh>
		</group>
	);
};

const DirtBurst: React.FC<{hits: number[]}> = ({hits}) => {
	const f = useCurrentFrame();
	const parts: React.ReactNode[] = [];
	hits.forEach((h, k) => {
		const t = (f - h) / 30;
		if (t < 0 || t > 1.4) return;
		for (let i = 0; i < 26; i++) {
			const a = random(`da${k}${i}`) * Math.PI * 2;
			const v = 0.6 + random(`dv${k}${i}`) * 1.4;
			const up = 1.2 + random(`du${k}${i}`) * 2.2;
			const x = 0.4 + Math.cos(a) * v * t * 0.6;
			const z = 0.3 + Math.sin(a) * v * t * 0.6;
			const y = Math.max(0, 0.1 + up * t - 4.9 * t * t * 0.9);
			parts.push(
				<mesh key={`${k}-${i}`} position={[x, y, z]} scale={0.02 + random(`ds${k}${i}`) * 0.03}>
					<boxGeometry args={[1, 1, 1]} />
					<meshStandardMaterial color="#2c1f15" roughness={1} />
				</mesh>,
			);
		}
	});
	return <>{parts}</>;
};

/** Small cloth doll: an original, abstract stitched figure (not a game sprite). */
const Doll: React.FC<{rise: number}> = ({rise}) => (
	<group position={[0, -0.75 + rise * 0.42, 0.2]} rotation={[-0.5, 0.3, 0.15]}>
		<mesh position={[0, 0, 0]}>
			<capsuleGeometry args={[0.11, 0.22, 6, 12]} />
			<meshStandardMaterial color="#b9a88a" roughness={1} />
		</mesh>
		<mesh position={[0, 0.27, 0]}>
			<sphereGeometry args={[0.13, 20, 16]} />
			<meshStandardMaterial color="#c8b799" roughness={1} />
		</mesh>
		{[-0.045, 0.045].map((x) => (
			<mesh key={x} position={[x, 0.3, 0.12]}>
				<torusGeometry args={[0.022, 0.006, 6, 16]} />
				<meshStandardMaterial color="#3a2a1a" roughness={0.6} />
			</mesh>
		))}
		<mesh position={[0, 0.2, 0.125]} rotation={[0, 0, 0]}>
			<boxGeometry args={[0.1, 0.006, 0.006]} />
			<meshStandardMaterial color="#3a2a1a" />
		</mesh>
	</group>
);

export const DigScene: React.FC<{
	keys: Key[];
	depth: [number, number, number, number]; // [f0, f1, d0, d1]
	hits?: number[];
	doll?: [number, number]; // rise from..to
	shovel?: boolean;
	beam?: number; // frame at which a beam of light opens over the hole
}> = ({keys, depth, hits = [], doll, shovel = true, beam}) => {
	const f = useCurrentFrame();
	const d = ip(f, [depth[0], depth[1]], [depth[2], depth[3]], ease.inOut);
	const dq = Math.round(d * 60) / 60;
	const lant = flick(f, 'lant');
	const beamP = beam !== undefined ? ip(f, [beam, beam + 40], [0, 1]) : 0;
	return (
		<Stage bg="#07090c" fog={[3.5, 13]}>
			<Rig keys={keys} hand={0.025} />
			<ambientLight intensity={0.08} color="#6b7aa0" />
			<hemisphereLight args={['#3a4a70', '#1a120c', 0.6]} />
			<directionalLight position={[-4, 6, -3]} intensity={0.55} color="#7f93c8" />
			<pointLight position={[-0.75, 0.45, -0.35]} intensity={9 * lant} distance={8} decay={1.4} color={P.tallow} />
			<mesh position={[-0.75, 0.12, -0.35]}>
				<cylinderGeometry args={[0.05, 0.06, 0.16, 10]} />
				<meshStandardMaterial color="#2b1d12" emissive={P.tallow} emissiveIntensity={1.6 * lant} />
			</mesh>
			{beamP > 0 ? (
				<>
					<spotLight position={[0, 4, 0.2]} angle={0.28} penumbra={0.8} intensity={60 * beamP} distance={10} color="#f3e2c2" target-position={[0, -0.5, 0.2]} />
					<mesh position={[0, 2, 0.2]}>
						<coneGeometry args={[0.9, 4, 32, 1, true]} />
						<meshBasicMaterial color="#f3e2c2" transparent opacity={0.05 * beamP} side={THREE.DoubleSide} depthWrite={false} />
					</mesh>
				</>
			) : null}
			<Soil depth={dq} />
			<Rocks />
			{shovel ? <Shovel hits={hits} /> : null}
			<DirtBurst hits={hits} />
			{doll ? <Doll rise={ip(f, doll, [0, 1], ease.out)} /> : null}
		</Stage>
	);
};

/* ------------------------------------------------------------------ Home hallway */

const stripeTex = (() => {
	let tex: THREE.CanvasTexture | null = null;
	return () => {
		if (tex) return tex;
		const c = document.createElement('canvas');
		c.width = 256;
		c.height = 256;
		const g = c.getContext('2d')!;
		g.fillStyle = '#3d2b26';
		g.fillRect(0, 0, 256, 256);
		for (let i = 0; i < 16; i++) {
			g.fillStyle = i % 2 ? '#352420' : '#45322b';
			g.fillRect(i * 16, 0, 8, 256);
		}
		for (let i = 0; i < 400; i++) {
			g.fillStyle = `rgba(0,0,0,${0.05 + (i % 7) * 0.01})`;
			g.fillRect((i * 37) % 256, (i * 91) % 256, 3, 3);
		}
		tex = new THREE.CanvasTexture(c);
		tex.wrapS = THREE.RepeatWrapping;
		tex.wrapT = THREE.RepeatWrapping;
		tex.repeat.set(4, 1);
		return tex;
	};
})();

const Door: React.FC<{pos: V3; rotY: number; open?: number; glow?: string; w?: number}> = ({pos, rotY, open = 0, glow, w = 0.9}) => (
	<group position={pos} rotation={[0, rotY, 0]}>
		<mesh position={[0, 1.05, -0.02]}>
			<boxGeometry args={[w + 0.12, 2.22, 0.04]} />
			<meshStandardMaterial color="#1c1310" roughness={0.9} />
		</mesh>
		{glow ? (
			<mesh position={[0, 1.02, -0.05]}>
				<planeGeometry args={[w, 2.05]} />
				<meshBasicMaterial color={glow} />
			</mesh>
		) : null}
		<group position={[-w / 2, 0, 0]} rotation={[0, -open * 1.6, 0]}>
			<mesh position={[w / 2, 1.02, 0.02]}>
				<boxGeometry args={[w, 2.04, 0.05]} />
				<meshStandardMaterial color="#4a342a" roughness={0.75} />
			</mesh>
			<mesh position={[w - 0.1, 1.0, 0.07]}>
				<sphereGeometry args={[0.035, 10, 8]} />
				<meshStandardMaterial color="#b59b5a" metalness={0.8} roughness={0.3} />
			</mesh>
		</group>
	</group>
);

export const HallScene: React.FC<{
	keys: Key[];
	crack?: number; // frame the closet outline begins to glow
	open?: [number, number];
	tv?: boolean;
	redLight?: number;
}> = ({keys, crack, open, redLight = 0}) => {
	const f = useCurrentFrame();
	const tex = stripeTex();
	const crackP = crack !== undefined ? ip(f, [crack, crack + 30], [0, 1]) : 0;
	const openP = open ? ip(f, open, [0, 1], ease.inOut) : 0;
	const bulb = flick(f, 'bulb') * 0.9;
	const red = Math.max(redLight, openP) * (0.85 + 0.15 * noise2D('rd', f * 0.2, 0));
	const L = 12;
	return (
		<Stage bg="#060404" fog={[3, 13]} fov={42}>
			<Rig keys={keys} hand={0.02} />
			<ambientLight intensity={0.05} />
			<pointLight position={[0, 2.35, -1]} intensity={6 * bulb} distance={7} color="#ffcf8a" />
			<pointLight position={[0, 2.35, -6]} intensity={4.5 * bulb} distance={7} color="#ffcf8a" />
			<hemisphereLight args={['#3a2a20', '#0a0605', 0.35]} />
			<pointLight position={[-1.0, 1.0, -3.2]} intensity={9 * red + 2.5 * crackP} distance={5} color="#ff2a1a" />
			{/* floor */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -L / 2 + 2]}>
				<planeGeometry args={[2.4, L]} />
				<meshStandardMaterial color="#2a1a12" roughness={0.6} />
			</mesh>
			{/* ceiling */}
			<mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.5, -L / 2 + 2]}>
				<planeGeometry args={[2.4, L]} />
				<meshStandardMaterial color="#120c0a" />
			</mesh>
			{/* walls */}
			{[-1.2, 1.2].map((x) => (
				<mesh key={x} position={[x, 1.25, -L / 2 + 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
					<planeGeometry args={[L, 2.5]} />
					<meshStandardMaterial map={tex} roughness={0.9} />
				</mesh>
			))}
			{/* doors on the right, mom's door at the end */}
			<Door pos={[1.18, 0, -1.5]} rotY={-Math.PI / 2} />
			<Door pos={[1.18, 0, -5.2]} rotY={-Math.PI / 2} />
			<Door pos={[0, 0, -9.9]} rotY={0} glow="#ffb35a" open={0.06} w={1.0} />
			<mesh position={[0, 0.01, -9.6]} rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[1.0, 0.5]} />
				<meshBasicMaterial color="#ffb35a" transparent opacity={0.25} />
			</mesh>
			{/* hidden closet on the left wall */}
			<group position={[-1.19, 0, -3.2]} rotation={[0, Math.PI / 2, 0]}>
				{openP > 0 ? (
					<mesh position={[0, 1.0, -0.06]}>
						<planeGeometry args={[0.86, 1.98]} />
						<meshBasicMaterial color="#5a0905" />
					</mesh>
				) : null}
				{/* crack outline */}
				{crackP > 0
					? (
							[
								[0, 2.0, 0.9, 0.025],
								[-0.44, 1.0, 0.025, 2.0],
								[0.44, 1.0, 0.025, 2.0],
							] as const
						).map(([x, y, w, h], i) => (
							<mesh key={i} position={[x, y, 0.012]}>
								<planeGeometry args={[w * (i === 0 ? crackP : 1), h * (i === 0 ? 1 : crackP)]} />
								<meshBasicMaterial color="#ff3b22" />
							</mesh>
						))
					: null}
				<group position={[-0.43, 0, 0.0]} rotation={[0, -openP * 1.7, 0]}>
					<mesh position={[0.43, 1.0, 0.0]}>
						<boxGeometry args={[0.86, 1.98, 0.02]} />
						<meshStandardMaterial map={tex} roughness={0.9} />
					</mesh>
				</group>
			</group>
		</Stage>
	);
};

/* ------------------------------------------------------------------ basement room grid */

const ROOMS: [number, number][] = [
	[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [2, 1], [-1, -1], [-2, -1], [1, -1], [0, 2], [-1, 2], [2, 0], [3, 1], [-2, 0], [0, -2], [1, -2],
];

export const BasementScene: React.FC<{keys: Key[]; secret?: [number, number]; blast?: number; red?: number}> = ({keys, secret = [-1, 1], blast, red}) => {
	const f = useCurrentFrame();
	const bp = blast !== undefined ? ip(f, [blast, blast + 6, blast + 40], [0, 1, 0.25], ease.out) : 0;
	const revealed = blast !== undefined && f >= blast;
	const redP = red !== undefined ? ip(f, [red, red + 60], [0, 1]) : 0;
	const W = 2.2;
	const H = 1.4;
	const roomList: {c: [number, number]; kind: 'n' | 's' | 'r'}[] = [
		...ROOMS.map((c) => ({c, kind: 'n' as const})),
		...(revealed ? [{c: secret, kind: 's' as const}] : []),
		...(redP > 0
			? (
					[
						[4, 1], [4, 2], [3, 2], [-3, -1], [-3, 0], [2, 2],
					] as [number, number][]
				).map((c) => ({c, kind: 'r' as const}))
			: []),
	];
	return (
		<Stage bg="#050303" fog={[10, 34]} fov={34}>
			<Rig keys={keys} hand={0.03} />
			<ambientLight intensity={0.35} />
			<hemisphereLight args={['#6a5a48', '#100a08', 0.6]} />
			<directionalLight position={[3, 8, 4]} intensity={1.4} color="#e6d2b0" />
			<pointLight position={[0, 2.5, 0]} intensity={14} distance={9} color={P.tallow} />
			<pointLight position={[secret[0] * W, 1.2, secret[1] * H]} intensity={40 * bp} distance={6} color="#ffd9a0" />
			{roomList.map(({c, kind}, i) => {
				const [cx, cz] = c;
				const isRed = kind === 'r';
				const pop = isRed ? ip(f, [(red ?? 0) + i * 4 - 60, (red ?? 0) + i * 4 - 40], [0, 1]) : 1;
				const flo = kind === 's' ? '#6b5a3a' : isRed ? '#5c0d0a' : '#3a2b22';
				return (
					<group key={i} position={[cx * W, 0, cz * H]} scale={[1, pop, 1]}>
						<mesh rotation={[-Math.PI / 2, 0, 0]}>
							<planeGeometry args={[W * 0.94, H * 0.94]} />
							<meshStandardMaterial color={flo} roughness={0.95} emissive={isRed ? '#6b0d08' : '#000'} emissiveIntensity={isRed ? 0.6 * redP : 0} />
						</mesh>
						{/* low walls */}
						{(
							[
								[0, -H * 0.47, W * 0.94, 0.06],
								[0, H * 0.47, W * 0.94, 0.06],
								[-W * 0.47, 0, 0.06, H * 0.94],
								[W * 0.47, 0, 0.06, H * 0.94],
							] as const
						).map(([x, z, w, d], k) => (
							<mesh key={k} position={[x, 0.12, z]}>
								<boxGeometry args={[w, 0.24, d]} />
								<meshStandardMaterial color={isRed ? '#2a0605' : '#1d1410'} roughness={1} />
							</mesh>
						))}
						{/* tiny pebbles to read scale */}
						{new Array(5).fill(0).map((_, k) => (
							<mesh key={'p' + k} position={[(random(`pp${i}${k}`) - 0.5) * W * 0.7, 0.03, (random(`pz${i}${k}`) - 0.5) * H * 0.6]} scale={0.04}>
								<dodecahedronGeometry args={[1, 0]} />
								<meshStandardMaterial color="#4c3b2e" flatShading />
							</mesh>
						))}
					</group>
				);
			})}
			{/* blast debris */}
			{bp > 0
				? new Array(30).fill(0).map((_, i) => {
						const t = (f - (blast ?? 0)) / 30;
						const a = random('ba' + i) * Math.PI * 2;
						const v = 0.5 + random('bv' + i);
						const x = secret[0] * W + W * 0.47 + Math.cos(a) * v * t;
						const z = secret[1] * H + Math.sin(a) * v * t;
						const y = Math.max(0.02, 0.3 + 2 * t - 4.9 * t * t);
						return (
							<mesh key={i} position={[x, y, z]} scale={0.03}>
								<boxGeometry args={[1, 1, 1]} />
								<meshStandardMaterial color="#5a4636" />
							</mesh>
						);
					})
				: null}
		</Stage>
	);
};

/* ------------------------------------------------------------------ the final arena */

export const LakeScene: React.FC<{keys: Key[]; pillars?: number[]; rise?: [number, number]}> = ({keys, pillars = [], rise}) => {
	const f = useCurrentFrame();
	const cracks = useMemo(
		() =>
			new Array(70).fill(0).map((_, i) => ({
				x: (random('cx' + i) - 0.5) * 30,
				z: -random('cz' + i) * 30 + 4,
				r: random('cr' + i) * Math.PI,
				l: 0.6 + random('cl' + i) * 2.4,
			})),
		[],
	);
	const riseP = rise ? ip(f, rise, [0, 1], ease.inOut) : 0;
	const names = 4;
	return (
		<Stage bg="#3a0d05" fog={[4, 34]} fov={40}>
			<Rig keys={keys} hand={0.04} />
			<ambientLight intensity={0.1} color="#ff8060" />
			<pointLight position={[0, 6, -14]} intensity={60 + 30 * noise2D('lk', f * 0.05, 0)} distance={40} color="#ff4a1a" />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]}>
				<planeGeometry args={[60, 60]} />
				<meshStandardMaterial color="#140806" roughness={0.6} metalness={0.2} />
			</mesh>
			{cracks.map((c, i) => (
				<mesh key={i} position={[c.x, 0.01, c.z]} rotation={[-Math.PI / 2, 0, c.r]}>
					<planeGeometry args={[c.l, 0.05]} />
					<meshBasicMaterial color={i % 3 ? '#ff5a1a' : '#ffae4a'} transparent opacity={0.55 + 0.45 * noise2D('ck' + i, f * 0.04, 0)} />
				</mesh>
			))}
			{new Array(names).fill(0).map((_, i) => {
				const p = pillars[i] !== undefined ? ip(f, [pillars[i], pillars[i] + 20], [0, 1]) : 0;
				const x = (i - 1.5) * 3.2;
				return (
					<group key={i} position={[x, 0, -9]}>
						<mesh position={[0, 6, 0]} scale={[p, 1, p]}>
							<cylinderGeometry args={[0.35, 0.6, 12, 24, 1, true]} />
							<meshBasicMaterial color={['#c8d86a', '#7fd36a', '#ff4630', '#d9d9e8'][i]} transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
						</mesh>
						<pointLight position={[0, 1.5, 0.5]} intensity={8 * p} distance={5} color={['#c8d86a', '#7fd36a', '#ff4630', '#d9d9e8'][i]} />
					</group>
				);
			})}
			{/* the beast: an abstract horned mass rising behind the pillars */}
			<group position={[0, -9 + riseP * 9.5, -20]}>
				<mesh>
					<sphereGeometry args={[4.2, 32, 24]} />
					<meshStandardMaterial color="#050101" roughness={0.9} />
				</mesh>
				{[-1, 1].map((s) => (
					<mesh key={s} position={[s * 3.2, 3.6, 0]} rotation={[0, 0, -s * 0.55]}>
						<coneGeometry args={[0.7, 5.5, 16]} />
						<meshStandardMaterial color="#070202" roughness={0.8} />
					</mesh>
				))}
				{[-1, 1].map((s) => (
					<mesh key={'e' + s} position={[s * 1.3, 1.0, 3.9]}>
						<sphereGeometry args={[0.28, 16, 12]} />
						<meshBasicMaterial color="#ffd27a" transparent opacity={riseP > 0.7 ? ip(f, [rise ? rise[1] - 10 : 0, rise ? rise[1] + 10 : 0], [0, 1]) : 0} />
					</mesh>
				))}
			</group>
			{/* embers */}
			{new Array(60).fill(0).map((_, i) => {
				const t = ((f * (0.006 + random('ev' + i) * 0.01) + random('eo' + i)) % 1) * 7;
				return (
					<mesh key={'em' + i} position={[(random('ex' + i) - 0.5) * 20 + noise3D('ew', i, f * 0.01, 0) * 0.8, t, -random('ez' + i) * 16]} scale={0.03}>
						<sphereGeometry args={[1, 6, 4]} />
						<meshBasicMaterial color="#ffa040" transparent opacity={1 - t / 7} />
					</mesh>
				);
			})}
		</Stage>
	);
};
