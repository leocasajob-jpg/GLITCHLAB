import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {theme} from '../../glitchlab';

/** Dreamcast-era accent (console swirl orange) alongside the GLITCHLAB palette. */
export const DC = {orange: '#FF6A1A', blue: '#2B6BFF', navy: '#08101F', paper: '#E8E6DF'} as const;

export const img = (name: string) => staticFile(`productions/dreamcast/img/${name}`);

/** Clamped interpolate with the GLITCHLAB out-ease by default. */
export const ez = (f: number, input: number[], output: number[], easing: (t: number) => number = theme.ease.out) =>
	interpolate(f, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const lin = (f: number, input: number[], output: number[]) => ez(f, input, output, Easing.linear);

/** Photo layer. Evan-Amos product shots (public domain); PNGs are cut out. */
export const Photo: React.FC<{src: string; style?: React.CSSProperties; shadow?: boolean}> = ({src, style, shadow = true}) => (
	<Img
		src={img(src)}
		style={{position: 'absolute', filter: shadow ? 'drop-shadow(0 40px 60px rgba(0,0,0,.65))' : undefined, ...style}}
	/>
);

/** Floating dust / bokeh particles, frame-driven with noise. depth 0 = far (small, blurred), 1 = near. */
export const Particles: React.FC<{count?: number; seed?: string; color?: string; depth?: number; speed?: number}> = ({
	count = 40,
	seed = 'p',
	color = theme.color.ink,
	depth = 0,
	speed = 1,
}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{new Array(count).fill(0).map((_, i) => {
				const x = random(`${seed}x${i}`) * 1920 + noise2D(seed, i, f * 0.004 * speed) * 120;
				const y = ((random(`${seed}y${i}`) * 1180 - f * (0.4 + depth * 1.6) * speed) % 1180 + 1180) % 1180 - 50;
				const r = 1.5 + random(`${seed}r${i}`) * (2 + depth * 9);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: r * 2,
							height: r * 2,
							borderRadius: '50%',
							background: color,
							opacity: (0.15 + random(`${seed}o${i}`) * 0.4) * (depth > 0.5 ? 0.6 : 1),
							filter: `blur(${depth > 0.5 ? 3 + depth * 4 : 0.5}px)`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/** CSS perspective floor grid, scrolling toward camera. */
export const FloorGrid: React.FC<{color?: string; opacity?: number; speed?: number; horizon?: number}> = ({
	color = DC.orange,
	opacity = 0.35,
	speed = 2,
	horizon = 620,
}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{perspective: 700, perspectiveOrigin: `50% ${horizon}px`, overflow: 'hidden', opacity}}>
			<div
				style={{
					position: 'absolute',
					left: -1920,
					width: 5760,
					top: horizon,
					height: 1400,
					transformOrigin: '50% 0',
					transform: 'rotateX(78deg)',
					backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
					backgroundSize: '90px 90px',
					backgroundPositionY: f * speed,
					maskImage: 'linear-gradient(to bottom, transparent, black 35%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/** Dot-matrix globe (fibonacci sphere, orthographic) with animated network arcs. */
export const DotGlobe: React.FC<{
	size: number;
	spin?: number;
	color?: string;
	arcColor?: string;
	arcs?: number;
	arcStart?: number;
	arcEvery?: number;
	dots?: number;
}> = ({size, spin = 0.6, color = theme.color.cyan, arcColor = DC.orange, arcs = 10, arcStart = 0, arcEvery = 6, dots = 700}) => {
	const f = useCurrentFrame();
	const rot = (f * spin * Math.PI) / 180;
	const tilt = 0.35;
	const R = size / 2;
	const project = (x: number, y: number, z: number) => {
		const x1 = x * Math.cos(rot) + z * Math.sin(rot);
		const z1 = -x * Math.sin(rot) + z * Math.cos(rot);
		const y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
		const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
		return {x: R + x1 * R, y: R + y2 * R, z: z2};
	};
	const pts = new Array(dots).fill(0).map((_, i) => {
		const y = 1 - (i / (dots - 1)) * 2;
		const r = Math.sqrt(1 - y * y);
		const th = i * 2.399963;
		return [Math.cos(th) * r, y, Math.sin(th) * r] as const;
	});
	return (
		<svg width={size} height={size} style={{overflow: 'visible'}}>
			<defs>
				<radialGradient id="dg-glow">
					<stop offset="0%" stopColor={color} stopOpacity={0.18} />
					<stop offset="100%" stopColor={color} stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={R} cy={R} r={R * 1.25} fill="url(#dg-glow)" />
			{pts.map(([x, y, z], i) => {
				const p = project(x, y, z);
				if (p.z < -0.1) return null;
				return <circle key={i} cx={p.x} cy={p.y} r={1.2 + p.z * 1.6} fill={color} opacity={0.15 + p.z * 0.6} />;
			})}
			{new Array(arcs).fill(0).map((_, k) => {
				const a = pts[Math.floor(random(`a${k}`) * dots)];
				const b = pts[Math.floor(random(`b${k}`) * dots)];
				const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
				const ml = Math.hypot(m[0], m[1], m[2]) || 1;
				const lift = 1.35;
				const pa = project(...a);
				const pb = project(...b);
				const pm = project((m[0] / ml) * lift, (m[1] / ml) * lift, (m[2] / ml) * lift);
				const t0 = arcStart + k * arcEvery;
				const prog = ez(f, [t0, t0 + 22], [0, 1]);
				const fade = ez(f, [t0 + 50, t0 + 80], [1, 0.35]);
				if (prog <= 0 || (pa.z < -0.2 && pb.z < -0.2)) return null;
				const d = `M${pa.x},${pa.y} Q${pm.x},${pm.y} ${pb.x},${pb.y}`;
				return (
					<g key={`arc${k}`} opacity={fade}>
						<path d={d} pathLength={1} stroke={arcColor} strokeWidth={2.5} fill="none" strokeDasharray={`${prog} 1`} />
						<circle cx={pb.x} cy={pb.y} r={5 * prog} fill={arcColor} opacity={prog >= 1 ? 1 : 0} />
						<circle cx={pa.x} cy={pa.y} r={4} fill={theme.color.ink} />
					</g>
				);
			})}
		</svg>
	);
};

/** Text that types on, with a block cursor. */
export const Typed: React.FC<{text: string; start: number; cps?: number; style?: React.CSSProperties; cursor?: boolean}> = ({
	text,
	start,
	cps = 40,
	style,
	cursor = true,
}) => {
	const f = useCurrentFrame();
	const n = Math.max(0, Math.floor(((f - start) / 30) * cps));
	const done = n >= text.length;
	return (
		<span style={{fontFamily: theme.font.mono, whiteSpace: 'pre', ...style}}>
			{text.slice(0, n)}
			{cursor && f >= start && (!done || Math.floor(f / 8) % 2 === 0) ? '▌' : ''}
		</span>
	);
};

/** Dark-theme RGB-split glitch text. Glitches around the frames in `hits`. */
export const GlitchText: React.FC<{text: string; size: number; hits?: number[]; color?: string; style?: React.CSSProperties; font?: string}> = ({
	text,
	size,
	hits = [],
	color = theme.color.ink,
	style,
	font = theme.font.display,
}) => {
	const f = useCurrentFrame();
	const g = hits.reduce((acc, h) => Math.max(acc, f >= h ? Math.max(0, 1 - (f - h) / 10) : 0), 0);
	const j = (s: string) => (random(`${s}${Math.floor(f / 2)}`) - 0.5) * 2;
	const base: React.CSSProperties = {fontFamily: font, fontSize: size, lineHeight: 0.92, textTransform: 'uppercase', whiteSpace: 'pre'};
	const slice = g > 0.05 ? `inset(${random(`s${f}`) * 60}% 0 ${random(`t${f}`) * 30}% 0)` : undefined;
	return (
		<div style={{position: 'relative', ...style}}>
			<div style={{...base, position: 'absolute', color: theme.color.signal, translate: `${-6 * g + j('r') * 14 * g}px 0`, mixBlendMode: 'screen', opacity: g > 0 ? 1 : 0}}>{text}</div>
			<div style={{...base, position: 'absolute', color: theme.color.cyan, translate: `${6 * g + j('c') * 14 * g}px 0`, mixBlendMode: 'screen', opacity: g > 0 ? 1 : 0}}>{text}</div>
			<div style={{...base, color, position: 'relative', translate: `${j('m') * 20 * g}px 0`}}>{text}</div>
			{slice ? <div style={{...base, color, position: 'absolute', top: 0, left: j('x') * 40 * g, clipPath: slice}}>{text}</div> : null}
		</div>
	);
};

/** Small mono kicker with an accent block. */
export const Kicker: React.FC<{text: string; color?: string; style?: React.CSSProperties; ink?: string}> = ({
	text,
	color = theme.color.signal,
	ink = theme.color.ink,
	style,
}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: theme.font.mono, fontSize: 24, letterSpacing: '0.22em', color: ink, ...style}}>
		<div style={{width: 14, height: 14, background: color}} />
		{text}
	</div>
);

/** Callout: anchor dot, elbow line and a label that types in. Coordinates in px. */
export const Callout: React.FC<{
	x: number;
	y: number;
	dx: number;
	dy: number;
	start: number;
	label: string;
	sub?: string;
	color?: string;
	ink?: string;
	align?: 'left' | 'right';
}> = ({x, y, dx, dy, start, label, sub, color = DC.orange, ink = theme.color.ink, align = 'left'}) => {
	const f = useCurrentFrame();
	const p = ez(f, [start, start + 14], [0, 1]);
	const tx = x + dx;
	const ty = y + dy;
	const len = Math.abs(dx) + Math.abs(dy);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={1920} height={1080} style={{position: 'absolute'}}>
				<circle cx={x} cy={y} r={9 * ez(f, [start - 4, start + 4], [0, 1])} fill="none" stroke={color} strokeWidth={3} />
				<circle cx={x} cy={y} r={4} fill={color} opacity={p > 0 ? 1 : 0} />
				<path
					d={`M${x},${y} L${x + dx * 0.35},${ty} L${tx},${ty}`}
					stroke={color}
					strokeWidth={2}
					fill="none"
					strokeDasharray={`${p * len * 1.2} 9999`}
				/>
			</svg>
			<div
				style={{
					position: 'absolute',
					top: ty - 44,
					...(align === 'left' ? {left: tx + 14} : {right: 1920 - tx + 14}),
					textAlign: align,
					opacity: p,
				}}
			>
				<Typed text={label} start={start + 8} cps={50} cursor={false} style={{fontSize: 30, color: ink, fontWeight: 700, letterSpacing: '0.06em'}} />
				{sub ? (
					<div>
						<Typed text={sub} start={start + 16} cps={60} cursor={false} style={{fontSize: 22, color: color, letterSpacing: '0.12em'}} />
					</div>
				) : null}
			</div>
		</AbsoluteFill>
	);
};

/** Chapter slate: index + title, top-left, slides in and out. Local frames. */
export const ChapterTag: React.FC<{index: string; title: string; start: number; end: number; ink?: string}> = ({
	index,
	title,
	start,
	end,
	ink = theme.color.ink,
}) => {
	const f = useCurrentFrame();
	const inP = ez(f, [start, start + 16], [0, 1], theme.ease.snap);
	const outP = ez(f, [end - 10, end], [0, 1], theme.ease.inOut);
	return (
		<div style={{position: 'absolute', left: 110, top: 90, display: 'flex', alignItems: 'flex-end', gap: 22, opacity: 1 - outP, textShadow: '0 2px 24px rgba(0,0,0,.95), 0 0 6px rgba(0,0,0,.8)'}}>
			<div
				style={{
					fontFamily: theme.font.display,
					fontSize: 120,
					lineHeight: 0.8,
					color: DC.orange,
					clipPath: `inset(${(1 - inP) * 100}% 0 0 0)`,
				}}
			>
				{index}
			</div>
			<div style={{paddingBottom: 6, clipPath: `inset(0 ${(1 - inP) * 100}% 0 0)`}}>
				<div style={{fontFamily: theme.font.mono, fontSize: 20, letterSpacing: '0.3em', color: ink, opacity: 0.6}}>CHAPTER</div>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 40, letterSpacing: '0.04em', color: ink, textTransform: 'uppercase'}}>{title}</div>
			</div>
		</div>
	);
};

/** RGB tear / flash bars for a few frames around a hard cut. Local frame of the cut. */
export const CutFlash: React.FC<{at: number; seed?: string}> = ({at, seed = 'cf'}) => {
	const f = useCurrentFrame();
	const d = f - at;
	if (d < -2 || d > 4) return null;
	const k = 1 - Math.abs(d) / 5;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
			{new Array(7).fill(0).map((_, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: random(`${seed}${i}${f}`) * 1080,
						height: 8 + random(`${seed}h${i}${f}`) * 70,
						background: [theme.color.signal, theme.color.cyan, '#ffffff'][i % 3],
						opacity: 0.55 * k,
						translate: `${(random(`${seed}t${i}${f}`) - 0.5) * 200}px 0`,
					}}
				/>
			))}
			<AbsoluteFill style={{background: '#fff', opacity: d === 0 ? 0.35 : 0}} />
		</AbsoluteFill>
	);
};

/** Window helper: renders children only within [from, to) local frames. */
export const Win: React.FC<{from: number; to: number; children: React.ReactNode}> = ({from, to, children}) => {
	const f = useCurrentFrame();
	return f >= from && f < to ? <>{children}</> : null;
};

/** Original abstract spiral motif (not the Sega logo), drawn on with a dash. */
export const Spiral: React.FC<{size: number; progress: number; color?: string; width?: number}> = ({size, progress, color = DC.orange, width = 18}) => {
	const pts: string[] = [];
	const turns = 2.4;
	for (let i = 0; i <= 240; i++) {
		const t = i / 240;
		const a = t * turns * Math.PI * 2;
		const r = (size / 2) * (0.08 + 0.92 * t);
		pts.push(`${size / 2 + Math.cos(a) * r},${size / 2 + Math.sin(a) * r}`);
	}
	return (
		<svg width={size} height={size} style={{overflow: 'visible'}}>
			<polyline points={pts.join(' ')} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${progress} 1`} />
		</svg>
	);
};

/** 48×32 VMU-style LCD running an original pixel mini-game (runner + blocks). */
export const PixelLcd: React.FC<{cell: number; ink?: string; bg?: string; mode?: 'game' | 'play'}> = ({cell, ink = '#1D2A1A', bg = '#9DB38A', mode = 'game'}) => {
	const f = useCurrentFrame();
	const W = 48;
	const H = 32;
	const on = new Set<number>();
	const set = (x: number, y: number) => {
		if (x >= 0 && x < W && y >= 0 && y < H) on.add(y * W + x);
	};
	if (mode === 'game') {
		for (let x = 0; x < W; x++) set(x, 27);
		for (let x = 0; x < W; x++) if ((x + Math.floor(f / 2)) % 6 === 0) set(x, 29);
		const obs = [(60 - Math.floor(f / 1.2)) % 70, (95 - Math.floor(f / 1.2)) % 70];
		obs.forEach((o) => {
			for (let y = 23; y < 27; y++) for (let x = o; x < o + 3; x++) set(x, y);
		});
		const px = 10;
		const near = obs.map((o) => o - px).filter((d) => d > -3 && d < 10);
		const jump = near.length ? Math.round(Math.sin(((near[0] + 3) / 13) * Math.PI) * 9) : 0;
		const by = 22 - jump;
		const leg = Math.floor(f / 4) % 2;
		[[1, 0], [2, 0], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3], [2, 3], [leg ? 0 : 1, 4], [leg ? 3 : 2, 4]].forEach(([dx, dy]) => set(px + dx, by + dy));
		const score = String(Math.floor(f / 3)).padStart(4, '0');
		score.split('').forEach((c, i) => {
			const d = Number(c);
			for (let k = 0; k < 5; k++) if ((d + k) % 3 !== 1 || k === 0 || k === 4) set(36 + i * 3, 2 + k);
		});
	} else {
		// play-call screen: arrows + blinking selection
		const blink = Math.floor(f / 8) % 2 === 0;
		for (let i = 0; i < 9; i++) {
			set(12 - i / 2 + i, 6 + Math.floor(i / 2));
		}
		for (let y = 4; y < 28; y++) set(24, y);
		for (let x = 6; x < 42; x++) {
			set(x, 4);
			set(x, 27);
		}
		if (blink) for (let x = 28; x < 40; x++) for (let y = 10; y < 20; y++) if ((x + y) % 2 === 0) set(x, y);
		for (let i = 0; i < 6; i++) {
			set(8 + i, 20 - i);
			set(8 + i, 21 - i);
		}
	}
	return (
		<div style={{width: W * cell, height: H * cell, background: bg, display: 'grid', gridTemplateColumns: `repeat(${W}, ${cell}px)`, boxShadow: 'inset 0 0 30px rgba(0,0,0,.35)'}}>
			{new Array(W * H).fill(0).map((_, i) => (
				<div key={i} style={{width: cell - 1, height: cell - 1, background: on.has(i) ? ink : 'rgba(0,0,0,0.04)'}} />
			))}
		</div>
	);
};
