/**
 * GLITCHLAB OFFICIAL IDENTITY (approved 2026-12-13). Reference for every GLITCHLAB production.
 * The symbol is <FinalMark variant="bold"> from LogoFinal.tsx: do not redraw, recolour or re-proportion it.
 *
 * This module adds the brand kit pieces built around it:
 *   - GL Block Bold: the wordmark alphabet, drawn with the exact proportions of the symbol's GL monogram
 *     (stroke 26.09 % of cap height, round letters cut at the flask wall angle).
 *   - <Lockup>: horizontal (wordmark baseline = monogram baseline) and stacked.
 *   - <MonoMark>: one-colour symbol for watermarks.
 *   - Stills for the kit (profile, transparent symbol, lockups, watermarks, YouTube banner) and the 2 s logo sting.
 */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {BODY, LIP, LIQUID, LOGO, OUTLINE, STROKE} from './Logo';
import {FINAL_BG, FINAL_BUBBLES, FINAL_GEOM, FinalMark, LIQUID_RISE, MarkAnim, monogramPolys, SLICE, SPLIT, WALL_SLOPE} from './LogoFinal';
import {theme} from '../theme';

// ---------------------------------------------------------------------------------------------
// Official palette and type
// ---------------------------------------------------------------------------------------------
export const OFFICIAL = {
	black: FINAL_BG, // Void Black   #060608
	magenta: LOGO.magenta, // Signal Magenta #FF2E7E
	cyan: LOGO.cyan, // Decode Cyan  #00E0FF
	white: LOGO.ink, // Glass White  #F4F4F2
	grey: '#8A8A93', // Static Grey (secondary text only)
	tagline: 'GAMING. DECODED.',
	topics: 'STORIE · CURIOSITÀ · RETRO GAMING · ANALISI',
};
export const OFFICIAL_FONTS = {mono: theme.font.mono, sans: theme.font.sans};

/** Visible extent of the symbol inside its 800 grid (measured on the transparent render). */
export const SYMBOL_BOX = {x: 153, y: 140, w: 505, h: 520};
/** The monogram's cap line and baseline inside the 800 grid (measured): the lockup aligns the wordmark to them. */
const MONO_TOP = 435;
const MONO_BASE = 586;

// ---------------------------------------------------------------------------------------------
// GL Block Bold
// ---------------------------------------------------------------------------------------------
type Pt = [number, number];
const g0 = FINAL_GEOM.bold;
const U = 100 / g0.h; // symbol px -> letter units
const T = g0.s * U; // stroke 26.09
const CH = g0.chamfer * U; // wall-angle cut, horizontal 21.74
const CT = CH / WALL_SLOPE; // ... and its height
const AY = Math.round(g0.h * 0.46) * U; // G arm top 45.65
const TRACK = 15; // wordmark tracking (the monogram's own G-L gap is 10.14: the wordmark needs air at small sizes)
const inL = (y: number) => Math.max(0, CH - WALL_SLOPE * y);
const R = (x: number, y: number, w: number, h: number): Pt[] => [
	[x, y],
	[x + w, y],
	[x + w, y + h],
	[x, y + h],
];
const cutStem = (): Pt[] => [
	[inL(0), 0],
	[inL(0) + T, 0],
	[T, CT],
	[T, 100],
	[0, 100],
	[0, CT],
];
const cutTop = (w: number, right = false): Pt[] => [
	[inL(0), 0],
	[right ? w - inL(0) : w, 0],
	[right ? w - inL(T) : w, T],
	[inL(T), T],
];

export const GL_BLOCK: Record<string, {w: number; p: Pt[][]}> = (() => {
	const gw = g0.gw * U;
	const lw = g0.lw * U;
	const aw = 86;
	const bm = T * 0.62; // B waist: thinner so both counters stay open
	return {
		G: {w: gw, p: [cutTop(gw), cutStem(), R(0, 100 - T, gw, T), R(gw - T, AY, T, 100 - AY), R(gw * 0.5, AY, gw * 0.5, T)]},
		L: {w: lw, p: [R(0, 0, T, 100), R(0, 100 - T, lw, T)]},
		I: {w: T, p: [R(0, 0, T, 100)]},
		T: {w: 78, p: [R(0, 0, 78, T), R((78 - T) / 2, 0, T, 100)]},
		C: {w: 74, p: [cutTop(74), cutStem(), R(0, 100 - T, 74, T)]},
		H: {w: 78, p: [R(0, 0, T, 100), R(78 - T, 0, T, 100), R(0, 50 - T / 2, 78, T)]},
		A: {
			w: aw,
			p: [
				cutTop(aw, true),
				cutStem(),
				cutStem().map(([x, y]) => [aw - x, y] as Pt),
				R(0, AY, aw, T),
			],
		},
		B: {w: 80, p: [R(0, 0, T, 100), R(0, 0, 68, T), R(68 - T, 0, T, 50), R(0, 46 - bm / 2, 80, bm), R(80 - T, 46 - bm / 2, T, 54 + bm / 2), R(0, 100 - T, 80, T)]},
	};
})();

export const wordUnits = (text: string) => text.split('').reduce((a, ch, i) => a + GL_BLOCK[ch].w + (i ? TRACK : 0), 0);

const ptsStr = (p: Pt[]) => p.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join(' ');

/** GLITCHLAB in GL Block Bold. Cap height `h`, top-left (x, y). GLITCH in white, LAB in magenta, thin split echo. */
export const OfficialWordmark: React.FC<{x?: number; y?: number; h: number; echo?: boolean; mono?: string; reveal?: number}> = ({x = 0, y = 0, h, echo = true, mono, reveal = 1}) => {
	const k = h / 100;
	const letters = 'GLITCHLAB'.split('');
	const draw = (dx: number, color: (i: number) => string) => {
		let cx = 0;
		return (
			<g transform={`translate(${x + dx} ${y}) scale(${k})`}>
				{letters.map((ch, i) => {
					const gl = GL_BLOCK[ch];
					const ox = cx;
					cx += gl.w + TRACK;
					return (
						<g key={i} transform={`translate(${ox} 0)`} fill={color(i)}>
							{gl.p.map((p, j) => (
								<polygon key={j} points={ptsStr(p)} />
							))}
						</g>
					);
				})}
			</g>
		);
	};
	const e = h * 0.035;
	const w = wordUnits('GLITCHLAB') * k;
	const body = (
		<>
			{echo && !mono && draw(-e, () => OFFICIAL.magenta)}
			{echo && !mono && draw(e, () => OFFICIAL.cyan)}
			{draw(0, (i) => mono ?? (i >= 6 ? OFFICIAL.magenta : OFFICIAL.white))}
		</>
	);
	if (reveal >= 1) return body;
	return (
		<>
			<defs>
				<clipPath id="wm-reveal">
					<rect x={x - e * 2} y={y - h} width={(w + e * 4) * reveal} height={h * 3} />
				</clipPath>
			</defs>
			<g clipPath="url(#wm-reveal)">{body}</g>
		</>
	);
};

// ---------------------------------------------------------------------------------------------
// One-colour symbol (watermark): glass, liquid and bubbles in one colour, GL cut out of the liquid.
// ---------------------------------------------------------------------------------------------
export const MonoMark: React.FC<{size?: number; color?: string; id?: string}> = ({size = 800, color = OFFICIAL.white, id = 'mono'}) => {
	const [sy, sh, dx] = SLICE;
	const art = (aid: string) => (
		<>
			<defs>
				<clipPath id={`${aid}-b`}>
					<path d={BODY} />
				</clipPath>
				<mask id={`${aid}-gl`} maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={800}>
					<rect x={0} y={0} width={800} height={800} fill="#fff" />
					{monogramPolys(g0).map((p, i) => (
						<polygon key={i} points={ptsStr(p)} fill="#000" />
					))}
				</mask>
			</defs>
			<g clipPath={`url(#${aid}-b)`} mask={`url(#${aid}-gl)`}>
				<path d={LIQUID} fill={color} transform={`translate(0 ${LIQUID_RISE})`} />
			</g>
			{FINAL_BUBBLES.map(([bx, by, s], i) => (
				<rect key={i} x={bx} y={by} width={s} height={s} fill={color} />
			))}
			<path d={OUTLINE} fill="none" stroke={color} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" />
			<rect x={LIP.x} y={LIP.y} width={LIP.w} height={LIP.h} rx={LIP.r} fill={color} />
		</>
	);
	return (
		<svg width={size} height={size} viewBox="0 0 800 800" style={{display: 'block'}} xmlns="http://www.w3.org/2000/svg">
			<defs>
				<mask id={`${id}-keep`} maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={800}>
					<rect x={0} y={0} width={800} height={800} fill="#fff" />
					<rect x={0} y={sy} width={800} height={sh} fill="#000" />
				</mask>
				<clipPath id={`${id}-slice`}>
					<rect x={0} y={sy} width={800} height={sh} />
				</clipPath>
			</defs>
			<g transform="translate(400 400) scale(1.1) translate(-400 -412)">
				<g mask={`url(#${id}-keep)`}>{art(`${id}-a`)}</g>
				<g clipPath={`url(#${id}-slice)`}>
					<g transform={`translate(${dx} 0)`}>{art(`${id}-s`)}</g>
				</g>
			</g>
		</svg>
	);
};

// ---------------------------------------------------------------------------------------------
// Lockups
// ---------------------------------------------------------------------------------------------
const MONO_H = MONO_BASE - MONO_TOP; // 151: wordmark cap height in the horizontal lockup
const H_GAP = 84;
const WORD_W_H = (wordUnits('GLITCHLAB') * MONO_H) / 100;
/** Horizontal lockup size in its own units (symbol box height = 520). */
export const LOCKUP_H = {w: SYMBOL_BOX.w + H_GAP + WORD_W_H, h: SYMBOL_BOX.h};
const S_WORD = 140;
const S_GAP = 64;
const WORD_W_S = (wordUnits('GLITCHLAB') * S_WORD) / 100;
export const LOCKUP_S = {w: Math.max(WORD_W_S, SYMBOL_BOX.w), h: SYMBOL_BOX.h + S_GAP + S_WORD};

/** Symbol placed so its visible box starts at (x, y), scaled by k. */
const PlacedSymbol: React.FC<{x: number; y: number; k?: number; id: string; anim?: Partial<MarkAnim>; mono?: string}> = ({x, y, k = 1, id, anim, mono}) => (
	<g transform={`translate(${x} ${y}) scale(${k}) translate(${-SYMBOL_BOX.x} ${-SYMBOL_BOX.y})`}>
		{mono ? <MonoMark color={mono} id={id} /> : <FinalMark variant="bold" id={id} anim={anim} />}
	</g>
);

/** Lockup as a standalone SVG. `pad` is clear space around it, in lockup units. */
export const Lockup: React.FC<{orientation: 'horizontal' | 'stacked'; width?: number; pad?: number; bg?: string; mono?: string; id?: string}> = ({
	orientation,
	width,
	pad = 0,
	bg,
	mono,
	id = 'lk',
}) => {
	const box = orientation === 'horizontal' ? LOCKUP_H : LOCKUP_S;
	const vw = box.w + pad * 2;
	const vh = box.h + pad * 2;
	return (
		<svg width={width ?? vw} height={((width ?? vw) * vh) / vw} viewBox={`0 0 ${vw} ${vh}`} style={{display: 'block'}} xmlns="http://www.w3.org/2000/svg">
			{bg && <rect x={0} y={0} width={vw} height={vh} fill={bg} />}
			<g transform={`translate(${pad} ${pad})`}>
				<LockupArt orientation={orientation} id={id} mono={mono} />
			</g>
		</svg>
	);
};

/** Lockup artwork in lockup units, for embedding inside another SVG. */
export const LockupArt: React.FC<{orientation: 'horizontal' | 'stacked'; id: string; mono?: string; anim?: Partial<MarkAnim>; wordReveal?: number}> = ({orientation, id, mono, anim, wordReveal = 1}) => {
	if (orientation === 'horizontal') {
		return (
			<>
				<PlacedSymbol x={0} y={0} id={`${id}-s`} mono={mono} anim={anim} />
				<OfficialWordmark x={SYMBOL_BOX.w + H_GAP} y={MONO_TOP - SYMBOL_BOX.y} h={MONO_H} mono={mono} reveal={wordReveal} />
			</>
		);
	}
	return (
		<>
			<PlacedSymbol x={(LOCKUP_S.w - SYMBOL_BOX.w) / 2} y={0} id={`${id}-s`} mono={mono} anim={anim} />
			<OfficialWordmark x={(LOCKUP_S.w - WORD_W_S) / 2} y={SYMBOL_BOX.h + S_GAP} h={S_WORD} mono={mono} reveal={wordReveal} />
		</>
	);
};

// ---------------------------------------------------------------------------------------------
// Kit stills
// ---------------------------------------------------------------------------------------------
export const KitProfile: React.FC = () => (
	<AbsoluteFill style={{background: OFFICIAL.black}}>
		<FinalMark variant="bold" size={1024} bg={OFFICIAL.black} id="kp" />
	</AbsoluteFill>
);
export const KitSymbol: React.FC<{bg?: boolean}> = ({bg}) => (
	<AbsoluteFill style={{background: bg ? OFFICIAL.black : undefined}}>
		<FinalMark variant="bold" size={2048} bg={bg ? OFFICIAL.black : undefined} id="ks" />
	</AbsoluteFill>
);
export const KitLockup: React.FC<{orientation: 'horizontal' | 'stacked'; bg?: boolean; width: number}> = ({orientation, bg, width}) => (
	<AbsoluteFill style={{background: bg ? OFFICIAL.black : undefined}}>
		<Lockup orientation={orientation} width={width} pad={orientation === 'horizontal' ? 120 : 110} bg={bg ? OFFICIAL.black : undefined} id={`kl-${orientation}`} />
	</AbsoluteFill>
);
/** Watermark: tight square crop of the symbol, transparent. */
export const KitWatermark: React.FC<{mono?: boolean}> = ({mono}) => {
	const side = 560; // symbol box 505×520 plus a small margin, in 800-grid units
	const ox = SYMBOL_BOX.x + SYMBOL_BOX.w / 2 - side / 2;
	const oy = SYMBOL_BOX.y + SYMBOL_BOX.h / 2 - side / 2;
	return (
		<AbsoluteFill>
			<svg width={512} height={512} viewBox={`${ox} ${oy} ${side} ${side}`}>
				{mono ? <MonoMark id="kwm" /> : <FinalMark variant="bold" id="kwc" />}
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------------------------
// YouTube banner 2560×1440. Everything that matters sits in the 1546×423 safe area (x 507-2053, y 508-931).
// ---------------------------------------------------------------------------------------------
export const BANNER = {w: 2560, h: 1440, safe: {x: 507, y: 508.5, w: 1546, h: 423}, desktop: {w: 2560, h: 423}, tablet: {w: 1855, h: 423}};

const surfaceLine = (x0: number, x1: number, y: number, step = 52, rise = 24) => {
	// the liquid's pixel wave (up, flat, down, flat) as a repeating line
	const lv = [0, -rise, 0, rise];
	let d = `M${x0} ${y}`;
	let i = 0;
	for (let x = x0; x < x1; x += step) {
		const yy = y + lv[i % 4];
		d += ` L${x} ${yy} L${Math.min(x + step, x1)} ${yy}`;
		i++;
	}
	return d;
};

export const KitBanner: React.FC<{guides?: boolean}> = ({guides}) => {
	const {w, h, safe} = BANNER;
	const k = 0.75; // lockup scale: 1225×390 inside the 1546×423 safe area
	const lw = LOCKUP_H.w * k;
	const lh = LOCKUP_H.h * k;
	const lx = w / 2 - lw / 2;
	const ly = h / 2 - lh / 2;
	const wordX = lx + (SYMBOL_BOX.w + H_GAP) * k;
	const ticks: React.ReactNode[] = [];
	for (let x = 0; x <= w; x += 32) {
		ticks.push(<rect key={`t${x}`} x={x} y={436} width={2} height={x % 160 === 0 ? 18 : 8} fill={OFFICIAL.white} opacity={0.13} />);
		ticks.push(<rect key={`b${x}`} x={x} y={1004 - (x % 160 === 0 ? 18 : 8)} width={2} height={x % 160 === 0 ? 18 : 8} fill={OFFICIAL.white} opacity={0.13} />);
	}
	return (
		<AbsoluteFill style={{background: OFFICIAL.black}}>
			<svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute'}}>
				<defs>
					<radialGradient id="bn-mag" cx={lx + SYMBOL_BOX.w * k * 0.5} cy={h / 2 + 40} r={760} gradientUnits="userSpaceOnUse">
						<stop offset="0" stopColor={OFFICIAL.magenta} stopOpacity={0.2} />
						<stop offset="1" stopColor={OFFICIAL.magenta} stopOpacity={0} />
					</radialGradient>
					<radialGradient id="bn-cy" cx={2150} cy={560} r={900} gradientUnits="userSpaceOnUse">
						<stop offset="0" stopColor={OFFICIAL.cyan} stopOpacity={0.09} />
						<stop offset="1" stopColor={OFFICIAL.cyan} stopOpacity={0} />
					</radialGradient>
					<linearGradient id="bn-letterbox" x1="0" y1="0" x2="0" y2={h} gradientUnits="userSpaceOnUse">
						<stop offset="0" stopColor="#000" stopOpacity={0.85} />
						<stop offset="0.22" stopColor="#000" stopOpacity={0} />
						<stop offset="0.78" stopColor="#000" stopOpacity={0} />
						<stop offset="1" stopColor="#000" stopOpacity={0.85} />
					</linearGradient>
					<filter id="bn-grain" x="0" y="0" width="100%" height="100%">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={7} result="n" />
						<feColorMatrix in="n" type="saturate" values="0" />
					</filter>
				</defs>
				<rect x={0} y={0} width={w} height={h} fill="url(#bn-mag)" />
				<rect x={0} y={0} width={w} height={h} fill="url(#bn-cy)" />

				{/* ghost flask, line art, bleeding off the right edge (TV / desktop only) */}
				<g transform="translate(1880 -60) scale(1.95)" opacity={0.9}>
					<g transform="translate(-6 0)">
						<path d={OUTLINE} fill="none" stroke={OFFICIAL.magenta} strokeWidth={5} opacity={0.12} strokeLinejoin="round" />
					</g>
					<g transform="translate(6 0)">
						<path d={OUTLINE} fill="none" stroke={OFFICIAL.cyan} strokeWidth={5} opacity={0.12} strokeLinejoin="round" />
					</g>
					<path d={OUTLINE} fill="none" stroke={OFFICIAL.white} strokeWidth={4} opacity={0.08} strokeLinejoin="round" />
					<rect x={LIP.x} y={LIP.y} width={LIP.w} height={LIP.h} rx={LIP.r} fill="none" stroke={OFFICIAL.white} strokeWidth={4} opacity={0.08} />
				</g>

				{/* measurement rules framing the desktop band, with ticks */}
				<rect x={0} y={444} width={w} height={2} fill={OFFICIAL.white} opacity={0.08} />
				<rect x={0} y={994} width={w} height={2} fill={OFFICIAL.white} opacity={0.08} />
				{ticks}

				{/* the liquid's pixel wave as a divider under the band */}
				<path d={surfaceLine(0, w, 1080)} fill="none" stroke={OFFICIAL.magenta} strokeWidth={4} opacity={0.38} />
				<path d={surfaceLine(0, w, 1080)} fill="none" stroke={OFFICIAL.cyan} strokeWidth={4} opacity={0.2} transform="translate(8 0)" />

				{/* TV-only editorial labels */}
				<g fontFamily={OFFICIAL_FONTS.mono} fontSize={26} letterSpacing={6} fill={OFFICIAL.grey}>
					<circle cx={92} cy={372} r={9} fill={OFFICIAL.magenta} />
					<text x={116} y={381}>REC</text>
					<text x={w - 92} y={381} textAnchor="end">
						00:00:02:00
					</text>
					<text x={92} y={1182}>GLITCHLAB / LAB-01</text>
					<text x={w - 92} y={1182} textAnchor="end">
						SIGNAL ● DECODED
					</text>
				</g>

				{/* lockup + kicker + tagline (safe area) */}
				<g transform={`translate(${lx} ${ly}) scale(${k})`}>
					<LockupArt orientation="horizontal" id="bn" />
				</g>
				<text x={wordX} y={ly + (MONO_TOP - SYMBOL_BOX.y - 52) * k} fontFamily={OFFICIAL_FONTS.mono} fontSize={28} letterSpacing={4} fill={OFFICIAL.grey}>
					{OFFICIAL.topics}
				</text>
				<text x={wordX} y={ly + lh} fontFamily={OFFICIAL_FONTS.mono} fontWeight={700} fontSize={42} letterSpacing={14} fill={OFFICIAL.white}>
					GAMING. <tspan fill={OFFICIAL.cyan}>DECODED.</tspan>
				</text>

				<rect x={0} y={0} width={w} height={h} fill="url(#bn-letterbox)" />
				<rect x={0} y={0} width={w} height={h} filter="url(#bn-grain)" opacity={0.07} style={{mixBlendMode: 'screen'}} />

				{guides && (
					<g fontFamily={OFFICIAL_FONTS.mono} fontSize={24} fill="none" strokeWidth={4}>
						<rect x={2} y={2} width={w - 4} height={h - 4} stroke="#FFD400" />
						<rect x={0} y={safe.y} width={w} height={safe.h} stroke="#36F" />
						<rect x={(w - BANNER.tablet.w) / 2} y={safe.y} width={BANNER.tablet.w} height={safe.h} stroke="#3C3" />
						<rect x={safe.x} y={safe.y} width={safe.w} height={safe.h} stroke="#F33" />
						<text x={20} y={40} fill="#FFD400" stroke="none">TV 2560×1440</text>
						<text x={20} y={safe.y - 14} fill="#6699FF" stroke="none">DESKTOP 2560×423</text>
						<text x={(w - BANNER.tablet.w) / 2 + 10} y={safe.y + safe.h + 34} fill="#3C3" stroke="none">TABLET 1855×423</text>
						<text x={safe.x + 10} y={safe.y + 34} fill="#F33" stroke="none">SAFE AREA (ALL DEVICES) 1546×423</text>
					</g>
				)}
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------------------------
// Logo sting: 60 frames at 30 fps (2.0 s). Ends on the exact official stacked lockup.
// Cues (frames) mirror scripts/brand/build_sting_audio.py.
// ---------------------------------------------------------------------------------------------
export const STING_FRAMES = 60;
export const STING_CUES = {power: 0, glass: 2, liquid: 10, mono: 26, hit: 40, word: 40, settle: 48};
const ease = (f: number, a: number, b: number, e = Easing.out(Easing.cubic)) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

export const LogoSting: React.FC<{sound?: boolean; transparent?: boolean}> = ({sound = true, transparent}) => {
	const f = useCurrentFrame();
	const c = STING_CUES;
	const step = Math.floor(f / 2);
	// glitch bands: an opening burst while the glass draws, a hit when the monogram locks
	const burst = f >= 3 && f < 10 ? 1 - (f - 3) / 7 : f >= c.hit && f < c.settle - 2 ? 1 - (f - c.hit) / 6 : 0;
	const slices: [number, number, number][] = [SLICE];
	if (burst > 0) {
		for (let i = 0; i < 3; i++) {
			const y = 180 + random(`sy${i}:${step}`) * 440;
			slices.push([Math.round(y), Math.round(10 + random(`sh${i}:${step}`) * 26), Math.round((random(`sx${i}:${step}`) - 0.5) * 140 * burst)]);
		}
	}
	const split = f < c.glass ? 0 : f < c.hit ? interpolate(f, [c.glass, 10, c.hit], [46, SPLIT, SPLIT], {extrapolateRight: 'clamp'}) : interpolate(f, [c.hit, c.hit + 2, c.settle], [SPLIT, 34, SPLIT], {extrapolateRight: 'clamp'});
	// the liquid rises in quantised steps, like a digital fill
	const liquid = Math.round(ease(f, c.liquid, 30) * 14) / 14;
	const anim: Partial<MarkAnim> = {
		glass: ease(f, c.glass, 14),
		split,
		liquid,
		mono: ease(f, c.mono, c.hit, Easing.linear),
		bubbles: ease(f, 16, c.hit),
		slices,
		seed: 'sting',
	};
	const wordReveal = Math.round(ease(f, c.word, c.settle) * 12) / 12;
	const lineW = interpolate(f, [0, 2, 3], [0.1, 1, 0], {extrapolateRight: 'clamp'});
	const k = 640 / LOCKUP_S.h;
	return (
		<AbsoluteFill style={{background: transparent ? undefined : OFFICIAL.black}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
				{f < 3 && <rect x={960 - 700 * lineW} y={538} width={1400 * lineW} height={4} fill={OFFICIAL.white} />}
				<g transform={`translate(${960 - (LOCKUP_S.w * k) / 2} ${540 - (LOCKUP_S.h * k) / 2}) scale(${k})`}>
					<LockupArt orientation="stacked" id="st" anim={anim} wordReveal={wordReveal} />
				</g>
			</svg>
			{sound ? <Audio src={staticFile('glitchlab/brand/sting.wav')} /> : null}
		</AbsoluteFill>
	);
};
