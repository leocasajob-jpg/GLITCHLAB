import React, {useMemo} from 'react';
import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption, TikTokPage} from '@remotion/captions';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

/** Per-word colour class: '' plain, 'k' keyword (names, terms), 'n' figure (numbers, units). */
export type CaptionTone = '' | 'k' | 'n';

/** Splits pages longer than `maxChars` (keeps every page within two lines on a phone) and at sentence ends. */
const limitPages = (pages: TikTokPage[], maxChars: number | undefined): TikTokPage[] => {
	if (!maxChars) return pages;
	const out: TikTokPage[] = [];
	for (const p of pages) {
		let cur: TikTokPage['tokens'] = [];
		const flush = () => {
			if (!cur.length) return;
			const startMs = cur[0].fromMs;
			out.push({text: cur.map((t) => t.text).join(''), startMs, durationMs: cur[cur.length - 1].toMs - startMs, tokens: cur});
			cur = [];
		};
		for (const t of p.tokens) {
			const len = cur.reduce((a, x) => a + x.text.length, 0) + t.text.length;
			// a short token (e.g. the "3" of "Tekken 3") may overflow a little rather than sit alone on the next page
			if (cur.length && len > maxChars + (t.text.trim().length <= 2 ? 3 : 0)) flush();
			cur.push(t);
			if (/[.?!]$/.test(t.text)) flush(); // a sentence never runs into the next one on the same page
		}
		flush();
	}
	return out;
};

/**
 * Dynamic word-by-word captions for 9:16 Shorts. Feed it the Caption[] JSON written by
 * scripts/production/captions.py (word timings from the narration). Pages of a few words,
 * the active word highlighted with a pop; sized for phones (~84 px on a 1080x1920 canvas).
 * Optional: `tones` (one per caption) colours keywords and figures, `maxChars` caps a page
 * (about two lines), `activeBg` puts the spoken word on a coloured tab instead of recolouring it,
 * `y` (fraction of the height, page centre when `centered`) can change per frame with the layout.
 */
export const ShortsCaptions: React.FC<{
	captions: Caption[];
	combineMs?: number;
	y?: number;
	size?: number;
	accent?: string;
	tones?: CaptionTone[];
	toneColors?: {k: string; n: string};
	maxChars?: number;
	activeBg?: string;
	centered?: boolean;
	maxWidth?: number;
}> = ({captions, combineMs = 900, y = 0.68, size = 84, accent = theme.color.acid, tones, toneColors = {k: '#FFD23F', n: '#FF7A1A'}, maxChars, activeBg, centered, maxWidth}) => {
	const {fps} = useVideoConfig();
	const pages = useMemo(() => limitPages(createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: combineMs}).pages, maxChars), [captions, combineMs, maxChars]);
	const toneAt = useMemo(() => {
		const m = new Map<number, CaptionTone>();
		if (tones) captions.forEach((c, i) => m.set(c.startMs, tones[i] ?? ''));
		return m;
	}, [captions, tones]);
	return (
		<AbsoluteFill>
			{pages.map((p, i) => {
				const from = Math.round((p.startMs / 1000) * fps);
				const end = i < pages.length - 1 ? Math.min(pages[i + 1].startMs, p.startMs + p.durationMs + 600) : p.startMs + p.durationMs + 400;
				const dur = Math.max(1, Math.round((end / 1000) * fps) - from); // same rounding as the next page's start: no shared frame
				return (
					<Sequence key={i} from={from} durationInFrames={dur} layout="none">
						<Page tokens={p.tokens} startMs={p.startMs} y={y} size={size} accent={accent} toneAt={toneAt} toneColors={toneColors} activeBg={activeBg} centered={centered} maxWidth={maxWidth} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};

const Page: React.FC<{
	tokens: {text: string; fromMs: number; toMs: number}[];
	startMs: number;
	y: number;
	size: number;
	accent: string;
	toneAt: Map<number, CaptionTone>;
	toneColors: {k: string; n: string};
	activeBg?: string;
	centered?: boolean;
	maxWidth?: number;
}> = ({tokens, startMs, y, size, accent, toneAt, toneColors, activeBg, centered, maxWidth}) => {
	const frame = useCurrentFrame();
	const {fps, height} = useVideoConfig();
	const nowMs = startMs + (frame / fps) * 1000;
	const enter = interpolate(frame, [0, 5], [0.85, 1], {extrapolateRight: 'clamp', easing: theme.ease.out});
	return (
		<div
			style={{
				position: 'absolute',
				left: '7%',
				right: '7%',
				top: height * y,
				maxWidth,
				margin: maxWidth ? '0 auto' : undefined,
				textAlign: 'center',
				fontFamily: theme.font.display,
				fontSize: size,
				lineHeight: 1.08,
				textTransform: 'uppercase',
				color: theme.color.ink,
				WebkitTextStroke: `${size * 0.07}px ${theme.color.void}`,
				paintOrder: 'stroke',
				textShadow: '0 6px 18px rgba(0,0,0,0.65)',
				transform: `${centered ? 'translateY(-50%) ' : ''}scale(${enter})`,
			}}
		>
			{tokens.map((t, i) => {
				const active = nowMs >= t.fromMs && nowMs < (tokens[i + 1]?.fromMs ?? t.toMs);
				const pop = active ? interpolate(nowMs - t.fromMs, [0, 90], [1.14, 1.06], {extrapolateRight: 'clamp'}) : 1;
				const tone = toneAt.get(t.fromMs) ?? '';
				const toneColor = tone ? toneColors[tone] : undefined;
				const lead = t.text.match(/^\s*/)?.[0] ?? '';
				const word = t.text.slice(lead.length).replace(/[,;:]$/, '');
				return (
					<React.Fragment key={i}>
						{lead}
						<span
							style={{
								display: 'inline-block',
								whiteSpace: 'pre',
								color: activeBg ? toneColor : active ? accent : toneColor,
								transform: `scale(${pop})`,
								...(activeBg && active ? {background: activeBg, borderRadius: size * 0.1, boxShadow: `0 0 0 ${size * 0.09}px ${activeBg}`, WebkitTextStroke: '0px'} : {}),
							}}
						>
							{word}
						</span>
					</React.Fragment>
				);
			})}
		</div>
	);
};
