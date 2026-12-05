/**
 * Vertical Short (1080×1920) cut from the graded final documentary render (public/productions/isaac/shorts-src/final.mp4,
 * a copy of out/isaac-v3/…-final.mp4). Layout: blurred fill, framed 16:9 scene band with per-segment scale/pan and a slow push,
 * hook title (first 2.5 s, then docked), word-synced captions from the narration timeline, glitch cuts, watermark, CTA tail.
 */
import React from 'react';
import {AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {noise2D} from '@remotion/noise';
import {theme} from '../../../glitchlab/theme';
import {ease, ip, P, Seg} from '../kit';
import timeline from '../timeline.json';
import {FRAME, SHORTS, ShortSpec} from './config';

const SEGS = (timeline as {segs: Seg[]}).segs;
const SEG = Object.fromEntries(SEGS.map((s) => [s.id, s]));
const SRC = 'productions/isaac/shorts-src/final.mp4';
const INTRO_AT = 1081; // V2 frame where the final cut inserts the 105-frame GLITCHLAB intro
const toFinal = (v2: number) => (v2 < INTRO_AT ? v2 : v2 + 105);
export const TAIL = 54; // CTA tail after the last clip

type Clip = {from: number; to: number; seg: string}; // V2 frames, [from, to)
type Word = {w: string; at: number; end: number}; // short-local frames

export const buildShort = (spec: ShortSpec) => {
	const clips: Clip[] = spec.clips.map(([id, l0 = 0, l1]) => {
		const s = SEG[id];
		const from = s.from + s.lines[l0].at - 5;
		const last = l1 === undefined ? s.lines.length - 1 : l1;
		const to = l1 === undefined ? s.from + s.dur - 10 : s.from + s.lines[last].at + s.lines[last].dur + 12;
		return {from, to, seg: id};
	});
	let t = 0;
	const placed = clips.map((c) => {
		const p = {...c, at: t};
		t += c.to - c.from;
		return p;
	});
	// captions: every narration line inside a clip, words timed by length (TTS speaks at an even rate)
	const words: Word[] = [];
	for (const c of placed) {
		for (const s of SEGS) {
			for (const l of s.lines) {
				const g = s.from + l.at;
				if (g < c.from || g >= c.to) continue;
				const ws = l.text.split(' ');
				const wt = ws.map((w) => w.replace(/[^\w']/g, '').length + 1.5 + (/[.,!?:;]$/.test(w) ? 3 : 0));
				const sum = wt.reduce((a, b) => a + b, 0);
				let acc = 0;
				ws.forEach((w, i) => {
					const a = c.at + (g - c.from) + (acc / sum) * l.dur;
					acc += wt[i];
					words.push({w, at: Math.round(a), end: Math.round(c.at + (g - c.from) + (acc / sum) * l.dur)});
				});
			}
		}
	}
	return {clips: placed, words, frames: t + TAIL};
};

/** Caption groups of up to 3 words (break on punctuation); the spoken word lights up. */
const Captions: React.FC<{words: Word[]}> = ({words}) => {
	const f = useCurrentFrame();
	const groups: Word[][] = [];
	let cur: Word[] = [];
	for (const w of words) {
		cur.push(w);
		if (cur.length === 3 || /[.,!?:;]$/.test(w.w) || cur.map((x) => x.w).join(' ').length > 16) {
			groups.push(cur);
			cur = [];
		}
	}
	if (cur.length) groups.push(cur);
	const g = groups.find((gr, i) => f >= gr[0].at - 2 && f < (groups[i + 1]?.[0].at ?? gr[gr.length - 1].end + 20) - 2);
	if (!g || f > g[g.length - 1].end + 18) return null;
	const pop = ip(f, [g[0].at - 2, g[0].at + 4], [0.86, 1], ease.out);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: 1430, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22, scale: String(pop)}}>
			{g.map((w, i) => {
				const on = f >= w.at && f < w.end + 4;
				return (
					<span
						key={i}
						style={{
							fontFamily: theme.font.display,
							fontSize: 92,
							lineHeight: 1.05,
							textTransform: 'uppercase',
							color: on ? P.tallow : P.bone,
							WebkitTextStroke: '3px #000',
							paintOrder: 'stroke fill',
							textShadow: '0 6px 24px rgba(0,0,0,0.9)',
							scale: on ? '1.08' : '1',
							display: 'inline-block',
						}}
					>
						{w.w}
					</span>
				);
			})}
		</div>
	);
};

const Band: React.FC<{clip: Clip & {at: number}; len: number}> = ({clip, len}) => {
	const f = useCurrentFrame();
	const fr = FRAME[clip.seg] ?? {s: 1};
	const s = fr.s * ip(f, [0, len], [1, 1.06], ease.inOut); // slow push
	const w = 1920 * s;
	const h = 1080 * s;
	const maxPan = Math.max(0, (w - 1080) / 2);
	const x = 540 - w / 2 - (fr.fx ?? 0) * maxPan + noise2D('pan' + clip.seg, f * 0.01, 0) * 8;
	const y = 860 - h / 2;
	const v = <Video src={staticFile(SRC)} trimBefore={toFinal(clip.from)} muted style={{width: '100%', height: '100%'}} />;
	return (
		<AbsoluteFill>
			{/* blurred fill */}
			<div style={{position: 'absolute', left: -540, top: 0, width: 1920 * 1.78, height: 1920, filter: 'blur(38px) brightness(0.45) saturate(1.2)', opacity: 0.9}}>{v}</div>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,4,4,0.85) 0%, rgba(5,4,4,0.25) 30%, rgba(5,4,4,0.25) 62%, rgba(5,4,4,0.9) 100%)'}} />
			<div
				style={{
					position: 'absolute',
					left: x,
					top: y,
					width: w,
					height: h,
					boxShadow: '0 40px 120px rgba(0,0,0,0.85)',
					maskImage: 'linear-gradient(180deg, transparent 0, black 5%, black 95%, transparent 100%)',
					WebkitMaskImage: 'linear-gradient(180deg, transparent 0, black 5%, black 95%, transparent 100%)',
				}}
			>
				{v}
			</div>
		</AbsoluteFill>
	);
};

/** 5-frame RGB-split flash on every cut. */
const GlitchCut: React.FC = () => {
	const f = useCurrentFrame();
	if (f > 6) return null;
	const o = ip(f, [0, 1, 6], [0, 0.7, 0]);
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', opacity: o}}>
			<AbsoluteFill style={{background: `linear-gradient(90deg, ${theme.color.signal}55, transparent 30%, transparent 70%, ${theme.color.cyan}55)`, translate: `${(6 - f) * 6}px 0`}} />
			{[0.2, 0.47, 0.71].map((y, i) => (
				<div key={i} style={{position: 'absolute', left: 0, right: 0, top: `${y * 100}%`, height: 18 + i * 10, background: '#fff', opacity: 0.25, translate: `${noise2D('gc' + i, f, 0) * 120}px 0`}} />
			))}
		</AbsoluteFill>
	);
};

const Hook: React.FC<{text: string; title: string}> = ({text, title}) => {
	const f = useCurrentFrame();
	const dock = ip(f, [66, 80], [0, 1], ease.inOut);
	const inP = ip(f, [0, 8], [0, 1], ease.out);
	return (
		<>
			{/* big hook, then docks to a small title */}
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: 150 - dock * 40,
					textAlign: 'center',
					fontFamily: theme.font.display,
					fontSize: 86 - dock * 46,
					lineHeight: 1.05,
					textTransform: 'uppercase',
					color: P.bone,
					opacity: inP * (1 - dock),
					scale: String(ip(f, [0, 8], [1.15, 1], ease.out)),
					textShadow: '0 8px 30px rgba(0,0,0,0.9)',
				}}
			>
				{text}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', opacity: dock}}>
				<div style={{fontFamily: theme.font.mono, fontSize: 24, letterSpacing: 10, color: P.bloodHot}}>THE BINDING OF ISAAC</div>
				<div style={{fontFamily: theme.font.display, fontSize: 64, letterSpacing: 4, color: P.bone, marginTop: 6}}>{title}</div>
			</div>
		</>
	);
};

const CTA: React.FC<{start: number}> = ({start}) => {
	const f = useCurrentFrame() - start;
	if (f < 0) return null;
	const p = ip(f, [0, 10], [0, 1], ease.out);
	return (
		<AbsoluteFill style={{background: `rgba(5,4,4,${0.78 * p})`, justifyContent: 'center', alignItems: 'center', gap: 26}}>
			<div style={{fontFamily: theme.font.mono, fontSize: 28, letterSpacing: 10, color: P.bloodHot, opacity: p}}>FULL DOCUMENTARY</div>
			<div style={{fontFamily: theme.font.display, fontSize: 96, lineHeight: 1.02, textAlign: 'center', color: P.bone, opacity: p, scale: String(ip(f, [0, 12], [1.12, 1], ease.out)), padding: '0 80px'}}>
				THE DARKEST SECRETS OF THE BINDING OF ISAAC
			</div>
			<div style={{fontFamily: theme.font.display, fontSize: 60, letterSpacing: 4, color: P.bone, opacity: ip(f, [8, 18], [0, 1])}}>
				GLITCH<span style={{color: theme.color.signal}}>LAB</span>
			</div>
			<div style={{fontFamily: theme.font.sans, fontSize: 34, color: P.boneDim, opacity: ip(f, [14, 24], [0, 1]), translate: `0 ${Math.sin(f * 0.25) * 6}px`}}>watch it on the channel{' '}
				<svg width={26} height={30} viewBox="0 0 26 30" style={{verticalAlign: '-4px'}}>
					<path d="M13 28V4M3 13l10-10 10 10" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			</div>
		</AbsoluteFill>
	);
};

export const IsaacShort: React.FC<{id: string}> = ({id}) => {
	const spec = SHORTS.find((s) => s.id === id) ?? SHORTS[0];
	const {clips, words, frames} = buildShort(spec);
	const end = frames - TAIL;
	return (
		<AbsoluteFill style={{background: '#050404'}}>
			{clips.map((c, i) => {
				const len = c.to - c.from;
				const isLast = i === clips.length - 1;
				return (
					<Sequence key={i} from={c.at} durationInFrames={len + (isLast ? TAIL : 0)}>
						<Freeze frame={len - 1} active={(fr) => fr >= len}>
							<Band clip={c} len={len} />
						</Freeze>
						{i > 0 ? <GlitchCut /> : null}
						<Audio
							src={staticFile(SRC)}
							trimBefore={toFinal(c.from)}
							trimAfter={toFinal(c.to)}
							volume={(fr) => Math.min(ip(fr, [0, 4], [i === 0 ? 1 : 0, 1]), ip(fr, [len - 5, len], [1, isLast ? 0.25 : 0]))}
						/>
					</Sequence>
				);
			})}
			<Hook text={spec.hook} title={spec.title} />
			<Captions words={words} />
			<CTA start={end - 6} />
			<Sequence from={end - 2}>
				<Audio src={staticFile('glitchlab/branding/intro.wav')} trimBefore={30} volume={0.8} />
			</Sequence>
			<div style={{position: 'absolute', right: 56, top: 60, fontFamily: theme.font.mono, fontSize: 22, letterSpacing: 6, color: P.bone, opacity: 0.4}}>
				GLITCH<span style={{color: theme.color.signal}}>LAB</span>
			</div>
		</AbsoluteFill>
	);
};

export const shortFrames = (id: string) => buildShort(SHORTS.find((s) => s.id === id) ?? SHORTS[0]).frames;
