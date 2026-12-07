/**
 * Authentic gameplay inserts (muted). The edit list lives in gameplay.json; this layer covers the scene
 * underneath for each insert's line range, so the explanatory animations stay in place everywhere else.
 * Report / checks: python3 scripts/apocalypse-gameplay-report.py
 */
import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Video} from '@remotion/media';
import {C, F, FPS, Tag, useSeg} from './kit';
import G from './gameplay.json';

type Point = {l: number; w?: number; off?: number};
type Clip = {file: string; w: number; h: number; dur: number; kind: string; label: string; credit: string; avoid?: number[][]};
type Insert = {seg: string; a?: Point; b?: Point; clip: string; in: number; pending?: boolean; cite?: string; why?: string};

const CLIPS = G.clips as Record<string, Clip>;
const INSERTS = (G.inserts as Insert[]).filter((i) => !i.pending);
const DIR = 'apocalypse_gameplay/';

const usePoint = () => {
	const s = useSeg();
	return (p: Point | undefined, fallback: number) => {
		if (!p) return fallback;
		let f: number;
		if (p.l >= s.lines.length) f = s.dur;
		else if (p.w !== undefined) {
			const l = s.lines[p.l];
			f = Math.round(l.at + (l.dur * p.w) / l.text.split(/\s+/).length);
		} else f = s.lines[p.l].at;
		return f + (p.off ?? 0);
	};
};

/** Context line (what the footage is) and source credit, kept small and off the action. */
const Labels: React.FC<{clip: Clip; cite?: string; top: number; bottom: number; left: number; citeTop?: number}> = ({clip, cite, top, bottom, left, citeTop}) => (
	<>
		<div style={{position: 'absolute', left, top, translate: '0 -50%'}}>
			<Tag size={28} at={-30}>
				{clip.label}
			</Tag>
		</div>
		{cite ? (
			<div style={{position: 'absolute', ...(citeTop === undefined ? {right: 64, top} : {left, top: citeTop}), translate: '0 -50%'}}>
				<Tag size={28} at={-30} color={C.paper}>
					{cite}
				</Tag>
			</div>
		) : null}
		<div
			style={{
				position: 'absolute',
				left,
				top: bottom,
				translate: '0 -50%',
				fontFamily: F.mono,
				fontWeight: 700,
				fontSize: 24,
				letterSpacing: '0.05em',
				color: C.bone,
				opacity: 0.85,
				background: 'rgba(12,9,8,0.6)',
				padding: '4px 12px',
			}}
		>
			{clip.credit}
		</div>
	</>
);

const Footage: React.FC<{clip: Clip; inSec: number; style: React.CSSProperties; fit: 'cover' | 'contain'}> = ({clip, inSec, style, fit}) => (
	<Video src={staticFile(DIR + clip.file)} trimBefore={Math.round(inSec * FPS)} muted objectFit={fit} style={style} />
);

const Shot: React.FC<{ins: Insert}> = ({ins}) => {
	const clip = CLIPS[ins.clip];
	if (clip.kind === 'full') {
		// EVE: official 1920×1080 gameplay fills the frame.
		return (
			<AbsoluteFill style={{background: '#000'}}>
				<Footage clip={clip} inSec={ins.in} fit="cover" style={{width: 1920, height: 1080}} />
				<Labels clip={clip} cite={ins.cite} top={64} bottom={1020} left={64} />
			</AbsoluteFill>
		);
	}
	// Windowed: keep the native aspect ratio. Low-resolution archive files stay in a framed window
	// (about 2.7× their size) instead of a full-screen upscale.
	const archive = clip.kind === 'archive';
	const h = archive ? 648 : 900;
	const w = Math.round((h * clip.w) / clip.h);
	const x = (1920 - w) / 2;
	const y = archive ? 216 : 90;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #23201B 0%, #0C0908 75%)'}}>
			<div
				style={{
					position: 'absolute',
					left: x - 14,
					top: y - 14,
					width: w + 28,
					height: h + 28,
					background: '#16130F',
					border: '2px solid rgba(242,235,216,0.22)',
					boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
				}}
			/>
			<Footage clip={clip} inSec={ins.in} fit="contain" style={{position: 'absolute', left: x, top: y, width: w, height: h}} />
			{archive ? (
				<div style={{position: 'absolute', left: x - 14, top: y + h + 72, fontFamily: F.mono, fontWeight: 700, fontSize: 24, letterSpacing: '0.06em', color: C.bone, opacity: 0.6}}>
					ARCHIVE FILE · {clip.w}×{clip.h}
				</div>
			) : null}
			<Labels clip={clip} cite={ins.cite} top={archive ? 166 : 46} bottom={archive ? y + h + 46 : 1036} left={archive ? x - 14 : x} citeTop={archive ? 96 : undefined} />
		</AbsoluteFill>
	);
};

/** Renders the active inserts of the current segment (place inside the segment's SegProvider). */
export const GameplayLayer: React.FC = () => {
	const s = useSeg();
	const P = usePoint();
	return (
		<>
			{INSERTS.filter((i) => i.seg === s.id).map((ins, k) => {
				const a = P(ins.a, 0);
				const b = P(ins.b, s.dur);
				return (
					<Sequence key={k} from={a} durationInFrames={b - a} name={`gameplay ${ins.clip} @${ins.in}s`} layout="absolute-fill">
						<Shot ins={ins} />
					</Sequence>
				);
			})}
		</>
	);
};
