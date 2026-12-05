import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Img, interpolate, random, useCurrentFrame} from 'remotion';
import {CameraShake, DataCallout, ThreeStage} from '../../glitchlab';
import {C, clamp, Cutout, Dust, E, F, img, Kicker, MaskLines, prog, SliceGlitch, Skyline, StageBg, Tag} from './kit';

/* 05 — PHANTASY STAR ONLINE: dot globe with live links between regions */
const R = 2;
const ll = (lat: number, lon: number, r = R) => {
	const phi = ((90 - lat) * Math.PI) / 180;
	const th = ((lon + 180) * Math.PI) / 180;
	return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};
const CITIES: [number, number][] = [
	[35.7, 139.7], // Tokyo
	[34.0, -118.2], // Los Angeles
	[40.7, -74.0], // New York
	[51.5, -0.1], // London
	[50.1, 8.7], // Frankfurt
	[40.4, -3.7], // Madrid
	[48.9, 2.35], // Paris
];
const LINKS: [number, number, number][] = [
	// a, b, start frame
	[0, 1, 30],
	[1, 2, 50],
	[2, 3, 62],
	[3, 4, 74],
	[0, 6, 88],
	[5, 2, 100],
];

const Globe: React.FC = () => {
	const f = useCurrentFrame();
	const dots = useMemo(() => {
		const n = 1600;
		const pos = new Float32Array(n * 3);
		for (let i = 0; i < n; i++) {
			const y = 1 - (i / (n - 1)) * 2;
			const r = Math.sqrt(1 - y * y);
			const th = i * 2.39996;
			pos.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		return g;
	}, []);
	const arcs = useMemo(
		() =>
			LINKS.map(([a, b]) => {
				const va = ll(...CITIES[a]);
				const vb = ll(...CITIES[b]);
				const mid = va.clone().add(vb).multiplyScalar(0.5).normalize().multiplyScalar(R * 1.45);
				const curve = new THREE.QuadraticBezierCurve3(va, mid, vb);
				const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(80));
				const line = new THREE.Line(geo, new THREE.LineBasicMaterial({color: C.orange, transparent: true, opacity: 0.95}));
				return {curve, line, geo};
			}),
		[],
	);
	return (
		<group rotation={[0.35, -2.2 + f * 0.0065, 0]}>
			<mesh>
				<sphereGeometry args={[R * 0.985, 48, 48]} />
				<meshStandardMaterial color="#071624" roughness={0.9} />
			</mesh>
			<points geometry={dots}>
				<pointsMaterial color={C.cyan} size={0.035} transparent opacity={0.65} />
			</points>
			{CITIES.map((c, i) => (
				<mesh key={i} position={ll(c[0], c[1], R * 1.01)}>
					<sphereGeometry args={[0.045 + 0.02 * Math.sin(f * 0.2 + i), 12, 12]} />
					<meshBasicMaterial color={C.orange} />
				</mesh>
			))}
			{arcs.map(({line, geo, curve}, i) => {
				const p = interpolate(f, [LINKS[i][2], LINKS[i][2] + 22], [0, 1], clamp);
				geo.setDrawRange(0, Math.floor(p * 81));
				const t = ((f - LINKS[i][2]) / 30) % 1;
				return (
					<group key={i}>
						<primitive object={line} />
						{p >= 1 ? (
							<mesh position={curve.getPoint(t)}>
								<sphereGeometry args={[0.04, 10, 10]} />
								<meshBasicMaterial color="#FFFFFF" />
							</mesh>
						) : null}
					</group>
				);
			})}
		</group>
	);
};

const Bubble: React.FC<{at: number; x: number; y: number; text: string}> = ({at, x, y, text}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + 12, E.out);
	if (f < at) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `scale(${0.6 + p * 0.4}) translateY(${(1 - p) * 20}px)`,
				opacity: p,
				fontFamily: F.sans,
				fontWeight: 700,
				fontSize: 34,
				color: C.void,
				background: C.ink,
				padding: '10px 22px',
				borderRadius: 30,
				boxShadow: `0 0 30px ${C.cyan}66`,
			}}
		>
			{text}
		</div>
	);
};

export const PSO: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#02060B'}}>
			<AbsoluteFill style={{transform: `translateX(${260 - prog(f, 0, 60) * 40}px) scale(${1.05 + f * 0.0012})`}}>
				<ThreeStage cameraPosition={[0, 0.3, 7.2]} fov={38} background="#02060B" fog={false}>
					<Globe />
				</ThreeStage>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(circle at 63% 50%, transparent 30%, rgba(2,6,11,0.85) 62%)'}} />
			<MaskLines lines={['Phantasy Star', 'Online']} at={4} size={128} accent={1} style={{left: 110, top: 260}} />
			<Tag text="SONIC TEAM · DREAMCAST · 2000" at={22} x={116} y={545} size={26} color={C.inkDim} box={false} />
			<Tag text="JP  ·  NA  ·  EU — ONE WORLD" at={56} x={116} y={610} size={28} color={C.cyan} />
			<Tag text="4-PLAYER ONLINE PARTIES" at={70} x={116} y={672} size={28} />
			<Tag text="WORD SELECT: AUTO-TRANSLATED CHAT" at={96} x={116} y={734} size={28} color={C.orange} />
			<Bubble at={100} x={1180} y={250} text="Hello!" />
			<Bubble at={108} x={1520} y={380} text="Bonjour !" />
			<Bubble at={116} x={1260} y={760} text="¡Hola!" />
			<Bubble at={124} x={1560} y={640} text="Hallo!" />
			<Kicker index="04" title="ONLINE, IN 2000" />
		</AbsoluteFill>
	);
};

/* 06 — SHENMUE: a living town — weather, routines, time */
export const Town: React.FC = () => {
	const f = useCurrentFrame();
	const night = interpolate(f, [0, 130], [0, 1], clamp);
	const rain = prog(f, 50, 70);
	const sky = `linear-gradient(to bottom, ${mix('#F7A35C', '#0A1030', night)}, ${mix('#FFD9A0', '#2A1748', night)} 70%)`;
	const pan = f * 0.9;
	return (
		<AbsoluteFill style={{background: sky}}>
			{/* sun sets, stars appear */}
			<div style={{position: 'absolute', left: 1300, top: 220 + night * 520, width: 200, height: 200, borderRadius: '50%', background: '#FFE2B0', boxShadow: '0 0 120px 40px rgba(255,170,90,0.6)', opacity: 1 - night}} />
			{new Array(70).fill(0).map((_, i) => (
				<div key={i} style={{position: 'absolute', left: random(`s${i}`) * 1920, top: random(`t${i}`) * 500, width: 3, height: 3, background: '#fff', opacity: night * (0.3 + random(`o${i}`) * 0.7) * (1 - rain * 0.7)}} />
			))}
			<AbsoluteFill style={{transform: `translateX(${-pan * 0.25}px)`, top: 330, height: 'auto', filter: `brightness(${1 - night * 0.3})`}}>
				<Skyline seed="far" height={520} color={mix('#7A5A6A', '#141632', night)} lights={night * 0.6} count={26} />
			</AbsoluteFill>
			<AbsoluteFill style={{transform: `translateX(${-pan * 0.6}px)`, top: 470, height: 'auto'}}>
				<Skyline seed="near" height={600} color={mix('#3B2A33', '#090A16', night)} lights={night} count={22} />
			</AbsoluteFill>
			{/* street with walkers following routines */}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: mix('#2A2026', '#05050A', night)}} />
			{new Array(9).fill(0).map((_, i) => {
				const dir = random(`d${i}`) > 0.5 ? 1 : -1;
				const x = ((random(`x${i}`) * 2100 + dir * f * (2 + random(`v${i}`) * 2) - pan) % 2100 + 2100) % 2100 - 90;
				const bob = Math.abs(Math.sin(f * 0.35 + i)) * 4;
				return <div key={i} style={{position: 'absolute', left: x, bottom: 70 + bob, width: 22, height: 64, borderRadius: '11px 11px 4px 4px', background: '#000', opacity: 0.85}} />;
			})}
			{/* rain */}
			<AbsoluteFill style={{opacity: rain * 0.7}}>
				{new Array(120).fill(0).map((_, i) => {
					const x = random(`rx${i}`) * 2000;
					const y = ((random(`ry${i}`) * 1200 + f * (38 + random(`rv${i}`) * 14)) % 1200) - 100;
					return <div key={i} style={{position: 'absolute', left: x - y * 0.15, top: y, width: 2, height: 46, background: 'rgba(200,220,255,0.55)', transform: 'rotate(9deg)'}} />;
				})}
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(5,5,10,0.85), transparent 55%)'}} />
			{/* clock that never stops */}
			<svg width={260} height={260} style={{position: 'absolute', right: 110, top: 110}}>
				<circle cx={130} cy={130} r={118} fill="rgba(7,7,10,0.6)" stroke={C.ink} strokeWidth={4} />
				{new Array(12).fill(0).map((_, i) => (
					<line key={i} x1={130} y1={22} x2={130} y2={38} stroke={C.ink} strokeWidth={4} transform={`rotate(${i * 30} 130 130)`} />
				))}
				<line x1={130} y1={130} x2={130} y2={70} stroke={C.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${150 + f * 1.2} 130 130)`} />
				<line x1={130} y1={130} x2={130} y2={40} stroke={C.orange} strokeWidth={5} strokeLinecap="round" transform={`rotate(${f * 14} 130 130)`} />
				<circle cx={130} cy={130} r={9} fill={C.orange} />
			</svg>
			<MaskLines lines={['Shenmue']} at={4} size={160} style={{left: 110, top: 300}} />
			<Tag text="SEGA AM2 · DREAMCAST · 1999" at={18} x={116} y={480} size={26} color={C.inkDim} box={false} />
			<Tag text="LIVE WEATHER" at={52} x={116} y={560} size={30} color={C.cyan} />
			<Tag text="NPCs WITH DAILY ROUTINES" at={70} x={116} y={622} size={30} />
			<Tag text="REAL-TIME DAY / NIGHT CLOCK" at={86} x={116} y={684} size={30} color={C.orange} />
			<Kicker index="05" title="A LIVING WORLD" />
		</AbsoluteFill>
	);
};

const mix = (a: string, b: string, t: number) => {
	const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
	const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
	return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};

/* 07 — THE FALL: "But PlayStation 2 hype, piracy, and mounting losses caught up. By 2001, production ended." */
const Stamp: React.FC<{at: number; text: string; x: number; y: number; rot: number}> = ({at, text, x, y, rot}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const p = prog(f, at, at + 7, E.snap);
	const fade = interpolate(f, [146, 156], [1, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `rotate(${rot}deg) scale(${2.2 - p * 1.2})`,
				opacity: p * fade,
				border: `8px solid ${C.signal}`,
				padding: '6px 30px',
				fontFamily: F.display,
				fontSize: 110,
				color: C.signal,
				letterSpacing: '0.04em',
				background: 'rgba(7,7,10,0.5)',
				mixBlendMode: 'screen',
			}}
		>
			{text}
		</div>
	);
};

export const Fall: React.FC = () => {
	const f = useCurrentFrame();
	const hits = [43, 69, 95];
	const last = [...hits].reverse().find((h) => f >= h) ?? -100;
	const health = interpolate(f, [0, 43, 50, 69, 76, 95, 102, 150], [1, 1, 0.66, 0.66, 0.36, 0.36, 0.12, 0.02], clamp);
	const end = prog(f, 151, 170);
	const off = interpolate(f, [204, 212, 220], [0, 1, 2], clamp);
	const scaleY = off < 1 ? 1 - off * 0.995 : 0.005;
	const scaleX = off < 1 ? 1 : 2 - off;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${scaleX}, ${scaleY})`, background: off > 0.6 ? '#fff' : 'transparent'}}>
				<CameraShake intensity={2} impactAt={last} impactDecay={14}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #2A0710 0%, #07070A 65%)'}} />
					<SliceGlitch amount={interpolate(f, [0, 6, 14], [0.8, 0.3, 0], clamp) + (f - last < 4 ? 0.4 : 0)} seed="fall">
						<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `scale(${1.1 - f * 0.0012}) translateY(${f * 0.2}px)`}}>
							<Cutout name="console" width={980} style={{position: 'relative', filter: `grayscale(1) brightness(${0.75 - end * 0.35}) contrast(1.2) drop-shadow(0 40px 60px #000)`}} />
						</AbsoluteFill>
					</SliceGlitch>
					<Stamp at={43} text="PS2 HYPE" x={150} y={190} rot={-8} />
					<Stamp at={69} text="PIRACY" x={1240} y={300} rot={6} />
					<Stamp at={95} text="MOUNTING LOSSES" x={420} y={700} rot={-3} />
					{/* momentum bar */}
					<div style={{position: 'absolute', left: 560, right: 560, top: 96, opacity: 1 - end}}>
						<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.3em', color: C.inkDim, marginBottom: 10}}>SEGA HARDWARE · MOMENTUM</div>
						<div style={{height: 22, border: `2px solid ${C.ink}55`, padding: 3}}>
							<div style={{height: '100%', width: `${health * 100}%`, background: health > 0.4 ? C.orange : C.signal, boxShadow: `0 0 20px ${C.signal}`}} />
						</div>
					</div>
					{f >= 151 ? (
						<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(0,0,0,${end * 0.6})`}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 80, opacity: end}}>
								<div>
									<div style={{fontFamily: F.display, fontSize: 260, color: C.ink, lineHeight: 0.9}}>2001</div>
									<div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: '0.3em', color: C.signal}}>PRODUCTION ENDS</div>
								</div>
								<div style={{width: 3, height: 260, background: C.ink, opacity: 0.4}} />
								<DataCallout value={9.13} decimals={2} suffix="M" label="consoles sold worldwide" duration={30} color={C.orange} />
							</div>
						</AbsoluteFill>
					) : null}
				</CameraShake>
			</AbsoluteFill>
			<Kicker index="06" title="GAME OVER" />
		</AbsoluteFill>
	);
};

/* 08 — LEGACY: "Online play. Second screens. Living worlds. The industry spent a decade catching up." */
const Panel: React.FC<{i: number; at: number; title: string; children: React.ReactNode}> = ({i, at, title, children}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + 16, E.snap);
	const shrink = prog(f, 108, 132, E.inOut);
	const w = 560;
	const x = 90 + i * (w + 45);
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: 150 - shrink * 40,
				width: w,
				height: 640 - shrink * 140,
				overflow: 'hidden',
				clipPath: `inset(${(1 - p) * 100}% 0 0 0)`,
				background: '#0C0C14',
				border: `1px solid ${C.ink}22`,
			}}
		>
			<AbsoluteFill style={{transform: `scale(${1.15 - prog(f, at, at + 120) * 0.15})`}}>{children}</AbsoluteFill>
			<div style={{position: 'absolute', left: 30, bottom: 26, fontFamily: F.display, fontSize: 78, color: C.ink, textShadow: '0 4px 20px #000', lineHeight: 1}}>{title}</div>
			<div style={{position: 'absolute', left: 30, top: 26, fontFamily: F.mono, fontSize: 20, letterSpacing: '0.3em', color: C.orange}}>0{i + 1} · DREAMCAST 1999</div>
		</div>
	);
};

export const Legacy: React.FC = () => {
	const f = useCurrentFrame();
	const tl = prog(f, 112, 170, E.inOut);
	return (
		<AbsoluteFill style={{background: C.deep}}>
			<StageBg glow={C.signal} grid={0.06} />
			<Panel i={0} at={4} title="ONLINE PLAY.">
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
					{[0, 1, 2].map((k) => {
						const r = ((f * 4 + k * 120) % 360) + 40;
						return <div key={k} style={{position: 'absolute', width: r, height: r, borderRadius: '50%', border: `3px solid ${C.cyan}`, opacity: 1 - r / 400}} />;
					})}
					<Img src={img('modem')} style={{width: 380, filter: 'drop-shadow(0 20px 30px #000)'}} />
				</AbsoluteFill>
			</Panel>
			<Panel i={1} at={35} title="SECOND SCREENS.">
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: 'radial-gradient(circle, #FF6A1333, transparent 70%)'}}>
					<Img src={img('vmu')} style={{width: 300, transform: `rotate(${-6 + Math.sin(f * 0.05) * 3}deg)`, filter: 'drop-shadow(0 20px 30px #000)'}} />
				</AbsoluteFill>
			</Panel>
			<Panel i={2} at={68} title="LIVING WORLDS.">
				<AbsoluteFill style={{background: 'linear-gradient(#0A1030, #2A1748)'}}>
					<AbsoluteFill style={{top: 150, height: 'auto', transform: `translateX(${-f * 0.8}px)`}}>
						<Skyline seed="leg" height={420} color="#06060E" lights={1} count={10} />
					</AbsoluteFill>
				</AbsoluteFill>
			</Panel>
			{/* the decade-long catch-up */}
			<div style={{position: 'absolute', left: 150, right: 150, top: 820, opacity: prog(f, 108, 120)}}>
				<div style={{position: 'relative', height: 4, background: `${C.ink}33`}}>
					<div style={{position: 'absolute', left: 0, top: 0, height: 4, width: `${tl * 100}%`, background: `linear-gradient(90deg, ${C.orange}, ${C.signal})`, boxShadow: `0 0 16px ${C.signal}`}} />
					{new Array(11).fill(0).map((_, k) => (
						<div key={k} style={{position: 'absolute', left: `${k * 10}%`, top: -12, width: 2, height: 28, background: tl * 10 >= k ? C.ink : `${C.ink}44`}} />
					))}
				</div>
				<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 26, fontFamily: F.display, fontSize: 64, color: C.ink}}>
					<span>1999</span>
					<span style={{fontFamily: F.mono, fontSize: 28, letterSpacing: '0.3em', color: C.inkDim, alignSelf: 'center'}}>THE INDUSTRY CATCHES UP</span>
					<span style={{color: tl > 0.98 ? C.orange : `${C.ink}55`}}>2009</span>
				</div>
			</div>
			<Dust seed="leg" count={24} />
			<Kicker index="07" title="THE LEGACY" />
		</AbsoluteFill>
	);
};

/* 09 — OUTRO: "The Dreamcast wasn't wrong. It was early." + GLITCHLAB end card */
export const Outro: React.FC = () => {
	const f = useCurrentFrame();
	const card = f >= 90;
	const sway = Math.sin(f * 0.03) * 5;
	const glitch = interpolate(f, [86, 90, 96, 104], [0, 1, 0.6, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#030305'}}>
			<SliceGlitch amount={glitch} seed="out" slices={14}>
				{!card ? (
					<AbsoluteFill>
						<StageBg glow={C.orange} grid={0.1} drift={-0.3} />
						<AbsoluteFill style={{perspective: 1800, alignItems: 'center'}}>
							<div style={{position: 'absolute', top: 290, transform: `rotateY(${sway}deg) scale(${0.92 + f * 0.0008})`}}>
								<Cutout name="console" width={760} style={{position: 'relative'}} />
								{/* floor reflection */}
								<Img
									src={img('console')}
									style={{
										width: 760,
										position: 'absolute',
										top: 520,
										left: 0,
										transform: 'scaleY(-1)',
										opacity: 0.18,
										WebkitMaskImage: 'linear-gradient(to top, black, transparent 45%)',
										filter: 'blur(2px)',
									}}
								/>
							</div>
						</AbsoluteFill>
						<MaskLines lines={["It wasn't wrong."]} at={10} size={110} align="center" style={{left: 0, width: 1920, top: 110}} />
						<MaskLines lines={['It was early.']} at={58} size={150} accent={0} align="center" style={{left: 0, width: 1920, top: 800}} />
						<Dust seed="out" count={40} color="#FFD7B0" />
					</AbsoluteFill>
				) : (
					<EndCard />
				)}
			</SliceGlitch>
		</AbsoluteFill>
	);
};

const EndCard: React.FC = () => {
	const f = useCurrentFrame() - 90;
	const p = prog(f, 0, 24);
	const split = interpolate(f, [0, 24], [24, 2], clamp) + (Math.floor(f / 3) % 17 === 0 ? 10 : 0);
	return (
		<AbsoluteFill style={{background: C.void, justifyContent: 'center', alignItems: 'center'}}>
			<AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(0deg, ${C.ink}08 0 2px, transparent 2px 6px)`}} />
			<div
				style={{
					fontFamily: F.display,
					fontSize: 230,
					color: C.ink,
					letterSpacing: '0.04em',
					textShadow: `${split}px 0 0 ${C.signal}, ${-split}px 0 0 ${C.cyan}`,
					transform: `scale(${1.1 - p * 0.1})`,
					opacity: p,
				}}
			>
				GLITCHLAB
			</div>
			<div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: '0.5em', color: C.inkDim, marginTop: 10, opacity: prog(f, 10, 30)}}>GAMING HISTORY, DECODED</div>
			<div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 17, letterSpacing: '0.12em', color: `${C.ink}77`, opacity: prog(f, 24, 40)}}>
				PHOTOS: EVAN-AMOS / WIKIMEDIA COMMONS (PUBLIC DOMAIN) · VOICE: KOKORO-82M (APACHE-2.0) · ORIGINAL SCORE &amp; SFX: GLITCHLAB
				<br />
				DREAMCAST, SHENMUE AND PHANTASY STAR ONLINE ARE TRADEMARKS OF SEGA. NOT AFFILIATED WITH OR ENDORSED BY SEGA.
			</div>
		</AbsoluteFill>
	);
};
