import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Card, Center, Draw, Dust, ease, F, Flash, Ground, ip, P, SceneProps, Shake, Svg, Tag, Thread, Words} from '../kit';

/** Paper-cut bedroom: bed, lamp, open book. warm = 0..1 */
const Bedroom: React.FC<{warm: number; book?: number}> = ({warm, book = 0}) => {
	const f = useCurrentFrame();
	const lamp = (0.75 + 0.1 * noise2D('lamp', f * 0.05, 0)) * (0.35 + 0.65 * warm);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(#0b0a10, #120d0a)`}} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 74% 42%, rgba(255,190,110,${0.55 * lamp}), transparent 55%)`}} />
			<Svg>
				{/* window */}
				<rect x={260} y={170} width={300} height={360} fill="#0d1424" stroke="#1d1712" strokeWidth={16} />
				<line x1={410} y1={170} x2={410} y2={530} stroke="#1d1712" strokeWidth={10} />
				<circle cx={330} cy={260} r={30} fill="#cfd8ea" opacity={0.5} />
				{/* bed */}
				<path d="M 180 1080 L 180 700 Q 180 660 220 660 L 1120 660 Q 1170 660 1170 700 L 1170 1080 Z" fill="#1c140f" />
				<path d="M 220 760 Q 600 690 1130 760 L 1130 1080 L 220 1080 Z" fill="#3a2a20" />
				<ellipse cx={360} cy={700} rx={150} ry={60} fill="#5a4636" />
				{/* small sleeper */}
				<circle cx={420} cy={680} r={44} fill="#261a12" />
				{/* lamp + table */}
				<rect x={1320} y={700} width={240} height={380} fill="#1a120c" />
				<path d="M 1380 520 L 1500 520 L 1530 610 L 1350 610 Z" fill={`rgba(255,205,130,${0.4 + 0.6 * lamp})`} />
				<rect x={1432} y={610} width={16} height={90} fill="#2a1d14" />
				{/* book on the bed */}
				<g transform="translate(760 720)" opacity={book}>
					<path d="M 0 0 Q 90 -26 180 0 L 180 90 Q 90 64 0 90 Z" fill="#e9dec6" />
					<path d="M 180 0 Q 270 -26 360 0 L 360 90 Q 270 64 180 90 Z" fill="#d9cbae" />
					{new Array(4).fill(0).map((_, i) => (
						<g key={i}>
							<line x1={24} y1={20 + i * 16} x2={150} y2={16 + i * 16} stroke="#7a6a50" strokeWidth={3} />
							<line x1={210} y1={16 + i * 16} x2={336} y2={20 + i * 16} stroke="#7a6a50" strokeWidth={3} />
						</g>
					))}
				</g>
			</Svg>
		</AbsoluteFill>
	);
};

/* c6d: the narrator's voice changes */
export const S_c6d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const change = at(seg, 0) + Math.round(seg.lines[0].dur * 0.6);
	const room = at(seg, 1) + 40;
	const ask = at(seg, 2);
	const no = at(seg, 3);
	const again = at(seg, 4);
	const warm = ip(f, [again, again + 60], [0, 1]);
	return (
		<AbsoluteFill style={{background: P.void}}>
			{/* waveform: cold -> warm */}
			<AbsoluteFill style={{opacity: ip(f, [room - 10, room + 10], [1, 0])}}>
				<Svg>
					{new Array(90).fill(0).map((_, i) => {
						const a = Math.abs(noise2D('nw' + i, f * 0.1, i * 0.08)) * (0.4 + 0.6 * Math.sin((i / 90) * Math.PI));
						const c = f < change ? P.tv : P.tallow;
						return <rect key={i} x={330 + i * 14} y={540 - a * 180} width={7} height={a * 360 + 3} fill={c} opacity={0.7} />;
					})}
				</Svg>
				<div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', opacity: ip(f, [at(seg, 1), at(seg, 1) + 14], [0, 1])}}>
					<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 10, color: P.boneDim}}>THE NARRATOR</div>
					<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 96, color: P.bone}}>is Isaac's father</div>
				</div>
				<Tag kind="developer" start={at(seg, 1)} source="confirmed by McMillen (Destructoid)" />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [room - 4, room + 16], [0, 1])}}>
				<Cam dur={seg.dur - room} s={[1.0, 1.12]} origin="40% 65%">
					<Bedroom warm={warm} book={ip(f, [room, room + 30], [0, 1])} />
				</Cam>
				<div style={{position: 'absolute', left: 720, top: 110, width: 1100}}>
					<div style={{opacity: ip(f, [ask, ask + 10], [0, 1]) * ip(f, [no - 4, no + 6], [1, 0.25])}}>
						<Words text="is this really how you want the story to end?" start={ask + 4} size={64} italic align="left" color={P.bone} />
					</div>
					<div style={{marginTop: 30, opacity: ip(f, [no, no + 6], [0, 1])}}>
						<Words text="no." start={no + 2} size={90} italic align="left" color={P.tallow} />
					</div>
				</div>
				<Dust n={40} seed="bed" color={P.tallow} opacity={0.25 * warm} size={2} />
				<Tag kind="confirmed" start={ask} source="final ending, paraphrased (AV Club)" />
			</AbsoluteFill>
			<Bug />
		</AbsoluteFill>
	);
};

/* c6e: the story loops; alive or not? */
export const S_c6e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const runs = at(seg, 1);
	const q = at(seg, 2);
	const argue = at(seg, 3);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{opacity: ip(f, [q - 8, q + 6], [1, 0])}}>
				<Ground tone="#120d09" seed={61} stain="rgba(200,140,60,0.12)" />
				<Candle x={50} y={45} r={45} power={0.45} />
				<BoilDefs id="b6e" scale={3} />
				<Svg filter="url(#b6e)">
					{/* loop arrow from the last page back to the first */}
					<Draw d="M 1360 560 C 1500 300 420 300 560 560" start={at(seg, 0, 30)} len={50} stroke={P.tallow} w={5} />
					<Draw d="M 560 560 l -10 -40 m 10 40 l 36 -20" start={at(seg, 0, 78)} len={10} stroke={P.tallow} w={5} />
				</Svg>
				<div style={{position: 'absolute', left: 380, top: 600, width: 360, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.boneDim}}>THE OPENING WORDS</div>
				<div style={{position: 'absolute', left: 1180, top: 600, width: 360, textAlign: 'center', fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.boneDim}}>THE FINAL LINE</div>
				{/* stacked runs */}
				{new Array(18).fill(0).map((_, i) => {
					const s = runs + i * 2;
					return <div key={i} style={{position: 'absolute', left: 700 + i * 28, top: 760 - i * 6, width: 220, height: 30, background: i % 3 ? '#cfc3a6' : '#b9a985', boxShadow: '0 4px 10px rgba(0,0,0,0.6)', opacity: ip(f, [s, s + 6], [0, 1]), rotate: `${(random('bk' + i) - 0.5) * 8}deg`}} />;
				})}
				<div style={{position: 'absolute', top: 880, width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 58, color: P.bone, opacity: ip(f, [runs + 20, runs + 40], [0, 1])}}>every run, a bedtime story</div>
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: ip(f, [q, q + 10], [0, 1])}}>
				<Center style={{flexDirection: 'row', gap: 120}}>
					{['ALIVE', 'GONE'].map((w, i) => (
						<div key={w} style={{fontFamily: F.mono, fontSize: 110, letterSpacing: 20, color: P.bone, opacity: 0.25 + 0.75 * (Math.floor((f + i * 7) / 9) % 2 === i ? 1 : 0.2)}}>
							{w}?
						</div>
					))}
				</Center>
				<Svg style={{opacity: ip(f, [argue, argue + 10], [0, 1])}}>
					{new Array(12).fill(0).map((_, i) => (
						<Thread key={i} a={[300 + random('aa' + i) * 500, 200 + random('ab' + i) * 700]} b={[1200 + random('ac' + i) * 500, 200 + random('ad' + i) * 700]} start={argue + i * 3} len={20} sag={(random('as' + i) - 0.5) * 300} color="rgba(216,52,43,0.5)" />
					))}
				</Svg>
				<Tag kind="open" start={q} source="the game never answers it" />
			</AbsoluteFill>
			<Bug />
		</AbsoluteFill>
	);
};

/* ---------------------------------------------------------------- chapter VII */

const Glyph: React.FC<{k: number}> = ({k}) => (
	<svg width={220} height={180} viewBox="-110 -90 220 180">
		{k === 0 ? (
			<path d="M -50 60 L -50 -10 Q -50 -70 0 -70 Q 50 -70 50 -10 L 50 60 L 33 45 L 16 60 L 0 45 L -16 60 L -33 45 Z" fill="none" stroke={P.ink} strokeWidth={6} />
		) : k === 1 ? (
			<g>
				<path d="M -70 50 Q 0 20 70 50" stroke={P.ink} strokeWidth={6} fill="none" />
				<circle cx={0} cy={-20} r={22} fill="none" stroke={P.ink} strokeWidth={6} />
				<path d="M -26 40 Q 0 -10 26 40 Z" fill="none" stroke={P.ink} strokeWidth={6} />
			</g>
		) : k === 2 ? (
			<g>
				<circle cx={-50} cy={0} r={28} fill="none" stroke={P.blood} strokeWidth={10} />
				<path d="M -22 0 H 80 M 56 0 v 26 M 74 0 v 18" stroke={P.blood} strokeWidth={10} strokeLinecap="round" />
			</g>
		) : (
			<g>
				<path d="M -80 -40 Q -40 -56 0 -40 L 0 50 Q -40 34 -80 50 Z M 80 -40 Q 40 -56 0 -40 L 0 50 Q 40 34 80 50 Z" fill="none" stroke={P.ink} strokeWidth={6} />
			</g>
		)}
	</svg>
);
const RECAP = [
	['A GHOST', 'unlocked by dying on purpose'],
	['A DOLL', 'dug out of the ground'],
	['A KEY', 'to a closet in your own house'],
	['A FATHER', 'telling the story'],
];
export const S_c7a: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const pos: [number, number][] = [
		[440, 330],
		[1480, 320],
		[460, 780],
		[1470, 770],
	];
	return (
		<AbsoluteFill>
			<Ground tone="#1a120c" seed={71} stain="rgba(0,0,0,0.3)" texture={0.4} />
			<Candle x={50} y={50} r={50} power={0.35} />
			<Cam dur={seg.dur} s={[1.08, 1.0]}>
				{RECAP.map((r, i) => (
					<Card key={i} x={pos[i][0]} y={pos[i][1]} w={420} h={330} rot={(random('rc' + i) - 0.5) * 8} start={at(seg, i + 1) - 4}>
						<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 20}}>
							<Glyph k={i} />
							<div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 6, fontWeight: 700}}>{r[0]}</div>
							<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 30}}>{r[1]}</div>
						</div>
					</Card>
				))}
				<Svg>
					{pos.map((p, i) => (
						<Thread key={i} a={p} b={[960, 550]} start={at(seg, i + 1) + 10} len={16} sag={30} />
					))}
					<circle cx={960} cy={550} r={14} fill={P.bloodHot} opacity={ip(f, [at(seg, 1) + 20, at(seg, 1) + 26], [0, 1])} />
				</Svg>
			</Cam>
			<Bug />
		</AbsoluteFill>
	);
};

/* c7b: the truth is one wall away */
export const S_c7b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const crack = at(seg, 1);
	const blow = at(seg, 2) + Math.round(seg.lines[2].dur * 0.75);
	const light = ip(f, [blow, blow + 30], [0, 1], ease.out);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<Shake hits={[blow]} amp={22}>
				<AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #1e1410 0 4px, #33221a 4px 62px)'}} />
				<BoilDefs id="b7b" scale={2} />
				<Svg filter="url(#b7b)">
					<Draw d="M 960 120 L 930 300 L 990 420 L 940 560 L 1000 700 L 960 960" start={crack} len={40} stroke="#000" w={10} />
					<Draw d="M 960 120 L 930 300 L 990 420 L 940 560 L 1000 700 L 960 960" start={crack} len={40} stroke={P.tallow} w={2} opacity={0.6} />
					<Draw d="M 990 420 L 1120 380 M 940 560 L 800 600 M 1000 700 L 1130 760" start={crack + 20} len={30} stroke="#000" w={6} />
				</Svg>
				<AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, rgba(255,240,210,${light}) ${light * 40}%, transparent ${light * 80}%)`}} />
			</Shake>
			<Flash at={blow} color="#fff3dc" len={20} peak={0.9} />
			<Center style={{opacity: ip(f, [at(seg, 0), at(seg, 0) + 20], [0, 1]) * ip(f, [crack - 10, crack + 4], [1, 0])}}>
				<Words text="a child who couldn't say what was happening to him" start={at(seg, 0, 20)} size={70} italic maxWidth={1700} />
			</Center>
			<Tag kind="interpretation" start={at(seg, 0, 20)} end={crack} source="the documentary's reading" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c7c: the Keeper's resting place */
export const S_c7c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const l1 = at(seg, 1);
	return (
		<AbsoluteFill>
			<Ground tone="#0d0a08" seed={73} />
			<Candle x={50} y={55} r={45} power={0.4} />
			<Cam dur={seg.dur} s={[1, 1.1]}>
				<Card x={760} y={540} w={420} h={600} rot={-3} start={at(seg, 0, 20)} pin={false}>
					<div style={{position: 'absolute', inset: 18, border: `3px solid ${P.ink}`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, marginTop: 30, textAlign: 'center', lineHeight: 1}}>
							the Keeper's
							<br />
							resting place
						</div>
						<svg width={300} height={300} style={{marginTop: 20}}>
							<path d="M 20 260 Q 150 160 280 260 Z" fill="#5a4030" />
							<path d="M 150 60 L 150 200 M 110 110 L 190 110" stroke={P.ink} strokeWidth={10} strokeLinecap="round" />
						</svg>
						<div style={{fontFamily: F.mono, fontSize: 16, letterSpacing: 4, color: P.blood}}>ILLUSTRATION · NOT THE REAL CARD</div>
					</div>
				</Card>
				<div style={{position: 'absolute', left: 1080, top: 380, width: 700, opacity: ip(f, [at(seg, 0, 40), at(seg, 0, 60)], [0, 1])}}>
					<div style={{fontFamily: F.mono, fontSize: 20, letterSpacing: 6, color: P.tallow}}>EDMUND McMILLEN · NOV 2024</div>
					<div style={{fontFamily: F.serif, fontSize: 46, color: P.bone, marginTop: 16, lineHeight: 1.2}}>“Four souls spoiler time! It's the keepers resting place! … this is a reference to that!”</div>
				</div>
				<div style={{position: 'absolute', left: 1080, top: 700, opacity: ip(f, [l1, l1 + 16], [0, 1])}}>
					<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: P.bone}}>a hole in California,</div>
					<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: P.bloodHot}}>now canon.</div>
				</div>
			</Cam>
			<Tag kind="developer" start={20} source="x.com/edmundmcmillen (quoted, trimmed)" />
			<Bug />
		</AbsoluteFill>
	);
};

/* c7d: subscribe */
export const S_c7d: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const press = at(seg, 0) + Math.round(seg.lines[0].dur * 0.75);
	const pr = ip(f, [press, press + 4, press + 12], [1, 0.92, 1]);
	const done = f >= press + 2;
	return (
		<AbsoluteFill>
			<Ground tone="#0a0707" seed={74} />
			<Dust n={40} seed="sub" opacity={0.25} size={2} />
			<Center>
				<div style={{fontFamily: F.mono, fontSize: 64, letterSpacing: 24, color: P.bone, opacity: ip(f, [6, 20], [0, 1])}}>
					GLITCH<span style={{color: P.bloodHot}}>LAB</span>
				</div>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 44, color: P.boneDim, marginTop: 20, opacity: ip(f, [14, 28], [0, 1])}}>more buried things to find</div>
				<div style={{marginTop: 70, scale: String(pr), padding: '22px 60px', borderRadius: 6, background: done ? '#2a2422' : P.bloodHot, color: done ? P.boneDim : '#fff', fontFamily: F.sans, fontWeight: 700, fontSize: 34, letterSpacing: 4, opacity: ip(f, [at(seg, 0, 30), at(seg, 0, 44)], [0, 1])}}>
					{done ? 'SUBSCRIBED' : 'SUBSCRIBE'}
				</div>
			</Center>
			<Flash at={press} color={P.bloodHot} len={8} peak={0.15} />
		</AbsoluteFill>
	);
};

/* c7e: deeper than it looked */
export const S_c7e: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const fall = ip(f, [0, seg.dur], [0, 1], ease.in);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<AbsoluteFill style={{perspective: 900}}>
				{new Array(10).fill(0).map((_, i) => {
					const z = ((i * 260 + f * 9) % 2600) - 2300;
					return (
						<div key={i} style={{position: 'absolute', left: 560, top: 140, width: 800, height: 800, border: `3px solid rgba(233,222,198,${0.05 + 0.25 * ((z + 2300) / 2600)})`, transform: `translateZ(${z}px)`}} />
					);
				})}
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent ${30 - fall * 20}%, #000 ${70 - fall * 30}%)`}} />
			<Center>
				<Words text="The basement always went deeper than it looked." start={at(seg, 0, 4)} size={70} italic stagger={4} />
			</Center>
		</AbsoluteFill>
	);
};

/* end card */
export const S_end: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const out = ip(f, [seg.dur - 40, seg.dur], [1, 0]);
	const rows = [
		['NARRATION', 'synthesised locally · Kokoro-82M (Apache-2.0)'],
		['MUSIC & SOUND', 'original, synthesised for this film'],
		['IMAGERY', 'original artwork and 3D reconstructions · no gameplay footage used'],
		['SOURCES', 'Kotaku · Siliconera · Destructoid · GamesRadar · AV Club · Game Developer'],
		['', 'Binding of Isaac Rebirth wiki · Game Detectives wiki · McMillen on X'],
		['', 'The Binding of Isaac is © Edmund McMillen / Nicalis. Not affiliated or endorsed.'],
	];
	return (
		<AbsoluteFill style={{background: P.void, opacity: out}}>
			<Ground tone="#070505" seed={75} />
			<Center>
				<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 90, color: P.bone, opacity: ip(f, [6, 24], [0, 1])}}>The Darkest Secrets of The Binding of Isaac</div>
				<div style={{height: 2, width: ip(f, [16, 50], [0, 600]), background: P.bloodHot, margin: '36px 0 50px'}} />
				{rows.map(([k, v], i) => (
					<div key={i} style={{display: 'flex', gap: 30, width: 1300, opacity: ip(f, [30 + i * 8, 44 + i * 8], [0, 1]), marginBottom: 14}}>
						<div style={{width: 260, textAlign: 'right', fontFamily: F.mono, fontSize: 18, letterSpacing: 6, color: P.bloodHot}}>{k}</div>
						<div style={{fontFamily: F.sans, fontSize: 24, color: P.boneDim}}>{v}</div>
					</div>
				))}
				<div style={{marginTop: 60, fontFamily: F.mono, fontSize: 26, letterSpacing: 18, color: P.bone, opacity: ip(f, [80, 100], [0, 0.8])}}>
					GLITCH<span style={{color: P.bloodHot}}>LAB</span>
				</div>
			</Center>
		</AbsoluteFill>
	);
};

