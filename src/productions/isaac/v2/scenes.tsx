/**
 * Isaac V2 · replacement scenes for the weakest sequences of the first cut.
 * Same narration timing (timeline.json); every cue is derived from line starts like in V1.
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, Bug, ease, F, ip, P, SceneProps, Tag, Words} from '../kit';
import {CandleProp, cellPos, radial, Coins, Corridor, DustMotes, FloorMap, Ghost, Key, MapRoom, PALS, Rig, Room, Silhouette, Stage, V3} from './world';
import * as THREE from 'three';

/* ------------------------------------------------------------------ shared overlays */

const Flash: React.FC<{at: number; color?: string; len?: number; peak?: number}> = ({at: a, color = '#fff', len = 12, peak = 0.8}) => {
	const f = useCurrentFrame();
	const o = ip(f, [a, a + 2, a + len], [0, peak, 0]);
	return o > 0 ? <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen'}} /> : null;
};
const Black: React.FC<{from: number; to: number; inv?: boolean}> = ({from, to, inv}) => {
	const f = useCurrentFrame();
	const o = inv ? ip(f, [from, to], [1, 0]) : ip(f, [from, to], [0, 1], ease.inOut);
	return o > 0 ? <AbsoluteFill style={{background: '#000', opacity: o}} /> : null;
};
const Shaker: React.FC<{children: React.ReactNode; hits: number[]; amp?: number}> = ({children, hits, amp = 16}) => {
	const f = useCurrentFrame();
	let x = 0;
	let y = 0;
	for (const h of hits) {
		const d = f - h;
		if (d < 0 || d > 20) continue;
		const k = Math.exp(-d / 5) * amp;
		x += noise2D('shx' + h, d * 0.9, 0) * k;
		y += noise2D('shy' + h, d * 0.9, 0) * k;
	}
	return <AbsoluteFill style={{translate: `${x}px ${y}px`, scale: x || y ? '1.03' : '1'}}>{children}</AbsoluteFill>;
};
/** Soft lens vignette + light bloom for 3D shots. */
const Lens: React.FC<{tint?: string; strength?: number}> = ({tint = 'rgba(0,0,0,0.85)', strength = 1}) => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, transparent 45%, ${tint} 120%)`, opacity: strength, pointerEvents: 'none'}} />
);

/* ------------------------------------------------------------------ chapter cards: a trapdoor per chapter */

const CH: Record<number, {num: string; title: string; pal: keyof typeof PALS; seed: string; glow: string}> = {
	1: {num: 'I', title: 'The Ghost', pal: 'basement', seed: 'ch1', glow: '#d8e4ff'},
	2: {num: 'II', title: 'The Buried Man', pal: 'cellar', seed: 'ch2', glow: '#ffc860'},
	3: {num: 'III', title: 'Under the Floor', pal: 'caves', seed: 'ch3', glow: '#ff9a40'},
	4: {num: 'IV', title: 'The Closet', pal: 'home', seed: 'ch4', glow: '#ff2a1a'},
	5: {num: 'V', title: 'A Voice From Above', pal: 'depths', seed: 'ch5', glow: '#9fe8ee'},
	6: {num: 'VI', title: 'The Story at the Bedside', pal: 'womb', seed: 'ch6', glow: '#ff5a40'},
	7: {num: 'VII', title: 'Built to Be Found', pal: 'dark', seed: 'ch7', glow: '#ffd890'},
};

export const ChapterV2: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const c = CH[seg.ch];
	const pal = PALS[c.pal];
	const D = seg.dur;
	const side = seg.ch % 2 ? 1 : -1;
	const keys: Key[] = [
		{f: 0, pos: [side * 1.6, 10.5, 5.6], look: [0, 0, 0]},
		{f: 38, pos: [side * 0.5, 6.4, 2.2], look: [0, 0, 0]},
		{f: 64, pos: [0.02, 1.6, 0.25], look: [0, -4, 0.02]},
		{f: 96, pos: [0, -5.5, 0.04], look: [0, -12, 0.01]},
		{f: D, pos: [0, -7.6, 0.03], look: [0, -14, 0]},
	];
	const trap = ip(f, [6, 32], [0, 1], ease.inOut);
	const home = c.pal === 'home';
	const t0 = 58;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Stage bg={pal.bg} fog={[4, 26]} fov={42}>
				<Rig keys={keys} hand={0.03} roll={ip(f, [40, D], [0, side * 0.5])} />
				<Room
					pal={pal}
					seed={c.seed}
					trap={trap}
					trapGlow={c.glow}
					candles={[
						[-4.5, 0, -2.2],
						[4.8, 0, 2.1],
						[-5.2, 0, 2.4],
					]}
					rocks={home ? 0 : 9}
					wood={home}
					paper={home}
					lit={seg.ch === 4 ? [0, 0, 0.9, 0] : [0.25, 0, 0, 0]}
					litColor={seg.ch === 4 ? '#ff2a1a' : undefined}
					keyLight={0.9}
				/>
				<DustMotes seed={c.seed} color={pal.light} />
				<DustMotes seed={c.seed + 'shaft'} n={160} box={[1.2, 9, 1.2]} center={[0, -4.5, 0]} color={c.glow} size={0.025} opacity={0.7} />
			</Stage>
			<Lens />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: ip(f, [D - 14, D], [1, 0])}}>
				<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 16, color: c.glow, opacity: ip(f, [t0 - 6, t0 + 8], [0, 0.9]), marginBottom: 26, textShadow: `0 0 18px ${c.glow}`}}>
					CHAPTER {c.num}
				</div>
				<Words text={c.title} start={t0} size={124} italic stagger={4} style={{textShadow: '0 6px 40px rgba(0,0,0,0.9)'}} />
			</AbsoluteFill>
			<Black from={D - 10} to={D} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c0c · the ghost rises */

export const S2_c0c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const pal = PALS.basement;
	const rise = ip(f, [24, 150], [1, 0], ease.inOut);
	return (
		<AbsoluteFill>
			<Stage bg={pal.bg} fog={[3, 16]} fov={36}>
				<Rig
					keys={[
						{f: 0, pos: [2.6, 0.45, 3.6], look: [0, 0.35, 0]},
						{f: 150, pos: [1.8, 0.8, 3.4], look: [0, 0.7, 0]},
						{f: seg.dur, pos: [1.2, 1.05, 3.0], look: [0, 0.8, 0]},
					]}
					hand={0.025}
				/>
				<Room pal={pal} seed="c0c" candles={[[-1.3, 0, 0.9], [1.7, 0, -0.9], [-4, 0, -2.5]]} keyLight={0.22} rocks={7} />
				<Ghost p={[0, 0, 0]} collapse={rise} glow={0.8} seed="g0" />
				<DustMotes seed="c0c" box={[5, 2.5, 4]} />
			</Stage>
			<Lens />
			<Tag kind="reconstruction" start={30} source="original 3D illustration, not game footage" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c1b · one hit, then rumours on the floor */

const RUMORS = ['four deaths', 'in order', 'Isaac first', 'then Magdalene', 'it has to be Satan', 'only on purpose', 'it works, I swear', 'who told you?'];

export const S2_c1b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const pal = PALS.basement;
	const hit = at(seg, 0) + Math.round(seg.lines[0].dur * 0.62);
	const col = ip(f, [hit, hit + 22], [0, 1], ease.out);
	const r1 = at(seg, 1);
	return (
		<AbsoluteFill>
			<Shaker hits={[hit]} amp={20}>
				<Stage bg={pal.bg} fog={[4, 22]} fov={38}>
					<Rig
						keys={[
							{f: 0, pos: [3.0, 1.4, 3.2], look: [0, 0.8, 0]},
							{f: hit, pos: [1.9, 1.2, 3.1], look: [0, 0.8, 0]},
							{f: r1 + 10, pos: [0.8, 3.6, 3.4], look: [0, 0.2, 0]},
							{f: seg.dur, pos: [0.2, 7.5, 3.6], look: [0, 0, 0.2]},
						]}
						hand={0.03}
					/>
					<Room pal={pal} seed="c1b" candles={[[-2.2, 0, 1.2], [2.6, 0, -1.4], [5, 0, 2.5], [-5, 0, -2.4]]} keyLight={0.6} />
					<Ghost collapse={col} seed="g1" glow={0.7} />
					<pointLight position={[0, 1.2, 0.6]} intensity={ip(f, [hit, hit + 3, hit + 30], [0, 40, 0])} distance={6} color="#ff2a1a" />
					<DustMotes seed="c1b" />
				</Stage>
			</Shaker>
			<Flash at={hit} color={P.bloodHot} len={16} peak={0.5} />
			<Lens />
			{/* rumours scrawled into the floor around the fallen sheet */}
			<AbsoluteFill style={{perspective: 1400}}>
				<AbsoluteFill style={{transform: `rotateX(${ip(f, [r1, seg.dur], [58, 34])}deg) translateY(${ip(f, [r1, seg.dur], [120, 40])}px)`, transformOrigin: '50% 70%'}}>
					{RUMORS.map((r, i) => {
						const s = r1 + 8 + i * 12;
						const ang = (i / RUMORS.length) * Math.PI * 2 + 0.4;
						const rad = 330 + (i % 2) * 130;
						const o = ip(f, [s, s + 18], [0, 1]) * 0.85;
						const len = ip(f, [s, s + 26], [0, 100]);
						return (
							<div
								key={i}
								style={{
									position: 'absolute',
									left: 960 + Math.cos(ang) * rad * 1.5,
									top: 560 + Math.sin(ang) * rad * 0.7,
									transform: `translate(-50%,-50%) rotate(${Math.cos(ang) * 8}deg)`,
									fontFamily: F.serif,
									fontStyle: 'italic',
									fontSize: 46,
									color: '#efe4cc',
									opacity: o,
									clipPath: `inset(0 ${100 - len}% 0 0)`,
									textShadow: '0 0 12px rgba(255,190,120,0.35)',
									mixBlendMode: 'screen',
									whiteSpace: 'nowrap',
								}}
							>
								{r}
							</div>
						);
					})}
				</AbsoluteFill>
			</AbsoluteFill>
			<Tag kind="interpretation" start={at(seg, 1, 10)} source="rumour fragments are illustrative" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ floor maps (c3a, c3d) */

const LAYOUT: MapRoom[] = [
	{c: [0, 0], kind: 'start'},
	{c: [1, 0]},
	{c: [2, 0]},
	{c: [3, 0]},
	{c: [-1, 0]},
	{c: [-2, 0]},
	{c: [0, -1]},
	{c: [1, -1]},
	{c: [-1, 1]},
	{c: [-1, -1]},
	{c: [2, 1]},
	{c: [0, 1]},
];

export const S2_c3a: React.FC<SceneProps> = ({seg}) => {
	const D = seg.dur;
	const c0 = cellPos([0, 0]);
	return (
		<AbsoluteFill>
			<Stage bg="#040302" fog={[30, 150]} fov={40}>
				<Rig
					keys={[
						{f: 0, pos: [c0[0], 9, c0[2] + 4.6], look: [c0[0], 0, c0[2]]},
						{f: 100, pos: [10, 46, 34], look: [6, 0, 0]},
						{f: D, pos: [-34, -2, 50], look: [10, -18, 0]},
					]}
					hand={0.06}
				/>
				<ambientLight intensity={0.7} color="#8a6a50" />
				<hemisphereLight args={['#ffd0a0', '#201008', 0.8]} />
				<directionalLight position={[20, 40, 30]} intensity={3} color="#ffd0a0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={40} shadow-camera-bottom={-40} />
				<pointLight position={[c0[0], 4, c0[2]]} intensity={30} distance={14} color="#ffb36b" />
				<FloorMap rooms={LAYOUT} pal={PALS.basement} seed="m0" />
				<FloorMap rooms={LAYOUT.map((r) => ({c: [r.c[0], r.c[1] + (r.c[0] % 2)] as [number, number]}))} pal={PALS.caves} y={-16} dim={1.4} detail={false} />
				<FloorMap rooms={LAYOUT.map((r) => ({c: [r.c[0] + 1, -r.c[1]] as [number, number]}))} pal={PALS.depths} y={-32} dim={1.4} detail={false} />
				<CandleProp p={[c0[0] - 3, 0, c0[2] - 1.5]} seed="c3a1" />
				<CandleProp p={[c0[0] + 3, 0, c0[2] + 1.5]} seed="c3a2" />
				<pointLight position={[8, -10, 0]} intensity={260} distance={70} decay={1.2} color="#ff9a40" />
				<pointLight position={[8, -26, 0]} intensity={260} distance={70} decay={1.2} color="#8090ff" />
			</Stage>
			<Lens />
			<Tag kind="reconstruction" start={20} source="floor layout illustrative; room proportions follow the game's 13×7 grid" />
			<Bug />
		</AbsoluteFill>
	);
};

const RedKey: React.FC<{p: V3; s?: number; show: number}> = ({p, s = 2.4, show}) => {
	const f = useCurrentFrame();
	if (show <= 0) return null;
	const mat = <meshStandardMaterial color="#c0201a" emissive="#ff1a10" emissiveIntensity={1.2} metalness={0.6} roughness={0.3} />;
	return (
		<group position={[p[0], p[1] + Math.sin(f * 0.06) * 0.3, p[2]]} rotation={[0.3, f * 0.03, 0.2]} scale={s * show}>
			<mesh>
				<torusGeometry args={[0.35, 0.09, 12, 32]} />
				{mat}
			</mesh>
			<mesh position={[0.9, 0, 0]}>
				<boxGeometry args={[1.2, 0.12, 0.12]} />
				{mat}
			</mesh>
			<mesh position={[1.3, -0.17, 0]}>
				<boxGeometry args={[0.1, 0.26, 0.1]} />
				{mat}
			</mesh>
			<mesh position={[1.1, -0.14, 0]}>
				<boxGeometry args={[0.1, 0.2, 0.1]} />
				{mat}
			</mesh>
			<pointLight intensity={30 * show} distance={14} color="#ff2a1a" />
		</group>
	);
};

export const S2_c3d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const D = seg.dur;
	const k1 = at(seg, 1);
	const l2 = at(seg, 2);
	const usr = l2 + 118;
	const RED: [number, number][] = [
		[4, 0],
		[4, 1],
		[3, 1],
		[4, -1],
		[5, 1],
		[3, -1],
		[5, 0],
	];
	const reds: MapRoom[] = RED.map((c, i) => ({c, kind: 'r', at: i < 3 ? k1 + 70 + i * 16 : l2 + 10 + (i - 3) * 16}));
	const rooms: MapRoom[] = [...LAYOUT, ...reds, {c: [6, 1], kind: 'u', at: usr}];
	const edge = cellPos([3, 0]);
	const u = cellPos([6, 1]);
	const keyShow = ip(f, [k1 - 6, k1 + 10], [0, 1]) * ip(f, [k1 + 62, k1 + 72], [1, 0]);
	return (
		<AbsoluteFill>
			<Shaker hits={[k1 + 70, k1 + 86, k1 + 102, usr]} amp={7}>
				<Stage bg="#040202" fog={[30, 140]} fov={40}>
					<Rig
						keys={[
							{f: 0, pos: [-6, 48, 40], look: [8, 0, 0]},
							{f: k1, pos: [edge[0] + 2, 20, edge[2] + 22], look: [edge[0] + 6, 0, edge[2]]},
							{f: l2, pos: [edge[0] + 8, 36, edge[2] + 34], look: [edge[0] + 12, 0, edge[2] + 2]},
							{f: usr, pos: [u[0] - 6, 26, u[2] + 26], look: [u[0], 0, u[2]]},
							{f: D, pos: [u[0] - 1, 10, u[2] + 8], look: [u[0], 0, u[2]]},
						]}
						hand={0.08}
					/>
					<ambientLight intensity={0.9} color="#8a6a50" />
					<hemisphereLight args={['#ffd0a0', '#201008', 0.7]} />
					<directionalLight position={[20, 40, 30]} intensity={2.6} color="#ffd0a0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={50} shadow-camera-bottom={-50} />
					<FloorMap rooms={rooms} pal={PALS.basement} seed="m3" />
					<RedKey p={[edge[0] + CELL_HALF, 3.5, edge[2]]} show={keyShow} />
					<pointLight position={[u[0], 5, u[2]]} intensity={ip(f, [usr, usr + 30], [0, 600])} distance={40} decay={1} color="#ff1a10" />
					<pointLight position={[cellPos([4, 0])[0], 6, 4]} intensity={ip(f, [k1 + 70, k1 + 110], [0, 500])} distance={50} decay={1} color="#ff2a1a" />
					{f > usr ? <DustMotes seed="usr" center={[u[0], 1.5, u[2]]} box={[13, 3, 7]} color="#ff5a40" n={200} size={0.06} /> : null}
				</Stage>
			</Shaker>
			<Flash at={usr} color="#ff2a1a" len={24} peak={0.45} />
			<Lens tint="rgba(20,0,0,0.85)" />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'flex-end', padding: '0 120px 130px 0'}}>
				<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 10, color: '#ff6a5a', opacity: ip(f, [usr + 20, usr + 40], [0, 0.9])}}>ULTRA SECRET ROOM</div>
			</AbsoluteFill>
			<Tag kind="confirmed" start={14} source="Repentance · Red Key, red rooms, Ultra Secret Room" />
			<Bug />
		</AbsoluteFill>
	);
};
const CELL_HALF = 7.6;

/* ------------------------------------------------------------------ c4c · inside the closet, then seventeen doors */

const Closet: React.FC<{seg: SceneProps['seg']}> = ({seg}) => {
	const f = useCurrentFrame();
	const wood = PALS.home;
	const split = ip(f, [at(seg, 0, 60), at(seg, 0, 100)], [0, 0.35]) + ip(f, [at(seg, 1), at(seg, 1, 40)], [0, 0.65]);
	const part = ip(f, [20, 140], [0, 0.38], ease.inOut);
	const touch = at(seg, 2, 26);
	const red = 1 + 0.3 * Math.sin(f * 0.2) + ip(f, [touch, touch + 4, touch + 30], [0, 3, 0]);
	return (
		<Stage bg="#030101" fog={[1.5, 7]} fov={38}>
			<Rig
				keys={[
					{f: 0, pos: [0.15, 1.15, 3.2], look: [0, 1.0, 0]},
					{f: 140, pos: [0.05, 1.05, 2.0], look: [0, 0.95, -0.4]},
					{f: 330, pos: [0, 1.0, 1.05], look: [0, 0.95, -0.5]},
				]}
				hand={0.02}
			/>
			{/* closet box */}
			<mesh position={[0, 1.3, -0.4]}>
				<boxGeometry args={[2.4, 2.6, 1.8]} />
				<meshStandardMaterial color={wood.wall} map={undefined} side={THREE.BackSide} roughness={1} />
			</mesh>
			{/* door frame in the foreground */}
			{[-1, 1].map((s) => (
				<mesh key={s} position={[s * 0.95, 1.3, 0.55]}>
					<boxGeometry args={[0.5, 2.8, 0.15]} />
					<meshStandardMaterial color="#1a100a" roughness={1} />
				</mesh>
			))}
			{/* rail + coats parting */}
			<mesh position={[0, 2.15, -0.15]} rotation={[0, 0, Math.PI / 2]}>
				<cylinderGeometry args={[0.025, 0.025, 2.3, 8]} />
				<meshStandardMaterial color="#8a7a60" metalness={0.7} roughness={0.4} />
			</mesh>
			{[-0.55, -0.32, -0.1, 0.12, 0.34, 0.58].map((x, i) => {
				const dir = x < 0.01 ? -1 : 1;
				const xx = x + dir * part * (0.5 - Math.abs(x) * 0.4);
				const sway = noise2D('coat' + i, f * 0.02, 0) * 0.05;
				return (
					<group key={i} position={[xx, 2.15, -0.15 + (i % 2) * 0.06]} rotation={[sway, 0, sway * 0.6 + dir * part * 0.08]}>
						<mesh position={[0, -0.6, 0]} castShadow>
							<boxGeometry args={[0.34, 1.2, 0.12]} />
							<meshStandardMaterial color={['#3a2a22', '#2a2a30', '#4a3020', '#30241c', '#3a3028', '#26201c'][i]} roughness={1} />
						</mesh>
					</group>
				);
			})}
			<Silhouette p={[0, 0, -0.75]} split={split} />
			{/* haze between coats and figure softens the silhouette */}
			<mesh position={[0, 1.0, -0.45]}>
				<planeGeometry args={[2.4, 2.4]} />
				<meshBasicMaterial map={radial('haze', [[0, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']])} color="#ff3a20" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
			</mesh>
			<pointLight position={[0, 1.2, -1.25]} intensity={14 * red} distance={4} color="#ff1a10" />
			<pointLight position={[0.3, 0.2, -1.1]} intensity={5 * red} distance={3} color="#ff3a20" />
			<pointLight position={[0, 2.4, 1.4]} intensity={1.2} distance={4} color="#ffd9a0" />
			<DustMotes seed="cl" box={[2, 2.4, 1.6]} center={[0, 1.2, -0.3]} color="#ff6a50" size={0.012} n={180} />
		</Stage>
	);
};

export const S2_c4c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const cut = 330;
	const touch = at(seg, 2, 26);
	const lit = (rf: number) => new Array(17).fill(0).map((_, i) => ip(rf, [at(seg, 3, -6 + i * 3) - cut, at(seg, 3, -6 + i * 3) - cut + 8], [0, 1]));
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={cut} layout="none">
				<Closet seg={seg} />
				<Lens tint="rgba(10,0,0,0.9)" />
			</Sequence>
			<Sequence from={cut} layout="none">
				<CorridorShot dur={seg.dur - cut} cracks={lit} />
			</Sequence>
			<Flash at={touch} color="#ff4030" len={20} peak={0.55} />
			<Flash at={cut - 2} color="#fff" len={10} peak={0.7} />
			<Tag kind="confirmed" start={at(seg, 3, -10)} source="Repentance · 17 tainted characters" />
			<Tag kind="reconstruction" start={16} end={cut - 20} source="silhouette only; no in-game sprite shown" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontFamily: F.mono, fontSize: 64, letterSpacing: 18, color: '#ff5a4a', opacity: ip(f, [at(seg, 3, 50), at(seg, 3, 66)], [0, 0.9]), textShadow: '0 0 30px #ff2a1a'}}>
				17
			</div>
			<Bug />
		</AbsoluteFill>
	);
};

const CorridorShot: React.FC<{dur: number; cracks: (f: number) => number[]}> = ({dur, cracks}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Stage bg="#020101" fog={[3, 30]} fov={46}>
				<Rig
					keys={[
						{f: 0, pos: [0, 1.6, -16], look: [0, 1.3, -40]},
						{f: dur, pos: [0, 1.75, 1.5], look: [0, 1.2, -30]},
					]}
					hand={0.03}
				/>
				<Corridor doors={9} cracks={cracks(f)} />
			</Stage>
			<Lens tint="rgba(10,0,0,0.9)" />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c4d · two last doors */

export const S2_c4d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const L = 9 * 3 + 6;
	const oL = ip(f, [at(seg, 0, 0), at(seg, 0, 34)], [0, 1], ease.inOut);
	const keeperAt = at(seg, 0, Math.round(seg.lines[0].dur * 0.62));
	const oR = ip(f, [keeperAt - 14, keeperAt + 16], [0, 1], ease.inOut);
	const p2 = at(seg, 1);
	const close = ip(f, [seg.dur - 80, seg.dur - 30], [1, 0], ease.inOut);
	const cracks = new Array(18).fill(0).map((_, i) => (i < 17 ? 0.6 * ip(f, [p2 + i * 6, p2 + i * 6 + 20], [0, 1]) : 0));
	return (
		<AbsoluteFill>
			<Stage bg="#020101" fog={[3, 34]} fov={42}>
				<Rig
					keys={[
						{f: 0, pos: [0, 1.4, -L + 6.5], look: [0, 1.15, -L]},
						{f: p2, pos: [0, 1.45, -L + 5.2], look: [0, 1.1, -L]},
						{f: seg.dur, pos: [0, 1.7, -4], look: [0, 1.2, -L]},
					]}
					hand={0.025}
				/>
				<Corridor doors={9} openL={oL * close} openR={oR * close} cracks={cracks} />
				<Ghost p={[-0.75, 0.05, -L + 0.9]} scale={0.62} collapse={1 - ip(f, [at(seg, 0, 14), at(seg, 0, 60)], [0, 1]) * close} tint="#b9bcc8" eyes="#3a0505" seed="tl" glow={1} />
				<Coins start={keeperAt} n={46} from={[0.75, 1.0, -L + 0.6]} dir={[0, 0, 1]} every={1.4} />
			</Stage>
			<Lens tint="rgba(5,0,0,0.9)" />
			{[
				{x: 0.37, t: 'Tainted Lost', a: at(seg, 0, 30)},
				{x: 0.63, t: 'Tainted Keeper', a: keeperAt + 18},
			].map((l) => (
				<div key={l.t} style={{position: 'absolute', left: `${l.x * 100}%`, top: 900, transform: 'translateX(-50%)', fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: P.bone, opacity: ip(f, [l.a, l.a + 16], [0, 0.9]) * ip(f, [p2 + 20, p2 + 40], [1, 0])}}>
					{l.t}
				</div>
			))}
			<Tag kind="confirmed" start={12} source="Repentance character roster" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ c7e · the fall through every floor */

const STACK: (keyof typeof PALS)[] = ['basement', 'caves', 'depths', 'womb', 'dark'];

export const S2_c7e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const D = seg.dur;
	const GAP = 10;
	const bottom = -(STACK.length - 1) * GAP;
	return (
		<AbsoluteFill>
			<Stage bg="#030202" fog={[3, 22]} fov={46}>
				<Rig
					keys={[
						{f: 0, pos: [0.4, 8, 3.2], look: [0, 0, 0]},
						{f: 26, pos: [0.05, 3, 0.4], look: [0, -4, 0.04]},
						{f: D - 20, pos: [0, bottom + 3.4, 0.05], look: [0, bottom - 6, 0.02]},
						{f: D, pos: [0, bottom + 2.4, 0.05], look: [0, bottom - 8, 0.02]},
					]}
					hand={0.02}
					roll={ip(f, [0, D], [0, 1.2])}
				/>
				{STACK.map((k, i) => (
					<group key={k} position={[0, -i * GAP, 0]}>
						<Room pal={PALS[k]} seed={'st' + i} trap={1} shaftDepth={GAP - 3.05} candles={[[-4, 0, -2], [4.5, 0, 2]]} keyLight={1.1} rocks={6} trapGlow={i === STACK.length - 1 ? '#ff2a1a' : PALS[STACK[i + 1]].glow} glowPlane={i === STACK.length - 1} />
					</group>
				))}
				<DustMotes seed="fall" n={300} box={[2, 50, 2]} center={[0, -20, 0]} size={0.03} opacity={0.6} />
			</Stage>
			<Lens />
			<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150}}>
				<Words text="The basement always went deeper than it looked." start={at(seg, 0, 6)} size={58} italic stagger={3} style={{textShadow: '0 4px 30px #000'}} />
			</AbsoluteFill>
			<Black from={D - 16} to={D} />
		</AbsoluteFill>
	);
};
