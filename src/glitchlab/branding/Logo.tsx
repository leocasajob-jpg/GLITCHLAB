/**
 * GLITCHLAB logo: the pixel-liquid lab flask.
 * <FlaskMark> is a pure SVG symbol (viewBox 0 0 800 800, centred, circle-safe) in three styles:
 *   minimal  flat white outline, solid magenta liquid, stepped "pixel" surface, two bubbles
 *   glitch   minimal + controlled RGB split and two displaced slices
 *   premium  gradient liquid, neon bloom, glass highlight, thin cyan echo
 * <LogoAvatar> puts it on the dark brand field at 800×800 for the YouTube profile picture.
 * Static artwork: no animation, no randomness.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {theme} from '../theme';

export type FlaskStyle = 'minimal' | 'glitch' | 'premium';

/** Logo palette: the brand signal pushed toward neon magenta, plus the brand cyan. */
export const LOGO = {
	magenta: '#FF2E7E',
	magentaHi: '#FF6FA8',
	magentaLo: '#B4135A',
	cyan: theme.color.cyan,
	ink: '#F4F4F2',
	void: '#08070B',
};

// Geometry (800 grid). Centre line of the outline stroke; the stroke is drawn 40 wide.
export const STROKE = 40;
export const OUTLINE = 'M332 214 L332 346 L214 574 Q190 628 250 628 L550 628 Q610 628 586 574 L468 346 L468 214';
export const BODY = `${OUTLINE} Z`;
export const LIP = {x: 282, y: 176, w: 236, h: 46, r: 23};
// Stepped liquid surface: a pixel wave (up, flat, down, flat) across the glass, 52 px steps, 24 px rise.
const SURFACE = [
	[150, 452],
	[322, 428],
	[374, 452],
	[426, 476],
	[478, 452],
	[660, 452],
];
const liquidPath = () => {
	let d = `M${SURFACE[0][0]} 700 L${SURFACE[0][0]} ${SURFACE[0][1]}`;
	for (let i = 1; i < SURFACE.length; i++) d += ` L${SURFACE[i][0]} ${SURFACE[i - 1][1]} L${SURFACE[i][0]} ${SURFACE[i][1]}`;
	return `${d} L${SURFACE[SURFACE.length - 1][0]} 700 Z`;
};
export const LIQUID = liquidPath();
// Bubbles rising out of the liquid: big enough to survive at 98 px.
export const BUBBLES: [number, number, number][] = [
	[374, 380, 40],
	[414, 312, 30],
	[380, 254, 26],
];
// Few, large pixel blocks inside the liquid.
export const BLOCKS: [number, number, number, 'c' | 'h'][] = [
	[296, 528, 44, 'c'],
	[452, 560, 44, 'h'],
	[496, 516, 44, 'c'],
];

const Outline: React.FC<{color: string; dx?: number; opacity?: number; filter?: string}> = ({color, dx = 0, opacity = 1, filter}) => (
	<g transform={`translate(${dx} 0)`} opacity={opacity} filter={filter}>
		<path d={OUTLINE} fill="none" stroke={color} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" />
		<rect x={LIP.x} y={LIP.y} width={LIP.w} height={LIP.h} rx={LIP.r} fill={color} />
	</g>
);

/** The whole flask, one style. `id` keeps gradient/filter ids unique when several marks share a page. */
const FlaskArt: React.FC<{style: FlaskStyle; id: string}> = ({style, id}) => {
	const premium = style === 'premium';
	const liquidFill = premium ? `url(#${id}-liq)` : LOGO.magenta;
	const outlineColor = premium ? `url(#${id}-glass)` : LOGO.ink;
	return (
		<>
			<defs>
				<clipPath id={`${id}-body`}>
					<path d={BODY} />
				</clipPath>
				<linearGradient id={`${id}-liq`} x1="0" y1="440" x2="0" y2="640" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor={LOGO.magentaHi} />
					<stop offset="0.45" stopColor={LOGO.magenta} />
					<stop offset="1" stopColor={LOGO.magentaLo} />
				</linearGradient>
				<linearGradient id={`${id}-glass`} x1="0" y1="170" x2="0" y2="650" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor="#FFFFFF" />
					<stop offset="1" stopColor="#D9F7FF" />
				</linearGradient>
				<filter id={`${id}-bloom`} x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation="22" />
				</filter>
				<filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation="10" />
				</filter>
			</defs>

			{/* neon bloom behind the mark */}
			{style !== 'minimal' && (
				<g opacity={premium ? 0.75 : 0.5}>
					<g clipPath={`url(#${id}-body)`} filter={`url(#${id}-bloom)`}>
						<path d={LIQUID} fill={LOGO.magenta} />
					</g>
					<Outline color={premium ? LOGO.cyan : LOGO.magenta} opacity={premium ? 0.35 : 0.4} filter={`url(#${id}-soft)`} />
				</g>
			)}

			{/* RGB split echoes */}
			{style === 'glitch' && (
				<>
					<Outline color={LOGO.magenta} dx={-11} opacity={0.95} />
					<Outline color={LOGO.cyan} dx={11} opacity={0.95} />
				</>
			)}
			{premium && <Outline color={LOGO.cyan} dx={7} opacity={0.55} />}

			{/* liquid + pixel blocks */}
			<g clipPath={`url(#${id}-body)`}>
				<path d={LIQUID} fill={liquidFill} />
				{premium && <path d={LIQUID} fill="none" stroke={LOGO.magentaHi} strokeWidth={6} opacity={0.9} />}
				{BLOCKS.filter((_, i) => style !== 'minimal' || i === 0).map(([x, y, s, k], i) => (
					<rect key={i} x={x} y={y} width={s} height={s} fill={k === 'c' ? LOGO.cyan : LOGO.magentaHi} opacity={premium ? 0.9 : 1} />
				))}
			</g>

			{/* bubbles */}
			{BUBBLES.map(([x, y, s], i) => (
				<rect key={i} x={x} y={y} width={s} height={s} fill={i === 1 ? LOGO.cyan : LOGO.ink} />
			))}

			{/* the glass */}
			<Outline color={outlineColor} />
			{premium && <path d="M318 486 L296 530" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" opacity={0.35} />}
		</>
	);
};

/** Slices for the glitch style: [top, height, dx]. */
const SLICES: [number, number, number][] = [[500, 30, 30]];

/** The flask symbol as an SVG, `size` px square. `bg` is needed by the glitch style to erase under its slices. */
export const FlaskMark: React.FC<{style?: FlaskStyle; size?: number; id?: string; bg?: string}> = ({style = 'minimal', size = 800, id = 'flask', bg = LOGO.void}) => (
	<svg width={size} height={size} viewBox="0 0 800 800" style={{display: 'block', overflow: 'visible'}}>
		<g transform="translate(400 400) scale(1.1) translate(-400 -412)">
			<FlaskArt style={style} id={id} />
			{style === 'glitch' &&
				SLICES.map(([y, h, dx], i) => (
					<g key={i}>
						<defs>
							<clipPath id={`${id}-slice${i}`}>
								<rect x={0} y={y} width={800} height={h} />
							</clipPath>
						</defs>
						<rect x={0} y={y} width={800} height={h} fill={bg} />
						<g clipPath={`url(#${id}-slice${i})`} transform={`translate(${dx} 0)`}>
							<FlaskArt style="glitch" id={`${id}-s${i}`} />
						</g>
					</g>
				))}
			{style === 'glitch' && <rect x={600} y={SLICES[0][0] + 10} width={64} height={10} fill={LOGO.cyan} />}
		</g>
	</svg>
);

/** 800×800 profile picture: the mark on the dark brand field, circle-safe. */
export const LogoAvatar: React.FC<{style: FlaskStyle}> = ({style}) => (
	<AbsoluteFill style={{background: LOGO.void, justifyContent: 'center', alignItems: 'center'}}>
		{style === 'premium' && (
			<>
				<AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, ${LOGO.magenta}2a 0%, transparent 55%)`}} />
				<div style={{position: 'absolute', width: 700, height: 700, borderRadius: '50%', border: `3px solid ${LOGO.cyan}33`}} />
			</>
		)}
		{style === 'glitch' && <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 8px)'}} />}
		<div style={{position: 'absolute', inset: 0}}>
			<FlaskMark style={style} id={`av-${style}`} />
		</div>
	</AbsoluteFill>
);

export const LogoMinimal: React.FC = () => <LogoAvatar style="minimal" />;
export const LogoGlitch: React.FC = () => <LogoAvatar style="glitch" />;
export const LogoPremium: React.FC = () => <LogoAvatar style="premium" />;
