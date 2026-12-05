import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Center, Draw, Dust, ease, F, Flash, Ground, ip, P, SceneProps, Shake, Stamp, Svg, Tag, Thread, Type, Words} from '../kit';
import {DigScene} from '../three';

const FILES = ['isaac', 'magdalene', 'cain', 'judas', '???', 'eve', 'samson', 'azazel', 'lazarus', 'eden', 'the lost', 'lilith'];

/* c2a: Afterbirth; the character that isn't in the files */
export const S_c2a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const miss = at(seg, 1, 20);
	const fall = at(seg, 2, 10);
	return (
		<AbsoluteFill>
			<Ground tone="#06080a" seed={21} stain="rgba(60,120,140,0.07)" />
			<Stamp top="OCT 30 · 2015" bottom="THE BINDING OF ISAAC: AFTERBIRTH" start={at(seg, 0, 6)} />
			<Cam dur={seg.dur} s={[1, 1.08]}>
				<div style={{position: 'absolute', left: 760, top: 210, fontFamily: F.mono, fontSize: 30, lineHeight: '50px', color: P.tv}}>
					<div style={{opacity: ip(f, [16, 26], [0, 1]), color: P.boneDim}}>/characters</div>
					{[...FILES, 'keeper'].map((n, i) => {
						const s = 24 + i * 4;
						const isK = n === 'keeper';
						const dropT = Math.max(0, f - fall - random('fd' + i) * 30);
						const y = dropT * dropT * 0.35;
						const o = ip(f, [s, s + 6], [0, 1]) * ip(f, [fall + 20, fall + 70], [1, 0]);
						return (
							<div key={n} style={{opacity: isK ? ip(f, [miss - 30, miss - 20], [0, 1]) * ip(f, [fall + 20, fall + 70], [1, 0]) : o, translate: `0 ${y}px`, rotate: `${dropT * (random('fr' + i) - 0.5) * 0.8}deg`}}>
								{isK ? (
									<span style={{color: f >= miss ? P.bloodHot : P.tv}}>
										└─ keeper {f >= miss ? <span style={{background: 'rgba(216,52,43,0.25)', padding: '0 10px'}}>FILE NOT FOUND</span> : ''}
									</span>
								) : (
									<span style={{opacity: 0.7}}>├─ {n}</span>
								)}
							</div>
						);
					})}
				</div>
			</Cam>
			<Center style={{opacity: ip(f, [fall + 30, fall + 50], [0, 1])}}>
				<Words text="It wasn't in the code at all." start={fall + 30} size={86} italic />
			</Center>
			<Tag kind="confirmed" start={at(seg, 1)} source="Keeper was absent from the launch build (wiki.gg, Game Detectives)" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2b: the donation machine that stops at 109 */
const Odometer: React.FC<{value: number; jam: boolean}> = ({value, jam}) => {
	const digits = String(Math.floor(value)).padStart(3, '0').split('');
	const frac = value - Math.floor(value);
	return (
		<div style={{display: 'flex', gap: 10}}>
			{digits.map((d, i) => {
				const rolling = i === 2 && !jam;
				return (
					<div key={i} style={{width: 120, height: 170, background: '#0c0a08', border: `3px solid ${jam ? P.bloodHot : '#5a4a36'}`, overflow: 'hidden', position: 'relative', boxShadow: 'inset 0 20px 30px rgba(0,0,0,0.8), inset 0 -20px 30px rgba(0,0,0,0.8)'}}>
						<div style={{position: 'absolute', width: '100%', top: rolling ? -frac * 170 : 0, fontFamily: F.mono, fontSize: 130, lineHeight: '170px', textAlign: 'center', color: jam ? P.bloodHot : P.bone}}>
							<div>{d}</div>
							<div>{(Number(d) + 1) % 10}</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};
export const S_c2b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const jamAt = at(seg, 0) + Math.round(seg.lines[0].dur * 0.55);
	const v = ip(f, [at(seg, 0), jamAt], [92, 109], (t) => t);
	const jam = f >= jamAt;
	const wall = at(seg, 1);
	const tw = at(seg, 2);
	return (
		<AbsoluteFill>
			<Ground tone="#0b0907" seed={22} />
			{/* 109 wallpaper */}
			<AbsoluteFill style={{opacity: ip(f, [wall, wall + 30], [0, 1]) * ip(f, [tw, tw + 20], [1, 0.25])}}>
				{new Array(60).fill(0).map((_, i) => {
					const s = wall + i * 1.2;
					return (
						<div key={i} style={{position: 'absolute', left: (i % 10) * 196 - 20 + (Math.floor(i / 10) % 2) * 98, top: Math.floor(i / 10) * 190 - 20, fontFamily: F.serif, fontStyle: 'italic', fontSize: 120 + random('ws' + i) * 60, color: i % 7 === 0 ? P.bloodHot : P.boneFaint, opacity: ip(f, [s, s + 10], [0, 1]), rotate: `${(random('wr' + i) - 0.5) * 20}deg`}}>
							109
						</div>
					);
				})}
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [wall - 10, wall + 10], [1, 0])}}>
				<Shake hits={[jamAt, jamAt + 9]} amp={16}>
					<Cam dur={wall} s={[0.96, 1.05]}>
						<Center>
							<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 10, color: P.boneDim, marginBottom: 30}}>GREED MODE · DONATION MACHINE</div>
							<Odometer value={v} jam={jam} />
							<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 10, color: P.bloodHot, marginTop: 34, opacity: jam ? 1 : 0}}>WILL NOT ACCEPT MORE COINS</div>
						</Center>
						{/* coins dropping */}
						<Svg>
							{new Array(14).fill(0).map((_, i) => {
								const s = at(seg, 0) + i * ((jamAt - at(seg, 0)) / 14);
								const t = (f - s) / 14;
								if (t < 0 || t > 1) return null;
								return <ellipse key={i} cx={960 + (random('cx' + i) - 0.5) * 40} cy={120 + t * t * 200} rx={22 * Math.abs(Math.cos(t * 6 + i))} ry={22} fill={P.tallow} stroke="#7a5a20" strokeWidth={3} opacity={1 - t * 0.6} />;
							})}
						</Svg>
					</Cam>
				</Shake>
				<Flash at={jamAt} color={P.bloodHot} len={12} peak={0.3} />
			</AbsoluteFill>
			{/* the tweeted key */}
			<Center style={{opacity: ip(f, [tw, tw + 14], [0, 1])}}>
				<div style={{background: 'rgba(10,8,7,0.92)', border: `1px solid ${P.boneFaint}`, padding: '44px 60px', width: 1120, boxShadow: '0 30px 80px rgba(0,0,0,0.7)', translate: `0 ${ip(f, [tw, tw + 20], [40, 0])}px`}}>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 4, color: P.boneDim}}>@edmundmcmillen · NOV 2015</div>
					<div style={{fontFamily: F.serif, fontSize: 46, color: P.bone, marginTop: 18, lineHeight: 1.2}}>i have one afterbirth code left for someone special... i hope it gets into the right hands!</div>
					<div style={{fontFamily: F.mono, fontSize: 48, color: P.bone, marginTop: 24, letterSpacing: 4}}>
						UM3lm-4Nx0-<span style={{color: P.bloodHot, background: `rgba(216,52,43,${0.3 * ip(f, [tw + 30, tw + 40], [0, 1])})`}}>109</span>x
					</div>
				</div>
			</Center>
			<Tag kind={f < tw ? 'confirmed' : 'developer'} start={8} source={f < tw ? 'day-one Afterbirth build' : 'tweet quoted verbatim, twitter.com/edmundmcmillen'} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2c: "109 was a bug" */
export const S_c2c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const stamp = at(seg, 0) + Math.round(seg.lines[0].dur * 0.8);
	const pull = at(seg, 2, 40);
	return (
		<AbsoluteFill>
			<Ground tone="#0b0807" seed={23} />
			<Candle x={60} y={40} r={50} power={0.3} />
			<AbsoluteFill style={{opacity: ip(f, [pull - 10, pull + 10], [1, 0.0])}}>
				<Cam dur={pull} s={[1.02, 1.08]}>
					<div style={{position: 'absolute', left: 170, top: 180, width: 1100}}>
						<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow}}>EDMUND McMILLEN · 2018</div>
						<div style={{fontFamily: F.serif, fontSize: 54, lineHeight: 1.25, color: P.bone, marginTop: 22}}>
							<Words text="“109 was a bug in the day one build of afterbirth that locked the donation machine at 109 because the item unlocks were missing from that build, so we joked about it being part of the arg”" start={8} size={54} align="left" stagger={1.4} lineHeight={1.25} maxWidth={1100} highlight={{bug: P.bloodHot, joked: P.tallow}} />
						</div>
					</div>
					<div style={{position: 'absolute', right: 170, top: 330, rotate: '-12deg', scale: String(ip(f, [stamp, stamp + 6], [2.2, 1], ease.out)), opacity: ip(f, [stamp, stamp + 4], [0, 1]), border: `8px solid ${P.bloodHot}`, padding: '10px 40px', fontFamily: F.display, fontSize: 150, color: P.bloodHot, letterSpacing: 8, mixBlendMode: 'screen'}}>
						BUG
					</div>
				</Cam>
			</AbsoluteFill>
			<Shake hits={[stamp]} amp={8}>
				<AbsoluteFill />
			</Shake>
			{/* the number keeps pulling */}
			<AbsoluteFill style={{opacity: ip(f, [pull, pull + 15], [0, 1])}}>
				<Svg>
					<Thread a={[420, 540]} b={[1700, 520]} start={pull + 6} len={50} sag={60} />
				</Svg>
				<div style={{position: 'absolute', left: 230 + ip(f, [pull, seg.dur], [0, 1300], ease.inOut), top: 430, fontFamily: F.serif, fontStyle: 'italic', fontSize: 200, color: P.bone}}>109</div>
			</AbsoluteFill>
			<Tag kind="developer" start={10} end={pull} source="x.com/edmundmcmillen, 2018 (quoted verbatim)" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2d: the acrostic */
const RIDDLE = ['We', 'almost', 'revealed', 'more', 'evil', 'right?'];
export const S_c2d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const show = at(seg, 1);
	const lift = at(seg, 2);
	const warm = at(seg, 3);
	const heat = ip(f, [warm - 4, warm + 30], [0, 1]);
	return (
		<AbsoluteFill>
			<Ground tone="#0a0807" seed={24} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, rgba(255,120,40,${0.28 * heat}), transparent 60%)`}} />
			<div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: P.boneDim, opacity: ip(f, [at(seg, 0), at(seg, 0) + 12], [0, 1])}}>
				@edmundmcmillen · NOVEMBER 2015
			</div>
			<Center style={{flexDirection: 'row', gap: 34, paddingBottom: 160}}>
				{RIDDLE.map((w, i) => {
					const s = show + i * 5;
					const p = ip(f, [s, s + 12], [0, 1]);
					const lp = ip(f, [lift + i * 6, lift + i * 6 + 14], [0, 1]);
					return (
						<div key={i} style={{fontFamily: F.serif, fontSize: 92, color: P.bone, opacity: p * (1 - ip(f, [warm, warm + 20], [0, 0.6]))}}>
							<span style={{color: lp > 0.5 ? P.tallow : P.bone, textShadow: lp > 0.5 ? `0 0 24px ${P.ember}` : 'none'}}>{w[0]}</span>
							{w.slice(1)}
						</div>
					);
				})}
			</Center>
			<Center style={{flexDirection: 'row', gap: 18, paddingTop: 300}}>
				{'WARMER'.split('').map((c, i) => {
					const lp = ip(f, [lift + i * 6, lift + i * 6 + 20], [0, 1], ease.out);
					return (
						<div key={i} style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 170 + heat * 30, color: P.tallow, opacity: lp, translate: `0 ${(1 - lp) * -120}px`, textShadow: `0 0 ${40 * heat}px ${P.ember}`}}>
							{c}
						</div>
					);
				})}
			</Center>
			<Center style={{paddingTop: 760, opacity: ip(f, [warm, warm + 10], [0, 1])}}>
				<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 12, color: P.ember}}>CONFIRMED BY McMILLEN WHEN PLAYERS SENT IT BACK</div>
			</Center>
			<Tag kind="community" start={show} source="GamesRadar · Game Detectives wiki" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2e: People Are Strange -> The Lost Boys -> Santa Cruz (schematic map) */
const COAST = 'M 260 120 C 340 300 380 420 470 520 C 560 610 700 640 820 650 C 980 662 1100 700 1220 790 C 1330 870 1380 960 1420 1080';
export const S_c2e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const map = at(seg, 1);
	const spin = f * 2.2;
	return (
		<AbsoluteFill>
			<Ground tone="#080a0c" seed={25} stain="rgba(40,70,110,0.12)" />
			{/* record + film */}
			<AbsoluteFill style={{opacity: ip(f, [map - 12, map + 10], [1, 0])}}>
				<Cam dur={map} s={[1, 1.1]} x={[0, -80]}>
					<div style={{position: 'absolute', left: 260, top: 240, width: 600, height: 600, borderRadius: 600, background: 'repeating-radial-gradient(circle, #141414 0 3px, #0b0b0b 3px 6px)', rotate: `${spin}deg`, boxShadow: '0 30px 80px rgba(0,0,0,0.8)'}}>
						<div style={{position: 'absolute', left: 200, top: 200, width: 200, height: 200, borderRadius: 200, background: P.blood, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<div style={{width: 18, height: 18, borderRadius: 18, background: P.void}} />
						</div>
						<div style={{position: 'absolute', left: 300, top: 0, width: 3, height: 300, background: 'linear-gradient(transparent, rgba(255,255,255,0.15), transparent)'}} />
					</div>
					<div style={{position: 'absolute', left: 980, top: 330, width: 760}}>
						<Words text="“People Are Strange”" start={at(seg, 0, 20)} size={84} italic align="left" />
						<div style={{height: 2, background: P.bloodHot, width: ip(f, [at(seg, 0, 40), at(seg, 0, 70)], [0, 1]) * 560, margin: '30px 0'}} />
						<div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, color: P.boneDim, opacity: ip(f, [at(seg, 0, 60), at(seg, 0, 80)], [0, 1])}}>OPENING SONG OF</div>
						<div style={{fontFamily: F.serif, fontSize: 96, color: P.bone, opacity: ip(f, [at(seg, 0, 70), at(seg, 0, 90)], [0, 1])}}>The Lost Boys <span style={{fontSize: 50, color: P.boneDim}}>(1987)</span></div>
					</div>
				</Cam>
			</AbsoluteFill>
			{/* schematic coastline */}
			<AbsoluteFill style={{opacity: ip(f, [map - 4, map + 14], [0, 1])}}>
				<Cam dur={seg.dur - map} s={[1.25, 1.0]} origin="60% 55%">
					<BoilDefs id="b2e" scale={3} />
					<Svg filter="url(#b2e)">
						<path d={`${COAST} L 1920 1080 L 1920 0 L 260 0 Z`} fill="rgba(30,60,90,0.35)" opacity={ip(f, [map + 20, map + 40], [0, 1])} />
						<Draw d={COAST} start={map} len={40} stroke={P.bone} w={3} />
						{new Array(8).fill(0).map((_, i) => (
							<Draw key={i} d={`M ${1000 + i * 70} ${560 - i * 40} q 30 -10 60 0`} start={map + 30 + i * 3} len={12} stroke="rgba(233,222,198,0.25)" w={2} />
						))}
						<circle cx={835} cy={651} r={14 + 6 * Math.sin(f * 0.15)} fill="none" stroke={P.bloodHot} strokeWidth={3} opacity={ip(f, [map + 40, map + 50], [0, 1])} />
						<circle cx={835} cy={651} r={7} fill={P.bloodHot} opacity={ip(f, [map + 40, map + 50], [0, 1])} />
					</Svg>
					<div style={{position: 'absolute', left: 700, top: 700, opacity: ip(f, [map + 46, map + 60], [0, 1])}}>
						<div style={{fontFamily: F.serif, fontSize: 64, color: P.bone}}>Santa Cruz</div>
						<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.boneDim}}>BOARDWALK · CALIFORNIA</div>
					</div>
					<div style={{position: 'absolute', left: 1250, top: 400, fontFamily: F.mono, fontSize: 18, letterSpacing: 6, color: P.boneFaint, opacity: ip(f, [map + 40, map + 60], [0, 1])}}>PACIFIC OCEAN</div>
				</Cam>
				<Tag kind="reconstruction" start={map + 20} source="schematic map, not to scale" y={70} />
			</AbsoluteFill>
			<Tag kind="community" start={10} source="GamesRadar · wiki.gg Keeper ARG" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2f: the missing poster on a real wall */
export const S_c2f: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const torn = at(seg, 2);
	const l3 = at(seg, 3);
	const d3 = seg.lines[3].dur;
	const digits = [l3 + Math.round(d3 * 0.45), l3 + Math.round(d3 * 0.65), l3 + Math.round(d3 * 0.86)];
	const beamX = 50 + noise2D('beam', f * 0.008, 0) * 22;
	const beamY = 45 + noise2D('beam', f * 0.008, 4) * 12;
	return (
		<AbsoluteFill style={{background: '#050505'}}>
			<Stamp top="NOV 13 · 2015" bottom="SANTA CRUZ · THE REAL WORLD" start={at(seg, 0, 6)} />
			<Cam dur={seg.dur} s={[1, 1.5]} y={[0, -250]} x={[0, 0]} origin="50% 75%">
				{/* brick wall */}
				<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #2a1a14 0 4px, #4a2d22 4px 62px), #3a2219', opacity: 0.9}} />
				<AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.5) 0 4px, transparent 4px 132px)', WebkitMaskImage: 'repeating-linear-gradient(0deg, black 0 66px, transparent 66px 132px)'}} />
				<AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.5) 0 4px, transparent 4px 132px)', translate: '66px 66px', WebkitMaskImage: 'repeating-linear-gradient(0deg, black 0 66px, transparent 66px 132px)'}} />
				{/* poster */}
				<div style={{position: 'absolute', left: 660, top: 110, width: 600, height: 840, background: 'linear-gradient(170deg, #e9e1cf, #cfc3a6)', rotate: '-1.5deg', boxShadow: '0 20px 50px rgba(0,0,0,0.7)', opacity: ip(f, [at(seg, 1) - 10, at(seg, 1) + 10], [0, 1]), color: P.ink, fontFamily: F.sans}}>
					<div style={{fontFamily: F.display, fontSize: 130, textAlign: 'center', letterSpacing: 6, marginTop: 30}}>MISSING</div>
					<div style={{margin: '10px auto', width: 300, height: 300, background: '#bdb197', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden'}}>
						<svg width={300} height={300}>
							<circle cx={150} cy={130} r={70} fill="#3a2e22" />
							<path d="M 40 300 Q 150 170 260 300 Z" fill="#3a2e22" />
						</svg>
					</div>
					{new Array(4).fill(0).map((_, i) => (
						<div key={i} style={{height: 10, background: 'rgba(27,20,16,0.35)', margin: '16px 70px', width: `${60 + random('pl' + i) * 25}%`}} />
					))}
					{/* tear-off tabs with phone number */}
					<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 170, display: 'flex', borderTop: '2px dashed rgba(27,20,16,0.4)'}}>
						{new Array(7).fill(0).map((_, i) => {
							const gone = i >= 4;
							return (
								<div key={i} style={{flex: 1, borderRight: '2px dashed rgba(27,20,16,0.3)', writingMode: 'vertical-rl', fontFamily: F.mono, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: gone ? 0.1 : 1}}>
									•••-••••
								</div>
							);
						})}
					</div>
					<div style={{position: 'absolute', bottom: 190, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 46, letterSpacing: 6}}>
						•••-•
						{digits.map((d, i) => (
							<span key={i} style={{display: 'inline-block', width: 44, borderBottom: `3px solid ${P.ink}`, marginLeft: 6, color: P.bloodHot, fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, lineHeight: '50px', opacity: ip(f, [d, d + 4], [0, 1]), scale: String(ip(f, [d, d + 6], [1.8, 1]))}}>
								{['1', '0', '9'][i]}
							</span>
						))}
					</div>
					<div style={{position: 'absolute', bottom: 160, right: 40, width: 200, height: 6, background: P.bloodHot, opacity: ip(f, [torn + 10, torn + 20], [0, 0.8]), rotate: '-3deg'}} />
				</div>
			</Cam>
			{/* flashlight */}
			<AbsoluteFill style={{background: `radial-gradient(circle at ${beamX}% ${beamY}%, transparent 0%, transparent 18%, rgba(0,0,0,0.85) 38%)`}} />
			<Dust n={50} seed="rain" color="#9fb0c8" opacity={0.25} fall speed={6} size={1.5} />
			<Tag kind="community" start={at(seg, 1)} source="real-world find, Nov 13 2015 · poster re-drawn, number hidden" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2g: the dig ends; a doll in the dirt */
export const S_c2g: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const strikes = [at(seg, 1) + 20, at(seg, 1) + 52, at(seg, 1) + 84, at(seg, 1) + 116];
	const reveal = at(seg, 2) - 8;
	const q = at(seg, 3);
	return (
		<AbsoluteFill>
			<Shake hits={strikes} amp={5}>
				<DigScene
					keys={[
						{f: 0, pos: [1.6, 2.2, 3.4], look: [0, -0.2, 0]},
						{f: reveal, pos: [0.4, 1.4, 1.9], look: [0, -0.4, 0.1]},
						{f: seg.dur, pos: [0.1, 1.0, 1.2], look: [0, -0.5, 0.2]},
					]}
					depth={[0, reveal, 0.3, 0.75]}
					hits={strikes}
					doll={[reveal - 30, reveal + 30]}
					beam={reveal}
					shovel={f < reveal + 10}
				/>
			</Shake>
			<Dust n={40} seed="c2g" opacity={0.25} size={2} />
			<AbsoluteFill style={{opacity: ip(f, [reveal, reveal + 16], [0, 1]) * ip(f, [q - 8, q], [1, 0])}}>
				<Center style={{justifyContent: 'flex-end', paddingBottom: 120}}>
					<Words text="The Keeper" start={reveal + 4} size={120} italic />
				</Center>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [q, q + 14], [0, 1]), background: 'linear-gradient(to top, rgba(5,4,4,0.92) 0%, rgba(5,4,4,0.5) 45%, transparent 70%)'}}>
				<div style={{position: 'absolute', left: 150, bottom: 140, width: 1500}}>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow}}>EDMUND McMILLEN · 2024</div>
					<Words text="“Remember when I did that crazy ARG that ended with someone digging up the keeper!?”" start={q + 6} size={58} align="left" stagger={2} maxWidth={1500} />
				</div>
			</AbsoluteFill>
			<Tag kind={f < q ? 'reconstruction' : 'developer'} start={8} source={f < q ? 'dig scene is a 3D reconstruction' : 'x.com/edmundmcmillen (quoted verbatim)'} y={70} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c2h: patch, then files vs earth */
export const S_c2h: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const split = at(seg, 1) - 6;
	const right = at(seg, 2) - 4;
	const sp = ip(f, [split, split + 20], [0, 1], ease.inOut);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{opacity: 1 - sp}}>
				<Ground tone="#0a0807" seed={28} />
				<Center>
					<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 10, color: P.boneDim, marginBottom: 30}}>PATCH · AFTERBIRTH</div>
					<div style={{fontFamily: F.mono, fontSize: 56, color: P.tv}}>
						<Type text="+ added character: THE KEEPER" start={at(seg, 0, 10)} cps={22} size={56} color={P.tv} />
					</div>
					<div style={{fontFamily: F.mono, fontSize: 28, color: P.boneDim, marginTop: 26, opacity: ip(f, [at(seg, 0, 80), at(seg, 0, 95)], [0, 1])}}>unlock: through the Greed Mode donation machine</div>
				</Center>
			</AbsoluteFill>
			{/* split: files vs earth */}
			<AbsoluteFill style={{opacity: sp}}>
				<AbsoluteFill style={{clipPath: `polygon(0 0, ${ip(f, [split, split + 24], [0, 54], ease.inOut)}% 0, ${ip(f, [split, split + 24], [0, 46], ease.inOut)}% 100%, 0 100%)`, background: '#04080a'}}>
					<AbsoluteFill style={{fontFamily: F.mono, fontSize: 22, lineHeight: '30px', color: 'rgba(159,232,238,0.22)', padding: 30, overflow: 'hidden'}}>
						{new Array(36).fill(0).map((_, r) => (
							<div key={r}>
								{new Array(20)
									.fill(0)
									.map((_, k) => Math.floor(random(`sh${r}-${k}-${Math.floor(f / 3)}`) * 256).toString(16).padStart(2, '0').toUpperCase())
									.join(' ')}
							</div>
						))}
					</AbsoluteFill>
					<div style={{position: 'absolute', left: 140, top: 420}}>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: P.bone}}>The Lost</div>
						<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 6, color: P.tv, marginTop: 10}}>PULLED OUT OF THE FILES · IN DAYS</div>
					</div>
				</AbsoluteFill>
				<AbsoluteFill style={{clipPath: `polygon(${ip(f, [right, right + 24], [100, 54], ease.inOut)}% 0, 100% 0, 100% 100%, ${ip(f, [right, right + 24], [100, 46], ease.inOut)}% 100%)`}}>
					<Ground tone="#2a1a10" seed={29} stain="rgba(0,0,0,0.4)" texture={0.5} />
					<Dust n={50} seed="earth" color="#6b4c34" fall size={3} opacity={0.7} />
					<div style={{position: 'absolute', right: 140, top: 420, textAlign: 'right'}}>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 110, color: P.bone}}>The Keeper</div>
						<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 6, color: P.tallow, marginTop: 10}}>PULLED OUT OF THE EARTH</div>
					</div>
				</AbsoluteFill>
				<Svg>
					<line x1={ip(f, [split, split + 24], [0, 1036], ease.inOut)} y1={0} x2={ip(f, [split, split + 24], [0, 884], ease.inOut)} y2={1080} stroke={P.bloodHot} strokeWidth={3} />
				</Svg>
			</AbsoluteFill>
			<Tag kind="confirmed" start={10} end={split} source="Kotaku · TV Tropes · GamesRadar (coin count differs by source)" />
			<Bug />
		</AbsoluteFill>
	);
};

