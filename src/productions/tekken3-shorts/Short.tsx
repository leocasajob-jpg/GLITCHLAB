import React, {useMemo} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Platform} from '../tekken3-ps1/footage';
import {P} from '../tekken3-ps1/palette';
import timeline from './timeline.json';
import type {Caption} from '@remotion/captions';
import {CaptionTone, ShortsCaptions} from '../../glitchlab';
import {QuoteCard, ScoreCard, SpecCard, StepsCard} from './Cards';
import {cachedHeight, CAPTION_Y, Chip, CROP_BOX, Illustrative, platformOf, Punch, SINGLE, STACK_A, STACK_B, VBackdrop, VH, VCached, VCredit, VGame, VKinetic, VTag, Watermark, YELLOW} from './Vertical';

export type VShot = {
	k: 'g' | 'stack' | 's3d' | 'spec' | 'quote' | 'score' | 'steps' | 'hook';
	from: number;
	dur: number;
	src: number;
	id?: string;
	a?: string;
	b?: string;
	fromA?: number;
	fromB?: number;
	la?: string;
	lb?: string;
	box?: number[];
	s?: number;
	punch?: Punch;
	crop?: number[];
	chip?: string;
	txt?: string;
	v?: 'arcade' | 'versus';
	file?: string;
	cx?: number;
	cw?: number;
	label?: string;
	text?: string;
	hi?: string;
	who?: string;
	under?: {file: string; from: number; cx: number; cw: number};
	cuts?: {id: string; from: number}[];
	sub?: string;
};
type VBeat = {id: string; mood: string; from: number; dur: number; voAt: number; voDur: number; caption: boolean; shots: VShot[]};
type VShortTL = {title: string; total: number; beats: VBeat[]; captions: Caption[]; tones: CaptionTone[]; sfx: {at: number; name: string; gain: number}[]};
export const SHORTS = (timeline as unknown as {fps: number; shorts: Record<string, VShortTL>}).shorts;

/** 0..1 voice activity per frame, with 8-frame ramps (drives ducking of music, game audio and SFX). */
const voiceCurve = (sh: VShortTL): Float32Array => {
	const v = new Float32Array(sh.total + 1);
	for (const b of sh.beats) for (let i = b.voAt - 8; i < b.voAt + b.voDur + 8; i++) if (i >= 0 && i <= sh.total) v[i] = Math.max(v[i], Math.min(1, (i - b.voAt + 8) / 8, (b.voAt + b.voDur + 8 - i) / 8));
	return v;
};

const shotPlatforms = (s: VShot): Platform[] => {
	if (s.k === 'g' && s.id) return [platformOf(s.id)];
	if (s.k === 'stack' && s.a && s.b) return [platformOf(s.a), platformOf(s.b)];
	if (s.k === 'hook' && s.cuts) return Array.from(new Set(s.cuts.map((c) => platformOf(c.id))));
	return [];
};

const HookCut: React.FC<{id: string; src: number; vol: (f: number) => number}> = ({id, src, vol}) => {
	const f = useCurrentFrame();
	const flash = interpolate(f, [0, 4], [0.32, 0], {extrapolateRight: 'clamp'});
	const s = interpolate(f, [0, 9], [1.14, 1], {extrapolateRight: 'clamp', easing: P.ease.out});
	return (
		<>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '50% 40%'}}>
				<VGame id={id} box={SINGLE} src={src} volume={vol} shake={f < 6 ? 6 - f : 0} />
			</div>
			<VTag platform={platformOf(id)} style={{left: 60, top: 222}} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</>
	);
};

const ShotView: React.FC<{s: VShot; vol: (f: number) => number; first: boolean; title: string}> = ({s, vol, first, title}) => {
	switch (s.k) {
		case 'hook': {
			const cuts = s.cuts ?? [];
			const cd = s.dur / cuts.length;
			return (
				<>
					{cuts.map((c, i) => (
						<Sequence key={i} from={Math.round(i * cd)} durationInFrames={Math.round((i + 1) * cd) - Math.round(i * cd)} layout="none">
							<HookCut id={c.id} src={c.from} vol={(f) => vol(f + Math.round(i * cd))} />
						</Sequence>
					))}
				</>
			);
		}
		case 'g': {
			const id = s.id as string;
			const box = s.crop ? CROP_BOX : SINGLE;
			return (
				<>
					<VGame id={id} box={box} src={s.src} volume={vol} punch={s.punch} highlight={s.box} crop={s.crop} />
					{first ? null : <VTag platform={platformOf(id)} style={{left: box.x + 60 - (s.crop ? 90 : 0), top: 222}} />}
					{s.chip ? <Chip text={s.chip} style={{left: box.x + 28, top: box.y + 28}} /> : null}
					{s.txt ? <VKinetic txt={s.txt} y={box.y + box.h / 2 - 75} /> : null}
				</>
			);
		}
		case 'stack': {
			const a = s.a as string;
			const b = s.b as string;
			return (
				<>
					<VGame id={a} box={STACK_A} src={s.fromA ?? 0} volume={vol} punch={s.box && s.s ? {s: s.s, cx: s.box[0], cy: s.box[1]} : undefined} punchAt={22} highlight={s.box} />
					<VGame id={b} box={STACK_B} src={s.fromB ?? 0} volume={() => 0} punch={s.box && s.s ? {s: s.s, cx: s.box[0], cy: s.box[1]} : undefined} punchAt={22} highlight={s.box} />
					<VTag platform={platformOf(a)} size={26} style={{left: STACK_A.x + 18, top: STACK_A.y + 16}} />
					<VTag platform={platformOf(b)} size={26} style={{left: STACK_B.x + 18, top: STACK_B.y + 16}} />
					{s.la ? <Chip text={s.la} color={P.arcade} at={10} size={36} style={{right: 1080 - STACK_A.x - STACK_A.w + 16, top: STACK_A.y + STACK_A.h - 92}} /> : null}
					{s.lb ? <Chip text={s.lb} color={P.ps1} at={16} size={36} style={{right: 1080 - STACK_B.x - STACK_B.w + 16, top: STACK_B.y + STACK_B.h - 92}} /> : null}
				</>
			);
		}
		case 's3d': {
			const cw = s.cw ?? 1300;
			const y = 300;
			return (
				<>
					<VCached file={s.file as string} src={s.src} box={{y}} cx={s.cx ?? 0.5} cw={cw} />
					{s.label ? <Chip text={s.label} color={YELLOW} size={36} style={{left: 28, top: y + 28}} /> : null}
					<Illustrative y={y + cachedHeight(cw) + 10} />
				</>
			);
		}
		case 'spec':
			return <SpecCard v={s.v ?? 'arcade'} />;
		case 'quote':
			return <QuoteCard text={s.text ?? ''} hi={s.hi} who={s.who ?? ''} under={s.under} />;
		case 'score':
			return <ScoreCard sub={s.sub ?? (title.includes('Trick') ? 'Flat 2D backgrounds noted. Still a 9.9.' : undefined)} />;
		case 'steps':
			return <StepsCard />;
		default:
			return null;
	}
};

export const VShort: React.FC<{sid: string}> = ({sid}) => {
	const sh = SHORTS[sid];
	const frame = useCurrentFrame();
	const voice = useMemo(() => voiceCurve(sh), [sh]);
	const V = (f: number) => voice[Math.max(0, Math.min(sh.total, Math.round(f)))];
	const shots = sh.beats.flatMap((b) => b.shots);
	const cur = shots.find((s) => frame >= s.from && frame < s.from + s.dur) ?? shots[shots.length - 1];
	const platforms = shotPlatforms(cur);
	const capY = cur.k === 'stack' ? CAPTION_Y.stack : CAPTION_Y.single;
	const titleOn = interpolate(frame, [0, 6, 150, 166], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const creditY = cur.k === 'g' && cur.crop ? CROP_BOX.y + CROP_BOX.h + 12 : SINGLE.y + SINGLE.h + 12;
	return (
		<AbsoluteFill style={{background: P.black}}>
			<VBackdrop accent={sid === 's3' ? P.orange : P.red} />
			{shots.map((s, i) => (
				<Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
					<ShotView s={s} first={i === 0 && s.k !== 'g'} title={sh.title} vol={(f) => (s.k === 'g' || s.k === 'stack' || s.k === 'hook' ? (s.k === 'hook' ? 0.5 : 0.42) * (1 - 0.62 * V(f + s.from)) : 0)} />
				</Sequence>
			))}
			{/* credit for the footage on screen */}
			{platforms.length ? <VCredit platforms={platforms} style={cur.k === 'stack' ? {left: STACK_B.x, top: STACK_B.y + STACK_B.h + 12} : {left: cur.crop ? CROP_BOX.x : 40, top: creditY}} /> : null}
			{/* opening title: the Short's subject, once, under the watermark row */}
			<div style={{position: 'absolute', left: 60, right: 60, top: 142, whiteSpace: 'nowrap', opacity: titleOn, fontFamily: P.font.sans, fontWeight: 700, fontSize: 32, color: P.bone, letterSpacing: 1, textShadow: '0 2px 8px #000'}}>
				{sh.title.includes('Tekken 3') ? null : <span style={{color: P.red}}>TEKKEN 3 · </span>}
				{sh.title.toUpperCase()}
			</div>
			<Watermark />
			{/* captions off on quote beats: the card carries the words */}
			<ShortsCaptions captions={sh.captions} tones={sh.tones} y={capY / VH} centered size={88} maxChars={26} combineMs={1100} activeBg="rgba(216,38,28,0.92)" accent="#FFFFFF" />
			{/* audio: voice on top, music and game sound ducked under it */}
			{sh.beats.map((b) => (
				<Sequence key={b.id} from={b.voAt} durationInFrames={b.voDur + 6} layout="none">
					<Audio src={staticFile(`tekken3-shorts/vo/${b.id}.wav`)} />
				</Sequence>
			))}
			<Audio src={staticFile(`tekken3-shorts/audio/${sid}-music.wav`)} volume={(f) => 0.62 - 0.4 * V(f)} />
			{sh.sfx.map((c, i) => (
				<Sequence key={`sfx${i}`} from={c.at} durationInFrames={90} layout="none">
					<Audio src={staticFile(`tekken3/audio/sfx/${c.name}.wav`)} volume={(f) => c.gain * (1 - 0.45 * V(f + c.at))} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
