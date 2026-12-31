/** Labels and titles for explanatory scenes (1920x1080), drawn over any picture. `at` = first frame of the entrance,
 *  `out` = first frame of the exit (done EXIT frames later), both local to the enclosing Sequence. The frame is the only clock.
 *  Mono labels are 44 px or more so that they stay readable on a phone. Keep y > 860 free at the centre: subtitles go there. */
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {theme} from '../theme';

type P2 = [number, number];
const WALL = theme.color.panel;
const IVORY = theme.color.ink;
const AMBER = theme.color.amber;
const TONE = {signal: theme.color.signal, cyan: theme.color.cyan, amber: AMBER, ink: IVORY} as const;
export type LabelTone = keyof typeof TONE;
const PLATE = 'rgba(7,7,10,0.88)';
const EXIT = 9;
const SOFT_SHADOW = 'drop-shadow(0 2px 3px rgba(7,7,10,0.6)) drop-shadow(0 4px 20px rgba(7,7,10,0.65))';

const enterEase = Easing.bezier(0.16, 1, 0.3, 1);
const exitEase = Easing.bezier(0.45, 0, 0.55, 1);
const moveEase = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (frame: number, from: number, dur: number, easing = enterEase) =>
	interpolate(frame, [from, from + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const leave = (frame: number, out?: number) => (out === undefined ? 0 : ramp(frame, out, EXIT, exitEase));
const isLive = (frame: number, at: number, out?: number) => frame >= at && (out === undefined || frame < out + EXIT);

const mono = (size: number): React.CSSProperties => ({
	fontFamily: theme.font.mono,
	fontWeight: 700,
	fontSize: size,
	lineHeight: 1,
	letterSpacing: '0.04em',
	whiteSpace: 'pre',
});
/** JetBrains Mono advances 0.6 em, plus the tracking above. */
const monoWidth = (text: string, size: number) => text.length * size * 0.64;

export const Headline: React.FC<{text: string; at: number; out?: number; y?: number}> = ({text, at, out, y = 150}) => {
	const frame = useCurrentFrame();
	if (!isLive(frame, at, out)) return null;
	const lines = text.toUpperCase().split('\n');
	const size = Math.min(84, 1756 / (Math.max(...lines.map((l) => l.length)) * 0.68));
	const gone = leave(frame, out);
	return (
		<div style={{position: 'absolute', left: 82, top: y, filter: SOFT_SHADOW}}>
			{lines.map((line, i) => (
				<div key={i} style={{overflow: 'hidden', height: size * 1.06}}>
					<div
						style={{
							fontFamily: theme.font.sans,
							fontWeight: 700,
							fontSize: size,
							lineHeight: 1.06,
							letterSpacing: '-0.015em',
							whiteSpace: 'pre',
							color: IVORY,
							translate: `0 ${(1 - ramp(frame, at - 1 + i * 3, 11)) * 105 - gone * 105}%`,
						}}
					>
						{line}
					</div>
				</div>
			))}
		</div>
	);
};

const EyeGlyph: React.FC<{color: string}> = ({color}) => (
	<svg width={40} height={28} viewBox="0 0 40 28" fill="none" stroke={color} strokeWidth={3.4}>
		<path d="M2 14 Q20 -7 38 14 Q20 35 2 14 Z" strokeLinejoin="round" />
		<circle cx={20} cy={14} r={5} fill={color} stroke="none" />
	</svg>
);
const DashedSquareGlyph: React.FC<{color: string}> = ({color}) => (
	<svg width={30} height={30} viewBox="0 0 30 30" fill="none" stroke={color} strokeWidth={3.4}>
		<rect x={2} y={2} width={26} height={26} strokeDasharray="6.5 6.5" strokeDashoffset={3.25} />
	</svg>
);

export const ViewTag: React.FC<{
	text: string;
	x: number;
	align: 'left' | 'right' | 'center';
	y?: number;
	at: number;
	out?: number;
	tone?: LabelTone;
	glyph?: 'eye' | 'cutaway' | 'none';
}> = ({text, x, align, y = 70, at, out, tone = 'ink', glyph = 'none'}) => {
	const frame = useCurrentFrame();
	if (!isLive(frame, at, out)) return null;
	const hidden = (1 - ramp(frame, at - 1, 11)) * 100;
	const clip = align === 'left' ? `0 ${hidden}% 0 0` : align === 'right' ? `0 0 0 ${hidden}%` : `0 ${hidden / 2}%`;
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				translate: align === 'left' ? '0 0' : align === 'right' ? '-100% 0' : '-50% 0',
				display: 'flex',
				alignItems: 'center',
				gap: 14,
				height: 72,
				padding: '0 18px',
				backgroundColor: PLATE,
				color: TONE[tone],
				clipPath: `inset(${clip})`,
				opacity: 1 - leave(frame, out),
				...mono(44),
			}}
		>
			{glyph === 'eye' ? <EyeGlyph color={TONE[tone]} /> : glyph === 'cutaway' ? <DashedSquareGlyph color={TONE[tone]} /> : null}
			{text}
		</div>
	);
};

export const SplitDivider: React.FC<{at: number; dur?: number}> = ({at, dur = 14}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	return (
		<div
			style={{position: 'absolute', left: 958, top: 0, width: 4, height: 1080, backgroundColor: IVORY, scale: `1 ${ramp(frame, at - 1, dur + 1, moveEase)}`}}
		/>
	);
};

export const TermTitle: React.FC<{text: string; at: number; out?: number}> = ({text, at, out}) => {
	const frame = useCurrentFrame();
	if (!isLive(frame, at, out)) return null;
	const words = text.toUpperCase().split(' ');
	const size = Math.min(120, 1500 / (text.length * 0.7));
	const gone = leave(frame, out);
	const slide = ramp(frame, at, 8, moveEase);
	return (
		<AbsoluteFill style={{opacity: 1 - gone}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 40,
					width: 1920,
					height: 330,
					opacity: ramp(frame, at - 2, 5),
					background: 'linear-gradient(to bottom, rgba(7,7,10,0) 0%, rgba(7,7,10,0.93) 26%, rgba(7,7,10,0.93) 74%, rgba(7,7,10,0) 100%)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 200 - size * 0.55,
					width: 1920,
					display: 'flex',
					justifyContent: 'center',
					gap: size * 0.27,
					fontFamily: theme.font.sans,
					fontWeight: 700,
					fontSize: size,
					lineHeight: 1.1,
					letterSpacing: '-0.01em',
					whiteSpace: 'pre',
					color: IVORY,
				}}
			>
				{words.map((word, i) => {
					const shutter = i === words.length - 1;
					return (
						<div key={i} style={{position: 'relative', overflow: 'hidden'}}>
							<div style={{translate: shutter ? '0 0' : `0 ${(1 - ramp(frame, at - 2 + i, 8)) * 100}%`}}>{word}</div>
							{shutter ? (
								<div
									style={{
										position: 'absolute',
										inset: 0,
										backgroundColor: WALL,
										borderLeft: `6px solid ${IVORY}`,
										translate: `${slide * 101}% 0`,
									}}
								/>
							) : null}
						</div>
					);
				})}
			</div>
			<div
				style={{
					position: 'absolute',
					left: 260,
					top: 200 + size * 0.62,
					width: 1400,
					height: 3,
					backgroundColor: IVORY,
					opacity: 0.8,
					scale: `${ramp(frame, at, 16) * (1 - gone)} 1`,
				}}
			/>
		</AbsoluteFill>
	);
};

const plateWidth = (text: string, size: number) => monoWidth(text, size) + 24;
const SvgLabel: React.FC<{text: string; x: number; y: number; color: string; size?: number; opacity?: number}> = ({text, x, y, color, size = 44, opacity = 1}) => (
	<g opacity={opacity}>
		<rect x={x} y={y - size * 0.75} width={plateWidth(text, size)} height={size * 1.5} fill={PLATE} />
		<text x={x + 12} y={y + size * 0.36} fill={color} style={mono(size)}>
			{text}
		</text>
	</g>
);

export const RevealRing: React.FC<{
	x: number;
	y: number;
	r?: number;
	at: number;
	out?: number;
	label: string;
	side?: 'left' | 'right';
}> = ({x, y, r = 70, at, out, label, side}) => {
	const frame = useCurrentFrame();
	if (!isLive(frame, at, out)) return null;
	const width = plateWidth(label, 44);
	const dir = (side ?? (x + r + 90 + width > 1860 ? 'left' : 'right')) === 'right' ? 1 : -1;
	const up = y - r * 0.7 - 50 < 70 ? 1 : -1;
	const draw = ramp(frame, at - 1, 15, moveEase);
	const line = ramp(frame, at + 8, 8);
	const from: P2 = [x + dir * r * Math.SQRT1_2, y + up * r * Math.SQRT1_2];
	const elbow: P2 = [from[0] + dir * 50, from[1] + up * 50];
	const labelX = dir > 0 ? elbow[0] : elbow[0] - width;
	return (
		<AbsoluteFill style={{opacity: 1 - leave(frame, out)}}>
			<svg width={1920} height={1080}>
				<g fill="none" style={{filter: 'drop-shadow(0 0 5px rgba(7,7,10,0.8))'}}>
					<circle
						cx={x}
						cy={y}
						r={r}
						stroke={AMBER}
						strokeWidth={5}
						pathLength={1}
						strokeDasharray="1 1"
						strokeDashoffset={1 - draw}
						style={{rotate: dir * up > 0 ? '45deg' : '-45deg', transformOrigin: `${x}px ${y}px`}}
					/>
					{frame >= at + 8 ? (
						<line x1={from[0]} y1={from[1]} x2={from[0] + (elbow[0] - from[0]) * line} y2={from[1] + (elbow[1] - from[1]) * line} stroke={AMBER} strokeWidth={4} />
					) : null}
				</g>
				<SvgLabel text={label} x={labelX} y={elbow[1]} color={AMBER} size={44} opacity={ramp(frame, at + 11, 7)} />
			</svg>
		</AbsoluteFill>
	);
};

export const StatusChip: React.FC<{
	rows: {label: string; value: string; tone: LabelTone}[];
	x: number;
	y: number;
	at: number;
	out?: number;
	align?: 'left' | 'right' | 'center';
}> = ({rows, x, y, at, out, align = 'left'}) => {
	const frame = useCurrentFrame();
	if (!isLive(frame, at, out)) return null;
	const labelW = Math.max(...rows.map((row) => monoWidth(row.label, 46)));
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				translate: align === 'left' ? '0 0' : align === 'right' ? '-100% 0' : '-50% 0',
				opacity: 1 - leave(frame, out),
			}}
		>
			{rows.map((row, i) => (
				<div
					key={i}
					style={{
						display: 'flex',
						alignItems: 'center',
						height: 74,
						padding: '0 20px',
						backgroundColor: PLATE,
						borderLeft: `6px solid ${TONE[row.tone]}`,
						clipPath: `inset(0 ${(1 - ramp(frame, at - 1 + i * 4, 11)) * 100}% 0 0)`,
						...mono(46),
					}}
				>
					<span style={{width: labelW + 28, flexShrink: 0, color: IVORY, opacity: 0.78}}>{row.label}</span>
					<span style={{color: TONE[row.tone]}}>{row.value}</span>
				</div>
			))}
		</div>
	);
};

