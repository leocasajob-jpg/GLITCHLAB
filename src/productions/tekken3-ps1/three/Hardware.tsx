import React from 'react';
import {RoundedBox} from '@react-three/drei';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CamPose, ContactShadow, Glow, lerp3, projectPoints, smooth, Stage3D, useCanvasTexture, V3} from './common';
import {PS1Model} from './LivingRoom';
import {ReconTag} from '../Graphics';
import {P} from '../palette';
import {useShotDuration} from '../shot';

// Namco System 12: no licensed photo was available, so the board is shown as a labelled SCHEMATIC.
const CHIPS: {label: string; sub: string; x: number; z: number; w: number; d: number; c: string}[] = [
	{label: 'CPU', sub: 'R3000A family · 48 MHz', x: -0.18, z: -0.05, w: 0.22, d: 0.22, c: '#1a1a1d'},
	{label: 'GPU', sub: 'graphics', x: 0.14, z: -0.08, w: 0.2, d: 0.2, c: '#1a1a1d'},
	{label: 'VRAM', sub: '2 MB', x: 0.14, z: 0.16, w: 0.2, d: 0.08, c: '#202024'},
	{label: 'SOUND', sub: 'Namco C352', x: -0.2, z: 0.2, w: 0.14, d: 0.12, c: '#202024'},
	{label: 'ROM', sub: 'game data on chips', x: 0.42, z: 0.05, w: 0.1, d: 0.34, c: '#2a2a2f'},
];
const BOARD: V3 = [-0.75, 0.22, 0];

const Board: React.FC = () => {
	const pcb = useCanvasTexture('pcb', 512, 384, (c) => {
		c.fillStyle = '#0f3b2a';
		c.fillRect(0, 0, 512, 384);
		c.strokeStyle = 'rgba(190,160,80,0.45)';
		c.lineWidth = 2;
		for (let i = 0; i < 70; i++) {
			const y = 10 + ((i * 37) % 360), x = (i * 53) % 480;
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(x + 40 + (i % 5) * 12, y);
			c.lineTo(x + 52 + (i % 5) * 12, y + 12);
			c.stroke();
		}
	});
	return (
		<group position={BOARD} rotation={[0.0, 0.18, 0]}>
			<mesh rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[1.2, 0.85]} />
				<meshStandardMaterial map={pcb} roughness={0.5} metalness={0.2} />
			</mesh>
			{CHIPS.map((ch) => (
				<RoundedBox key={ch.label} args={[ch.w, 0.025, ch.d]} radius={0.004} position={[ch.x, 0.0125, ch.z]}>
					<meshStandardMaterial color={ch.c} roughness={0.35} metalness={0.2} />
				</RoundedBox>
			))}
		</group>
	);
};

export const HardwareScene: React.FC<{v: string}> = ({v}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const t = frame / durationInFrames;
	const e = smooth(t);
	const pose: CamPose =
		v === 'face'
			? {pos: lerp3([0, 1.05, 2.15], [0.06, 0.95, 1.95], e), look: [0, 0.3, 0], fov: 40}
			: {pos: lerp3([-1.0, 0.85, 1.2], [0.25, 1.05, 2.1], e), look: lerp3([-0.75, 0.25, 0], [0.0, 0.3, 0], e), fov: 40};
	const anchors: V3[] = CHIPS.map((ch) => {
		const r = 0.18;
		const x = ch.x * Math.cos(r) + ch.z * Math.sin(r), z = -ch.x * Math.sin(r) + ch.z * Math.cos(r);
		return [BOARD[0] + x, BOARD[1] + 0.03, BOARD[2] + z];
	});
	const ps1: V3 = [0.75, 0.22, 0.05];
	const pts = projectPoints(pose, [...anchors, [BOARD[0], BOARD[1] + 0.32, BOARD[2] - 0.2], [ps1[0], ps1[1] + 0.32, ps1[2] - 0.1], [ps1[0], ps1[1] + 0.12, ps1[2]]], width, height);
	const lab = (i: number) => interpolate(frame, [12 + i * 6, 28 + i * 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const famLine = v === 'face' ? interpolate(t, [0.3, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
	return (
		<AbsoluteFill style={{background: '#060608'}}>
			<Stage3D pose={pose} bg="#060608" fog={[3, 9]}>
				<ambientLight intensity={0.3} />
				<directionalLight position={[1, 4, 3]} intensity={3} color="#fff0dc" />
				<spotLight position={[0, 3, 1.5]} angle={0.7} penumbra={0.9} intensity={20} distance={6} color="#ffffff" />
				<pointLight position={[-1.6, 1.2, 0.6]} intensity={5} distance={4} color={P.orange} />
				<pointLight position={[1.6, 1.2, 0.6]} intensity={5} distance={4} color={P.blue} />
				{/* plinths */}
				{[-0.75, 0.75].map((x) => (
					<RoundedBox key={x} args={[1.4, 0.22, 1.05]} radius={0.02} position={[x, 0.11, 0]}>
						<meshStandardMaterial color="#141418" roughness={0.6} />
					</RoundedBox>
				))}
				<mesh rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[12, 12]} />
					<meshStandardMaterial color="#0b0b0e" roughness={0.7} />
				</mesh>
				<Board />
				<PS1Model pos={ps1} rot={-0.25} />
				<ContactShadow pos={[ps1[0], 0.222, ps1[2]]} w={0.5} d={0.4} opacity={0.8} />
				<Glow pos={[-0.75, 0.8, -0.6]} size={2.5} color={P.orange} opacity={0.12} />
				<Glow pos={[0.75, 0.8, -0.6]} size={2.5} color={P.blue} opacity={0.12} />
			</Stage3D>
			{CHIPS.map((ch, i) => (
				<div key={ch.label} style={{position: 'absolute', left: pts[i][0], top: pts[i][1], transform: 'translate(-50%, -140%)', opacity: lab(i), fontFamily: P.font.mono, textAlign: 'center', color: P.bone, fontSize: 19, letterSpacing: 2, textShadow: '0 2px 10px #000', whiteSpace: 'nowrap'}}>
					<div style={{color: P.orange, fontSize: 24}}>{ch.label}</div>
					<div style={{fontSize: 16, color: P.bone}}>{ch.sub}</div>
				</div>
			))}
			<div style={{position: 'absolute', left: pts[5][0], top: pts[5][1], transform: 'translate(-50%, -100%)', fontFamily: P.font.display, fontSize: 46, color: P.bone, whiteSpace: 'nowrap', textAlign: 'center'}}>
				NAMCO SYSTEM 12
				<div style={{fontFamily: P.font.mono, fontSize: 16, color: P.orange, letterSpacing: 3}}>ARCADE · SCHEMATIC, NOT TO SCALE</div>
			</div>
			<div style={{position: 'absolute', left: pts[6][0], top: pts[6][1], transform: 'translate(-50%, -100%)', fontFamily: P.font.display, fontSize: 46, color: P.bone, whiteSpace: 'nowrap', textAlign: 'center'}}>
				PLAYSTATION
				<div style={{fontFamily: P.font.mono, fontSize: 16, color: P.blue, letterSpacing: 3}}>R3000A · 33.87 MHz · 2 MB RAM · 1 MB VRAM</div>
			</div>
			{famLine > 0 ? (
				<svg style={{position: 'absolute', inset: 0}} width={width} height={height}>
					<line x1={pts[0][0]} y1={pts[0][1]} x2={pts[0][0] + (pts[7][0] - pts[0][0]) * famLine} y2={pts[0][1] + (pts[7][1] - pts[0][1]) * famLine} stroke={P.red} strokeWidth={3} strokeDasharray="10 8" />
					<text x={(pts[0][0] + pts[7][0]) / 2} y={Math.min(pts[5][1], pts[6][1]) + 70} fill={P.bone} opacity={famLine} fontFamily={P.font.mono} fontSize={22} letterSpacing={4} textAnchor="middle">
						SAME CPU FAMILY · DIFFERENT BUDGET
					</text>
				</svg>
			) : null}
			<ReconTag text="PS1: 3D reconstruction · System 12: schematic (no licensed board photo available)" />
		</AbsoluteFill>
	);
};
