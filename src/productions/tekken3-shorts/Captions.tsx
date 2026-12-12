import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {P} from '../tekken3-ps1/palette';
import {YELLOW} from './Vertical';

export type Word = {w: string; s: number; e: number; t: '' | 'k' | 'n'; b: string};
type Page = {words: Word[]; s: number; e: number};

const MAX_WORDS = 6;
const MAX_CHARS = 28; // two lines of Anton at 88 px inside 940 px
const GAP_BREAK = 21; // a pause of 0.35 s starts a new page

/** Groups the word stream into caption pages of at most two lines, breaking on pauses and punctuation. */
export const paginate = (words: Word[]): Page[] => {
	const pages: Page[] = [];
	let cur: Word[] = [];
	const flush = () => {
		if (cur.length) pages.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
		cur = [];
	};
	words.forEach((w, i) => {
		const prev = words[i - 1];
		const chars = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
		if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || w.b !== prev.b || w.s - prev.e > GAP_BREAK)) flush();
		cur.push(w);
		if (/[.?!:]$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 3)) flush();
	});
	flush();
	// hold each page until the next one starts (max 0.5 s after its last word), so captions never flicker off mid-line
	return pages.map((p, i) => ({...p, e: Math.min(pages[i + 1]?.s ?? p.e + 30, p.e + 30)}));
};

/** Dynamic subtitles: white, keywords yellow, figures orange, the spoken word on a red tab. */
export const Captions: React.FC<{pages: Page[]; y: number}> = ({pages, y}) => {
	const f = useCurrentFrame();
	const page = pages.find((p) => f >= p.s - 2 && f < p.e);
	if (!page) return null;
	const pop = interpolate(f, [page.s - 2, page.s + 4], [0.86, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	return (
		<div style={{position: 'absolute', left: 60, right: 100, top: y, transform: `translateY(-50%) scale(${pop})`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', columnGap: 18, rowGap: 4}}>
			{page.words.map((w, i) => {
				const active = f >= w.s && f < (page.words[i + 1]?.s ?? page.e);
				const color = w.t === 'n' ? P.orange : w.t === 'k' ? YELLOW : '#FFFFFF';
				return (
					<span
						key={`${w.s}-${i}`}
						style={{
							fontFamily: P.font.display,
							fontSize: 88,
							lineHeight: 1.12,
							textTransform: 'uppercase',
							color,
							padding: '0 10px',
							borderRadius: 10,
							background: active ? 'rgba(216,38,28,0.92)' : 'transparent',
							WebkitTextStroke: active ? '0px' : '10px #000',
							paintOrder: 'stroke fill',
							textShadow: '0 6px 18px rgba(0,0,0,0.65)',
							transform: active ? 'scale(1.06)' : 'none',
						}}
					>
						{w.w.replace(/[,;:]$/, '')}
					</span>
				);
			})}
		</div>
	);
};
