/**
 * BioShock vertical Shorts (1080x1920, 60 fps). Voice-driven: line times and word captions come from
 * shorts-timeline.json (scripts/bioshock/shorts/build.py). Footage = the long film's authentic gameplay windows
 * and official 2K stills, reframed per shot (plan.ts).
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import {GameplayClip, ShortsCaptions} from '../../../glitchlab';
import type {CaptionTone} from '../../../glitchlab/typography/ShortsCaptions';
import {CLIP} from '../clips.gen';
import {C, F, ease, useLife} from '../kit';
import {SHORTS, type VKick, type VShot} from './plan';
import TL from './shorts-timeline.json';

const FPS = 60;
const W = 1080;
const H = 1920;
const SRC_W = Math.round((H * 16) / 9); // 16:9 source scaled to the full height
const fr = (s: number) => Math.round(s * FPS);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const LEAD = 0.15; // picture cuts slightly ahead of each line
const TAIL = 0.9; // hold after the last word

type Line = {id: string; at: number; dur: number};
type ShortTL = {lines: Line[]; captions: Caption[]};
const data = TL as unknown as Record<string, ShortTL>;

export const shortFrames = (id: string) => {
	const l = data[id].lines;
	const last = l[l.length - 1];
	return fr(last.at + last.dur + TAIL);
};

type Placed = VShot & {from: number; dur: number};

const place = (id: string) => {
	const plan = SHORTS.find((s) => s.id === id)!;
	const lines = data[id].lines;
	const total = shortFrames(id);
	const out: Placed[] = [];
	lines.forEach((ln, i) => {
		const a = i === 0 ? 0 : fr(ln.at - LEAD);
		const b = i < lines.length - 1 ? fr(lines[i + 1].at - LEAD) : total;
		const shots = plan.lines[ln.id];
		const ws = shots.map((s) => s.w ?? 1);
		const sum = ws.reduce((x, y) => x + y, 0);
		let acc = a;
		shots.forEach((s, k) => {
			const end = k === shots.length - 1 ? b : acc + Math.round(((b - a) * ws[k]) / sum);
			out.push({...s, from: acc, dur: end - acc});
			acc = end;
		});
	});
	return {plan, lines, out, total};
};

/** 16:9 frame reframed to 9:16 around the focus fx, with a controlled push. */
const Frame: React.FC<{s: Placed; children: React.ReactNode}> = ({s, children}) => {
	const f = useCurrentFrame();
	const z = s.z ? interpolate(f, [0, s.dur], s.z, {...CL, easing: ease.inOut}) : interpolate(f, [0, s.dur], [1.0, 1.05], CL);
	const left = Math.min(0, Math.max(W - SRC_W, W / 2 - SRC_W * (s.fx ?? 0.5)));
	const flash = s.hit ? interpolate(f, [0, 7], [0.55, 0], CL) : 0;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: C.black}}>
			<div style={{position: 'absolute', left, top: 0, width: SRC_W, height: H, transform: `scale(${z})`, transformOrigin: `${(s.fx ?? 0.5) * 100}% ${(s.fy ?? 0.45) * 100}%`}}>{children}</div>
			{flash ? <AbsoluteFill style={{background: '#fff', opacity: flash}} /> : null}
		</AbsoluteFill>
	);
};

const ShotV: React.FC<{s: Placed; vol: (g: number) => number}> = ({s, vol}) => {
	if (s.still) {
		return (
			<Frame s={s}>
				<Img src={staticFile(s.still)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</Frame>
		);
	}
	const len = s.dur;
	const volume = (lf: number) => {
		const edge = Math.min(interpolate(lf, [0, 5], [0, 1], CL), interpolate(lf, [len - 5, len], [1, 0], CL));
		return Math.min(1, vol(s.from + lf) * (s.gv ?? 1) * edge);
	};
	return (
		<Frame s={s}>
			<GameplayClip clip={CLIP[s.c!]} from={s.at ?? 0} fit="cover" volume={volume} credit={false} />
		</Frame>
	);
};

const Label: React.FC<{text: string; dur: number}> = ({text, dur}) => {
	const life = useLife(dur, 10, 10);
	return (
		<div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: life}}>
			<div style={{padding: '8px 18px', background: `${C.black}c8`, border: `1.5px solid ${C.gold}`, fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: C.gold}}>{text.toUpperCase()}</div>
		</div>
	);
};

const Kick: React.FC<{k: VKick; dur: number}> = ({k, dur}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 8, 12);
	const pop = interpolate(f, [0, 10], [1.18, 1], {...CL, easing: ease.out});
	return (
		<AbsoluteFill style={{opacity: life}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 85% 22% at 50% ${(k.y ?? 0.3) * 100}%, ${C.black}c0, ${C.black}00)`}} />
			<div style={{position: 'absolute', top: `${(k.y ?? 0.3) * 100}%`, left: 60, right: 60, transform: `translateY(-50%) scale(${pop})`, textAlign: 'center'}}>
				<div style={{fontFamily: F.deco, fontSize: k.size ?? 120, lineHeight: 1.02, color: C.ivory, whiteSpace: 'pre-line', letterSpacing: 6, textShadow: `0 0 36px ${C.black}, 0 0 16px ${C.teal}77`}}>{k.text}</div>
				{k.sub ? <div style={{marginTop: 20, fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: C.gold, textShadow: '0 2px 12px #000'}}>{k.sub.toUpperCase()}</div> : null}
			</div>
		</AbsoluteFill>
	);
};

export const BioShockShort: React.FC<{id: string}> = ({id}) => {
	const f = useCurrentFrame();
	const {plan, lines, out, total} = place(id);
	const caps = data[id].captions;
	const kw = new Set(plan.keywords.map((w) => w.toLowerCase()));
	const tones: CaptionTone[] = caps.map((c) => (/\d/.test(c.text) ? 'n' : kw.has(c.text.trim().toLowerCase()) ? 'k' : ''));
	const spans = lines.map((l) => [fr(l.at) - 6, fr(l.at + l.dur) + 6] as const);
	const voiceAt = (g: number) => Math.max(0, ...spans.map(([a, b]) => Math.min(interpolate(g, [a - 8, a], [0, 1], CL), interpolate(g, [b, b + 12], [1, 0], CL))));
	const gameVol = (g: number) => 0.42 * (1 - voiceAt(g)) + 0.1 * voiceAt(g);
	const shown = out.find((s) => f >= s.from && f < s.from + s.dur);
	const credit = shown?.still ? 'Official press image · © 2K / Take-Two Interactive' : shown?.c ? CLIP[shown.c].credit : '';
	const outFade = interpolate(f, [total - 14, total], [1, 0], CL);
	return (
		<AbsoluteFill style={{background: C.black}}>
			{out.map((s, i) => (
				<Sequence key={i} from={s.from} durationInFrames={s.dur}>
					<ShotV s={s} vol={gameVol} />
					{s.label ? <Label text={s.label} dur={s.dur} /> : null}
				</Sequence>
			))}
			{/* legibility: soft dark band behind the caption zone */}
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${C.black}88 0%, ${C.black}00 20%, ${C.black}00 52%, ${C.black}8c 62%, ${C.black}b0 76%, ${C.black}f0 86%, ${C.black}f8 100%)`}} />
			{plan.kicks.map((k, i) => {
				const ln = lines.find((l) => l.id === k.line)!;
				return (
					<Sequence key={`k${i}`} from={Math.max(0, fr(ln.at + k.t))} durationInFrames={fr(k.d)}>
						<Kick k={k} dur={fr(k.d)} />
					</Sequence>
				);
			})}
			<ShortsCaptions captions={caps} y={0.68} size={78} maxChars={20} accent={C.gold} tones={tones} toneColors={{k: C.aqua, n: C.gold}} combineMs={700} />
			{/* brand + footage credit, inside the top safe zone */}
			<div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 26, letterSpacing: 10, color: C.ivory, opacity: 0.82, textShadow: '0 2px 8px #000'}}>GLITCHLAB</div>
			{credit ? <div style={{position: 'absolute', top: 240, left: 90, right: 90, textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: 21, color: C.ivory, opacity: 0.7, textShadow: '0 1px 6px #000'}}>{credit}</div> : null}
			<AbsoluteFill style={{background: '#000', opacity: 1 - outFade}} />
			{lines.map((l) => (
				<Sequence key={l.id} from={fr(l.at)} durationInFrames={fr(l.dur) + 30}>
					<Audio src={staticFile(`bioshock/shorts/vo/${l.id}.wav`)} />
				</Sequence>
			))}
			<Audio src={staticFile(plan.bed)} volume={(g) => (0.85 - 0.45 * voiceAt(g)) * interpolate(g, [total - 40, total], [1, 0], CL)} />
		</AbsoluteFill>
	);
};
