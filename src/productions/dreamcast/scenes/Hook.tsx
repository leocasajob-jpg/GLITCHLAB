import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {theme} from '../../../glitchlab';
import {DC, DotGlobe, ez, FloorGrid, GlitchText, img, Kicker, Particles, Photo, Spiral, Typed, Win} from '../parts';

/** 0:00–0:13.5 · Cold open: 1999 → network bloom → "years before" timeline → title. Local = absolute frames. */
export const Hook: React.FC = () => {
	const f = useCurrentFrame();
	// Camera whip from the console set-up (A) to the timeline (B) at 176–192.
	const whip = ez(f, [176, 194], [0, 1], theme.ease.snap);
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 40% 55%, ${DC.navy} 0%, ${theme.color.void} 70%)`, overflow: 'hidden'}}>
			<Win from={0} to={300}>
				<SetA whip={whip} />
				<Timeline whip={whip} />
			</Win>
			<Win from={296} to={420}>
				<Title />
			</Win>
			<CrtOn />
		</AbsoluteFill>
	);
};

const SetA: React.FC<{whip: number}> = ({whip}) => {
	const f = useCurrentFrame();
	const reveal = ez(f, [10, 70], [0, 1]);
	const sweep = ez(f, [20, 110], [-40, 140], theme.ease.inOut);
	const lines = ez(f, [105, 150], [0, 1]);
	const ox = 760;
	const oy = 610;
	const nodes = [
		[1320, 250],
		[1540, 360],
		[1690, 560],
		[1460, 760],
		[1240, 470],
		[1780, 300],
	];
	if (whip >= 1) return null;
	return (
		<AbsoluteFill
			style={{
				translate: `${-whip * 1700}px 0`,
				filter: whip > 0.02 ? `blur(${Math.sin(whip * Math.PI) * 18}px)` : undefined,
			}}
		>
			<FloorGrid opacity={0.22 * reveal} speed={1.2} />
			<Particles count={50} seed="h1" color={theme.color.cyan} depth={0.1} />
			<div style={{position: 'absolute', left: 1050, top: 170, opacity: ez(f, [70, 110], [0, 1]), scale: ez(f, [60, 170], [0.85, 1.05])}}>
				<DotGlobe size={720} spin={0.5} arcs={8} arcStart={120} arcEvery={5} />
			</div>
			{/* camera push on the hero object */}
			<AbsoluteFill style={{scale: ez(f, [0, 190], [1.08, 1], theme.ease.inOut), transformOrigin: '35% 60%'}}>
				<svg width={1920} height={1080} style={{position: 'absolute'}}>
					{nodes.map(([x, y], i) => {
						const p = ez(f, [105 + i * 4, 135 + i * 4], [0, 1]);
						const pkt = ((f - 120 - i * 7) % 40) / 40;
						const d = `M${ox},${oy} C${ox + 260},${oy - 40} ${x - 200},${y + 60} ${x},${y}`;
						return (
							<g key={i} opacity={lines}>
								<path d={d} pathLength={1} stroke={DC.orange} strokeOpacity={0.7} strokeWidth={2} fill="none" strokeDasharray={`${p} 1`} />
								{p >= 1 && pkt > 0 ? (
									<path d={d} pathLength={1} stroke="#fff" strokeWidth={4} fill="none" strokeDasharray="0.04 1" strokeDashoffset={-pkt} />
								) : null}
							</g>
						);
					})}
				</svg>
				<div style={{position: 'absolute', left: 170, top: 380, width: 1000, filter: `brightness(${0.15 + reveal * 0.95})`, opacity: reveal}}>
					<Photo src="console.png" style={{position: 'relative', width: 1000}} />
					{/* specular light sweep, masked to the console's alpha */}
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,.55) ${sweep}%, transparent ${sweep + 12}%)`,
							WebkitMaskImage: `url(${img('console.png')})`,
							maskImage: `url(${img('console.png')})`,
							maskSize: '100% 100%',
							WebkitMaskSize: '100% 100%',
							mixBlendMode: 'overlay',
						}}
					/>
				</div>
			</AbsoluteFill>
			<div style={{position: 'absolute', left: 120, top: 90}}>
				<div
					style={{
						fontFamily: theme.font.display,
						fontSize: 300,
						lineHeight: 0.85,
						color: 'transparent',
						WebkitTextStroke: `3px ${DC.orange}`,
						clipPath: `inset(0 ${ez(f, [14, 40], [100, 0], theme.ease.snap)}% 0 0)`,
						opacity: 0.9,
					}}
				>
					1999
				</div>
				<Kicker text="NORTH AMERICA · 09.09.99" color={DC.orange} style={{marginTop: 10, opacity: ez(f, [36, 50], [0, 1])}} />
			</div>
			<div style={{position: 'absolute', right: 110, bottom: 110, textAlign: 'right', opacity: ez(f, [120, 140], [0, 1])}}>
				<Typed text="ATDT ··· CARRIER DETECTED" start={120} cps={30} style={{fontSize: 26, color: theme.color.cyan, letterSpacing: '0.1em'}} />
			</div>
			<Particles count={14} seed="h1f" depth={1} color={DC.orange} />
		</AbsoluteFill>
	);
};

const YEARS = [1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007];
const MARK = [
	{year: 1999, name: 'DREAMCAST', sub: 'ONLINE OUT OF THE BOX', at: 198, lit: true},
	{year: 2002, name: 'XBOX LIVE', sub: '+3 YEARS', at: 231, lit: false},
	{year: 2006, name: 'PLAYSTATION NETWORK', sub: '+7 YEARS', at: 264, lit: false},
];

const Timeline: React.FC<{whip: number}> = ({whip}) => {
	const f = useCurrentFrame();
	if (whip <= 0) return null;
	const step = 240;
	const x0 = 420;
	const pan = ez(f, [194, 296], [0, -820], theme.ease.inOut);
	const xOf = (y: number) => x0 + (y - 1998) * step;
	const rail = ez(f, [180, 230], [0, 1]);
	return (
		<AbsoluteFill style={{translate: `${(1 - whip) * 1700}px 0`, filter: whip < 0.98 ? `blur(${Math.sin(whip * Math.PI) * 18}px)` : undefined}}>
			<FloorGrid color={theme.color.cyan} opacity={0.12} speed={0.6} horizon={700} />
			<Particles count={30} seed="tl" depth={0.2} />
			<AbsoluteFill style={{translate: `${pan}px 0`}}>
				<div style={{position: 'absolute', left: x0 - 200, top: 600, width: (2007 - 1998) * step + 400, height: 2, background: theme.color.inkDim, scale: `${rail} 1`, transformOrigin: 'left'}} />
				{YEARS.map((y) => (
					<div key={y} style={{position: 'absolute', left: xOf(y) - 60, top: 625, width: 120, textAlign: 'center', fontFamily: theme.font.mono, fontSize: 24, color: theme.color.inkDim, opacity: rail}}>
						<div style={{width: 2, height: 18, background: theme.color.inkDim, margin: '-34px auto 14px'}} />
						{y}
					</div>
				))}
				{MARK.map((m, i) => {
					const p = ez(f, [m.at, m.at + 14], [0, 1], theme.ease.snap);
					const x = xOf(m.year);
					const c = m.lit ? DC.orange : theme.color.ink;
					return (
						<div key={m.name} style={{position: 'absolute', left: x, top: 0, opacity: p}}>
							<div style={{position: 'absolute', left: -14, top: 586, width: 28, height: 28, borderRadius: '50%', background: m.lit ? DC.orange : 'transparent', border: `3px solid ${c}`, boxShadow: m.lit ? `0 0 40px ${DC.orange}` : 'none', scale: `${0.4 + p * 0.6}`}} />
							<div style={{position: 'absolute', left: -2, top: 360 - i * 30, width: 3, height: 210 + i * 30, background: c, opacity: 0.6, scale: `1 ${p}`, transformOrigin: 'bottom'}} />
							<div style={{position: 'absolute', left: 20, top: 330 - i * 30, whiteSpace: 'nowrap'}}>
								<div style={{fontFamily: theme.font.display, fontSize: m.lit ? 110 : 84, color: c, lineHeight: 1, opacity: m.lit ? 1 : 0.55}}>{m.name}</div>
								<div style={{fontFamily: theme.font.mono, fontSize: 26, letterSpacing: '0.2em', color: m.lit ? DC.orange : theme.color.inkDim}}>{m.sub}</div>
							</div>
						</div>
					);
				})}
				{/* gap brackets from 1999 */}
				<svg width={4000} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
					{[2002, 2006].map((y, i) => {
						const p = ez(f, [MARK[i + 1].at, MARK[i + 1].at + 24], [0, 1]);
						const a = xOf(1999);
						const b = xOf(y);
						return <path key={y} d={`M${a},${720} Q${(a + b) / 2},${800 + i * 60} ${b},${720}`} pathLength={1} stroke={theme.color.cyan} strokeWidth={2} strokeDasharray={`${p} 1`} fill="none" opacity={0.7} />;
					})}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const Title: React.FC = () => {
	const f = useCurrentFrame();
	const hit = 300;
	const flash = ez(f, [hit, hit + 10], [0.9, 0]);
	const streak = ez(f, [hit, hit + 40], [1, 0]);
	return (
		<AbsoluteFill style={{background: theme.color.void}}>
			<FloorGrid opacity={0.25} speed={2.5} horizon={700} />
			<div style={{position: 'absolute', left: 960 - 450, top: 540 - 450, opacity: 0.85, rotate: `${(f - hit) * 0.9}deg`, scale: ez(f, [hit, hit + 100], [0.7, 1.15])}}>
				<Spiral size={900} progress={ez(f, [hit - 2, hit + 30], [0, 1])} width={26} />
			</div>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(7,7,10,.2) 0%, rgba(7,7,10,.85) 55%)'}} />
			<Photo src="console.png" style={{width: 560, left: 680, top: 700, opacity: ez(f, [hit + 10, hit + 40], [0, 0.9]), filter: 'brightness(.55) drop-shadow(0 30px 40px rgba(0,0,0,.8))', translate: `0 ${ez(f, [hit + 10, hit + 105], [40, 0])}px`}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', scale: ez(f, [hit, hit + 105], [1.12, 1], theme.ease.out)}}>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 46, letterSpacing: '0.28em', color: theme.color.ink, marginBottom: 18, clipPath: `inset(0 ${ez(f, [hit + 4, hit + 22], [100, 0])}% 0 0)`, marginTop: -160}}>
					WHY THE SEGA DREAMCAST WAS
				</div>
				<GlitchText text="AHEAD OF ITS TIME" size={210} hits={[hit, hit + 34, hit + 70]} style={{textAlign: 'center'}} />
			</AbsoluteFill>
			{/* anamorphic streak */}
			<div style={{position: 'absolute', left: 0, right: 0, top: 538, height: 6, background: `linear-gradient(90deg, transparent, ${theme.color.cyan}, #fff, ${theme.color.cyan}, transparent)`, opacity: streak, filter: 'blur(2px)', scale: `${0.4 + (1 - streak)} 1`}} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
			<Particles count={16} seed="tt" depth={1} color={DC.orange} speed={2} />
		</AbsoluteFill>
	);
};

/** CRT power-on: horizontal line expanding into the frame. */
const CrtOn: React.FC = () => {
	const f = useCurrentFrame();
	if (f > 16) return null;
	const h = ez(f, [3, 14], [0.004, 1], theme.ease.snap);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 540 - 540 * h, height: 1080 * h, background: '#dfefff', opacity: ez(f, [8, 16], [1, 0]), boxShadow: '0 0 60px #9cf'}} />
		</AbsoluteFill>
	);
};
