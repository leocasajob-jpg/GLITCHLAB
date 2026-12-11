import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useVideoConfig} from 'remotion';

export type V3 = [number, number, number];
export type CamPose = {pos: V3; look: V3; fov: number};

/** Applies a frame-driven camera pose (no useFrame: Remotion drives every frame). */
export const CamRig: React.FC<{pose: CamPose}> = ({pose}) => {
	const {camera} = useThree();
	const cam = camera as THREE.PerspectiveCamera;
	cam.position.set(...pose.pos);
	cam.fov = pose.fov;
	cam.near = 0.05;
	cam.far = 200;
	cam.updateProjectionMatrix();
	cam.lookAt(...pose.look);
	cam.updateMatrixWorld();
	return null;
};

/** Cinematic canvas: ACES tone mapping, sRGB output, fog colour = background. */
export const Stage3D: React.FC<{pose: CamPose; bg: string; fog?: [number, number]; children: React.ReactNode}> = ({pose, bg, fog, children}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			style={{backgroundColor: bg}}
			dpr={1}
			gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, outputColorSpace: THREE.SRGBColorSpace}}
			camera={{fov: pose.fov, position: pose.pos}}
		>
			<color attach="background" args={[bg]} />
			{fog ? <fog attach="fog" args={[bg, fog[0], fog[1]]} /> : null}
			<CamRig pose={pose} />
			{children}
		</ThreeCanvas>
	);
};

/** Project world points to screen pixels for a pose (used to composite 2D footage onto 3D screens). */
export const projectPoints = (pose: CamPose, pts: V3[], width: number, height: number): [number, number][] => {
	const cam = new THREE.PerspectiveCamera(pose.fov, width / height, 0.05, 200);
	cam.position.set(...pose.pos);
	cam.lookAt(...pose.look);
	cam.updateMatrixWorld();
	cam.updateProjectionMatrix();
	return pts.map((p) => {
		const v = new THREE.Vector3(...p).project(cam);
		return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height];
	});
};

/** CSS matrix3d mapping a w x h rectangle onto quad (tl, tr, br, bl). */
export const quadMatrix = (w: number, h: number, q: [number, number][]): string => {
	const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
	// Solve the homography from unit square to quad (Heckbert).
	const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
	const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
	const den = dx1 * dy2 - dx2 * dy1;
	const g = (dx3 * dy2 - dx2 * dy3) / den;
	const hh = (dx1 * dy3 - dx3 * dy1) / den;
	const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0;
	const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
	// scale from w x h to unit square
	const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
	return `matrix3d(${m.map((x) => x.toFixed(10)).join(',')})`;
};

/** Canvas-drawn texture, memoised by key. Draw function must be deterministic. */
export const useCanvasTexture = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) =>
	useMemo(() => {
		const cv = document.createElement('canvas');
		cv.width = w;
		cv.height = h;
		draw(cv.getContext('2d')!);
		const t = new THREE.CanvasTexture(cv);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		if (repeat) {
			t.wrapS = THREE.RepeatWrapping;
			t.wrapT = THREE.RepeatWrapping;
			t.repeat.set(...repeat);
		}
		return t;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [key]);

/** Soft radial blob texture (glows, contact shadows). */
export const useBlob = (key: string, color: string) =>
	useCanvasTexture(`blob-${key}`, 256, 256, (c) => {
		const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
		g.addColorStop(0, color);
		g.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 256);
	});

export const Glow: React.FC<{pos: V3; size: number; color: string; opacity?: number}> = ({pos, size, color, opacity = 1}) => {
	const tex = useBlob(color, color);
	return (
		<sprite position={pos} scale={[size, size, 1]}>
			<spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
		</sprite>
	);
};

export const ContactShadow: React.FC<{pos: V3; w: number; d: number; opacity?: number}> = ({pos, w, d, opacity = 0.7}) => {
	const tex = useBlob('shadow', 'rgba(0,0,0,1)');
	return (
		<mesh position={pos} rotation={[-Math.PI / 2, 0, 0]}>
			<planeGeometry args={[w, d]} />
			<meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
		</mesh>
	);
};

/** Mannequin fighter (deliberately generic: illustrative, never a game model). `detail` controls tessellation. */
export type Pose = {lean?: number; armL?: number; armR?: number; elbowL?: number; elbowR?: number; kneeL?: number; kneeR?: number; hipL?: number; hipR?: number; turn?: number};
export const Mannequin: React.FC<{
	pos: V3;
	color: string;
	detail?: number;
	flat?: boolean;
	wire?: boolean;
	pose?: Pose;
	scale?: number;
	emissive?: string;
}> = ({pos, color, detail = 24, flat = false, wire = false, pose = {}, scale = 1, emissive = '#000000'}) => {
	const mat = <meshStandardMaterial color={color} roughness={0.5} metalness={0.08} flatShading={flat} wireframe={wire} emissive={emissive} emissiveIntensity={0.6} />;
	const seg = Math.max(3, Math.round(detail));
	const cap = Math.max(1, Math.round(seg / 6));
	const limb = (len: number, r: number) => <capsuleGeometry args={[r, len, cap, seg]} />;
	const ball = (r: number) => <sphereGeometry args={[r, seg, Math.max(2, Math.round(seg * 0.7))]} />;
	const {lean = 0, armL = 0.9, armR = 0.7, elbowL = 1.6, elbowR = 1.7, kneeL = 0.25, kneeR = 0.25, hipL = -0.2, hipR = 0.15, turn = 0} = pose;
	const arm = (side: 1 | -1, sh: number, el: number) => (
		<group position={[0.2 * side, 0.5, 0]} rotation={[-sh, 0, 0.12 * side]}>
			<mesh>{ball(0.065)}{mat}</mesh>
			<mesh position={[0, -0.14, 0]}>{limb(0.18, 0.052)}{mat}</mesh>
			<group position={[0, -0.28, 0]} rotation={[-el, 0, 0]}>
				<mesh>{ball(0.048)}{mat}</mesh>
				<mesh position={[0, -0.12, 0]}>{limb(0.16, 0.045)}{mat}</mesh>
				<mesh position={[0, -0.25, 0]}>{ball(0.055)}{mat}</mesh>
			</group>
		</group>
	);
	return (
		<group position={pos} scale={scale} rotation={[0, turn, 0]}>
			{/* pelvis */}
			<mesh position={[0, 0.98, 0]} rotation={[0, 0, Math.PI / 2]}>{limb(0.12, 0.1)}{mat}</mesh>
			<group position={[0, 1.0, 0]} rotation={[0.08, 0, lean]}>
				<mesh position={[0, 0.27, 0]}>{limb(0.26, 0.15)}{mat}</mesh>
				<mesh position={[0, 0.58, 0]}>{limb(0.03, 0.045)}{mat}</mesh>
				<mesh position={[0, 0.72, 0.01]}>{ball(0.11)}{mat}</mesh>
				{arm(1, armR, elbowR)}
				{arm(-1, armL, elbowL)}
			</group>
			{[
				{x: 0.1, hip: hipR, knee: kneeR},
				{x: -0.1, hip: hipL, knee: kneeL},
			].map((l, i) => (
				<group key={i} position={[l.x, 0.95, 0]} rotation={[l.hip, 0, 0]}>
					<mesh position={[0, -0.22, 0]}>{limb(0.3, 0.075)}{mat}</mesh>
					<group position={[0, -0.45, 0]} rotation={[l.knee, 0, 0]}>
						<mesh>{ball(0.06)}{mat}</mesh>
						<mesh position={[0, -0.22, 0]}>{limb(0.3, 0.06)}{mat}</mesh>
						<mesh position={[0, -0.47, 0.05]}>
							<boxGeometry args={[0.09, 0.05, 0.2]} />
							{mat}
						</mesh>
					</group>
				</group>
			))}
		</group>
	);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (t: number) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};
