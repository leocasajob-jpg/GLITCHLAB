/**
 * Isaac V2 · "projector" scenes: statements and quotes are thrown onto a basement wall by an old slide
 * projector instead of sitting on a flat gradient. The 3D wall takes the light; the slide is composited
 * on the lit area (screen blend, gate weave, bulb flicker). Replaces the text-heavy V1 slides.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import * as THREE from 'three';
import {at, Bug, ease, F, ip, SceneProps, Tag, Words} from '../kit';
import {brickWall, DustMotes, flick, PALS, Rig, Room, Stage, stoneFloor, wallpaper} from './world';

const WARM = '#ffe6b8';

/** The room: wall at z=0, projector just left of camera. `beam` 0..1 is the bulb. */
const Wall3D: React.FC<{beam: number; home?: boolean; tint?: string}> = ({beam, home, tint = '#ffd9a0'}) => {
	const f = useCurrentFrame();
	const tex = home ? wallpaper([5, 2.3]) : brickWall([4, 1.8]);
	const floor = stoneFloor([1.5, 1]);
	const fl = flick(f, 'proj') * beam;
	const target = React.useMemo(() => {
		const o = new THREE.Object3D();
		o.position.set(0, 1.8, 0);
		return o;
	}, []);
	return (
		<Stage bg="#030202" fog={[5, 16]} fov={40}>
			<Rig keys={[{f: 0, pos: [0.6, 1.6, 6.2], look: [0, 1.6, 0]}]} hand={0} />
			<mesh position={[0, 2.5, 0]} receiveShadow>
				<planeGeometry args={[18, 7]} />
				<meshStandardMaterial color={home ? PALS.home.wall : PALS.basement.wall} map={tex} bumpMap={tex} bumpScale={2.5} roughness={0.95} />
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 4]} receiveShadow>
				<planeGeometry args={[18, 10]} />
				<meshStandardMaterial color={PALS.basement.floor} map={floor} roughness={0.95} />
			</mesh>
			<primitive object={target} />
			<spotLight position={[-0.6, 1.0, 7]} target={target} angle={0.42} penumbra={0.55} intensity={140 * fl} distance={14} decay={1.2} color={tint} castShadow />
			<ambientLight intensity={0.05} color="#3a2a20" />
			<DustMotes seed="beam" n={320} box={[1.6, 1.4, 6.5]} center={[-0.3, 1.45, 3.6]} color={tint} size={0.018} opacity={0.75 * beam} />
		</Stage>
	);
};

/** One projected slide. Visible while `from <= f < to`; a hard projector "clack" (2-frame dark) on change. */
export const Slide: React.FC<{from: number; to?: number; children: React.ReactNode; beam?: number}> = ({from, to = 1e9, children, beam = 1}) => {
	const f = useCurrentFrame();
	if (f < from || f >= to) return null;
	const o = ip(f, [from, from + 3], [0, 1]) * ip(f, [to - 3, to], [1, 0]);
	return <AbsoluteFill style={{opacity: o * beam}}>{children}</AbsoluteFill>;
};

export const ProjectorScene: React.FC<{beam: (f: number) => number; home?: boolean; tint?: string; children: React.ReactNode; push?: [number, number]; durationInFrames: number}> = ({
	beam,
	home,
	tint,
	children,
	push = [1, 1.06],
	durationInFrames,
}) => {
	const f = useCurrentFrame();
	const b = beam(f);
	const fl = flick(f, 'proj');
	const wx = noise2D('weave', f * 0.5, 0) * 1.2;
	const wy = noise2D('weave', f * 0.5, 3) * 1.2;
	const s = ip(f, [0, durationInFrames], push, ease.inOut);
	return (
		<AbsoluteFill style={{scale: String(s)}}>
			<Wall3D beam={b} home={home} tint={tint} />
			{/* the slide's light on the wall */}
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 34% 36% at 49% 43%, rgba(255,226,170,${0.16 * b * fl}) 0%, rgba(255,226,170,${0.05 * b}) 70%, transparent 100%)`,
					mixBlendMode: 'screen',
				}}
			/>
			<AbsoluteFill style={{perspective: 1600}}>
				<AbsoluteFill
					style={{
						transform: `translate(${wx - 14}px, ${wy + 70}px) rotateY(-5deg)`,
						mixBlendMode: 'screen',
						opacity: b * (0.82 + 0.18 * fl),
						filter: 'blur(0.6px) sepia(0.25)',
						color: WARM,
						textShadow: `0 0 18px rgba(255,200,130,0.45)`,
					}}
				>
					{children}
				</AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, transparent 40%, rgba(0,0,0,0.85) 115%)'}} />
		</AbsoluteFill>
	);
};

const Box: React.FC<{children: React.ReactNode; w?: number; top?: number; align?: 'left' | 'center'}> = ({children, w = 1040, top = 300, align = 'left'}) => (
	<div style={{position: 'absolute', left: 960 - w / 2, top, width: w, textAlign: align, display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', gap: 22}}>{children}</div>
);
const Cite: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{fontFamily: F.mono, fontSize: 18, letterSpacing: 5, color: WARM, opacity: 0.75, textTransform: 'uppercase'}}>{children}</div>;

/* ------------------------------------------------------------------ c1f */

export const S2_c1f: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const l2 = at(seg, 2);
	const l3 = at(seg, 3);
	const off = l2 + 10;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{f < off + 12 ? (
				<ProjectorScene beam={(x) => ip(x, [0, 10], [0, 1]) * ip(x, [off, off + 4, off + 6, off + 10], [1, 0.2, 0.7, 0])} durationInFrames={off + 12}>
					<Slide from={8} to={l1}>
						<Box top={330}>
							<Cite>Vinesauce interview · McMillen &amp; Tyrone Rodriguez (Nicalis)</Cite>
							<Words text="“disheartening”" start={12} size={170} italic align="left" color={WARM} />
						</Box>
					</Slide>
					<Slide from={l1} to={off}>
						<Box top={360}>
							<Cite>McMillen, later</Cite>
							<Words text="“Really, I didn't care!”" start={l1 + 4} size={96} italic align="left" color={WARM} />
						</Box>
					</Slide>
				</ProjectorScene>
			) : (
				<LockedTrapdoor seg={seg} start={off + 12} />
			)}
			<Tag kind="developer" start={20} end={off} source="as reported by Siliconera and Kotaku" />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 140}}>
				<Words text="He never hid a secret the same way again." start={l3 + 2} size={60} italic style={{textShadow: '0 4px 30px #000'}} />
			</AbsoluteFill>
			<Bug />
		</AbsoluteFill>
	);
};

/** The trapdoor slams shut and is chained (the clunk cue in V1 audio lands at line 2 + 40). */
const LockedTrapdoor: React.FC<{seg: SceneProps['seg']; start: number}> = ({seg, start}) => {
	const f = useCurrentFrame();
	const shut = at(seg, 2, 40);
	const trap = ip(f, [start, shut], [1, 0], ease.in);
	const pal = PALS.cellar;
	return (
		<AbsoluteFill style={{opacity: ip(f, [start, start + 10], [0, 1]), translate: `0 ${f >= shut && f < shut + 8 ? noise2D('sl', f, 0) * 10 : 0}px`}}>
			<Stage bg={pal.bg} fog={[4, 20]} fov={40}>
				<Rig
					keys={[
						{f: start, pos: [0.3, 5.2, 2.6], look: [0, 0, 0]},
						{f: seg.dur, pos: [0.1, 3.4, 1.4], look: [0, 0, 0]},
					]}
					hand={0.02}
				/>
				<Room pal={pal} seed="c1f" trap={trap} trapGlow="#d8e4ff" candles={[[-2.2, 0, -1.5], [2.4, 0, 1.6]]} keyLight={0.8} rocks={6} />
				<DustMotes seed="c1f" box={[4, 1.2, 3]} center={[0, 0.4, 0]} opacity={ip(f, [shut, shut + 6], [0.3, 0.9])} />
			</Stage>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 110%)'}} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c2c */

export const S2_c2c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l2 = at(seg, 2);
	const bug = at(seg, 0) + Math.round(seg.lines[0].dur * 0.8);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ProjectorScene beam={(x) => ip(x, [0, 10], [0, 1])} durationInFrames={seg.dur} push={[1, 1.1]}>
				<Slide from={6} to={l2}>
					<Box top={250} w={1120}>
						<Cite>Edmund McMillen · 2018</Cite>
						<Words
							text="“109 was a bug in the day one build of afterbirth that locked the donation machine at 109 because the item unlocks were missing from that build, so we joked about it being part of the arg”"
							start={10}
							size={46}
							align="left"
							stagger={1.4}
							lineHeight={1.3}
							maxWidth={1120}
							color={WARM}
							highlight={{bug: '#ff6a50', joked: '#ffd27a'}}
						/>
					</Box>
				</Slide>
				<Slide from={l2} to={seg.dur}>
					<Box top={250} align="center">
						<Cite>2015</Cite>
						<div style={{fontFamily: F.serif, fontSize: 330, lineHeight: 1, color: '#ff8a6a', opacity: 0.75 + 0.25 * Math.sin(f * 0.4)}}>109</div>
					</Box>
				</Slide>
			</ProjectorScene>
			{/* the BUG stamp lands on the wall with the V1 thud */}
			{f >= bug && f < l2 ? (
				<div style={{position: 'absolute', right: 330, top: 640, rotate: '-9deg', scale: String(ip(f, [bug, bug + 6], [1.6, 1], ease.out)), opacity: ip(f, [bug, bug + 4], [0, 0.9]), border: '6px solid #c0201a', padding: '6px 26px', fontFamily: F.mono, fontSize: 64, letterSpacing: 10, color: '#c0201a', mixBlendMode: 'screen'}}>
					BUG
				</div>
			) : null}
			<Tag kind="developer" start={10} end={l2} source="x.com/edmundmcmillen, 2018 (quoted verbatim)" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c5c */

export const S2_c5c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const q = at(seg, 2);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ProjectorScene beam={(x) => ip(x, [0, 10], [0, 1])} durationInFrames={seg.dur} home push={[1.02, 1.1]}>
				<Slide from={6} to={l1}>
					<Box top={360} align="center">
						<Cite>Edmund McMillen · creator</Cite>
						<Words text="Where it came from." start={10} size={96} italic color={WARM} />
					</Box>
				</Slide>
				<Slide from={l1} to={q}>
					<div style={{position: 'absolute', left: 520, top: 360, width: 880, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, opacity: ip(f, [l1 + 10, l1 + 26], [0, 1])}}>Catholic</div>
						<div style={{width: 2, height: 160, background: WARM, opacity: ip(f, [l1 + 30, l1 + 44], [0, 0.6])}} />
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 92, opacity: ip(f, [l1 + 50, l1 + 66], [0, 1])}}>Born-again</div>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 8, opacity: ip(f, [l1 + 70, l1 + 90], [0, 0.7])}}>A CHILDHOOD BETWEEN BOTH</div>
				</Slide>
				<Slide from={q} to={seg.dur}>
					<Box top={260} w={1140}>
						<Cite>McMillen · Game Developer interview</Cite>
						<Words
							text="“most of the themes of violence actually come from my Catholic upbringing, and in a lot of ways I loved that aspect of our religion.”"
							start={q + 6}
							size={58}
							align="left"
							stagger={2}
							lineHeight={1.22}
							maxWidth={1140}
							color={WARM}
							highlight={{violence: '#ff6a50', loved: '#ffd27a'}}
						/>
					</Box>
				</Slide>
			</ProjectorScene>
			<Tag kind="developer" start={l1} source="Game Developer; Good Times Santa Cruz interviews" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c5e: the slide burns, the wall shows a crack */

export const S2_c5e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const stamp = at(seg, 0) + Math.round(seg.lines[0].dur * 0.55);
	const burn = at(seg, 1) - 14;
	const hole = ip(f, [burn, burn + 40], [0, 140], ease.in);
	const crackLen = ip(f, [at(seg, 1, 40), at(seg, 1, 110)], [0, 1]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ProjectorScene beam={(x) => ip(x, [0, 10], [0, 1])} durationInFrames={seg.dur} push={[1.04, 1.14]}>
				<Slide from={6} to={burn + 44}>
					<AbsoluteFill
						style={{
							WebkitMaskImage: hole > 0 ? `radial-gradient(circle at 56% 46%, transparent ${hole * 0.8}%, black ${hole * 0.8 + 6}%)` : undefined,
							maskImage: hole > 0 ? `radial-gradient(circle at 56% 46%, transparent ${hole * 0.8}%, black ${hole * 0.8 + 6}%)` : undefined,
						}}
					>
						<Box top={380} align="center">
							<div style={{fontFamily: F.mono, fontSize: 70, letterSpacing: 22, border: `4px solid ${WARM}`, padding: '10px 34px', rotate: '-3deg', scale: String(ip(f, [stamp, stamp + 6], [1.5, 1], ease.out)), opacity: ip(f, [stamp, stamp + 4], [0, 1])}}>
								INTERPRETATION
							</div>
						</Box>
					</AbsoluteFill>
					{hole > 0 ? (
						<AbsoluteFill style={{background: `radial-gradient(circle at 56% 46%, transparent ${hole * 0.8 - 2}%, rgba(255,140,40,0.9) ${hole * 0.8}%, transparent ${hole * 0.8 + 4}%)`}} />
					) : null}
				</Slide>
			</ProjectorScene>
			{/* with the slide gone, the bare light finds a crack in the wall: the game's own hint for a secret room */}
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.9}}>
				<path
					d="M 980 300 L 1000 360 L 975 410 L 1010 470 L 990 520 L 1030 590 L 1005 650 M 1000 360 L 1050 380 M 1010 470 L 950 500 M 1030 590 L 1080 610"
					fill="none"
					stroke="#0a0604"
					strokeWidth={6}
					strokeLinecap="round"
					pathLength={1}
					strokeDasharray={1}
					strokeDashoffset={1 - crackLen}
				/>
			</svg>
			<Tag kind="interpretation" start={stamp} />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c6e: the story loop, then the bulb dies */

export const S2_c6e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const q = at(seg, 2);
	const die = at(seg, 3) - 6;
	const beam = (x: number) => ip(x, [0, 10], [0, 1]) * (x < die ? 1 : ip(x, [die, die + 3, die + 6, die + 9, die + 14], [1, 0.1, 0.8, 0.15, 0]));
	const arc = ip(f, [30, 120], [0, 1]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ProjectorScene beam={beam} durationInFrames={seg.dur} home push={[1, 1.08]}>
				<Slide from={6} to={l1}>
					<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
						<path d="M 640 520 C 720 300, 1200 300, 1280 520" fill="none" stroke={WARM} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} />
						<circle cx={640} cy={520} r={9} fill={WARM} />
						<circle cx={1280} cy={520} r={9} fill={WARM} opacity={arc} />
					</svg>
					<div style={{position: 'absolute', left: 470, top: 560, width: 340, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 6}}>THE OPENING WORDS</div>
					<div style={{position: 'absolute', left: 1110, top: 560, width: 340, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 6, opacity: arc}}>THE FINAL LINE</div>
				</Slide>
				<Slide from={l1} to={q}>
					<Box top={380} align="center">
						<Words text="a story told at a bedside" start={l1 + 6} size={90} italic color={WARM} />
					</Box>
				</Slide>
				<Slide from={q} to={die + 14}>
					<Box top={380} align="center">
						<div style={{fontFamily: F.mono, fontSize: 110, letterSpacing: 30}}>{Math.floor((f - q) / 14) % 2 ? 'GONE?' : 'ALIVE?'}</div>
					</Box>
				</Slide>
			</ProjectorScene>
			<Tag kind="open" start={q} source="the game never answers it" />
			<Bug />
		</AbsoluteFill>
	);
};

