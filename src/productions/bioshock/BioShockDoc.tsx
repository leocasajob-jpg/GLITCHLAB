/**
 * BioShock Is Back: The Dark History of Rapture: the documentary.
 * Layout 1920x1080 @ 60 fps, mastered at 2560x1440 with --scale=4/3.
 *
 * Timing is voice-driven: timeline.json (scripts/bioshock/timeline.py) places every narration line;
 * edit.ts says which authentic footage window or official still covers it. The plan below is built once
 * at module load and validated (a shot past the end of its excerpt throws before anything renders).
 */
import React from 'react';
import {AbsoluteFill, Freeze, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {Finish, GameplayClip, GameplayCredit} from '../../glitchlab';
import timeline from './timeline.json';
import {CLIP} from './clips.gen';
import {CARD_SHOT, EDIT, OPEN_HITS, type Overlay, type Shot} from './edit';
import {C, ChapterTitle, Chip, Kicker, NameTag, QuoteCard, Silt, Still, Watermark, ease} from './kit';
import {QuestionBoard, RemakeCompare, RemakeFacts, SeriesTimeline} from './graphics';

const FPS = 60;
const fr = (s: number) => Math.round(s * FPS);
export const BIOSHOCK_FRAMES = fr(timeline.total);
const OUTRO_HOLD = fr(17.5); // frames of the end-screen file that are shown before the hold
const DEFAULT_LEAD = 0.25; // picture cuts slightly ahead of the line (the voice lands on the new image)

// ---------- plan ----------
type PlacedShot = Shot & {from: number; dur: number; key: string};
type PlacedOverlay = Overlay & {from: number; dur: number; key: string};

const vis: {id: string; from: number; to: number; voice: number}[] = [];
{
	const firstOfSection = new Set(timeline.sections.map((s) => timeline.beats.find((b) => b.sec === s.id)!.id));
	const starts = timeline.beats.map((b) => {
		const lead = firstOfSection.has(b.id) || b.id === 'c01' ? 0 : (EDIT[b.id]?.lead ?? DEFAULT_LEAD);
		return b.start - lead;
	});
	timeline.beats.forEach((b, i) => {
		// end: the next beat's picture start when it belongs to the same run, else the hard boundary (card, intro, outro)
		const next = timeline.beats[i + 1];
		const end = next && next.sec === b.sec ? starts[i + 1] : b.vis_end;
		vis.push({id: b.id, from: fr(starts[i]), to: fr(end), voice: fr(b.start)});
	});
}

const shots: PlacedShot[] = [];
const overlays: PlacedOverlay[] = [];
for (const v of vis) {
	const e = EDIT[v.id];
	if (!e) throw new Error(`edit.ts: no shots for beat ${v.id}`);
	const total = v.to - v.from;
	const wsum = e.shots.reduce((a, s) => a + (s.w ?? 1), 0);
	let acc = v.from;
	e.shots.forEach((s, i) => {
		const dur = i === e.shots.length - 1 ? v.to - acc : Math.round((total * (s.w ?? 1)) / wsum);
		shots.push({...s, from: acc, dur, key: `${v.id}-${i}`});
		acc += dur;
	});
	(e.ov ?? []).forEach((o, i) => {
		const from = v.voice + fr(o.t);
		const dur = Math.min(fr(o.d), v.to - from);
		if (dur > 20) overlays.push({...o, from, dur, key: `${v.id}-ov${i}`});
	});
}
for (const s of timeline.sections) {
	shots.push({...CARD_SHOT[s.id], from: fr(s.start), dur: fr(s.card_end) - fr(s.start), key: `card-${s.id}`});
}
shots.sort((a, b) => a.from - b.from);
// Validation: every gameplay window lies inside its excerpt.
for (const s of shots) {
	if (!s.c) continue;
	const need = (s.at ?? 0) + (s.dur / FPS) * (s.rate ?? 1) + 0.2;
	if (need > CLIP[s.c].dur) throw new Error(`shot ${s.key}: ${s.c} @${s.at}s needs ${need.toFixed(1)}s, excerpt is ${CLIP[s.c].dur}s`);
}
export const PLAN = {shots, overlays, vis};

// Narration spans (global frames), for ducking game sound under the voice.
const VO = timeline.beats.map((b) => [fr(b.start) - 6, fr(b.end) + 8] as const);
const voiceAt = (g: number) => {
	let k = 0;
	for (const [a, b] of VO) {
		if (g < a - 14 || g > b + 14) continue;
		k = Math.max(k, Math.min(interpolate(g, [a - 14, a], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), interpolate(g, [b, b + 14], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
	}
	return k;
};
const GAME_OPEN = 0.5; // game sound between lines
const GAME_UNDER = 0.13; // under the voice

// ---------- shots ----------
const ShotView: React.FC<{s: PlacedShot}> = ({s}) => {
	const f = useCurrentFrame();
	const x = s.x ?? 0;
	const opacity = x ? interpolate(f, [0, x], [0, 1], {extrapolateRight: 'clamp'}) : 1;
	const z = s.z ? interpolate(f, [0, s.dur + x], s.z, {extrapolateRight: 'clamp', easing: ease.inOut}) : 1;
	if (s.still) {
		const kb = s.kb ?? [[0.5, 0.5, 1.03], [0.52, 0.49, 1.12]];
		return (
			<AbsoluteFill style={{opacity}}>
				<Still src={s.still} dur={s.dur + x} from={kb[0]} to={kb[1]} />
				{s.label ? <Chip text={s.label} tone={s.tone ?? 'gold'} dur={s.dur + x} /> : null}
				<GameplayCredit text="Official press image · © 2K / Take-Two Interactive" />
			</AbsoluteFill>
		);
	}
	const clip = CLIP[s.c!];
	const len = s.dur + x;
	const gv = s.gv ?? 1;
	const volume = (lf: number) => {
		const g = s.from - x + lf;
		const edge = Math.min(interpolate(lf, [0, 5], [0, 1], {extrapolateRight: 'clamp'}), interpolate(lf, [len - 5, len], [1, 0], {extrapolateLeft: 'clamp'}));
		const k = voiceAt(g);
		return Math.min(1, (GAME_OPEN * (1 - k) + GAME_UNDER * k) * gv * edge);
	};
	return (
		<AbsoluteFill style={{opacity}}>
			<AbsoluteFill style={{transform: `scale(${z})`}}>
				<GameplayClip clip={clip} from={s.at ?? 0} rate={s.rate ?? 1} fit="cover" volume={volume} credit={false} />
			</AbsoluteFill>
			{s.label ? <Chip text={s.label} tone={s.tone ?? 'gold'} dur={len} /> : null}
			<GameplayCredit text={clip.credit} />
		</AbsoluteFill>
	);
};

const OverlayView: React.FC<{o: PlacedOverlay; shotAt: number}> = ({o, shotAt}) => {
	switch (o.k) {
		case 'kicker':
			return <Kicker text={o.text} sub={o.sub} dur={o.dur} size={o.size} y={o.y} />;
		case 'name':
			return <NameTag name={o.name} role={o.role} dur={o.dur} right={o.right} />;
		case 'quote':
			return <QuoteCard text={o.text} by={o.by} dur={o.dur} size={o.size} />;
		case 'timeline':
			return <SeriesTimeline dur={o.dur} />;
		case 'facts':
			return <RemakeFacts dur={o.dur} />;
		case 'board':
			return <QuestionBoard dur={o.dur} />;
		case 'compare':
			return <RemakeCompare dur={o.dur} from={shotAt} />;
	}
};

// ---------- branding ----------
const BrandClip: React.FC<{file: string; dur: number; screen?: boolean}> = ({file, screen}) => (
	<AbsoluteFill style={{background: screen ? 'transparent' : '#000', mixBlendMode: screen ? 'screen' : 'normal'}}>
		<Video src={staticFile(file)} volume={0.8} objectFit="cover" style={{width: '100%', height: '100%'}} />
	</AbsoluteFill>
);

const CardLayer: React.FC = () => (
	<>
		{timeline.sections.map((s) => {
			const dur = fr(s.card_end) - fr(s.start) + 30;
			return (
				<Sequence key={s.id} from={fr(s.start)} durationInFrames={dur} name={`Card ${s.num}`}>
					<ChapterTitle num={s.num} title={s.title} dur={dur} />
					<Silt n={40} opacity={0.35} seed={s.id} />
				</Sequence>
			);
		})}
	</>
);

// ---------- film ----------
export const BioShockDoc: React.FC = () => {
	const {durationInFrames} = useVideoConfig();
	const openLen = fr(timeline.open_pre);
	const hit = Math.floor(openLen / OPEN_HITS.length);
	const introFrom = fr(timeline.intro.start);
	const introDur = fr(timeline.intro.dur);
	const outroFrom = fr(timeline.outro.start);
	const compareAt = shots.find((s) => s.key === 'n03-0')?.at ?? 0;
	return (
		<AbsoluteFill style={{background: C.black}}>
			<Finish grain={0} vignette={0.3} grade="none">
				{/* cold-open hits: authentic moments, before the first word */}
				{OPEN_HITS.map((s, i) => (
					<Sequence key={`hit${i}`} from={i * hit} durationInFrames={i === OPEN_HITS.length - 1 ? openLen - i * hit : hit} name={`Hit ${i}`}>
						<ShotView s={{...s, from: i * hit, dur: hit, z: [1.12, 1.0], gv: 1.3, key: `hit${i}`}} />
					</Sequence>
				))}
				{shots.map((s) => (
					<Sequence key={s.key} from={s.from - (s.x ?? 0)} durationInFrames={s.dur + (s.x ?? 0)} name={`Shot ${s.key}`}>
						<ShotView s={s} />
					</Sequence>
				))}
				<CardLayer />
				{overlays.map((o) => (
					<Sequence key={o.key} from={o.from} durationInFrames={o.dur} name={`Overlay ${o.key}`}>
						<OverlayView o={o} shotAt={compareAt} />
					</Sequence>
				))}
			</Finish>
			<Sequence from={introFrom} durationInFrames={introDur} name="GLITCHLAB intro">
				{/* the ident's black head/tail is keyed out (screen blend) over the continuing Rapture skyline */}
				<AbsoluteFill style={{opacity: 0.5}}>
					<GameplayClip clip={CLIP['b1-open']} from={274} volume={0} fit="cover" zoomTo={1.06} />
				</AbsoluteFill>
				<BrandClip file="bioshock/brand/glitchlab-intro.mp4" dur={introDur} screen />
			</Sequence>
			{/* end screen; its file fades to black in the last 0.4 s, so the last bright frame is held instead */}
			<Sequence from={outroFrom} durationInFrames={OUTRO_HOLD} name="GLITCHLAB outro">
				<BrandClip file="bioshock/brand/glitchlab-outro.mp4" dur={OUTRO_HOLD} />
			</Sequence>
			<Sequence from={outroFrom + OUTRO_HOLD} durationInFrames={durationInFrames - outroFrom - OUTRO_HOLD} name="GLITCHLAB outro hold">
				<Freeze frame={OUTRO_HOLD - 1}>
					<AbsoluteFill style={{background: '#000'}}>
						<Video src={staticFile('bioshock/brand/glitchlab-outro.mp4')} muted objectFit="cover" style={{width: '100%', height: '100%'}} />
					</AbsoluteFill>
				</Freeze>
			</Sequence>
			{/* channel watermark, off during the brand idents */}
			<Sequence durationInFrames={introFrom} name="Watermark">
				<Watermark opacity={0.45} />
			</Sequence>
			<Sequence from={introFrom + introDur} durationInFrames={outroFrom - introFrom - introDur} name="Watermark 2">
				<Watermark opacity={0.45} />
			</Sequence>
			{/* sound */}
			{timeline.beats.map((b) => (
				<Sequence key={`vo-${b.id}`} from={fr(b.start)} durationInFrames={fr(b.dur) + 30} name={`VO ${b.id}`} layout="none">
					<Audio src={staticFile(`bioshock/vo/${b.id}.wav`)} />
				</Sequence>
			))}
			<Audio src={staticFile('bioshock/audio/score.wav')} />
			<Audio src={staticFile('bioshock/audio/sfx.wav')} />
		</AbsoluteFill>
	);
};
