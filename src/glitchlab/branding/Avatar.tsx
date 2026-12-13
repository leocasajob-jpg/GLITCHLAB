/**
 * GLITCHLAB channel avatar concepts (800×800 stills, YouTube shows them as a circle down to ~98 px).
 * Everything important sits inside the centred circle; the corners are cropped by YouTube.
 * Static images: no animation, randomness is seeded.
 */
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {theme} from '../theme';
import {BRAND} from './Brand';

export const AVATAR_SIZE = 800;

const display = theme.font.display;

/** Scanlines + vignette shared by every concept. */
const Crt: React.FC<{lines?: number; vignette?: number}> = ({lines = 0.05, vignette = 0.8}) => (
	<>
		<AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,${lines}) 0 2px, transparent 2px 7px)`}} />
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, transparent 52%, rgba(0,0,0,${vignette}) 100%)`}} />
	</>
);

type Cut = [number, number, number]; // [top %, bottom %, dx px]

/**
 * Clean glitch: red/cyan copies offset behind an ink face, and the face torn along a few hand-placed bands.
 * `render(color)` returns the artwork in one colour; `cuts` are the displaced bands.
 */
export const Glitch: React.FC<{render: (color: string) => React.ReactNode; cuts: Cut[]; split: number; face?: string}> = ({render, cuts, split, face = BRAND.ink}) => {
	// partition 0..100 into displaced and still bands
	const sorted = [...cuts].sort((a, b) => a[0] - b[0]);
	const bands: Cut[] = [];
	let y = 0;
	for (const c of sorted) {
		if (c[0] > y) bands.push([y, c[0], 0]);
		bands.push(c);
		y = c[1];
	}
	if (y < 100) bands.push([y, 100, 0]);
	return (
		<div style={{position: 'relative'}}>
			<div style={{visibility: 'hidden'}}>{render(face)}</div>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${-split}px, 0)`, mixBlendMode: 'screen', opacity: 0.95}}>{render(BRAND.red)}</div>
			<div style={{position: 'absolute', inset: 0, transform: `translate(${split}px, 0)`, mixBlendMode: 'screen', opacity: 0.95}}>{render(BRAND.cyan)}</div>
			{bands.map(([a, b, dx], i) => (
				<div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${Math.max(0, a - 0.25)}% -30% ${Math.max(0, 100 - b - 0.25)}% -30%)`, transform: `translateX(${dx}px)`}}>
					{render(face)}
				</div>
			))}
		</div>
	);
};

/** A: "GL" monogram, torn and channel-split, on the void with a red ring. */
export const AvatarMonogram: React.FC = () => (
	<AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, #1e0912 0%, ${BRAND.void} 70%)`, justifyContent: 'center', alignItems: 'center'}}>
		<div style={{position: 'absolute', width: 650, height: 650, borderRadius: '50%', border: `10px solid ${BRAND.red}`, boxShadow: `0 0 50px ${BRAND.red}aa, inset 0 0 50px ${BRAND.red}55`}} />
		<Glitch
			split={11}
			cuts={[[42, 48, 20], [68, 72, -14]]}
			render={(c) => (
				<div style={{fontFamily: display, fontSize: 400, lineHeight: 1.2, letterSpacing: 4, color: c}}>
					G<span style={{color: c === BRAND.ink ? BRAND.red : c}}>L</span>
				</div>
			)}
		/>
		<Crt lines={0.035} />
	</AbsoluteFill>
);

/** B: one huge black "G" on a signal-red field, torn by a white band. Maximum contrast at small sizes. */
export const AvatarRedG: React.FC = () => (
	<AbsoluteFill style={{background: BRAND.red, justifyContent: 'center', alignItems: 'center'}}>
		<AbsoluteFill style={{background: 'radial-gradient(circle at 32% 28%, #ff7a98 0%, transparent 55%)', opacity: 0.55}} />
		<Glitch
			split={14}
			face={BRAND.void}
			cuts={[[46, 52, 24], [66, 70, -16]]}
			render={(c) => <div style={{fontFamily: display, fontSize: 560, lineHeight: 1.2, color: c === BRAND.red ? '#7a0820' : c}}>G</div>}
		/>
		<div style={{position: 'absolute', top: 470, left: 150, width: 500, height: 16, background: BRAND.ink, boxShadow: `0 0 24px ${BRAND.ink}`}} />
		<div style={{position: 'absolute', top: 496, left: 260, width: 230, height: 6, background: BRAND.ink, opacity: 0.85}} />
		<Crt lines={0.05} vignette={0.4} />
	</AbsoluteFill>
);

/** C: lab flask with a pixel liquid and a glitch-split outline: "lab that dissects games". */
export const AvatarFlask: React.FC = () => {
	const px = 26;
	const cells: React.ReactNode[] = [];
	// liquid fill: pixel grid clipped by the flask body (rows from y 430 to 610)
	for (let y = 432; y < 612; y += px) {
		for (let x = 220; x < 580; x += px) {
			const r = random(`fl${x}:${y}`);
			const col = r < 0.12 ? BRAND.cyan : r < 0.2 ? '#ff7a96' : BRAND.red;
			cells.push(<rect key={`${x}:${y}`} x={x} y={y} width={px - 3} height={px - 3} fill={col} opacity={0.75 + r * 0.25} />);
		}
	}
	// rising pixel bubbles
	const bubbles = [
		[388, 392, 18],
		[420, 350, 14],
		[372, 310, 12],
		[410, 262, 10],
		[386, 222, 9],
	];
	const outline = 'M330 150 L330 330 L215 560 Q195 610 250 620 L550 620 Q605 610 585 560 L470 330 L470 150';
	return (
		<AbsoluteFill style={{background: `radial-gradient(circle at 50% 62%, #200a13 0%, ${BRAND.void} 70%)`}}>
			<svg width={800} height={800} viewBox="0 0 800 800" style={{position: 'absolute', top: 22}}>
				<defs>
					<clipPath id="flaskBody">
						<path d={`${outline} Z`} />
					</clipPath>
					<filter id="glow">
						<feGaussianBlur stdDeviation="8" result="b" />
						<feMerge>
							<feMergeNode in="b" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>
				<g clipPath="url(#flaskBody)" filter="url(#glow)">{cells}</g>
				{bubbles.map(([x, y, s], i) => (
					<rect key={i} x={x} y={y} width={s} height={s} fill={i % 2 ? BRAND.cyan : BRAND.ink} opacity={0.9 - i * 0.12} />
				))}
				{/* split outlines */}
				<path d={outline} fill="none" stroke={BRAND.cyan} strokeWidth={16} strokeLinejoin="round" transform="translate(9 0)" opacity={0.85} />
				<path d={outline} fill="none" stroke={BRAND.red} strokeWidth={16} strokeLinejoin="round" transform="translate(-9 0)" opacity={0.85} />
				<path d={outline} fill="none" stroke={BRAND.ink} strokeWidth={16} strokeLinejoin="round" />
				<rect x={300} y={128} width={200} height={26} rx={6} fill={BRAND.ink} />
				{/* glitch displacement bands */}
				<rect x={180} y={498} width={170} height={10} fill={BRAND.ink} opacity={0.9} />
				<rect x={470} y={268} width={110} height={8} fill={BRAND.cyan} opacity={0.9} />
				<rect x={230} y={196} width={70} height={6} fill={BRAND.red} />
			</svg>
			<Crt />
		</AbsoluteFill>
	);
};

/** D: CRT screen with "GL" inside, rounded bezel, signal-red glow: games on a screen. */
export const AvatarCrt: React.FC = () => (
	<AbsoluteFill style={{background: BRAND.void, justifyContent: 'center', alignItems: 'center'}}>
		<div style={{position: 'absolute', top: 160, width: 580, height: 460, borderRadius: 74, background: '#17171c', boxShadow: `0 0 0 16px #2a2a33, 0 0 70px ${BRAND.red}66`}} />
		<div
			style={{
				position: 'absolute',
				top: 190,
				width: 520,
				height: 400,
				borderRadius: 58,
				overflow: 'hidden',
				background: 'radial-gradient(ellipse at 50% 50%, #4a0a1d 0%, #0b0306 85%)',
				display: 'flex',
				justifyContent: 'center',
				alignItems: 'center',
			}}
		>
			<Glitch
				split={9}
				cuts={[[44, 50, 18], [68, 72, -12]]}
				render={(c) => <div style={{fontFamily: display, fontSize: 290, lineHeight: 1.2, letterSpacing: 4, color: c, textShadow: c === BRAND.ink ? `0 0 34px ${BRAND.red}` : undefined}}>GL</div>}
			/>
			<AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.32) 0 3px, transparent 3px 7px)'}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 28% 18%, rgba(255,255,255,0.14) 0%, transparent 45%)'}} />
		</div>
		<div style={{position: 'absolute', top: 552, left: 590, width: 14, height: 14, borderRadius: 7, background: BRAND.red, boxShadow: `0 0 16px ${BRAND.red}`}} />
		<Crt lines={0.02} vignette={0.6} />
	</AbsoluteFill>
);

/** E: stacked "GLITCH / LAB" badge, for when the name should be spelled out. */
export const AvatarStack: React.FC = () => (
	<AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, #22101a 0%, ${BRAND.void} 65%)`, justifyContent: 'center', alignItems: 'center'}}>
		<Glitch
			split={7}
			cuts={[[44, 52, 16], [70, 75, -12]]}
			render={(c) => <div style={{fontFamily: display, fontSize: 190, lineHeight: 1.15, letterSpacing: 6, color: c}}>GLITCH</div>}
		/>
		<div style={{marginTop: 4, background: BRAND.red, padding: '0 40px', boxShadow: `0 0 50px ${BRAND.red}88`}}>
			<div style={{fontFamily: display, fontSize: 170, lineHeight: 1.15, letterSpacing: 34, marginRight: -34, color: BRAND.void}}>LAB</div>
		</div>
		<Crt lines={0.035} />
	</AbsoluteFill>
);
