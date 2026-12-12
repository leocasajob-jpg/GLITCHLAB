import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CamPose, ContactShadow, Mannequin, Stage3D} from './common';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

const GUARD = {lean: 0.03, armL: 1.0, armR: 0.8, elbowL: 1.5, elbowR: 1.8, hipL: -0.3, hipR: 0.25, kneeL: 0.3, kneeR: 0.35};

/** Same figure at two tessellation levels: what "fewer polygons" means (illustrative, not game models). */
export const ModelsScene: React.FC = () => {
	const frame = useCurrentFrame();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const spin = frame * 0.012;
	const wire = interpolate(t, [0.35, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cam: CamPose = {pos: [0, 1.25, 4.6 - t * 0.5], look: [0, 1.0, 0], fov: 38};
	return (
		<AbsoluteFill style={{background: '#07070a'}}>
			<Stage3D pose={cam} bg="#07070a" fog={[6, 14]}>
				<ambientLight intensity={0.35} />
				<directionalLight position={[2, 4, 3]} intensity={3.0} color="#ffe6cc" />
				<spotLight position={[0, 5, 2.5]} angle={0.5} penumbra={0.8} intensity={30} distance={12} color="#fff4e8" />
				<pointLight position={[-3, 2, -1]} intensity={16} distance={9} color={P.blue} />
				<pointLight position={[3, 1.5, -1]} intensity={14} distance={9} color={P.red} />
				{/* studio cyclorama: soft floor-to-wall sweep */}
				<mesh rotation={[-Math.PI / 2, 0, 0]}>
					<circleGeometry args={[8, 64]} />
					<meshStandardMaterial color="#1d1e24" roughness={0.6} />
				</mesh>
				<mesh position={[0, 3, -4.5]}>
					<planeGeometry args={[20, 8]} />
					<meshStandardMaterial color="#15161b" roughness={0.9} />
				</mesh>
				{[
					{x: -0.95, detail: 40, flat: false},
					{x: 0.95, detail: 4, flat: true},
				].map((m) => (
					<group key={m.x}>
						<mesh position={[m.x, 0.03, 0]}>
							<cylinderGeometry args={[0.6, 0.62, 0.06, 64]} />
							<meshStandardMaterial color="#1c1d22" roughness={0.4} metalness={0.3} />
						</mesh>
						<Mannequin pos={[m.x, 0.06, 0]} color="#cfc8bc" detail={m.detail} flat={m.flat} pose={{...GUARD, turn: spin}} />
						{wire > 0 ? <Mannequin pos={[m.x, 0.06, 0]} scale={1.004} color={P.orange} detail={m.detail} wire pose={{...GUARD, turn: spin}} emissive={P.orange} /> : null}
						<ContactShadow pos={[m.x, 0.065, 0]} w={1} d={0.8} />
					</group>
				))}
			</Stage3D>
			{[
				{x: '18%', t: 'MORE POLYGONS', s: 'smooth, heavy'},
				{x: '62%', t: 'FEWER POLYGONS', s: 'faceted, light'},
			].map((l) => (
				<div key={l.t} style={{position: 'absolute', left: l.x, top: '82%', fontFamily: P.font.mono, color: P.bone, fontSize: 36, fontWeight: 600, letterSpacing: 4}}>
					{l.t}
					<div style={{fontSize: 32, color: P.dim, letterSpacing: 2, marginTop: 8}}>{l.s}</div>
				</div>
			))}
			<div style={{position: 'absolute', opacity: wire, left: 120, top: 110, fontFamily: P.font.mono, fontSize: 32, fontWeight: 600, letterSpacing: 3, color: P.orange}}>■ WIREFRAME: EVERY FACE COSTS DRAWING TIME</div>
			<ReconTag text="Illustrative · generic figures, not Tekken 3 models" />
		</AbsoluteFill>
	);
};
