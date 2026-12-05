import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from "remotion";
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Card, Center, Draw, Dust, ease, F, Flash, Glitch, Ground, ip, lineEnd, P, SceneProps, Shake, Stamp, Svg, Tag, Thread, Type, Words} from '../kit';

const ROSTER = ['ISAAC', 'MAGDALENE', 'CAIN', 'JUDAS', '???', 'EVE', 'SAMSON', 'AZAZEL', 'LAZARUS', 'EDEN', ''];

/* c1a: Rebirth roster with one empty slot */
export const S_c1a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const reveal = at(seg, 2);
	return (
		<AbsoluteFill>
			<Ground tone="#0b0807" seed={11} />
			<Candle x={72} y={60} r={40} power={0.35} />
			<Cam dur={seg.dur} s={[1, 1.55]} x={[0, -420]} y={[0, -180]} e={ease.inOut} origin="50% 50%">
				<AbsoluteFill style={{padding: '250px 180px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 34}}>
					{ROSTER.map((n, i) => {
						const s = 10 + i * 4;
						const p = ip(f, [s, s + 14], [0, 1]);
						const last = i === ROSTER.length - 1;
						const glow = last ? ip(f, [reveal - 20, reveal + 10], [0, 1]) : 0;
						return (
							<div
								key={i}
								style={{
									height: 120,
									border: `2px ${last ? 'dashed' : 'solid'} ${last ? `rgba(233,222,198,${0.3 + glow * 0.6})` : P.boneFaint}`,
									opacity: p,
									translate: `0 ${(1 - p) * 30}px`,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									fontFamily: last ? F.serif : F.mono,
									fontStyle: last ? 'italic' : 'normal',
									fontSize: last ? 64 : 30,
									letterSpacing: last ? 0 : 6,
									color: last ? P.bone : P.boneDim,
									background: last ? `rgba(200,210,235,${glow * 0.08})` : 'rgba(0,0,0,0.25)',
									boxShadow: last ? `0 0 ${60 * glow}px rgba(200,215,240,${0.35 * glow})` : 'none',
								}}
							>
								{last ? (f >= reveal ? <Words text="The Lost" start={reveal} size={64} italic stagger={4} /> : '?') : n}
							</div>
						);
					})}
				</AbsoluteFill>
			</Cam>
			<Stamp top="NOV 04 · 2014" bottom="THE BINDING OF ISAAC: REBIRTH" start={at(seg, 0, 6)} />
			<Tag kind="confirmed" start={at(seg, 0, 20)} source="release date" />
			<Dust n={40} seed="c1a" opacity={0.2} size={2} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c1b: one heart, one hit; rumors drift */
const HEART = 'M 960 640 C 860 560 780 500 780 420 C 780 360 830 320 885 320 C 925 320 950 345 960 370 C 970 345 995 320 1035 320 C 1090 320 1140 360 1140 420 C 1140 500 1060 560 960 640 Z';
const RUMORS = ['four deaths', 'in order', 'Isaac first', 'then Magdalene', 'it has to be Satan', 'it works, I swear', 'only on purpose', 'who told you?'];
export const S_c1b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const hit = at(seg, 0) + Math.round(seg.lines[0].dur * 0.62);
	const broken = f >= hit;
	const split = ip(f, [hit, hit + 20], [0, 1]);
	const heartOut = ip(f, [at(seg, 1) - 10, at(seg, 1) + 10], [1, 0]);
	return (
		<AbsoluteFill>
			<Ground tone="#0a0707" seed={12} />
			<BoilDefs id="b1b" scale={4} />
			<Shake hits={[hit]} amp={18}>
				<Svg filter="url(#b1b)" style={{opacity: heartOut}}>
					<g transform={`translate(${-split * 40} ${split * 30}) rotate(${-split * 8} 960 480)`} style={{clipPath: broken ? 'polygon(0 0, 50% 0, 47% 40%, 52% 55%, 48% 100%, 0 100%)' : 'none'}}>
						<Draw d={HEART} start={8} len={30} stroke={P.bone} w={6} />
					</g>
					<g transform={`translate(${split * 40} ${split * 30}) rotate(${split * 8} 960 480)`} style={{clipPath: broken ? 'polygon(50% 0, 100% 0, 100% 100%, 48% 100%, 52% 55%, 47% 40%)' : 'none'}}>
						<Draw d={HEART} start={8} len={30} stroke={P.bone} w={6} />
					</g>
				</Svg>
				<Center style={{paddingTop: 560, opacity: heartOut}}>
					<div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: 14, color: broken ? P.bloodHot : P.boneDim}}>{broken ? 'ONE HIT · RUN OVER' : 'NO HEALTH TO SPEAK OF'}</div>
				</Center>
			</Shake>
			<Flash at={hit} color={P.bloodHot} len={14} peak={0.45} />
			{/* playground rumors */}
			{RUMORS.map((r, i) => {
				const s = at(seg, 1) + i * 9;
				const z = 0.5 + random('rz' + i) * 0.8;
				const x = 160 + (i % 4) * 400 + random('rx' + i) * 160;
				const y = 170 + Math.floor(i / 4) * 420 + (i % 2) * 180 + random('ry' + i) * 60;
				const o = ip(f, [s, s + 20], [0, 1]) * (0.35 + 0.5 * z);
				return (
					<div key={i} style={{position: 'absolute', left: x + (f - s) * 0.6 * z, top: y + noise2D('rr' + i, f * 0.02, 0) * 14, fontFamily: F.serif, fontStyle: 'italic', fontSize: 34 + z * 40, color: P.bone, opacity: o, filter: `blur(${(1.3 - z) * 2}px)`}}>
						{r}
					</div>
				);
			})}
			<Tag kind="interpretation" start={at(seg, 1, 10)} source="rumour fragments are illustrative" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c1c: the four-death ritual as dealt cards */
const Bomb: React.FC<{lit?: boolean}> = ({lit}) => (
	<g>
		<circle cx={0} cy={10} r={52} fill="none" stroke={P.ink} strokeWidth={6} />
		<path d="M 30 -30 Q 50 -60 80 -62" stroke={P.ink} strokeWidth={5} fill="none" />
		{lit ? <circle cx={84} cy={-64} r={9} fill={P.bloodHot} /> : null}
	</g>
);
const GLYPHS: React.ReactNode[] = [
	<Bomb key="a" lit />,
	<g key="b">
		<Bomb />
		<path d="M -80 60 A 90 90 0 1 1 -40 90" fill="none" stroke={P.blood} strokeWidth={5} />
		<path d="M -40 90 l -6 -22 m 6 22 l -22 -4" stroke={P.blood} strokeWidth={5} />
	</g>,
	<g key="c">
		<path d="M -70 -80 L -40 40 Q -60 70 -20 76 L 80 76 Q 96 50 60 40 L 20 28 L 10 -80 Z" fill={P.ink} opacity={0.85} />
		<path d="M -90 92 L 100 92" stroke={P.blood} strokeWidth={6} />
	</g>,
	<g key="d">
		<path d="M -70 40 Q -90 -40 -40 -90 Q -60 -20 -20 10 M 70 40 Q 90 -40 40 -90 Q 60 -20 20 10" fill="none" stroke={P.ink} strokeWidth={7} strokeLinejoin="round" />
		<circle cx={0} cy={50} r={30} fill="none" stroke={P.blood} strokeWidth={5} />
	</g>,
];
const DEATHS = [
	['I', 'ISAAC', 'to a Mulliboom', 'BASEMENT'],
	['II', 'MAGDALENE', 'to her own bomb', 'CAVES'],
	['III', 'JUDAS', "under Mom's Foot", 'CRUSHED'],
	['IV', 'AZAZEL', 'killed by Satan', 'SHEOL'],
];
export const S_c1c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const xs = [390, 790, 1190, 1590];
	return (
		<AbsoluteFill>
			<Ground tone="#120707" seed={13} stain="rgba(150,20,20,0.18)" />
			<Candle x={50} y={40} r={60} power={0.45} />
			<Cam dur={seg.dur} s={[1.12, 1.0]} x={[-60, 40]}>
				{DEATHS.map((d, i) => {
					const s = at(seg, i) - 4;
					const flip = ip(f, [s + 6, s + 20], [0, 1], ease.inOut);
					const front = flip > 0.5;
					return (
						<Card key={i} x={xs[i] - 30} y={520} w={330} h={520} rot={(i - 1.5) * 2.5} start={s} pin={false} paper={front ? P.paper : '#2a1512'} drop={-120}>
							<div style={{position: 'absolute', inset: 0, scale: `${Math.abs(1 - flip * 2)} 1`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
								{front ? (
									<>
										<div style={{fontFamily: F.serif, fontSize: 56, color: P.blood}}>{d[0]}</div>
										<svg width={240} height={230} viewBox="-120 -110 240 230">
											{GLYPHS[i]}
										</svg>
										<div style={{fontFamily: F.mono, fontSize: 30, letterSpacing: 5, fontWeight: 700}}>{d[1]}</div>
										<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 34, marginTop: 8}}>{d[2]}</div>
										<div style={{fontFamily: F.mono, fontSize: 17, letterSpacing: 6, marginTop: 14, color: P.blood}}>{d[3]}</div>
									</>
								) : (
									<div style={{width: 260, height: 440, border: `2px solid ${P.boneFaint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.serif, fontSize: 120, color: P.boneFaint}}>✝</div>
								)}
							</div>
						</Card>
					);
				})}
				<Svg>
					{[0, 1, 2].map((i) => (
						<Thread key={i} a={[xs[i] - 30 + 120, 830]} b={[xs[i + 1] - 30 - 120, 830]} start={at(seg, 4) + i * 6} sag={50} />
					))}
				</Svg>
			</Cam>
			<Center style={{justifyContent: 'flex-end', paddingBottom: 90}}>
				<div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 16, color: P.bloodHot, opacity: ip(f, [at(seg, 4), at(seg, 4) + 15], [0, 1])}}>FOUR DEATHS · IN ORDER</div>
			</Center>
			<Tag kind="community" start={at(seg, 0, 10)} source="Rebirth unlock, as documented by the community wiki" y={70} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c1d: jigsaw pieces of the last will, then thousands of players linked */
const piece = (x: number, y: number, s: number) =>
	`M ${x} ${y} h ${s * 0.38} c 0 -${s * 0.2} ${s * 0.24} -${s * 0.2} ${s * 0.24} 0 h ${s * 0.38} v ${s * 0.38} c ${s * 0.2} 0 ${s * 0.2} ${s * 0.24} 0 ${s * 0.24} v ${s * 0.38} h -${s} Z`;
export const S_c1d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const zoomOut = at(seg, 1);
	const sc = ip(f, [zoomOut, zoomOut + 70], [1, 0.22], ease.inOut);
	const nodes = new Array(140).fill(0).map((_, i) => ({x: random('nx' + i) * 1920, y: random('ny' + i) * 1080}));
	return (
		<AbsoluteFill>
			<Ground tone="#0a0807" seed={14} />
			<Candle x={50} y={50} r={40} power={0.3} />
			<Svg style={{opacity: ip(f, [zoomOut + 20, zoomOut + 60], [0, 1])}}>
				{nodes.map((n, i) => {
					const j = (i * 7 + 3) % nodes.length;
					const s = zoomOut + 30 + (i % 40) * 2;
					return (
						<g key={i}>
							<Draw d={`M ${n.x} ${n.y} L ${nodes[j].x} ${nodes[j].y}`} start={s} len={30} stroke="rgba(233,222,198,0.12)" w={1.5} />
							<circle cx={n.x} cy={n.y} r={3 + random('nr' + i) * 3} fill={P.tallow} opacity={ip(f, [s, s + 10], [0, 0.8]) * (0.6 + 0.4 * noise2D('nf' + i, f * 0.05, 0))} />
						</g>
					);
				})}
			</Svg>
			<AbsoluteFill style={{scale: String(sc)}}>
				<Card x={960} y={540} w={720} h={900} start={4} pin={false}>
					<div style={{padding: '70px 80px', fontFamily: F.serif}}>
						<div style={{fontSize: 70, fontStyle: 'italic', textAlign: 'center'}}>Last Will</div>
						<div style={{height: 2, background: P.ink, opacity: 0.4, margin: '24px 0 30px'}} />
						{new Array(7).fill(0).map((_, i) => (
							<div key={i} style={{height: 12, background: 'rgba(27,20,16,0.2)', margin: '22px 0', width: `${70 + random('lw' + i) * 30}%`}} />
						))}
					</div>
					<svg width={720} height={900} style={{position: 'absolute', left: 0, top: 0}}>
						{[0, 1, 2, 3, 4].map((k) => {
							const s = 20 + k * 10;
							const p = ip(f, [s, s + 24], [0, 1], ease.out);
							const tx = 180 + (k % 3) * 150;
							const ty = 470 + Math.floor(k / 3) * 150;
							const fx = (random('px' + k) - 0.5) * 1600;
							const fy = (random('py' + k) - 0.5) * 1200;
							return (
								<g key={k} transform={`translate(${(1 - p) * fx} ${(1 - p) * fy}) rotate(${(1 - p) * 90} ${tx} ${ty})`} opacity={p}>
									<path d={piece(tx - 60, ty - 60, 120)} fill={k === 4 ? P.blood : '#8a7656'} stroke={P.ink} strokeWidth={3} />
								</g>
							);
						})}
					</svg>
				</Card>
			</AbsoluteFill>
			<Center style={{justifyContent: 'flex-end', paddingBottom: 110}}>
				<div style={{opacity: ip(f, [zoomOut + 50, zoomOut + 70], [0, 1])}}>
					<Words text="thousands of players, comparing notes" start={zoomOut + 50} size={58} italic color={P.bone} />
				</div>
			</Center>
			<Tag kind="community" start={at(seg, 0, 10)} source="hint design per community wiki" y={70} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c1e: the datamine */
const hexRow = (r: number, f: number) =>
	new Array(16)
		.fill(0)
		.map((_, k) => Math.floor(random(`h${r}-${k}-${Math.floor(f / 2)}`) * 256).toString(16).padStart(2, '0').toUpperCase())
		.join(' ');
export const S_c1e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const dm = at(seg, 1);
	const found = dm + Math.round(seg.lines[1].dur * 0.6);
	const scroll = f * 26;
	return (
		<AbsoluteFill style={{background: '#030405'}}>
			{/* line 0: the network snaps */}
			<AbsoluteFill style={{opacity: ip(f, [0, 6, dm - 8, dm], [0, 1, 1, 0])}}>
				<Center>
					<Words text="That is not what happened." start={4} size={90} italic stagger={4} />
				</Center>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [dm - 4, dm + 8], [0, 1])}}>
				<Glitch from={found - 4} to={found + 10} amt={14}>
					<AbsoluteFill style={{fontFamily: F.mono, fontSize: 24, lineHeight: '34px', color: 'rgba(159,232,238,0.35)', padding: '0 140px', overflow: 'hidden'}}>
						<div style={{translate: `0 ${-(scroll % 34)}px`}}>
							{new Array(34).fill(0).map((_, r) => {
								const row = r + Math.floor(scroll / 34);
								const off = (row * 16).toString(16).padStart(8, '0').toUpperCase();
								const isHit = f >= found && r === 15;
								return (
									<div key={r} style={{color: isHit ? P.bone : undefined, background: isHit ? 'rgba(216,52,43,0.35)' : 'transparent'}}>
										{off}  {isHit ? '54 48 45 20 4C 4F 53 54 00 00 00 00 00 00 00 00   THE LOST' : hexRow(row, f >= found ? found : f)}
									</div>
								);
							})}
						</div>
					</AbsoluteFill>
				</Glitch>
				<div style={{position: 'absolute', left: 140, top: 90}}>
					<Type text={'> unpacking game files\n> searching for unlock conditions...'} start={dm + 4} cps={40} size={26} color={P.tv} />
				</div>
				<Center style={{opacity: ip(f, [found + 8, found + 20], [0, 1])}}>
					<div style={{background: 'rgba(3,4,5,0.85)', padding: '30px 70px', border: `2px solid ${P.bloodHot}`}}>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color: P.bone}}>within days</div>
					</div>
				</Center>
			</AbsoluteFill>
			<Flash at={found} color={P.bloodHot} len={10} peak={0.4} />
			<Tag kind="confirmed" start={dm + 20} source="Siliconera, Destructoid, Kotaku (2014–15) · data view illustrative" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c1f: "disheartening", the pushback, and the lock that goes underground */
export const S_c1f: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	const l2 = at(seg, 2);
	const sink = ip(f, [lineEnd(seg, 3) - 30, seg.dur], [0, 1], ease.in);
	return (
		<AbsoluteFill>
			<Ground tone="#0b0807" seed={15} />
			<Candle x={30} y={45} r={45} power={0.35} />
			<AbsoluteFill style={{opacity: ip(f, [l2 - 10, l2 + 6], [1, 0])}}>
				<Cam dur={l2} s={[1, 1.08]}>
					<Center style={{alignItems: 'flex-start', paddingLeft: 190}}>
						<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: P.boneDim, marginBottom: 22, opacity: ip(f, [6, 20], [0, 1])}}>VINESAUCE INTERVIEW · EDMUND McMILLEN & TYRONE RODRIGUEZ (NICALIS)</div>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 190, color: P.bone, lineHeight: 1}}>
							<Words text="“disheartening”" start={14} size={190} italic align="left" />
						</div>
						<div style={{marginTop: 50, opacity: ip(f, [l1, l1 + 16], [0, 1]), display: 'flex', gap: 24, alignItems: 'baseline'}}>
							<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 6, color: P.tallow}}>LATER</div>
							<Words text="“Really, I didn't care!”" start={l1 + 4} size={64} italic align="left" color={P.boneDim} />
							<div style={{fontFamily: F.mono, fontSize: 18, color: P.boneDim, letterSpacing: 3}}>— McMILLEN, TO KOTAKU</div>
						</div>
					</Center>
				</Cam>
				<Tag kind="developer" start={20} source="as reported by Siliconera and Kotaku" />
			</AbsoluteFill>
			{/* the lock */}
			<AbsoluteFill style={{opacity: ip(f, [l2 - 4, l2 + 12], [0, 1]), translate: `0 ${sink * 620}px`}}>
				<BoilDefs id="b1f" scale={4} />
				<Svg filter="url(#b1f)">
					<Draw d="M 880 520 L 880 440 C 880 350 1040 350 1040 440 L 1040 520" start={l2 + 4} len={24} stroke={P.bone} w={10} />
					<Draw d="M 830 520 L 1090 520 L 1090 720 L 830 720 Z" start={l2 + 10} len={30} stroke={P.bone} w={8} fill={P.blood} fillAt={l2 + 36} />
					<circle cx={960} cy={605} r={16} fill={P.void} opacity={ip(f, [l2 + 36, l2 + 46], [0, 1])} />
					<rect x={952} y={612} width={16} height={46} fill={P.void} opacity={ip(f, [l2 + 36, l2 + 46], [0, 1])} />
				</Svg>
			</AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(to top, #1a120d ${sink * 40}%, transparent ${sink * 40 + 8}%)`}} />
			<Center style={{justifyContent: 'flex-end', paddingBottom: 130}}>
				<div style={{opacity: ip(f, [at(seg, 3), at(seg, 3) + 12], [0, 1])}}>
					<Words text="He never hid a secret the same way again." start={at(seg, 3)} size={60} italic />
				</div>
			</Center>
			<Bug />
		</AbsoluteFill>
	);
};
