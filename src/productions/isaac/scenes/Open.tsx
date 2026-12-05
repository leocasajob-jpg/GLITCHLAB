import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {at, BoilDefs, Bug, Candle, Cam, Center, Draw, Dust, ease, F, Flash, Ground, ip, lineEnd, P, SceneProps, Shake, Stamp, Svg, Tag, Words} from '../kit';
import {DigScene} from '../three';

/* c0a: night dig, first shovel strike on "with shovels" */
export const S_c0a: React.FC<SceneProps> = ({seg}) => {
	const hit1 = lineEnd(seg, 1) - 14;
	const hits = [hit1, hit1 + 40, hit1 + 78];
	return (
		<AbsoluteFill>
			<Shake hits={hits} amp={6}>
				<DigScene
					keys={[
						{f: 0, pos: [-2.2, 3.4, 4.2], look: [0, 0, 0]},
						{f: seg.dur, pos: [-1.2, 1.1, 2.6], look: [0.2, 0, 0]},
					]}
					depth={[hit1, seg.dur + 200, 0.0, 0.3]}
					hits={hits}
				/>
			</Shake>
			<Dust n={50} seed="c0a" opacity={0.25} size={2} />
			<Stamp top="NOVEMBER 2015" bottom="SANTA CRUZ · CALIFORNIA" start={at(seg, 0, 10)} />
			<Tag kind="reconstruction" start={at(seg, 1)} />
		</AbsoluteFill>
	);
};

/* c0b: vertical descent through soil strata; the code that isn't there */
const strata = (seed: string, y: number, amp: number) => {
	let d = `M 0 ${y}`;
	for (let x = 0; x <= 1920; x += 40) d += ` L ${x} ${y + noise2D(seed, x * 0.004, 0) * amp + noise2D(seed + 'f', x * 0.02, 0) * amp * 0.25}`;
	return d + ` L 1920 3400 L 0 3400 Z`;
};
const LAYERS = [
	{y: 420, c: '#4a3222'},
	{y: 900, c: '#3d291b'},
	{y: 1420, c: '#332216'},
	{y: 1980, c: '#271a11'},
	{y: 2600, c: '#1b120b'},
];
const HEX = '4C 4F 53 54 00 4B 45 45 50 45 52 00 3F 3F 3F 00 FF FF 00 01 09 00 00 7F 4C 4F 53 54';

export const S_c0b: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const y = ip(f, [0, seg.dur], [0, -2200], ease.inOut);
	const codeOut = at(seg, 1, 25);
	return (
		<AbsoluteFill style={{background: '#0a0705'}}>
			<BoilDefs id="b0b" scale={4} />
			<AbsoluteFill style={{translate: `0 ${y}px`}}>
				<svg width={1920} height={3400} style={{position: 'absolute', filter: 'url(#b0b)'}}>
					<rect width={1920} height={420} fill="#0b0d12" />
					{/* crowd of lanterns at the surface */}
					{new Array(18).fill(0).map((_, i) => {
						const lx = 220 + i * 86 + random('lx' + i) * 30;
						const on = ip(f, [at(seg, 2) + i * 3, at(seg, 2) + i * 3 + 12], [0, 1]);
						return <circle key={i} cx={lx} cy={395 - random('ly' + i) * 18} r={6} fill={P.tallow} opacity={on * (0.7 + 0.3 * noise2D('lf' + i, f * 0.2, 0))} />;
					})}
					{LAYERS.map((l, i) => (
						<path key={i} d={strata('s' + i, l.y, 40 + i * 10)} fill={l.c} stroke="#00000088" strokeWidth={3} />
					))}
					{/* roots */}
					{new Array(14).fill(0).map((_, i) => {
						const x0 = 80 + random('rx' + i) * 1760;
						let d = `M ${x0} 430`;
						let x = x0;
						for (let k = 1; k < 9; k++) {
							x += (random(`r${i}${k}`) - 0.5) * 90;
							d += ` L ${x} ${430 + k * (60 + random('rl' + i) * 70)}`;
						}
						return <path key={i} d={d} stroke="#3a2a1c" strokeWidth={3 + random('rw' + i) * 4} fill="none" strokeLinecap="round" />;
					})}
					{/* stones */}
					{new Array(70).fill(0).map((_, i) => (
						<ellipse key={i} cx={random('sx' + i) * 1920} cy={500 + random('sy' + i) * 2800} rx={8 + random('sr' + i) * 30} ry={6 + random('sq' + i) * 16} fill="#2f241c" stroke="#120c08" strokeWidth={2} />
					))}
					{/* the wrapped shape at the bottom */}
					<g transform="translate(960 3060)">
						<ellipse cx={0} cy={0} rx={70} ry={34} fill="#3b3020" stroke="#140d08" strokeWidth={4} />
						<path d="M -60 -6 Q 0 -30 60 -6 M -50 10 Q 0 -10 52 12" stroke="#1a120b" strokeWidth={3} fill="none" />
					</g>
				</svg>
				{/* hex dump that dissolves: no file to datamine */}
				<div style={{position: 'absolute', left: 260, top: 1180, width: 1400, fontFamily: F.mono, fontSize: 30, lineHeight: 1.6, color: P.tv, letterSpacing: 4}}>
					{new Array(6).fill(0).map((_, r) => (
						<div key={r} style={{opacity: ip(f, [at(seg, 1) - 10 + r * 3, at(seg, 1) + r * 3], [0, 0.55]) * ip(f, [codeOut + r * 4, codeOut + 20 + r * 4], [1, 0])}}>
							{HEX.split(' ')
								.map((h, k) => (f > codeOut + r * 4 + k * 0.6 ? '··' : h))
								.join(' ')}
						</div>
					))}
				</div>
			</AbsoluteFill>
			<Candle x={50} y={100} r={50} color={P.tallow} power={ip(f, [seg.dur - 60, seg.dur], [0, 0.5])} />
			<Center style={{justifyContent: 'flex-start', paddingTop: 150}}>
				<div style={{opacity: ip(f, [at(seg, 0), at(seg, 0) + 20], [0, 1]) * ip(f, [at(seg, 1), at(seg, 1) + 15], [1, 0])}}>
					<Words text="not in the game's code" start={at(seg, 0, 40)} size={74} italic color={P.bone} />
				</div>
			</Center>
			<Dust n={40} seed="c0b" opacity={0.25} fall size={2} />
			<Bug />
		</AbsoluteFill>
	);
};

/* c0c: a ghost rises out of the dark */
export const S_c0c: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const rise = ip(f, [0, seg.dur], [140, -30], ease.out);
	const ghostIn = ip(f, [10, 60], [0, 1]);
	const wob = (k: number) => noise2D('gw', f * 0.03, k) * 10;
	const body = `M 960 ${330 + wob(1)} C ${1060 + wob(2)} 330 ${1080} 430 ${1060} 520 C ${1110 + wob(3)} 640 ${1120} 760 ${1090 + wob(4)} 820 Q ${1050} ${790 + wob(5)} ${1020} 830 Q ${990} ${800 + wob(6)} ${960} 835 Q ${930} ${800 + wob(7)} ${900} 830 Q ${870} ${790 + wob(8)} ${830 + wob(9)} 820 C ${800} 760 ${810} 640 ${860} 520 C ${840} 430 ${860 + wob(10)} 330 960 ${330 + wob(1)} Z`;
	return (
		<AbsoluteFill style={{background: P.void}}>
			<Ground tone="#060507" seed={7} stain="rgba(60,70,110,0.10)" />
			<BoilDefs id="b0c" scale={6} freq={0.02} step={3} />
			<Candle x={50} y={48} r={38} color="#9fb4d8" power={0.35 * ghostIn} />
			<Cam dur={seg.dur} s={[1.08, 1]}>
				<Svg filter="url(#b0c)">
					<defs>
						<radialGradient id="gh" cx="50%" cy="40%" r="60%">
							<stop offset="0%" stopColor="#f4f1ea" stopOpacity={0.85} />
							<stop offset="70%" stopColor="#c9d2e6" stopOpacity={0.35} />
							<stop offset="100%" stopColor="#c9d2e6" stopOpacity={0} />
						</radialGradient>
						<filter id="ghblur">
							<feGaussianBlur stdDeviation={8} />
						</filter>
					</defs>
					<g transform={`translate(0 ${rise})`} opacity={ghostIn}>
						<path d={body} fill="url(#gh)" filter="url(#ghblur)" opacity={0.7} />
						<path d={body} fill="none" stroke={P.bone} strokeWidth={3} opacity={0.75} />
						{/* hollow eyes */}
						<ellipse cx={928} cy={460} rx={16} ry={22} fill="#0a0a0f" />
						<ellipse cx={992} cy={460} rx={16} ry={22} fill="#0a0a0f" />
					</g>
				</Svg>
			</Cam>
			<Dust n={70} seed="c0c" color="#cfd8ea" opacity={0.4} size={2.4} speed={1.4} />
			<Center style={{justifyContent: 'flex-end', paddingBottom: 150}}>
				<Words text="start with a ghost" start={at(seg, 0, 50)} size={64} italic color={P.boneDim} />
			</Center>
		</AbsoluteFill>
	);
};

/* t0: title card */
export const S_t0: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const drip = ip(f, [40, 160], [0, 1], ease.in);
	return (
		<AbsoluteFill style={{background: P.void}}>
			<Ground tone="#0a0706" seed={3} />
			<Candle x={50} y={55} r={60} power={0.35} />
			<BoilDefs id="bt0" scale={3} />
			<Shake hits={[6]} amp={10}>
				<Cam dur={seg.dur} s={[1.0, 1.06]}>
					<Center>
						<div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 18, color: P.boneDim, opacity: ip(f, [8, 30], [0, 1]), marginBottom: 26}}>THE DARKEST SECRETS OF</div>
						<div style={{filter: 'url(#bt0)'}}>
							<Words text="The Binding of Isaac" start={14} size={190} italic stagger={5} color={P.bone} />
						</div>
						<Svg style={{pointerEvents: 'none'}}>
							<Draw d="M 560 700 C 760 690 1160 712 1360 698" start={36} len={40} stroke={P.bloodHot} w={4} />
							{/* a single drip running from the underline */}
							<path d={`M 1170 703 L 1170 ${703 + drip * 150}`} stroke={P.blood} strokeWidth={6} strokeLinecap="round" />
							<circle cx={1170} cy={703 + drip * 150} r={7 * drip} fill={P.blood} />
						</Svg>
					</Center>
				</Cam>
			</Shake>
			<Flash at={6} color={P.bloodHot} len={18} peak={0.35} />
			<div style={{position: 'absolute', bottom: 80, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 16, letterSpacing: 10, color: P.bone, opacity: ip(f, [60, 90], [0, 0.4])}}>
				A GLITCHLAB DOCUMENTARY
			</div>
			<Dust n={50} seed="t0" opacity={0.3} size={2} />
		</AbsoluteFill>
	);
};

/* chapter cards */
const CHAPTERS: Record<number, [string, string]> = {
	1: ['I', 'The Ghost'],
	2: ['II', 'The Buried Man'],
	3: ['III', 'Under the Floor'],
	4: ['IV', 'The Closet'],
	5: ['V', 'A Voice From Above'],
	6: ['VI', 'The Story at the Bedside'],
	7: ['VII', 'Built to Be Found'],
};
export const ChapterScene: React.FC<SceneProps> = ({seg}) => {
	const f = useCurrentFrame();
	const [num, title] = CHAPTERS[seg.ch];
	const bleed = ip(f, [0, 50], [0, 140], ease.out);
	const out = ip(f, [seg.dur - 18, seg.dur], [1, 0]);
	return (
		<AbsoluteFill style={{background: P.void, opacity: out}}>
			<Ground tone="#090606" seed={10 + seg.ch} />
			<BoilDefs id={'bh' + seg.ch} scale={5} freq={0.03} />
			<AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at 50% 50%, black ${bleed * 0.6}%, transparent ${bleed}%)`, maskImage: `radial-gradient(circle at 50% 50%, black ${bleed * 0.6}%, transparent ${bleed}%)`}}>
				<Candle x={50} y={50} r={45} color={P.blood} power={0.5} blend="screen" />
				<Center>
					<div style={{fontFamily: F.serif, fontSize: 420, color: 'transparent', WebkitTextStroke: `2px ${P.boneFaint}`, position: 'absolute', filter: `url(#bh${seg.ch})`, scale: String(interpolate(f, [0, seg.dur], [1.1, 1.0]))}}>{num}</div>
					<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 14, color: P.bloodHot, marginBottom: 30, opacity: ip(f, [10, 24], [0, 1])}}>CHAPTER {num}</div>
					<Words text={title} start={14} size={128} italic stagger={5} />
				</Center>
			</AbsoluteFill>
			<Dust n={30} seed={'h' + seg.ch} opacity={0.25} size={2} />
		</AbsoluteFill>
	);
};
