import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CamPose, ContactShadow, Mannequin, Pose, smooth, Stage3D, V3} from './common';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

// A front kick, as a pure function of phase p in [0,1] (illustrative motion, not game data).
const seg = (p: number, a: number, b: number) => smooth((p - a) / (b - a));
const kickPose = (p: number): Pose => {
	const k1 = seg(p, 0, 0.3), k2 = seg(p, 0.3, 0.48), k3 = seg(p, 0.5, 0.75), k4 = seg(p, 0.75, 1);
	const hip = 0.15 + (-1.2 - 0.15) * k1 + (-1.45 + 1.2) * k2 + (-1.0 + 1.45) * k3 + (0.15 + 1.0) * k4;
	const knee = 0.3 + (1.6 - 0.3) * k1 + (0.12 - 1.6) * k2 + (1.5 - 0.12) * k3 + (0.3 - 1.5) * k4;
	return {hipR: hip, kneeR: knee, hipL: 0.1, kneeL: 0.25, lean: 0, armL: 1.0, armR: 0.7 + 0.3 * k2 * (1 - k3), elbowL: 1.6, elbowR: 1.7, turn: Math.PI / 2};
};
// Forward kinematics of the right leg (matches Mannequin), then the body turn.
const footAt = (p: number, base: V3): V3 => {
	const {hipR = 0, kneeR = 0} = kickPose(p);
	const kz = -0.45 * Math.sin(hipR), ky = 0.95 - 0.45 * Math.cos(hipR);
	const fz = kz - 0.47 * Math.sin(hipR + kneeR), fy = ky - 0.47 * Math.cos(hipR + kneeR);
	// local x = +0.1 (right leg); turn PI/2 maps local z -> world x, local x -> world -z
	return [base[0] + fz, base[1] + fy, base[2] - 0.1];
};
const kneeAt = (p: number, base: V3): V3 => {
	const {hipR = 0} = kickPose(p);
	return [base[0] - 0.45 * Math.sin(hipR), base[1] + 0.95 - 0.45 * Math.cos(hipR), base[2] - 0.1];
};

const N = 96;
const KEEP = 8; // keep 1 sample in 8 (12.5%): inside the 8-15% range Harada quoted

const Dots: React.FC<{pts: V3[]; keep: number; color: string; dim: number}> = ({pts, keep, color, dim}) => {
	const geo = useMemo(() => new THREE.SphereGeometry(0.018, 10, 8), []);
	return (
		<group>
			{pts.map((q, i) => {
				const isKey = i % KEEP === 0;
				const o = isKey ? 1 : 1 - dim;
				if (o <= 0.01) return null;
				return (
					<mesh key={i} geometry={geo} position={q} scale={isKey && dim > 0 ? 1.9 : 1}>
						<meshBasicMaterial color={isKey && dim > 0 ? P.orange : color} transparent opacity={o * (keep ? 1 : 0.9)} toneMapped={false} />
					</mesh>
				);
			})}
		</group>
	);
};

export const CompressScene: React.FC<{v: string}> = ({v}) => {
	const frame = useCurrentFrame();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const base: V3 = [-0.5, 0, 0];
	const footPts = useMemo(() => new Array(N).fill(0).map((_, i) => footAt(i / N, base)), []); // eslint-disable-line react-hooks/exhaustive-deps
	const kneePts = useMemo(() => new Array(N).fill(0).map((_, i) => kneeAt(i / N, base)), []); // eslint-disable-line react-hooks/exhaustive-deps
	const squeeze = v === 'squeeze' ? smooth(interpolate(t, [0.12, 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) : 0;
	const p = (frame % 75) / 75;
	// when squeezed, the figure is driven by the kept keys only (linear in between)
	const pk = squeeze > 0.5 ? Math.floor(p * (N / KEEP)) / (N / KEEP) : p;
	const pk2 = squeeze > 0.5 ? Math.min(1, pk + KEEP / N) : p;
	const frac = squeeze > 0.5 ? (p - pk) / (KEEP / N) : 0;
	const a = kickPose(pk), b = kickPose(pk2);
	const pose: Pose = {...a, hipR: (a.hipR ?? 0) * (1 - frac) + (b.hipR ?? 0) * frac, kneeR: (a.kneeR ?? 0) * (1 - frac) + (b.kneeR ?? 0) * frac};
	const curve = useMemo(() => new THREE.CatmullRomCurve3(footPts.filter((_, i) => i % KEEP === 0).map((q) => new THREE.Vector3(...q)), true), [footPts]);
	const ang = -0.9 + t * 0.7;
	const cam: CamPose = {pos: [Math.sin(ang) * 3.6, 1.5, Math.cos(ang) * 3.6], look: [-0.1, 0.9, 0], fov: 40};
	const pct = interpolate(squeeze, [0, 1], [100, 12.5]);
	return (
		<AbsoluteFill style={{background: '#07070a'}}>
			<Stage3D pose={cam} bg="#07070a" fog={[5, 14]}>
				<ambientLight intensity={0.35} />
				<directionalLight position={[3, 5, 4]} intensity={2} color="#ffe2c4" />
				<pointLight position={[-3, 2, -2]} intensity={8} distance={8} color={P.blue} />
				<mesh rotation={[-Math.PI / 2, 0, 0]}>
					<circleGeometry args={[6, 64]} />
					<meshStandardMaterial color="#121216" roughness={0.6} />
				</mesh>
				<gridHelper args={[12, 24, '#2a2c33', '#1b1c22']} position={[0, 0.002, 0]} />
				<Mannequin pos={base} color="#c9c2b6" pose={pose} />
				<ContactShadow pos={[base[0], 0.004, base[2]]} w={1} d={0.8} />
				<Dots pts={footPts} keep={1} color={P.blue} dim={squeeze} />
				<Dots pts={kneePts} keep={1} color="#5f7fbf" dim={squeeze} />
				{squeeze > 0.3 ? (
					<mesh>
						<tubeGeometry args={[curve, 160, 0.006, 6, true]} />
						<meshBasicMaterial color={P.orange} transparent opacity={(squeeze - 0.3) / 0.7} toneMapped={false} />
					</mesh>
				) : null}
			</Stage3D>
			{/* data meter */}
			<div style={{position: 'absolute', right: 120, top: 200, width: 420}}>
				<div style={{fontFamily: P.font.mono, fontSize: 22, letterSpacing: 4, color: P.dim}}>MOTION SAMPLES KEPT</div>
				<div style={{fontFamily: P.font.display, fontSize: 120, color: squeeze > 0.5 ? P.orange : P.bone, lineHeight: 1.05}}>{Math.round(pct)}%</div>
				<div style={{height: 520, width: 90, border: `2px solid ${P.steel}`, position: 'relative', marginTop: 20}}>
					<div style={{position: 'absolute', left: 6, right: 6, bottom: 6, height: `${(pct / 100) * 504}px`, background: squeeze > 0.5 ? P.orange : P.blue}} />
					<div style={{position: 'absolute', left: 100, bottom: 6 + 0.08 * 504, height: 0.07 * 504, borderLeft: `3px solid ${P.red}`, paddingLeft: 14, width: 300, opacity: squeeze, fontFamily: P.font.mono, fontSize: 20, color: P.bone, display: 'flex', alignItems: 'center'}}>
						8–15% · HARADA&apos;S RANGE
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: 120, top: 120, fontFamily: P.font.mono, fontSize: 24, letterSpacing: 4, color: P.bone}}>
				{v === 'squeeze' ? 'KEEP THE KEY POSES · REBUILD THE REST' : 'EVERY MOVE IS STORED AS MOTION'}
			</div>
			<ReconTag text="Illustrative only · one common reduction technique, not Namco's documented method" />
		</AbsoluteFill>
	);
};
