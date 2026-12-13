/**
 * GLITCHLAB logo, identity round: the glitch flask fused with the brand initials.
 *   gl-liquid    pixel "GL" built into the magenta liquid
 *   gl-negative  solid flask silhouette, "GL" and the bubbles cut out as negative space
 *   g-geometry   the flask outline itself bends into a G: the right wall opens and its arm is the liquid line
 *   wordmark     glitch flask + GLITCHLAB set in the custom GL Block letters below
 * Every concept shares the glitch language of the chosen style: magenta/cyan split + one displaced slice.
 * SVG on an 800 grid, circle-safe; static artwork, no randomness.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BODY, BUBBLES, LIP, LIQUID, LOGO, OUTLINE, STROKE} from './Logo';

export type GLConcept = 'gl-liquid' | 'gl-negative' | 'g-geometry' | 'wordmark';

// ---------------------------------------------------------------------------------------------
// GL Block: the brand letters. Squared, compact, built from bars on a 100-high grid (stroke 22).
// ---------------------------------------------------------------------------------------------
type R = [number, number, number, number];
const S = 22;
export const GLYPHS: Record<string, {w: number; r: R[]}> = {
	G: {w: 78, r: [[0, 0, 78, S], [0, 0, S, 100], [0, 100 - S, 78, S], [78 - S, 46, S, 54], [40, 46, 38, S]]},
	L: {w: 62, r: [[0, 0, S, 100], [0, 100 - S, 62, S]]},
	I: {w: S, r: [[0, 0, S, 100]]},
	T: {w: 74, r: [[0, 0, 74, S], [26, 0, S, 100]]},
	C: {w: 70, r: [[0, 0, 70, S], [0, 0, S, 100], [0, 100 - S, 70, S]]},
	H: {w: 74, r: [[0, 0, S, 100], [74 - S, 0, S, 100], [0, 39, 74, S]]},
	A: {w: 76, r: [[0, 0, S, 100], [76 - S, 0, S, 100], [0, 0, 76, S], [0, 48, 76, S]]},
	B: {w: 74, r: [[0, 0, S, 100], [0, 0, 62, S], [40, 0, S, 61], [0, 39, 74, S], [52, 39, S, 61], [0, 100 - S, 74, S]]},
};
const TRACK = 12;
export const wordWidth = (text: string) => text.split('').reduce((a, ch, i) => a + GLYPHS[ch].w + (i ? TRACK : 0), 0);

/** A word in GL Block letters; top-left at (x, y), cap height h. `color(i)` colours each letter. */
export const Word: React.FC<{text: string; x: number; y: number; h: number; color: (i: number) => string}> = ({text, x, y, h, color}) => {
	const k = h / 100;
	let cx = 0;
	return (
		<g transform={`translate(${x} ${y}) scale(${k})`}>
			{text.split('').map((ch, i) => {
				const g = GLYPHS[ch];
				const ox = cx;
				cx += g.w + TRACK;
				return (
					<g key={i} transform={`translate(${ox} 0)`} fill={color(i)}>
						{g.r.map(([rx, ry, rw, rh], j) => (
							<rect key={j} x={rx} y={ry} width={rw} height={rh} />
						))}
					</g>
				);
			})}
		</g>
	);
};

// ---------------------------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------------------------
const Glass: React.FC<{color: string; d?: string}> = ({color, d = OUTLINE}) => (
	<path d={d} fill="none" stroke={color} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" />
);
const Lip: React.FC<{color: string}> = ({color}) => <rect x={LIP.x} y={LIP.y} width={LIP.w} height={LIP.h} rx={LIP.r} fill={color} />;
const Bubbles: React.FC<{color?: string}> = ({color}) => (
	<>
		{BUBBLES.map(([x, y, s], i) => (
			<rect key={i} x={x} y={y} width={s} height={s} fill={color ?? (i === 1 ? LOGO.cyan : LOGO.ink)} />
		))}
	</>
);

// Concept 3 geometry: the right wall stops at y 408, the lower right wall returns inward at y 480 as the G arm.
const G_ARM_Y = 470;
const G_LOWER = `M332 214 L332 346 L214 574 Q190 628 250 628 L550 628 Q610 628 586 574 L531 ${G_ARM_Y} L404 ${G_ARM_Y}`;
const G_UPPER = 'M468 214 L468 346 L484 377';

// Pixel GL for concept 1: 26 px cells, G 4×5, L 3×5.
const PX = 26;
const PIX_G = ['####', '#...', '#.##', '#..#', '####'];
const PIX_L = ['#..', '#..', '#..', '#..', '###'];
const PixelGL: React.FC<{x: number; y: number; color: string}> = ({x, y, color}) => (
	<g fill={color}>
		{[PIX_G, PIX_L].map((m, li) =>
			m.map((row, ry) =>
				row.split('').map((c, rx) =>
					c === '#' ? <rect key={`${li}${ry}${rx}`} x={x + (li ? 5 * PX : 0) + rx * PX - 0.3} y={y + ry * PX - 0.3} width={PX + 0.6} height={PX + 0.6} /> : null,
				),
			),
		)}
	</g>
);

// Large cut-out GL for concept 2.
const NegGL: React.FC = () => <Word text="GL" x={290} y={440} h={160} color={() => '#000'} />;

type Spec = {
	/** full-colour artwork */
	art: (id: string) => React.ReactNode;
	/** one-colour silhouette for the magenta/cyan split */
	ghost: (color: string, id: string) => React.ReactNode;
	/** displaced slices [top, height, dx] */
	slices: [number, number, number][];
};

const SPECS: Record<Exclude<GLConcept, 'wordmark'> | 'base', Spec> = {
	base: {
		art: (id) => (
			<>
				<defs>
					<clipPath id={`${id}-b`}>
						<path d={BODY} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${id}-b)`}>
					<path d={LIQUID} fill={LOGO.magenta} />
					<rect x={296} y={528} width={44} height={44} fill={LOGO.cyan} />
					<rect x={452} y={560} width={44} height={44} fill={LOGO.magentaHi} />
				</g>
				<Bubbles />
				<Glass color={LOGO.ink} />
				<Lip color={LOGO.ink} />
			</>
		),
		ghost: (c) => (
			<>
				<Glass color={c} />
				<Lip color={c} />
			</>
		),
		slices: [[500, 30, 30]],
	},
	'gl-liquid': {
		art: (id) => (
			<>
				<defs>
					<clipPath id={`${id}-b`}>
						<path d={BODY} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${id}-b)`}>
					<path d={LIQUID} fill={LOGO.magenta} />
					<g transform="translate(5 0)" opacity={0.9}>
						<PixelGL x={296} y={478} color={LOGO.cyan} />
					</g>
					<PixelGL x={296} y={478} color={LOGO.ink} />
				</g>
				<Bubbles />
				<Glass color={LOGO.ink} />
				<Lip color={LOGO.ink} />
			</>
		),
		ghost: (c) => (
			<>
				<Glass color={c} />
				<Lip color={c} />
			</>
		),
		slices: [[592, 16, 22]],
	},
	'gl-negative': {
		art: (id) => (
			<>
				<defs>
					<mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={800}>
						<path d={BODY} fill="#fff" stroke="#fff" strokeWidth={STROKE} strokeLinejoin="round" />
						<Lip color="#fff" />
						<NegGL />
						<Bubbles color="#000" />
					</mask>
				</defs>
				<g mask={`url(#${id}-m)`}>
					<rect x={0} y={0} width={800} height={800} fill={LOGO.ink} />
					<path d={LIQUID} fill={LOGO.magenta} transform="translate(0 -46)" />
				</g>
			</>
		),
		ghost: (c) => (
			<>
				<path d={BODY} fill={c} stroke={c} strokeWidth={STROKE} strokeLinejoin="round" />
				<Lip color={c} />
			</>
		),
		slices: [[600, 18, -22]],
	},
	'g-geometry': {
		art: (id) => (
			<>
				<defs>
					<clipPath id={`${id}-b`}>
						<path d={BODY} />
					</clipPath>
				</defs>
				<g clipPath={`url(#${id}-b)`}>
					<rect x={150} y={G_ARM_Y} width={500} height={220} fill={LOGO.magenta} />
					<rect x={282} y={548} width={44} height={44} fill={LOGO.cyan} />
				</g>
				<Bubbles />
				<Glass color={LOGO.ink} d={G_LOWER} />
				<Glass color={LOGO.ink} d={G_UPPER} />
				<Lip color={LOGO.ink} />
			</>
		),
		ghost: (c) => (
			<>
				<Glass color={c} d={G_LOWER} />
				<Glass color={c} d={G_UPPER} />
				<Lip color={c} />
			</>
		),
		slices: [[566, 22, 26]],
	},
};

/** One concept with the glitch treatment: split ghosts, art, then displaced slices erased onto `bg`. */
const Glitched: React.FC<{spec: Spec; id: string; bg: string; split?: number}> = ({spec, id, bg, split = 11}) => {
	const layer = (lid: string) => (
		<>
			<g transform={`translate(${-split} 0)`}>{spec.ghost(LOGO.magenta, lid)}</g>
			<g transform={`translate(${split} 0)`}>{spec.ghost(LOGO.cyan, lid)}</g>
			{spec.art(lid)}
		</>
	);
	return (
		<>
			<defs>
				<filter id={`${id}-bloom`} x="-30%" y="-30%" width="160%" height="160%">
					<feGaussianBlur stdDeviation="22" />
				</filter>
			</defs>
			<g opacity={0.45} filter={`url(#${id}-bloom)`}>
				{spec.ghost(LOGO.magenta, `${id}-glow`)}
			</g>
			{layer(id)}
			{spec.slices.map(([y, h, dx], i) => (
				<g key={i}>
					<defs>
						<clipPath id={`${id}-sl${i}`}>
							<rect x={0} y={y} width={800} height={h} />
						</clipPath>
					</defs>
					<rect x={0} y={y} width={800} height={h} fill={bg} />
					<g clipPath={`url(#${id}-sl${i})`}>
						<g transform={`translate(${dx} 0)`}>{layer(`${id}-s${i}`)}</g>
					</g>
					<rect x={dx > 0 ? 610 + dx : 120 + dx} y={y + h / 2 - 5} width={60} height={10} fill={dx > 0 ? LOGO.cyan : LOGO.magenta} />
				</g>
			))}
		</>
	);
};

/** The wordmark with its own glitch: split echo and one displaced slice. Top-left (x, y), cap height h. */
export const GlitchWordmark: React.FC<{x: number; y: number; h: number; id: string; bg: string}> = ({x, y, h, id, bg}) => {
	const e = h * 0.045;
	const word = (dx: number) => (
		<>
			<Word text="GLITCHLAB" x={x + dx - e} y={y} h={h} color={() => LOGO.magenta} />
			<Word text="GLITCHLAB" x={x + dx + e} y={y} h={h} color={() => LOGO.cyan} />
			<Word text="GLITCHLAB" x={x + dx} y={y} h={h} color={(i) => (i >= 6 ? LOGO.magenta : LOGO.ink)} />
		</>
	);
	const w = (wordWidth('GLITCHLAB') * h) / 100;
	const sy = y + h * 0.64;
	const sh = h * 0.1;
	return (
		<>
			{word(0)}
			<defs>
				<clipPath id={`${id}-ws`}>
					<rect x={x - 40} y={sy} width={w + 80} height={sh} />
				</clipPath>
			</defs>
			<rect x={x - 40} y={sy} width={w + 80} height={sh} fill={bg} />
			<g clipPath={`url(#${id}-ws)`}>{word(h * 0.1)}</g>
		</>
	);
};

/** The four concepts as SVG, viewBox 800×800. */
export const GLMark: React.FC<{concept: GLConcept; size?: number; id?: string; bg?: string}> = ({concept, size = 800, id = 'gl', bg = LOGO.void}) => {
	const fullId = `${id}-${concept}`;
	return (
		<svg width={size} height={size} viewBox="0 0 800 800" style={{display: 'block', overflow: 'visible'}}>
			{concept === 'wordmark' ? (
				<>
					<g transform="translate(400 318) scale(0.7) translate(-400 -412)">
						<Glitched spec={SPECS.base} id={fullId} bg={bg} />
					</g>
					<GlitchWordmark x={400 - (wordWidth('GLITCHLAB') * 0.8) / 2} y={548} h={80} id={fullId} bg={bg} />
				</>
			) : (
				<g transform="translate(400 400) scale(1.1) translate(-400 -412)">
					<Glitched spec={SPECS[concept]} id={fullId} bg={bg} />
				</g>
			)}
		</svg>
	);
};

const Field: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill style={{background: LOGO.void}}>
		<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.022) 0 2px, transparent 2px 8px)'}} />
		{children}
	</AbsoluteFill>
);

export const LogoGLLiquid: React.FC = () => (
	<Field>
		<GLMark concept="gl-liquid" />
	</Field>
);
export const LogoGLNegative: React.FC = () => (
	<Field>
		<GLMark concept="gl-negative" />
	</Field>
);
export const LogoGGeometry: React.FC = () => (
	<Field>
		<GLMark concept="g-geometry" />
	</Field>
);
export const LogoWordmark: React.FC = () => (
	<Field>
		<GLMark concept="wordmark" />
	</Field>
);
