import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {useThree} from '@react-three/fiber';
import {BoxGeometry} from 'three';
import {RetroGrid, theme, ThreeStage} from '../../../glitchlab';
import {ChapterTag, CutFlash, DC, ez, Kicker, Particles, Photo, Typed, Win} from '../parts';
import {sceneStart} from '../timing';

const S = sceneStart(3); // 932
const L = (abs: number) => abs - S;

/** 0:31.6–0:40.2 · Chapter 3: under the hood → living cities → cel-shading. */
export const Power: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void, overflow: 'hidden'}}>
		<Win from={0} to={L(1068)}>
			<Board />
		</Win>
		<Win from={L(1068)} to={L(1136)}>
			<City />
		</Win>
		<Win from={L(1136)} to={300}>
			<Cel />
		</Win>
		<ChapterTag index="03" title="Arcade power at home" start={L(950)} end={L(1062)} />
		<CutFlash at={L(1068)} seed="p1" />
		<CutFlash at={L(1136)} seed="p2" />
	</AbsoluteFill>
);

const SPECS = [
	{k: 'CPU', v: 'HITACHI SH-4 · 200 MHZ', at: L(972)},
	{k: 'GPU', v: 'NEC POWERVR2', at: L(993)},
	{k: 'RAM', v: '16 MB MAIN · 8 MB VIDEO', at: L(1014)},
	{k: 'MEDIA', v: 'GD-ROM · ~1 GB DISCS', at: L(1035)},
];

const Board: React.FC = () => {
	const f = useCurrentFrame();
	const tiltY = ez(f, [0, 136], [-10, -250], theme.ease.inOut); // camera tilts down the board
	const scan = ez(f, [16, 96], [0, 100], theme.ease.inOut);
	const W = 1000;
	const layer = (blue: boolean): React.CSSProperties => ({
		position: 'absolute',
		left: 0,
		top: 0,
		width: W,
		filter: blue ? 'invert(1) hue-rotate(180deg) saturate(2.2) contrast(1.3) brightness(.9)' : 'brightness(.95)',
	});
	return (
		<AbsoluteFill style={{background: theme.color.void}}>
			<div style={{position: 'absolute', left: 840, top: 0, width: W, height: 1080, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 0, top: tiltY, width: W, height: 1125, transformOrigin: '50% 0', scale: ez(f, [0, 136], [1.05, 1.2])}}>
					<Photo src="motherboard.jpg" shadow={false} style={layer(false)} />
					<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - scan}% 0 0)`}}>
						<Photo src="motherboard.jpg" shadow={false} style={layer(true)} />
					</div>
				</div>
				<div style={{position: 'absolute', top: 0, bottom: 0, left: `${scan}%`, width: 4, background: theme.color.cyan, boxShadow: `0 0 40px 10px ${theme.color.cyan}`, opacity: scan > 0 && scan < 100 ? 1 : 0}} />
				<AbsoluteFill style={{background: `linear-gradient(90deg, ${theme.color.void} 0%, transparent 25%)`}} />
			</div>
			<div style={{position: 'absolute', left: 110, top: 300, width: 760}}>
				{SPECS.map((s) => (
					<div key={s.k} style={{display: 'flex', alignItems: 'baseline', gap: 26, borderBottom: '1px solid rgba(255,255,255,.18)', padding: '16px 0', opacity: ez(f, [s.at - 2, s.at + 6], [0, 1]), translate: `${ez(f, [s.at - 2, s.at + 10], [-40, 0])}px 0`}}>
						<div style={{fontFamily: theme.font.mono, fontSize: 22, letterSpacing: '0.25em', color: DC.orange, width: 100}}>{s.k}</div>
						<Typed text={s.v} start={s.at} cps={55} cursor={false} style={{fontSize: 36, color: theme.color.ink, fontWeight: 700}} />
					</div>
				))}
				<div style={{marginTop: 40, opacity: ez(f, [L(1045), L(1055)], [0, 1])}}>
					<Kicker text="SAME DNA AS SEGA'S NAOMI ARCADE BOARD" color={theme.color.amber} />
				</div>
			</div>
		</AbsoluteFill>
	);
};

/** Frame-driven camera rig for the city flythrough. */
const CamRig: React.FC<{f: number}> = ({f}) => {
	const camera = useThree((s) => s.camera);
	camera.position.set(Math.sin(f * 0.02) * 0.6, 1.4 + f * 0.004, 6 - f * 0.12);
	camera.lookAt(0, 1.6, -20 - f * 0.12);
	return null;
};

const Buildings: React.FC = () => {
	const blocks = useMemo(
		() =>
			new Array(48).fill(0).map((_, i) => {
				const side = i % 2 ? 1 : -1;
				const h = 1.2 + random(`bh${i}`) * 5;
				const w = 1.4 + random(`bw${i}`) * 0.8;
				return {x: side * (2.6 + random(`bx${i}`) * 1.6), z: -Math.floor(i / 2) * 2.4, h, w, geo: new BoxGeometry(w, h, 1.8)};
			}),
		[],
	);
	return (
		<>
			{blocks.map((b, i) => (
				<group key={i} position={[b.x, b.h / 2 - 1, b.z]}>
					<mesh>
						<primitive object={b.geo} attach="geometry" />
						<meshStandardMaterial color="#141826" emissive={i % 5 === 0 ? DC.orange : '#0a1530'} emissiveIntensity={i % 5 === 0 ? 0.35 : 0.5} />
					</mesh>
					<lineSegments>
						<edgesGeometry args={[b.geo]} />
						<lineBasicMaterial color={i % 3 ? theme.color.cyan : DC.orange} />
					</lineSegments>
				</group>
			))}
		</>
	);
};

const City: React.FC = () => {
	const f = useCurrentFrame() - L(1068);
	const dusk = ez(f, [0, 68], [0, 1]);
	return (
		<AbsoluteFill>
			<ThreeStage background={dusk < 0.5 ? '#1a0f1f' : '#070a16'} fog={[4, 34]} fov={55}>
				<CamRig f={f} />
				<RetroGrid color={DC.orange} speed={0} size={120} />
				<Buildings />
			</ThreeStage>
			<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(255,106,26,${0.28 * (1 - dusk)}) 0%, transparent 45%)`}} />
			<div style={{position: 'absolute', left: 110, bottom: 140}}>
				<Kicker text="SHENMUE · 1999" color={DC.orange} style={{opacity: ez(f, [4, 14], [0, 1])}} />
				<div style={{fontFamily: theme.font.display, fontSize: 130, color: theme.color.ink, lineHeight: 1, marginTop: 10, clipPath: `inset(0 ${ez(f, [4, 22], [100, 0], theme.ease.snap)}% 0 0)`}}>LIVING CITIES</div>
				<Typed text="DAY / NIGHT CYCLE · WEATHER · NPC DAILY ROUTINES" start={18} cps={55} cursor={false} style={{fontSize: 26, color: theme.color.inkDim, letterSpacing: '0.12em'}} />
			</div>
		</AbsoluteFill>
	);
};

/** Comic-book composition explaining cel-shading: smooth vs banded light. */
const Cel: React.FC = () => {
	const f = useCurrentFrame() - L(1136);
	const pop = (d: number) => ez(f, [d, d + 10], [0, 1], theme.ease.snap);
	const light = 30 + Math.sin(f * 0.08) * 18;
	return (
		<AbsoluteFill style={{background: theme.color.acid, overflow: 'hidden'}}>
			<AbsoluteFill style={{backgroundImage: 'radial-gradient(#0008 3px, transparent 3.5px)', backgroundSize: '22px 22px', opacity: 0.35}} />
			<div style={{position: 'absolute', left: -200, top: 700, width: 2400, height: 700, background: DC.blue, rotate: '-9deg', border: '10px solid #000', translate: `${(1 - pop(0)) * -600}px 0`}} />
			<AbsoluteFill style={{backgroundImage: 'repeating-conic-gradient(from 0deg at 72% 40%, rgba(255,255,255,.35) 0deg 4deg, transparent 4deg 14deg)', rotate: `${f * 0.3}deg`, scale: '2', opacity: 0.6}} />
			{/* smooth vs cel spheres */}
			{[0, 1].map((k) => (
				<div key={k} style={{position: 'absolute', left: 1080 + k * 400, top: 260, scale: pop(6 + k * 8), textAlign: 'center'}}>
					<div
						style={{
							width: 300,
							height: 300,
							borderRadius: '50%',
							border: k ? '10px solid #000' : '0',
							background: k
								? `radial-gradient(circle at ${light}% 30%, #fff 0 12%, ${DC.orange} 12% 48%, #B3360A 48% 100%)`
								: `radial-gradient(circle at ${light}% 30%, #fff 0%, ${DC.orange} 30%, #5A1400 100%)`,
							boxShadow: k ? '14px 14px 0 #000' : '0 20px 40px rgba(0,0,0,.35)',
						}}
					/>
					<div style={{fontFamily: theme.font.mono, fontWeight: 700, fontSize: 30, color: '#000', marginTop: 24, letterSpacing: '0.2em'}}>{k ? 'CEL' : 'SMOOTH'}</div>
				</div>
			))}
			<div style={{position: 'absolute', left: 110, top: 130, rotate: '-4deg'}}>
				<div style={{fontFamily: theme.font.mono, fontWeight: 700, fontSize: 30, color: '#000', letterSpacing: '0.2em', background: '#fff', padding: '6px 16px', display: 'inline-block', border: '5px solid #000', scale: pop(0)}}>
					JET SET RADIO · 2000
				</div>
				<div style={{fontFamily: theme.font.display, fontSize: 200, lineHeight: 0.88, color: '#fff', WebkitTextStroke: '8px #000', textShadow: '12px 12px 0 #000', marginTop: 24, scale: pop(4), transformOrigin: 'left'}}>
					CEL-
					<br />
					SHADING
				</div>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 40, color: '#000', marginTop: 28, opacity: pop(18)}}>3D GAMES THAT LOOK HAND-DRAWN</div>
			</div>
			<Particles count={12} seed="cel" depth={1} color="#000" speed={2} />
		</AbsoluteFill>
	);
};
