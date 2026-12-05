import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Center, Draw, Dust, ease, F, Flash, Ground, ip, P, SceneProps, Shake, Svg, Tag, Thread, Words} from '../kit';
import {LakeScene} from '../three';

/** A CRT television drawn in 2D, with animated static or a solid glow. */
export const Tv: React.FC<{x: number; y: number; w: number; on: number; tint?: string; text?: string; textOn?: number}> = ({x, y, w, on, tint = P.tv, text, textOn = 0}) => {
	const f = useCurrentFrame();
	const h = w * 0.76;
	return (
		<div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, background: '#15100c', borderRadius: 26, padding: w * 0.07, boxShadow: `0 0 ${160 * on}px ${tint}55, 0 30px 60px rgba(0,0,0,0.8)`}}>
			<div style={{width: '100%', height: '100%', borderRadius: '18% / 22%', overflow: 'hidden', background: '#050606', position: 'relative'}}>
				<div style={{position: 'absolute', inset: 0, opacity: on}}>
					<svg width="100%" height="100%">
						<filter id={`tvs${Math.floor(f % 30)}`}>
							<feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={1} seed={f % 30} />
							<feColorMatrix type="saturate" values="0" />
						</filter>
						<rect width="100%" height="100%" filter={`url(#tvs${Math.floor(f % 30)})`} />
					</svg>
				</div>
				<div style={{position: 'absolute', inset: 0, background: tint, mixBlendMode: 'multiply', opacity: 0.85}} />
				<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 5px)'}} />
				{text ? (
					<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: F.mono, fontSize: w * 0.05, letterSpacing: 4, color: '#fff', opacity: textOn, textShadow: '0 0 12px #fff', padding: 30}}>
						{text}
					</div>
				) : null}
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.7))'}} />
			</div>
		</div>
	);
};

/* c5a: walls, closets, the dark; then the title */
export const S_c5a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const title = at(seg, 1) - 4;
	const panels = [
		{k: 'wall', s: at(seg, 0) + 18},
		{k: 'closet', s: at(seg, 0) + 40},
		{k: 'dark', s: at(seg, 0) + 64},
	];
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{opacity: ip(f, [title - 8, title + 8], [1, 0])}}>
				{panels.map((p, i) => {
					const o = ip(f, [p.s, p.s + 14], [0, 1]);
					return (
						<div key={p.k} style={{position: 'absolute', left: 60 + i * 610, top: 160, width: 580, height: 760, overflow: 'hidden', opacity: o, translate: `0 ${(1 - o) * 40}px`, border: `1px solid ${P.boneFaint}`}}>
							<AbsoluteFill style={{scale: String(ip(f, [p.s, seg.dur], [1.1, 1.0]))}}>
								{i === 0 ? (
									<>
										<AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #3a2a24 0 30px, #33241f 30px 60px)'}} />
										<svg width={580} height={760} style={{position: 'absolute'}}>
											<path d="M 290 120 L 270 260 L 320 330 L 280 460 L 330 600" stroke="#0a0605" strokeWidth={8} fill="none" />
											<path d="M 290 120 L 270 260 L 320 330 L 280 460 L 330 600" stroke={P.tallow} strokeWidth={2} fill="none" opacity={0.6} />
										</svg>
									</>
								) : i === 1 ? (
									<>
										<AbsoluteFill style={{background: '#2a1a12'}} />
										<div style={{position: 'absolute', left: 150, top: 120, width: 280, height: 560, background: '#000', boxShadow: 'inset 0 0 40px #000'}} />
										<div style={{position: 'absolute', left: 150, top: 120, width: 240, height: 560, background: '#4a342a', transformOrigin: 'left', rotate: '0deg', scale: '0.85 1'}} />
									</>
								) : (
									<>
										<AbsoluteFill style={{background: '#020202'}} />
										{[0, 1].map((e) => (
											<div key={e} style={{position: 'absolute', left: 250 + e * 70, top: 360, width: 18, height: 10, borderRadius: 10, background: '#ddd', opacity: 0.6 + 0.4 * Math.sin(f * 0.07 + e) * (Math.floor(f / 50) % 4 === 0 ? 0 : 1)}} />
										))}
									</>
								)}
							</AbsoluteFill>
						</div>
					);
				})}
			</AbsoluteFill>
			<Center style={{opacity: ip(f, [title, title + 14], [0, 1])}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 170, color: P.bone}}>
					The <span style={{color: P.bloodHot}}>Binding</span> of Isaac
				</div>
				<Svg style={{pointerEvents: 'none'}}>
					<Draw d="M 560 520 C 640 470 700 600 780 520 C 860 450 900 610 980 540 C 1060 470 1100 600 1180 520" start={title + 20} len={40} stroke={P.tallow} w={4} />
				</Svg>
			</Center>
			<Bug />
		</AbsoluteFill>
	);
};

/* c5b: Genesis 22, then a mother in front of a television */
export const S_c5b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const tv = at(seg, 1) - 6;
	const sin = at(seg, 2);
	const ask = at(seg, 3);
	const red = ip(f, [ask, ask + 20], [0, 1]);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{opacity: ip(f, [tv - 8, tv + 8], [1, 0])}}>
				<Ground tone="#17110b" seed={51} stain="rgba(160,110,40,0.12)" />
				<Candle x={40} y={40} r={50} power={0.55} />
				<Cam dur={tv} s={[1.0, 1.08]}>
					<div style={{position: 'absolute', left: 200, top: 210, width: 1000}}>
						<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 12, color: P.blood}}>GENESIS 22:2 · KJV</div>
						<div style={{marginTop: 30}}>
							<Words text="“Take now thy son, thine only son Isaac, whom thou lovest…”" start={14} size={76} italic align="left" color={P.bone} stagger={3} maxWidth={1000} />
						</div>
					</div>
					<BoilDefs id="b5b" scale={3} />
					<Svg filter="url(#b5b)">
						{/* altar + knife, line art */}
						<Draw d="M 1350 820 L 1750 820 L 1720 700 L 1380 700 Z" start={20} len={30} stroke={P.boneDim} w={3} />
						<Draw d="M 1420 700 L 1440 650 L 1480 700 M 1520 700 L 1550 640 L 1580 700 M 1620 700 L 1640 660 L 1670 700" start={34} len={30} stroke={P.boneDim} w={3} />
						<Draw d="M 1540 300 L 1560 540 L 1580 300 Q 1560 260 1540 300 Z M 1530 300 L 1590 300" start={44} len={30} stroke={P.bone} w={4} />
					</Svg>
				</Cam>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [tv - 4, tv + 10], [0, 1])}}>
				<Ground tone="#050506" seed={52} />
				<AbsoluteFill style={{background: `radial-gradient(ellipse at 62% 45%, ${red > 0.5 ? 'rgba(216,52,43,0.35)' : 'rgba(159,232,238,0.25)'}, transparent 55%)`}} />
				<Cam dur={seg.dur - tv} s={[1.15, 1.0]} origin="62% 45%">
					<Tv x={1190} y={470} w={620} on={ip(f, [tv + 4, tv + 16], [0, 1])} tint={red > 0.5 ? P.bloodHot : P.tv} text={f < ask ? 'HER SON · CORRUPTED BY SIN' : 'THEN · IT ASKS FOR HIM'} textOn={ip(f, [sin, sin + 10], [0, 1])} />
					{/* the mother: a back-view silhouette in an armchair */}
					<Svg>
						<path d="M 380 1080 L 400 700 Q 420 600 520 590 L 760 590 Q 860 600 870 700 L 890 1080 Z" fill="#0b0807" stroke="rgba(159,232,238,0.25)" strokeWidth={3} />
						<ellipse cx={640} cy={610} rx={86} ry={100} fill="#060505" stroke="rgba(159,232,238,0.35)" strokeWidth={3} />
						<path d="M 560 700 Q 640 650 720 700 L 740 900 L 540 900 Z" fill="#060505" />
					</Svg>
				</Cam>
				{/* voice from above */}
				<Svg>
					{new Array(60).fill(0).map((_, i) => {
						const a = Math.abs(noise2D('v' + i, f * 0.12, i * 0.1)) * ip(f, [tv + 20, tv + 40], [0, 1]);
						return <rect key={i} x={660 + i * 10} y={60 - a * 40} width={5} height={a * 80 + 2} fill={P.bone} opacity={0.5} />;
					})}
				</Svg>
				<div style={{position: 'absolute', top: 160, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 18, letterSpacing: 8, color: P.boneDim, opacity: ip(f, [tv + 20, tv + 40], [0, 1])}}>A VOICE FROM ABOVE</div>
			</AbsoluteFill>
			<Tag kind={f < tv ? 'confirmed' : 'confirmed'} start={10} source={f < tv ? 'King James Version (public domain)' : "the game's opening, paraphrased"} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c5c: McMillen on his upbringing */
export const S_c5c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const tree = at(seg, 1) - 4;
	const quote = at(seg, 2) - 4;
	return (
		<AbsoluteFill>
			<Ground tone="#0c0907" seed={53} />
			<Candle x={50} y={30} r={50} power={0.35} />
			<AbsoluteFill style={{opacity: ip(f, [quote - 8, quote + 8], [1, 0])}}>
				<div style={{position: 'absolute', top: 140, width: '100%', textAlign: 'center'}}>
					<div style={{fontFamily: F.serif, fontSize: 110, color: P.bone, opacity: ip(f, [6, 20], [0, 1])}}>Edmund McMillen</div>
					<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 10, color: P.boneDim, marginTop: 10, opacity: ip(f, [14, 28], [0, 1])}}>CREATOR · THE BINDING OF ISAAC</div>
				</div>
				<Svg>
					<Thread a={[520, 560]} b={[960, 830]} start={tree + 14} len={26} sag={-40} color={P.tallow} />
					<Thread a={[1400, 560]} b={[960, 830]} start={tree + 20} len={26} sag={-40} color={P.tallow} />
					<circle cx={960} cy={840} r={18} fill={P.bloodHot} opacity={ip(f, [tree + 40, tree + 46], [0, 1])} />
				</Svg>
				<div style={{position: 'absolute', left: 300, top: 470, width: 440, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: P.bone, opacity: ip(f, [tree, tree + 12], [0, 1])}}>Catholic</div>
				<div style={{position: 'absolute', left: 1180, top: 470, width: 440, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: P.bone, opacity: ip(f, [tree + 8, tree + 20], [0, 1])}}>Born-again</div>
				<div style={{position: 'absolute', left: 660, top: 880, width: 600, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 8, color: P.boneDim, opacity: ip(f, [tree + 40, tree + 52], [0, 1])}}>A CHILDHOOD BETWEEN BOTH</div>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [quote, quote + 12], [0, 1])}}>
				<div style={{position: 'absolute', left: 170, top: 260, width: 1580}}>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow}}>EDMUND McMILLEN · GAME DEVELOPER (GAMASUTRA), 2012</div>
					<div style={{marginTop: 30}}>
						<Words text="“most of the themes of violence actually come from my Catholic upbringing, and in a lot of ways I loved that aspect of our religion.”" start={quote + 6} size={70} align="left" stagger={2} maxWidth={1580} lineHeight={1.2} highlight={{violence: P.bloodHot, loved: P.tallow}} />
					</div>
				</div>
			</AbsoluteFill>
			<Tag kind="developer" start={tree} source="Game Developer; Good Times Santa Cruz interviews" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c5d: dark humor; then a child hiding, toys becoming monsters (shadow play) */
export const S_c5d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const hide = at(seg, 2) - 10;
	const grow = ip(f, [at(seg, 3), seg.dur], [0.4, 1.2], ease.inOut);
	const flick = 1 + noise2D('sh', f * 0.12, 0) * 0.04;
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{opacity: ip(f, [hide - 10, hide + 6], [1, 0])}}>
				<Ground tone="#0c0907" seed={54} />
				<Center>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow, marginBottom: 26}}>McMILLEN, ON WRITING ISAAC</div>
					<Words text="“with dark humor and satire”" start={14} size={120} italic />
					<div style={{fontFamily: F.mono, fontSize: 24, letterSpacing: 10, color: P.boneDim, marginTop: 40, opacity: ip(f, [at(seg, 1), at(seg, 1) + 12], [0, 1])}}>THE BASEMENT IS FULL OF BOTH</div>
				</Center>
				<Tag kind="developer" start={14} source="Game Developer, 2012" />
			</AbsoluteFill>
			{/* shadow play */}
			<AbsoluteFill style={{opacity: ip(f, [hide, hide + 14], [0, 1])}}>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 80%, #4a3420 0%, #1c130c 40%, #070504 80%)'}} />
				{/* wall shadows growing from toys */}
				<AbsoluteFill style={{transformOrigin: '40% 85%', scale: String(grow * flick), opacity: 0.85}}>
					<Svg>
						<path d="M 700 900 L 720 600 Q 760 420 860 380 L 900 250 L 930 370 L 990 250 L 1010 380 Q 1120 430 1140 620 L 1180 900 Z" fill="#000" />
						<path d="M 1220 900 Q 1250 700 1330 640 L 1300 520 L 1380 610 L 1460 520 L 1440 640 Q 1520 700 1540 900 Z" fill="#000" opacity={0.85} />
						<circle cx={900} cy={470} r={12} fill={P.bloodHot} opacity={ip(f, [at(seg, 3) + 30, at(seg, 3) + 50], [0, 0.9])} />
						<circle cx={1000} cy={470} r={12} fill={P.bloodHot} opacity={ip(f, [at(seg, 3) + 30, at(seg, 3) + 50], [0, 0.9])} />
					</Svg>
				</AbsoluteFill>
				{/* toys on the floor (light side) */}
				<Svg>
					<rect x={560} y={930} width={70} height={60} fill="#7a5a3a" />
					<circle cx={720} cy={960} r={34} fill="#8a3a2a" />
					<path d="M 780 990 L 820 930 L 860 990 Z" fill="#6a6a3a" />
				</Svg>
				{/* the child, curled under a table */}
				<Svg>
					<rect x={160} y={720} width={480} height={20} fill="#120c08" />
					<rect x={180} y={740} width={16} height={260} fill="#120c08" />
					<rect x={604} y={740} width={16} height={260} fill="#120c08" />
					<g transform="translate(400 930) scale(0.9)">
						<ellipse cx={0} cy={0} rx={100} ry={70} fill="#050302" />
						<circle cx={-40} cy={-70} r={52} fill="#050302" />
					</g>
				</Svg>
				<Candle x={30} y={85} r={35} power={0.5} />
			</AbsoluteFill>
			<Tag kind="interpretation" start={at(seg, 3)} source="a reading of the game's themes, not a stated fact" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c5e: interpretation */
export const S_c5e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const stamp = at(seg, 0) + Math.round(seg.lines[0].dur * 0.55);
	return (
		<AbsoluteFill>
			<Ground tone="#0a0708" seed={55} />
			<Shake hits={[stamp]} amp={8}>
				<Center>
					<div style={{border: '6px solid #E08AD8', padding: '14px 50px', fontFamily: F.mono, fontSize: 90, letterSpacing: 18, color: '#E08AD8', rotate: '-4deg', scale: String(ip(f, [stamp, stamp + 6], [2, 1])), opacity: ip(f, [stamp, stamp + 3], [0, 1])}}>INTERPRETATION</div>
					<div style={{marginTop: 80, opacity: ip(f, [at(seg, 1), at(seg, 1) + 10], [0, 1])}}>
						<Words text="The game rarely says anything outright." start={at(seg, 1)} size={62} italic color={P.boneDim} />
					</div>
				</Center>
			</Shake>
			<Bug />
		</AbsoluteFill>
	);
};

/* ---------------------------------------------------------------- chapter VI */

/* c6a: the television turns; Dogma */
export const S_c6a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const on = at(seg, 1) + 18;
	const rise = at(seg, 2);
	const wing = ip(f, [rise, rise + 70], [0, 1], ease.out);
	return (
		<AbsoluteFill style={{background: '#030405'}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, rgba(159,232,238,${0.3 * ip(f, [on, on + 10], [0, 1])}), transparent 60%)`}} />
			<Shake hits={[on]} amp={10}>
				<Cam dur={seg.dur} s={[1.0, 1.18]} origin="50% 55%">
					{/* wings of scanlines */}
					<Svg>
						{new Array(26).fill(0).map((_, i) => {
							const side = i % 2 ? 1 : -1;
							const k = Math.floor(i / 2);
							const len = wing * (220 + k * 38) * (0.9 + 0.1 * noise2D('wg' + i, f * 0.1, 0));
							const y = 300 + k * 26;
							return <rect key={i} x={side > 0 ? 1240 : 680 - len} y={y} width={len} height={10} fill={P.tv} opacity={0.15 + 0.6 * wing * (1 - k / 14)} />;
						})}
					</Svg>
					<Tv x={960} y={600} w={560} on={ip(f, [on, on + 6], [0, 1])} />
					{/* the figure rising out of the screen */}
					<Svg style={{opacity: wing}}>
						<ellipse cx={960} cy={560 - wing * 300} rx={70} ry={86} fill="none" stroke="#fff" strokeWidth={4} />
						<ellipse cx={960} cy={560 - wing * 300} rx={110} ry={20} fill="none" stroke={P.tv} strokeWidth={3} opacity={0.8} transform={`translate(0 -110)`} />
						<path d={`M 900 ${640 - wing * 300} Q 960 ${560 - wing * 260} 1020 ${640 - wing * 300} L 1060 ${560} L 860 560 Z`} fill="rgba(255,255,255,0.12)" stroke="#fff" strokeWidth={3} />
					</Svg>
				</Cam>
			</Shake>
			<Flash at={on} color={P.tv} len={14} peak={0.5} />
			<div style={{position: 'absolute', bottom: 110, width: '100%', textAlign: 'center', opacity: ip(f, [rise + 20, rise + 40], [0, 1])}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color: P.bone, letterSpacing: 4}}>Dogma</div>
			</div>
			<Tag kind="reconstruction" start={rise} source="original depiction, not the game's sprite" y={70} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c6b: the broadcast reading */
export const S_c6b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#040506'}}>
			<Svg>
				{new Array(9).fill(0).map((_, i) => {
					const r = ((f * 4 + i * 110) % 990) + 30;
					return <circle key={i} cx={1300} cy={480} r={r} fill="none" stroke={P.tv} strokeWidth={3} opacity={(1 - r / 1020) * 0.6} />;
				})}
				<path d="M 380 1080 L 400 760 Q 420 680 500 670 L 700 670 Q 780 680 790 760 L 810 1080 Z" fill="#0b0807" stroke="rgba(159,232,238,0.35)" strokeWidth={3} />
				<ellipse cx={600} cy={690} rx={72} ry={84} fill="#060505" stroke="rgba(159,232,238,0.45)" strokeWidth={3} />
			</Svg>
			<Tv x={1300} y={480} w={420} on={1} />
			<div style={{position: 'absolute', left: 150, top: 170, width: 900}}>
				<Words text="a face for the broadcasts?" start={at(seg, 0, 20)} size={78} italic align="left" />
			</div>
			<Tag kind="interpretation" start={10} source="a common player reading (e.g. TV Tropes), not stated in the game" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c6c: the final arena */
const HORSEMEN = ['FAMINE', 'PESTILENCE', 'WAR', 'DEATH'];
export const S_c6c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const ps = [0, 1, 2, 3].map((i) => at(seg, 0) + Math.round(seg.lines[0].dur * 0.55) + i * 12);
	const dev = at(seg, 1);
	return (
		<AbsoluteFill>
			<Shake hits={[at(seg, 0, 40)]} amp={6}>
				<LakeScene
					keys={[
						{f: 0, pos: [0, 1.8, 9], look: [0, 3, -15]},
						{f: seg.dur, pos: [0, 1.3, 3.5], look: [0, 4, -15]},
					]}
					pillars={ps}
					rise={[0, at(seg, 0, 100)]}
				/>
			</Shake>
			<Dust n={50} seed="ash" color="#ff9a5a" opacity={0.35} size={2} />
			<div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center', opacity: ip(f, [at(seg, 0, 20), at(seg, 0, 40)], [0, 1]) * ip(f, [dev - 6, dev + 6], [1, 0])}}>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 120, color: P.bone, textShadow: '0 0 40px #000'}}>The Beast</div>
				<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 8, color: P.tallow}}>FINAL BOSS OF THE SERIES</div>
			</div>
			<div style={{position: 'absolute', bottom: 180, width: '100%', display: 'flex', justifyContent: 'center', gap: 90}}>
				{HORSEMEN.map((h, i) => (
					<div key={h} style={{fontFamily: F.mono, fontSize: 18, letterSpacing: 6, color: P.bone, opacity: ip(f, [ps[i], ps[i] + 12], [0, 0.85])}}>
						ULTRA {h}
					</div>
				))}
			</div>
			<AbsoluteFill style={{opacity: ip(f, [dev, dev + 14], [0, 1]), background: 'linear-gradient(to top, rgba(5,2,2,0.9), transparent 55%)'}}>
				<div style={{position: 'absolute', left: 150, bottom: 150, width: 1400}}>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow}}>McMILLEN, AS REPORTED</div>
					<Words text="The Beast, Dogma and the Tainted characters were first set aside for a possible sequel." start={dev + 4} size={56} italic align="left" stagger={2} maxWidth={1400} />
				</div>
			</AbsoluteFill>
			<Tag kind={f < dev ? 'reconstruction' : 'developer'} start={10} source={f < dev ? 'arena is an original 3D reconstruction' : 'reported via the community wiki'} y={70} />
			<Bug />
		</AbsoluteFill>
	);
};

