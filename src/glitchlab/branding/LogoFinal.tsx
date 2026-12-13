/**
 * GLITCHLAB final logo: the glitch flask (white glass, magenta/cyan split) with a cyan GL monogram
 * set inside the magenta liquid. Uniform black field, no scanlines, no bloom.
 * Three variations differ only in the size, position and geometry of the initials:
 *   block     GL Block letters, medium size
 *   bold      heavier, larger; the G's top-left corner is cut at the flask wall angle
 *   ligature  G and L share one baseline (a single monogram), large, same wall-angle cut
 * SVG on an 800 grid, circle-safe; static artwork.
 */
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {BODY, LIP, LIQUID, LOGO, OUTLINE, STROKE} from './Logo';

export type FinalVariant = 'block' | 'bold' | 'ligature';

export const FINAL_BG = '#060608';

/** Horizontal run of the flask wall per pixel of height (118 / 228). */
export const WALL_SLOPE = 118 / 228;

type Geom = {
	h: number; // cap height
	s: number; // stroke
	gw: number; // G width
	lw: number; // L width
	gap: number; // space between G and L
	chamfer: number; // px the G's top-left corner is cut at the wall angle (0 = square)
	ligature: boolean; // G's baseline runs on into the L's foot
	bottom: number; // baseline y
	nudge?: number; // optical x offset
};

export const FINAL_GEOM: Record<FinalVariant, Geom> = {
	block: {h: 112, s: 25, gw: 88, lw: 68, gap: 14, chamfer: 0, ligature: false, bottom: 580},
	bold: {h: 138, s: 36, gw: 108, lw: 80, gap: 14, chamfer: 30, ligature: false, bottom: 582},
	ligature: {h: 144, s: 34, gw: 108, lw: 78, gap: 12, chamfer: 30, ligature: true, bottom: 582},
};

type Pt = [number, number];
const pts = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** The monogram as polygons, in flask coordinates. */
export const monogramPolys = (g: Geom): Pt[][] => {
	const W = g.gw + g.gap + g.lw;
	const x = 400 - W / 2 + (g.nudge ?? 0);
	const y = g.bottom - g.h;
	const {h, s, gw, lw, gap, chamfer: c} = g;
	const ct = c / WALL_SLOPE; // height of the wall-angle cut
	const sl = (yy: number) => Math.max(0, c - WALL_SLOPE * yy);
	const P = (px: number, py: number): Pt => [x + px, y + py];
	const ay = Math.round(h * 0.46);
	const lx = gw + gap;
	const out: Pt[][] = [
		// G top bar (left end follows the cut)
		[P(sl(0), 0), P(gw, 0), P(gw, s), P(sl(s), s)],
		// G stem
		c > 0 ? [P(sl(0), 0), P(sl(0) + s, 0), P(s, ct), P(s, h), P(0, h), P(0, ct)] : [P(0, 0), P(s, 0), P(s, h), P(0, h)],
		// G baseline (runs on into the L foot for the ligature)
		[P(0, h - s), P(g.ligature ? lx + lw : gw, h - s), P(g.ligature ? lx + lw : gw, h), P(0, h)],
		// G jaw and arm
		[P(gw - s, ay), P(gw, ay), P(gw, h), P(gw - s, h)],
		[P(gw * 0.5, ay), P(gw, ay), P(gw, ay + s), P(gw * 0.5, ay + s)],
		// L stem
		[P(lx, 0), P(lx + s, 0), P(lx + s, h), P(lx, h)],
	];
	if (!g.ligature) out.push([P(lx, h - s), P(lx + lw, h - s), P(lx + lw, h), P(lx, h)]);
	return out;
};

const Monogram: React.FC<{g: Geom; color: string}> = ({g, color}) => (
	<g fill={color}>
		{monogramPolys(g).map((p, i) => (
			<polygon key={i} points={pts(p)} />
		))}
	</g>
);

// Liquid raised 46 px so the monogram has room; bubbles moved up into the neck to match.
export const LIQUID_RISE = -46;
export const FINAL_BUBBLES: [number, number, number, string][] = [
	[376, 326, 36, LOGO.ink],
	[414, 272, 28, LOGO.cyan],
	[382, 226, 22, LOGO.ink],
];
// The one displaced slice, reduced: through the base only.
export const SLICE: [number, number, number] = [614, 12, 12];
export const SPLIT = 11;


/**
 * Animation state of the symbol. Every field defaults to the approved, final look; the logo sting
 * drives them from frame 0 to that state, so its last frame is the official logo.
 */
export type MarkAnim = {
	glass: number; // 0..1 outline drawn
	split: number; // magenta/cyan offset in px
	liquid: number; // 0..1 fill level
	mono: number; // 0..1 monogram pixels revealed
	bubbles: number; // 0..1 bubbles risen into place
	slices: [number, number, number][]; // displaced bands [top, height, dx]
	seed: string;
};
export const FINAL_ANIM: MarkAnim = {glass: 1, split: SPLIT, liquid: 1, mono: 1, bubbles: 1, slices: [SLICE], seed: 'gl'};

const MONO_CELL = 23;

const Art: React.FC<{v: FinalVariant; id: string; a: MarkAnim}> = ({v, id, a}) => {
	const g = FINAL_GEOM[v];
	const drop = (1 - a.liquid) * 260;
	const cells: React.ReactNode[] = [];
	if (a.mono < 1) {
		for (let y = 400; y < 620; y += MONO_CELL) {
			for (let x = 260; x < 540; x += MONO_CELL) {
				if (random(`${a.seed}m${x}:${y}`) < a.mono) cells.push(<rect key={`${x}:${y}`} x={x - 0.5} y={y - 0.5} width={MONO_CELL + 1} height={MONO_CELL + 1} fill="#fff" />);
			}
		}
	}
	const glassStyle = a.glass < 1 ? {strokeDasharray: 1, strokeDashoffset: 1 - a.glass} : {};
	const glass = (color: string) => (
		<>
			<path d={OUTLINE} pathLength={1} fill="none" stroke={color} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" style={glassStyle} />
			<rect x={LIP.x + (LIP.w / 2) * (1 - a.glass)} y={LIP.y} width={LIP.w * a.glass} height={LIP.h} rx={LIP.r} fill={color} opacity={a.glass > 0 ? 1 : 0} />
		</>
	);
	return (
		<>
			<defs>
				<clipPath id={`${id}-b`}>
					<path d={BODY} />
				</clipPath>
				{a.mono < 1 && <mask id={`${id}-mm`} maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={800}>{cells}</mask>}
			</defs>
			{a.split !== 0 && (
				<>
					<g transform={`translate(${-a.split} 0)`}>{glass(LOGO.magenta)}</g>
					<g transform={`translate(${a.split} 0)`}>{glass(LOGO.cyan)}</g>
				</>
			)}
			<g clipPath={`url(#${id}-b)`}>
				{a.liquid > 0 && <path d={LIQUID} fill={LOGO.magenta} transform={`translate(0 ${LIQUID_RISE + drop})`} />}
				{a.mono > 0 && (
					<g mask={a.mono < 1 ? `url(#${id}-mm)` : undefined}>
						<Monogram g={g} color={LOGO.cyan} />
					</g>
				)}
			</g>
			{a.bubbles > 0 &&
				FINAL_BUBBLES.map(([x, y, s, c], i) => {
					const p = Math.min(1, Math.max(0, a.bubbles * 1.6 - i * 0.3));
					return p > 0 ? <rect key={i} x={x} y={y + (1 - p) * (140 + i * 30)} width={s} height={s} fill={c} /> : null;
				})}
			{glass(LOGO.ink)}
		</>
	);
};

/** The final symbol, `size` px square. Transparent outside the artwork unless `bg` is given. */
export const FinalMark: React.FC<{variant: FinalVariant; size?: number; id?: string; bg?: string; anim?: Partial<MarkAnim>}> = ({variant, size = 800, id = 'final', bg, anim}) => {
	const a = {...FINAL_ANIM, ...anim};
	const fid = `${id}-${variant}`;
	return (
		<svg width={size} height={size} viewBox="0 0 800 800" style={{display: 'block'}} xmlns="http://www.w3.org/2000/svg">
			<defs>
				<mask id={`${fid}-keep`} maskUnits="userSpaceOnUse" x={0} y={0} width={800} height={800}>
					<rect x={0} y={0} width={800} height={800} fill="#fff" />
					{a.slices.map(([sy, sh], i) => (
						<rect key={i} x={0} y={sy} width={800} height={sh} fill="#000" />
					))}
				</mask>
				{a.slices.map(([sy, sh], i) => (
					<clipPath key={i} id={`${fid}-slice${i}`}>
						<rect x={0} y={sy} width={800} height={sh} />
					</clipPath>
				))}
			</defs>
			{bg && <rect x={0} y={0} width={800} height={800} fill={bg} />}
			<g transform="translate(400 400) scale(1.1) translate(-400 -412)">
				<g mask={`url(#${fid}-keep)`}>
					<Art v={variant} id={fid} a={a} />
				</g>
				{a.slices.map(([, , dx], i) => (
					<g key={i} clipPath={`url(#${fid}-slice${i})`}>
						<g transform={`translate(${dx} 0)`}>
							<Art v={variant} id={`${fid}-s${i}`} a={a} />
						</g>
					</g>
				))}
			</g>
		</svg>
	);
};

const Avatar: React.FC<{v: FinalVariant}> = ({v}) => (
	<AbsoluteFill style={{background: FINAL_BG}}>
		<FinalMark variant={v} bg={FINAL_BG} />
	</AbsoluteFill>
);
export const LogoFinalBlock: React.FC = () => <Avatar v="block" />;
export const LogoFinalBold: React.FC = () => <Avatar v="bold" />;
export const LogoFinalLigature: React.FC = () => <Avatar v="ligature" />;
export const SymbolProbe: React.FC = () => <FinalMark variant="bold" />;
