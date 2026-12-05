import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Center, Draw, Dust, ease, F, Flash, Glitch, Ground, ip, P, SceneProps, Shake, Stamp, Svg, Tag} from '../kit';
import {BasementScene, HallScene} from '../three';

/* c3a: through the floor into the room grid */
export const S_c3a: React.FC<SceneProps> = ({seg}) => (
	<AbsoluteFill>
		<BasementScene
			keys={[
				{f: 0, pos: [0, 14, 0.5], look: [0, 0, 0]},
				{f: seg.dur, pos: [-3.2, 4.2, 5.4], look: [0, 0, 0]},
			]}
		/>
		<Dust n={40} seed="c3a" opacity={0.2} size={2} />
		<Tag kind="reconstruction" start={20} source="abstract room grid, not game footage" y={70} />
		<Bug />
	</AbsoluteFill>
);

/* c3b: floor-plan diagram: secret room, crawlspace, the error room */
const CELL = 150;
const GRID: [number, number][] = [
	[0, 0], [1, 0], [2, 0], [1, 1], [1, -1], [3, 0], [3, 1], [0, -1], [-1, 0], [2, -1], [4, 1],
];
export const S_c3b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const bomb = at(seg, 0) + Math.round(seg.lines[0].dur * 0.3);
	const crawl = at(seg, 0) + Math.round(seg.lines[0].dur * 0.72);
	const door = at(seg, 1, 10);
	const err = at(seg, 2);
	const iam = at(seg, 3);
	const ox = 640;
	const oy = 470;
	const errOn = f >= err;
	return (
		<AbsoluteFill>
			<Ground tone="#0a0807" seed={31} />
			<BoilDefs id="b3b" scale={3} />
			<Shake hits={[bomb]} amp={10}>
				<Cam dur={seg.dur} s={[1, 1.12]} x={[0, -120]}>
					<AbsoluteFill style={{opacity: errOn ? ip(f, [err, err + 20], [1, 0.25]) : 1}}>
						<Svg filter="url(#b3b)">
							{GRID.map(([x, y], i) => (
								<Draw key={i} d={`M ${ox + x * CELL} ${oy + y * CELL} h ${CELL - 14} v ${CELL - 14} h ${-(CELL - 14)} Z`} start={6 + i * 3} len={20} stroke={P.boneDim} w={3} />
							))}
							{/* secret room revealed by the bomb */}
							<Draw d={`M ${ox + 0 * CELL} ${oy + 1 * CELL} h ${CELL - 14} v ${CELL - 14} h ${-(CELL - 14)} Z`} start={bomb} len={14} stroke={P.tallow} w={4} fill="rgba(240,184,96,0.25)" fillAt={bomb + 4} />
							<circle cx={ox + CELL / 2 - 7} cy={oy + CELL - 7} r={ip(f, [bomb, bomb + 14], [0, 120])} fill="none" stroke={P.tallow} strokeWidth={6} opacity={ip(f, [bomb, bomb + 20], [1, 0])} />
							{/* crawlspace ladder */}
							<g opacity={ip(f, [crawl, crawl + 10], [0, 1])} transform={`translate(${ox + 2 * CELL + 30} ${oy - CELL + 25})`}>
								<rect x={0} y={0} width={80} height={80} fill="#000" stroke={P.bone} strokeWidth={3} />
								{[14, 32, 50, 68].map((y) => (
									<line key={y} x1={18} y1={y} x2={62} y2={y} stroke={P.boneDim} strokeWidth={3} />
								))}
							</g>
							{/* the wrong door */}
							<rect x={ox + 4 * CELL - 14} y={oy + CELL + 40} width={14} height={56} fill={P.bloodHot} opacity={ip(f, [door, door + 10], [0, 1]) * (0.6 + 0.4 * Math.sin(f * 0.3))} />
						</Svg>
						<div style={{position: 'absolute', left: ox - 30, top: oy + 2 * CELL + 10, fontFamily: F.mono, fontSize: 20, letterSpacing: 5, color: P.tallow, opacity: ip(f, [bomb + 6, bomb + 18], [0, 1])}}>SECRET ROOM</div>
						<div style={{position: 'absolute', left: ox + 2 * CELL + 10, top: oy - CELL - 30, fontFamily: F.mono, fontSize: 20, letterSpacing: 5, color: P.bone, opacity: ip(f, [crawl + 6, crawl + 18], [0, 1])}}>CRAWLSPACE</div>
					</AbsoluteFill>
				</Cam>
			</Shake>
			<Flash at={bomb} color={P.tallow} len={10} peak={0.5} />
			{/* the error room */}
			<AbsoluteFill style={{opacity: ip(f, [err, err + 10], [0, 1])}}>
				<Svg>
					{new Array(40).fill(0).map((_, i) => {
						const j = Math.floor(f / 3);
						return <rect key={i} x={random(`ex${i}${j % 5}`) * 1920} y={random(`ey${i}${j % 5}`) * 1080} width={20 + random('ew' + i) * 160} height={6 + random('eh' + i) * 40} fill={i % 3 ? P.boneFaint : 'rgba(216,52,43,0.4)'} />;
					})}
				</Svg>
				<Glitch from={iam} to={iam + 30} amt={16}>
					<Center>
						<div style={{fontFamily: F.mono, fontSize: 170, letterSpacing: 24, color: P.bone, opacity: ip(f, [iam, iam + 4], [0, 1])}}>I AM ERROR</div>
						<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.boneDim, marginTop: 30, opacity: ip(f, [iam + 20, iam + 34], [0, 1])}}>THE “I AM ERROR” ROOM · A NOD TO ZELDA II (1987)</div>
					</Center>
				</Glitch>
			</AbsoluteFill>
			<Tag kind="confirmed" start={10} source="game mechanics · diagram is schematic" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c3c: the timer and the blue door */
export const S_c3c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const late = at(seg, 2);
	const t = ip(f, [0, l1 + 40, late, late + 40], [0, 0.55, 0.92, 1.12], (x) => x);
	const over = t >= 1;
	const mins = Math.min(t * 30, 40);
	const mm = String(Math.floor(mins)).padStart(2, '0');
	const ss = String(Math.floor((mins % 1) * 60)).padStart(2, '0');
	const blue = ip(f, [l1 + 20, l1 + 50], [0, 1]) * ip(f, [late + 20, late + 50], [1, 0]);
	const R = 300;
	const C2 = 2 * Math.PI * R;
	return (
		<AbsoluteFill>
			<Ground tone="#06070c" seed={32} stain="rgba(60,90,200,0.08)" />
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 72% 52%, rgba(92,134,255,${0.4 * blue}), transparent 50%)`}} />
			<Svg>
				<circle cx={620} cy={540} r={R} fill="none" stroke={P.boneFaint} strokeWidth={4} />
				<circle cx={620} cy={540} r={R} fill="none" stroke={over ? P.bloodHot : P.bone} strokeWidth={10} strokeDasharray={C2} strokeDashoffset={C2 * (1 - Math.min(t, 1))} transform="rotate(-90 620 540)" strokeLinecap="round" />
				{/* blue door */}
				<g opacity={0.15 + 0.85 * blue} transform="translate(1380 330)">
					<path d="M 0 420 L 0 120 A 120 120 0 0 1 240 120 L 240 420 Z" fill={`rgba(92,134,255,${0.25 * blue})`} stroke={P.womb} strokeWidth={6} />
					<path d="M 30 420 L 30 125 A 90 90 0 0 1 210 125 L 210 420" fill="none" stroke="rgba(160,190,255,0.5)" strokeWidth={2} />
				</g>
			</Svg>
			<div style={{position: 'absolute', left: 620 - 260, top: 450, width: 520, textAlign: 'center', fontFamily: F.mono, fontSize: 120, color: over ? P.bloodHot : P.bone}}>
				{mm}:{ss}
			</div>
			<div style={{position: 'absolute', left: 620 - 260, top: 600, width: 520, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.boneDim}}>LIMIT 30:00 · TO MOM'S HEART</div>
			<div style={{position: 'absolute', left: 1330, top: 790, width: 340, textAlign: 'center', opacity: ip(f, [l1 + 30, l1 + 45], [0, 1]) * (0.3 + 0.7 * blue)}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: '#cfdcff'}}>Blue Womb</div>
				<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.womb}}>HOME OF HUSH</div>
			</div>
			<Tag kind="confirmed" start={10} source="Blue Womb / Hush time requirement (Afterbirth+)" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c3d: red rooms spill off the grid */
export const S_c3d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const red = at(seg, 1, 30);
	const usr = at(seg, 2) + Math.round(seg.lines[2].dur * 0.45);
	return (
		<AbsoluteFill>
			<BasementScene
				keys={[
					{f: 0, pos: [2.5, 6.5, 7.5], look: [1, 0, 0]},
					{f: seg.dur, pos: [6.5, 9.5, 6.5], look: [2.5, 0, 0.5]},
				]}
				red={red}
			/>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 70% 40%, rgba(216,30,20,${0.22 * ip(f, [red, red + 60], [0, 1])}), transparent 60%)`, mixBlendMode: 'screen'}} />
			{/* red key */}
			<Svg style={{opacity: ip(f, [at(seg, 1), at(seg, 1) + 12], [0, 1]) * ip(f, [red + 20, red + 40], [1, 0])}}>
				<g transform="translate(960 470) rotate(-30)">
					<circle cx={-120} cy={0} r={56} fill="none" stroke={P.bloodHot} strokeWidth={16} />
					<path d="M -64 0 H 150 M 110 0 v 50 M 140 0 v 34" stroke={P.bloodHot} strokeWidth={16} strokeLinecap="round" />
				</g>
			</Svg>
			<div style={{position: 'absolute', left: 1080, top: 300, opacity: ip(f, [usr, usr + 16], [0, 1])}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 72, color: P.bone}}>Ultra Secret Room</div>
				<div style={{height: 2, width: ip(f, [usr + 6, usr + 30], [0, 400]), background: P.bloodHot, marginTop: 10}} />
			</div>
			<Stamp top="REPENTANCE · RED KEY" start={at(seg, 0, 6)} />
			<Tag kind="confirmed" start={20} source="Red Key mechanics · rooms are schematic" />
			<Bug />
		</AbsoluteFill>
	);
};

/* ---------------------------------------------------------------- chapter IV */

/* c4a: Repentance, the way home */
export const S_c4a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const home = at(seg, 2);
	return (
		<AbsoluteFill>
			<HallScene
				keys={[
					{f: 0, pos: [0, 1.5, 5.5], look: [0, 1.2, -6]},
					{f: seg.dur, pos: [0, 1.4, 1.2], look: [0, 1.2, -8]},
				]}
			/>
			<Stamp top="MAR 31 · 2021" bottom="REPENTANCE · BUILT IN PART FROM THE FAN EXPANSION ANTIBIRTH" start={at(seg, 0, 6)} />
			<Center style={{opacity: ip(f, [home - 4, home + 14], [0, 1])}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 210, color: P.bone, textShadow: '0 0 60px rgba(0,0,0,0.9)'}}>Home.</div>
			</Center>
			<Dust n={40} seed="c4a" opacity={0.25} size={2} />
			<Tag kind="reconstruction" start={30} source="hallway is an original 3D reconstruction" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c4b: the chest, the key, the wall */
export const S_c4b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const open = at(seg, 0) + Math.round(seg.lines[0].dur * 0.55);
	const wall = at(seg, 1) - 6;
	const lid = ip(f, [open, open + 20], [0, 1], ease.out);
	const keyUp = ip(f, [open + 6, open + 40], [0, 1], ease.out);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [wall - 8, wall + 8], [1, 0])}}>
				<Ground tone="#0c0806" seed={41} />
				<Candle x={50} y={62} r={40} color={P.bloodHot} power={0.6 * lid} />
				<BoilDefs id="b4b" scale={3} />
				<Cam dur={wall} s={[1, 1.1]}>
					<Svg filter="url(#b4b)">
						{/* chest body */}
						<Draw d="M 700 640 L 1220 640 L 1220 900 L 700 900 Z" start={4} len={24} stroke={P.bone} w={5} fill="#2b1a10" fillAt={10} />
						<Draw d="M 700 720 L 1220 720 M 700 820 L 1220 820" start={16} len={20} stroke={P.boneDim} w={3} />
						{/* lid */}
						<g transform={`rotate(${-lid * 62} 700 640)`}>
							<Draw d="M 700 640 L 700 560 Q 960 470 1220 560 L 1220 640 Z" start={10} len={24} stroke={P.bone} w={5} fill="#3a2414" fillAt={16} />
						</g>
						{/* glow + key */}
						<g opacity={keyUp} transform={`translate(960 ${640 - keyUp * 260}) rotate(${-20 + keyUp * 20})`}>
							<circle cx={-90} cy={0} r={46} fill="none" stroke={P.bloodHot} strokeWidth={14} />
							<path d="M -44 0 H 120 M 86 0 v 42 M 112 0 v 28" stroke={P.bloodHot} strokeWidth={14} strokeLinecap="round" />
						</g>
					</Svg>
				</Cam>
				<div style={{position: 'absolute', left: 120, top: 110, fontFamily: F.mono, fontSize: 24, letterSpacing: 8, color: P.boneDim}}>MOM'S BEDROOM · FIRST VISIT</div>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [wall - 4, wall + 10], [0, 1])}}>
				<HallScene
					keys={[
						{f: wall, pos: [0.6, 1.3, 0.2], look: [-1.2, 1.1, -3.0]},
						{f: seg.dur, pos: [0.4, 1.2, -1.6], look: [-1.2, 1.05, -3.2]},
					]}
					crack={wall + 30}
				/>
			</AbsoluteFill>
			<Tag kind="confirmed" start={10} source="Home floor · Red Key · hidden closet" />
			<Bug />
		</AbsoluteFill>
	);
};

/* paper-doll figure (original, generic) */
export const Figure: React.FC<{x: number; y: number; s?: number; taint?: number; seed?: string; color?: string}> = ({x, y, s = 1, taint = 0, seed = 'fg', color = P.bone}) => {
	const f = useCurrentFrame();
	const j = (k: number) => noise2D(seed + k, f * 0.05, k) * 14 * taint;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<circle cx={j(1)} cy={-120 + j(2)} r={46 + taint * 6} fill={taint > 0.5 ? '#1a0606' : 'none'} stroke={taint > 0.5 ? P.bloodHot : color} strokeWidth={5} />
			<path d={`M ${-50 + j(3)} 30 Q 0 ${-90 + j(4)} ${50 + j(5)} 30 L ${44 + j(6)} 110 L ${-44 + j(7)} 110 Z`} fill={taint > 0.5 ? '#1a0606' : 'none'} stroke={taint > 0.5 ? P.bloodHot : color} strokeWidth={5} />
			{taint > 0.3
				? [-20, 0, 18].map((dx, k) => <path key={k} d={`M ${dx} ${110} L ${dx} ${110 + taint * (30 + k * 25)}`} stroke={P.blood} strokeWidth={6} strokeLinecap="round" />)
				: null}
			<circle cx={-16 + j(8)} cy={-124} r={6} fill={taint > 0.5 ? P.bloodHot : color} />
			<circle cx={16 + j(9)} cy={-124} r={taint > 0.5 ? 10 : 6} fill={taint > 0.5 ? P.bloodHot : color} />
		</g>
	);
};

const NAMES17 = ['ISAAC', 'MAGDALENE', 'CAIN', 'JUDAS', '???', 'EVE', 'SAMSON', 'AZAZEL', 'LAZARUS', 'EDEN', 'THE LOST', 'LILITH', 'KEEPER', 'APOLLYON', 'FORGOTTEN', 'BETHANY', 'JACOB & ESAU'];

/* c4c: the closet opens; tainted mirror; seventeen */
export const S_c4c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const mirror = at(seg, 1) - 10;
	const grid = at(seg, 3) - 6;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [mirror - 6, mirror + 8], [1, 0])}}>
				<HallScene
					keys={[
						{f: 0, pos: [0.4, 1.2, -1.6], look: [-1.2, 1.05, -3.2]},
						{f: mirror, pos: [0.1, 1.15, -2.5], look: [-1.2, 1.05, -3.2]},
					]}
					crack={-40}
					open={[4, 40]}
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [mirror - 4, mirror + 10], [0, 1]) * ip(f, [grid - 6, grid + 8], [1, 0])}}>
				<Ground tone="#0d0505" seed={43} stain="rgba(160,10,10,0.2)" />
				<Candle x={50} y={50} r={50} color={P.bloodHot} power={0.4} />
				<Svg>
					<Figure x={640} y={560} s={2} />
					<line x1={960} y1={200} x2={960} y2={900} stroke={P.boneFaint} strokeWidth={2} />
					<Figure x={1280} y={560} s={2} taint={ip(f, [mirror + 10, at(seg, 2)], [0, 1])} seed="tm" />
				</Svg>
				<div style={{position: 'absolute', left: 460, top: 860, width: 360, textAlign: 'center', fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: P.boneDim}}>THE CHARACTER</div>
				<div style={{position: 'absolute', left: 1100, top: 860, width: 360, textAlign: 'center', fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: P.bloodHot}}>TAINTED</div>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [grid - 4, grid + 10], [0, 1])}}>
				<Ground tone="#0b0505" seed={44} />
				<Svg>
					{NAMES17.map((n, i) => {
						const col = i % 9;
						const row = Math.floor(i / 9);
						const s = grid + i * 3;
						return (
							<g key={n} opacity={ip(f, [s, s + 8], [0, 1])}>
								<Figure x={190 + col * 192 + row * 96} y={380 + row * 360} s={0.8} taint={ip(f, [s + 10, s + 30], [0, 1])} seed={'g' + i} />
							</g>
						);
					})}
				</Svg>
				{NAMES17.map((n, i) => {
					const col = i % 9;
					const row = Math.floor(i / 9);
					return (
						<div key={n} style={{position: 'absolute', left: 190 + col * 192 + row * 96 - 90, top: 380 + row * 360 + 130, width: 180, textAlign: 'center', fontFamily: F.mono, fontSize: 15, letterSpacing: 3, color: P.boneDim, opacity: ip(f, [grid + i * 3 + 10, grid + i * 3 + 20], [0, 1])}}>
							T. {n}
						</div>
					);
				})}
				<div style={{position: 'absolute', right: 120, top: 90, fontFamily: F.serif, fontStyle: 'italic', fontSize: 160, color: P.bloodHot, opacity: ip(f, [grid + 40, grid + 60], [0, 1])}}>17</div>
			</AbsoluteFill>
			<Tag kind="confirmed" start={10} source="Tainted characters · figures are original, not game art" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c4d: the Lost and the Keeper return */
export const S_c4d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const close = seg.dur - 50;
	return (
		<AbsoluteFill>
			<Ground tone="#0b0606" seed={45} />
			<AbsoluteFill style={{opacity: ip(f, [close, close + 30], [1, 0])}}>
				{/* left: hex column; right: dirt */}
				<AbsoluteFill style={{width: 960, overflow: 'hidden', fontFamily: F.mono, fontSize: 20, lineHeight: '28px', color: 'rgba(159,232,238,0.12)', padding: 20}}>
					{new Array(40).fill(0).map((_, r) => (
						<div key={r}>{new Array(14).fill(0).map((_, k) => Math.floor(random(`k${r}${k}${Math.floor(f / 4)}`) * 256).toString(16).padStart(2, '0').toUpperCase()).join(' ')}</div>
					))}
				</AbsoluteFill>
				<AbsoluteFill style={{left: 960, background: 'linear-gradient(#1e140d, #2c1d12)'}}>
					<Dust n={30} seed="dd" color="#6b4c34" fall size={3} opacity={0.6} />
				</AbsoluteFill>
				<Svg>
					<Figure x={480} y={540} s={1.8} taint={ip(f, [20, 70], [0, 1])} seed="tl" color="#cfd8ea" />
					<Figure x={1440} y={540} s={1.8} taint={ip(f, [30, 80], [0, 1])} seed="tk" color={P.tallow} />
				</Svg>
				<div style={{position: 'absolute', left: 0, width: 960, top: 820, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: P.bone, opacity: ip(f, [10, 26], [0, 1])}}>Tainted Lost</div>
				<div style={{position: 'absolute', left: 960, width: 960, top: 820, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 70, color: P.bone, opacity: ip(f, [24, 40], [0, 1])}}>Tainted Keeper</div>
			</AbsoluteFill>
			<Center style={{opacity: ip(f, [l1 + 60, l1 + 80], [0, 1]) * ip(f, [close, close + 20], [1, 0]), justifyContent: 'flex-start', paddingTop: 110}}>
				<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: P.boneDim}}>FROM THE FILES · FROM THE GROUND · FROM BEHIND A HIDDEN DOOR</div>
			</Center>
			<Tag kind="confirmed" start={10} end={close} />
			<Bug />
		</AbsoluteFill>
	);
};

