import React from 'react';
import {AbsoluteFill, Img, interpolate, random, useCurrentFrame} from 'remotion';
import {RetroGrid, ThreeStage} from '../../glitchlab';
import {C, Callout, clamp, Cutout, Dust, E, F, img, Kicker, MaskLines, prog, SliceGlitch, StageBg, Tag} from './kit';

/* 00 — COLD OPEN: "In 1999, Sega shipped the future in a small white box. Within two years, it was gone." */
export const ColdOpen: React.FC = () => {
	const f = useCurrentFrame();
	const push = interpolate(f, [0, 210], [1, 1.12]);
	const lit = prog(f, 12, 70);
	const sweep = interpolate(f, [30, 120], [-40, 140], clamp);
	const gone = prog(f, 150, 196, E.inOut);
	const glitch = interpolate(f, [148, 152, 160, 190, 196, 205], [0, 1, 0.15, 0.2, 1, 0.3], clamp);
	const year = Math.round(interpolate(f, [150, 190], [1999, 2001], clamp));
	return (
		<AbsoluteFill style={{background: '#020203'}}>
			<StageBg glow={C.orange} grid={0.08 * lit} />
			<AbsoluteFill style={{transform: `scale(${push})`}}>
				{/* back layer: outlined year */}
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `translateY(${-60 + f * 0.15}px) scale(${1 + f * 0.0006})`}}>
					<div
						style={{
							fontFamily: F.display,
							fontSize: 640,
							color: 'transparent',
							WebkitTextStroke: `2px rgba(242,242,240,${0.22 * lit})`,
							clipPath: `inset(${(1 - prog(f, 0, 40)) * 100}% 0 0 0)`,
							letterSpacing: '0.02em',
						}}
					>
						{year}
					</div>
				</AbsoluteFill>
				{/* hero: the console, lit by a moving light */}
				<SliceGlitch amount={glitch} seed="co">
					<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', transform: `translateY(${60 - lit * 40}px)`}}>
						<div style={{position: 'relative', width: 1040, height: 730, filter: `brightness(${0.15 + lit * 0.95}) grayscale(${gone}) contrast(${1 + gone * 0.3})`, opacity: 1 - gone * 0.75}}>
							<Img src={img('console')} style={{width: 1040, filter: 'drop-shadow(0 50px 70px rgba(0,0,0,0.8))'}} />
							<div
								style={{
									position: 'absolute',
									inset: 0,
									background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(255,255,255,0.55) ${sweep}%, transparent ${sweep + 18}%)`,
									WebkitMaskImage: `url(${img('console')})`,
									WebkitMaskSize: '100% auto',
									mixBlendMode: 'overlay',
								}}
							/>
						</div>
					</AbsoluteFill>
				</SliceGlitch>
				<Dust seed="cold" count={50} color="#FFD7B0" />
			</AbsoluteFill>
			<Tag text="ARCHIVE // SEGA DREAMCAST" at={8} x={96} y={80} color={C.inkDim} box={false} size={24} />
			<Tag text="JP 27.11.1998  ·  NA 09.09.1999" at={64} x={96} y={940} size={26} out={148} />
			{f > 150 ? (
				<div style={{position: 'absolute', right: 110, bottom: 110, fontFamily: F.mono, fontSize: 34, color: C.signal, letterSpacing: '0.2em', opacity: Math.floor(f / 4) % 2 ? 1 : 0.6}}>
					1999 → {year} · SIGNAL LOST
				</div>
			) : null}
		</AbsoluteFill>
	);
};

/* 01 — TITLE */
export const Title: React.FC = () => {
	const f = useCurrentFrame();
	const flare = interpolate(f, [0, 6, 40], [0, 1, 0.25], clamp);
	return (
		<AbsoluteFill style={{background: C.void}}>
			<ThreeStage cameraPosition={[0, 0.6 + f * 0.004, 6 - f * 0.01]} fog={[3, 18]}>
				<RetroGrid color={C.orange} speed={3} size={80} />
			</ThreeStage>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 38%, rgba(255,106,19,0.25), transparent 60%)'}} />
			{/* anamorphic flare across the title */}
			<div style={{position: 'absolute', top: 538, left: 0, width: 1920, height: 4, background: `linear-gradient(90deg, transparent, ${C.cyan}, #fff, ${C.cyan}, transparent)`, opacity: flare, filter: 'blur(1px)', boxShadow: `0 0 40px 10px ${C.cyan}55`}} />
			<AbsoluteFill style={{transform: `scale(${1.04 - prog(f, 0, 90) * 0.04})`}}>
				<Tag text="GLITCHLAB PRESENTS" at={2} x={960 - 190} y={250} color={C.inkDim} box={false} size={28} />
				<MaskLines lines={['Why the Sega Dreamcast', 'was ahead of its time']} at={6} size={132} accent={1} align="center" stagger={7} style={{left: 0, width: 1920, top: 330}} />
				<div style={{position: 'absolute', top: 660, width: 1920, textAlign: 'center', fontFamily: F.mono, fontSize: 24, letterSpacing: '0.5em', color: C.inkDim, opacity: prog(f, 26, 44)}}>
					HARDWARE FILES · 1998—2001
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/* split-flap character */
const Flap: React.FC<{ch: string; settle: number; i: number}> = ({ch, settle, i}) => {
	const f = useCurrentFrame();
	const done = f >= settle;
	const shown = done ? ch : ch === '.' ? '.' : String(Math.floor(random(`fl${i}-${Math.floor(f / 2)}`) * 10));
	const flip = done ? 0 : (f % 2) * 30;
	return (
		<div
			style={{
				width: ch === '.' ? 70 : 150,
				height: 220,
				background: ch === '.' ? 'transparent' : 'linear-gradient(#1A1A24 49.5%, #000 49.5%, #000 50.5%, #15151D 50.5%)',
				borderRadius: 10,
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
				fontFamily: F.display,
				fontSize: 190,
				color: done ? C.ink : C.inkDim,
				transform: `perspective(600px) rotateX(${flip}deg)`,
				boxShadow: ch === '.' ? 'none' : '0 20px 40px rgba(0,0,0,0.5)',
			}}
		>
			{shown}
		</div>
	);
};

/* 02 — LAUNCH: "On nine, nine, ninety-nine, it launched in North America, with a modem built right in." */
export const Launch: React.FC = () => {
	const f = useCurrentFrame();
	const truck = interpolate(f, [0, 180], [0, -120]);
	const mIn = prog(f, 98, 128);
	const cable = prog(f, 112, 150, E.inOut);
	const path = 'M 1095 560 C 900 560, 820 900, 520 960 S 120 1000, -40 1010';
	return (
		<AbsoluteFill style={{background: C.deep}}>
			<StageBg glow={C.cyan} grid={0.1} drift={0.4} />
			<div style={{position: 'absolute', left: 820 + truck * 0.3, top: 180, fontFamily: F.display, fontSize: 420, color: 'transparent', WebkitTextStroke: '2px rgba(0,224,255,0.14)'}}>ONLINE</div>
			<AbsoluteFill style={{transform: `translateX(${truck * 0.7}px)`}}>
				<div style={{position: 'absolute', left: 150, top: 300, display: 'flex', gap: 14}}>
					{'9.9.99'.split('').map((ch, i) => (
						<Flap key={i} ch={ch} i={i} settle={14 + i * 6} />
					))}
				</div>
				<Tag text="SEPTEMBER 9, 1999" at={30} x={156} y={560} size={30} color={C.orange} box={false} />
				<Tag text="NORTH AMERICA LAUNCH · $199" at={64} x={156} y={614} size={30} />
			</AbsoluteFill>
			{/* modem: enters with perspective, phone line draws out of frame */}
			<AbsoluteFill style={{transform: `translateX(${truck * 1.3}px)`}}>
				<svg width={1920} height={1080} style={{position: 'absolute'}}>
					<path d={path} fill="none" stroke="#9AA3B5" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cable} />
					{cable >= 1
						? [0, 1, 2, 3].map((k) => {
								const t = ((f - 150) / 26 + k / 4) % 1;
								return <circle key={k} r={9} fill={C.cyan} style={{offsetPath: `path('${path}')`, offsetDistance: `${(1 - t) * 100}%`, filter: `drop-shadow(0 0 10px ${C.cyan})`}} />;
							})
						: null}
				</svg>
				<div
					style={{
						position: 'absolute',
						left: 1060,
						top: 300,
						transform: `perspective(1400px) translateX(${(1 - mIn) * 700}px) rotateY(${(1 - mIn) * -50 - 8}deg) rotateZ(${(1 - mIn) * 8}deg)`,
						opacity: mIn,
					}}
				>
					<Cutout name="modem" width={720} style={{position: 'relative'}} />
				</div>
			</AbsoluteFill>
			<Callout at={124} from={[1130 + truck * 1.3, 560]} to={[1230, 260]} text="56K MODEM · BUILT IN" color={C.cyan} />
			<Kicker index="01" title="THE LAUNCH" />
		</AbsoluteFill>
	);
};

/* 03 — HARDWARE: "A two hundred megahertz Hitachi SH-4 and PowerVR graphics brought arcade-grade 3D home." */
const SpecCard: React.FC<{at: number; k: string; v: string; sub: string; y: number; count?: number}> = ({at, k, v, sub, y, count}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, at + 18, E.snap);
	if (f < at) return null;
	const num = count ? Math.round(interpolate(f, [at, at + 30], [0, count], {...clamp, easing: E.out})) : null;
	return (
		<div
			style={{
				position: 'absolute',
				left: 1140,
				top: y,
				width: 680,
				padding: '22px 30px',
				background: 'rgba(8,14,22,0.78)',
				border: `1px solid ${C.blueprint}66`,
				borderLeft: `6px solid ${C.orange}`,
				clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
				transform: `translateX(${(1 - p) * 60}px)`,
				backdropFilter: 'blur(8px)',
			}}
		>
			<div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: '0.3em', color: C.blueprint}}>{k}</div>
			<div style={{fontFamily: F.display, fontSize: 76, color: C.ink, lineHeight: 1.05}}>{num !== null ? v.replace('#', String(num)) : v}</div>
			<div style={{fontFamily: F.sans, fontSize: 26, color: C.inkDim}}>{sub}</div>
		</div>
	);
};

export const Hardware: React.FC = () => {
	const f = useCurrentFrame();
	const scan = interpolate(f, [10, 150], [0, 100], {...clamp, easing: E.inOut});
	const rx = interpolate(f, [0, 220], [48, 34]);
	const rz = interpolate(f, [0, 220], [-24, -14]);
	const s = interpolate(f, [0, 220], [1.0, 1.18]);
	const plane = (style: React.CSSProperties) => (
		<Img src={img('motherboard')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', ...style}} />
	);
	return (
		<AbsoluteFill style={{background: '#04080D'}}>
			<AbsoluteFill style={{backgroundImage: `linear-gradient(${C.blueprint}14 1px, transparent 1px), linear-gradient(90deg, ${C.blueprint}14 1px, transparent 1px)`, backgroundSize: '48px 48px', backgroundPosition: `${f * 0.5}px 0`}} />
			<AbsoluteFill style={{perspective: 1500}}>
				<div
					style={{
						position: 'absolute',
						left: 120,
						top: 60,
						width: 900,
						height: 1012,
						transform: `rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`,
						transformStyle: 'preserve-3d',
						boxShadow: `0 80px 120px rgba(0,0,0,0.7), 0 0 0 2px ${C.blueprint}55`,
					}}
				>
					{plane({filter: 'brightness(0.85) saturate(1.1)'})}
					{/* x-ray / blueprint pass revealed by the scanner */}
					<div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 ${100 - scan}% 0)`}}>
						{plane({filter: 'grayscale(1) invert(1) sepia(1) hue-rotate(150deg) saturate(4) contrast(1.4) brightness(0.9)'})}
					</div>
					<div style={{position: 'absolute', left: -40, right: -40, top: `${scan}%`, height: 6, background: C.blueprint, boxShadow: `0 0 40px 12px ${C.blueprint}`, opacity: scan < 100 ? 1 : 0}} />
				</div>
			</AbsoluteFill>
			<SpecCard at={4} k="CPU · HITACHI SH-4" v="# MHZ" count={200} sub="32-bit RISC with 128-bit vector maths" y={190} />
			<SpecCard at={92} k="GPU · NEC POWERVR2" v="TILE-BASED 3D" sub="Tile-based deferred rendering" y={420} />
			<SpecCard at={152} k="ARCADE DNA" v="SEGA NAOMI" sub="Same architecture as Sega's arcade board" y={650} />
			<Tag text="16 MB RAM · 8 MB VRAM · 2 MB SOUND" at={170} x={1140} y={900} size={22} color={C.blueprint} />
			<Kicker index="02" title="UNDER THE SHELL" />
		</AbsoluteFill>
	);
};

/* 04 — VMU: "Even the memory card had a screen: a second display, and a tiny handheld." */
const MASCOT = [
	'..XXXXXX..',
	'.XXXXXXXX.',
	'XX..XX..XX',
	'XX..XX..XX',
	'XXXXXXXXXX',
	'XXX....XXX',
	'XXXXXXXXXX',
	'X.XX..XX.X',
];

const LCD: React.FC = () => {
	const f = useCurrentFrame();
	const px = 1; // in 48x32 grid units
	const jump = Math.abs(Math.sin(f * 0.18)) * 9;
	const x = 19 + Math.round(Math.sin(f * 0.05) * 12);
	const cells: React.ReactNode[] = [];
	MASCOT.forEach((row, r) =>
		row.split('').forEach((c, cc) => {
			if (c === 'X') cells.push(<rect key={`${r}-${cc}`} x={x + cc * px} y={Math.round(22 - jump) - 8 + r * px} width={px} height={px} />);
		}),
	);
	const score = String(Math.floor(f / 3)).padStart(4, '0');
	return (
		<svg viewBox="0 0 48 32" width="100%" height="100%" shapeRendering="crispEdges" style={{display: 'block'}}>
			<g fill="#1F2A24" opacity={0.85}>
				{cells}
				<rect x={0} y={30} width={48} height={2} />
				{score.split('').map((d, i) => (
					<text key={i} x={1 + i * 4} y={5} fontSize={5} fontFamily="monospace">
						{d}
					</text>
				))}
			</g>
		</svg>
	);
};

export const VMU: React.FC = () => {
	const f = useCurrentFrame();
	const push = prog(f, 0, 44, E.inOut);
	const lift = prog(f, 36, 74, E.out);
	const lcd = prog(f, 56, 70);
	return (
		<AbsoluteFill style={{background: C.deep}}>
			<StageBg glow={C.orange} grid={0.08} />
			{/* controller: camera pushes toward its VMU window, then racks focus away */}
			<AbsoluteFill
				style={{
					transform: `translate(${-push * 260 - lift * 240}px, ${push * 300}px) scale(${0.62 + push * 0.55})`,
					filter: `blur(${lift * 10}px) brightness(${1 - lift * 0.55})`,
					transformOrigin: '50% 30%',
				}}
			>
				<Cutout name="controller" width={1000} style={{left: 460, top: 0}} />
			</AbsoluteFill>
			{/* the VMU rises out of the slot, towards camera */}
			<div
				style={{
					position: 'absolute',
					left: interpolate(lift, [0, 1], [880, 1060]),
					top: interpolate(lift, [0, 1], [360, 120]),
					width: 620,
					height: 890,
					transform: `perspective(1600px) rotateX(${(1 - lift) * 40}deg) rotateZ(${-4 + Math.sin(f * 0.04) * 1.5}deg) scale(${0.5 + lift * 0.5})`,
					opacity: interpolate(f, [30, 40], [0, 1], clamp),
				}}
			>
				<Cutout name="vmu" width={620} shadow={0.7} style={{left: 0, top: 0}} />
				<div
					style={{
						position: 'absolute',
						left: 620 * 0.487 - (620 * 0.527) / 2,
						top: 890 * 0.443 - (890 * 0.326) / 2,
						width: 620 * 0.527,
						height: 890 * 0.326,
						transform: 'rotate(6.5deg) skewY(-0.5deg)',
						mixBlendMode: 'multiply',
						opacity: lcd,
						padding: 10,
					}}
				>
					<LCD />
				</div>
			</div>
			<MaskLines lines={['A screen', 'in your pocket']} at={8} size={120} accent={1} style={{left: 110, top: 300}} />
			<Tag text="VISUAL MEMORY UNIT" at={50} x={116} y={600} size={30} color={C.orange} />
			<Tag text="48 × 32 MONOCHROME LCD" at={62} x={116} y={662} size={26} />
			<Tag text="SAVES · SECOND SCREEN · MINI-GAMES" at={74} x={116} y={718} size={26} />
			<Kicker index="03" title="THE SECOND SCREEN" />
		</AbsoluteFill>
	);
};
