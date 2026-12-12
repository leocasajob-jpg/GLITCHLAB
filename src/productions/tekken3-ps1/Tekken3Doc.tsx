import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Finish, Prerendered, prerenderAvailable} from '../../glitchlab';
import {ShotDuration} from './shot';
import timeline from './timeline.json';
import {FullGameplay, GameCredit, HookCut, HookMontage, KineticText, OutroCallback, VsNotes, VsSplit} from './Gameplay';
import {clipSpec, footageSrc, hasFootage} from './footage';
import prerender from './prerender.json';
import {
	BallCard,
	ChapterLabel,
	EndCard,
	MemCard,
	PhotoShot,
	QuoteCard,
	RecapCard,
	ReviewCard,
	SalesCard,
	SpecsCard,
	TimelineCard,
	TitleCard,
	Watermark,
} from './Graphics';
import {ArcadeScene} from './three/ArcadeScene';
import {LivingRoomScene} from './three/LivingRoom';
import {BgTrickScene} from './three/BgTrick';
import {CompressScene} from './three/Compress';
import {ModelsScene} from './three/Models';
import {HardwareScene} from './three/Hardware';

export type Shot = {k: string; from: number; dur: number; srcFrom: number; w: number; id?: string; a?: string; b?: string; v?: string; scene?: string; src?: string; cap?: string; audio?: string; zoom?: boolean; fromB?: number; notes?: VsNotes; txt?: string; sub?: string; cuts?: HookCut[]; rate?: number};
export type Beat = {id: string; ch: number; from: number; dur: number; voAt: number | null; voDur: number; vo: string | null; chapter: string | null; shots: Shot[]};
type Cue = {at: number; kind: string; gain: number};
export const TL = timeline as unknown as {fps: number; total: number; chapters: {ch: number; from: number; title: string | null}[]; beats: Beat[]; sfx: Cue[]};

export const T3_FPS = TL.fps;
export const T3_TOTAL = TL.total;

const HARADA = 'When I transferred the data from arcade to home version, I was mentally exhausted. If the arcade was 100%, we had to compress it to 8–15%.';

// ---------- mix automation (absolute frames) ----------
const VO_SPANS = TL.beats.filter((b) => b.voAt !== null).map((b) => [b.voAt as number, (b.voAt as number) + b.voDur] as const);
const FULL_SPANS = TL.beats.flatMap((b) => b.shots.filter((s) => s.audio === 'full').map((s) => [s.from, s.from + s.dur] as const));
const near = (f: number, spans: readonly (readonly [number, number])[], pre: number, post: number) => {
	let best = 0;
	for (const [a, b] of spans) {
		if (f >= a - pre && f <= b + post) {
			const k = f < a ? 1 - (a - f) / pre : f > b ? 1 - (f - b) / post : 1;
			best = Math.max(best, k);
		}
	}
	return best;
};
const GAME_SPANS = TL.beats.flatMap((b) => b.shots.filter((s) => s.k === 'g' || s.k === 'vs').map((s) => [s.from, s.from + s.dur] as const));
// Levels (measured): narration -20 LUFS, score -17 LUFS, every gameplay clip levelled to -20 LUFS.
// Under the voice the score sits ~10.5 dB below it, and ~13 dB when game sound shares the bed.
// chapter-start hits peaked at 0 dBFS in the raw mix: 2 dB of headroom before the master's loudnorm
const SFX_TRIM = 0.8;
// hits that land on narration (chapter starts) are pulled down a further 5 dB so they never mask a word
const sfxUnderVoice = (at: number) => VO_SPANS.some(([a, b]) => at + 60 > a && at < b);
const MUSIC = new Float32Array(TL.total + 120);
for (let f = 0; f < MUSIC.length; f++) {
	const voice = near(f, VO_SPANS, 10, 20);
	const full = near(f, FULL_SPANS, 12, 12);
	const game = near(f, GAME_SPANS, 12, 12);
	MUSIC[f] = (0.62 - 0.40 * voice - 0.22 * full * (1 - voice)) * (1 - 0.25 * game * voice);
}

export const ShotView: React.FC<{s: Shot; beat: Beat}> = ({s, beat}) => {
	// 'full' shots play the game at near-voice level, but duck to the bed level whenever narration overlaps them.
	const gameVol = s.audio === 'full' ? (f: number) => 0.9 - 0.68 * near(s.from + f, VO_SPANS, 10, 20) : 0.22;
	switch (s.k) {
		case 'g':
			return <FullGameplay id={s.id!} srcFrom={s.srcFrom} volume={gameVol} zoom={s.zoom} creditDelay={creditDelay(s)} rate={s.rate} />;
		case 'vs':
			return <VsSplit a={s.a!} b={s.b!} srcFrom={s.srcFrom} srcFromB={s.fromB} volume={gameVol} creditDelay={creditDelay(s)} notes={s.notes} />;
		case 'outro':
			return <OutroCallback id={s.id!} srcFrom={s.srcFrom} />;
		case 'hook':
			return <HookMontage cuts={s.cuts!} cutDur={Math.floor(s.dur / s.cuts!.length)} />;
		case 'title':
			return <TitleCard />;
		case 'end':
			return <EndCard />;
		case 'photo':
			return <PhotoShot src={s.src!} cap={s.cap!} />;
		case 'timeline':
			return <TimelineCard v={s.v!} />;
		case 'mem':
			return <MemCard />;
		case 'quote':
			return <QuoteCard text={HARADA} voFrom={(beat.voAt ?? s.from) - s.from} voDur={beat.voDur} who="KATSUHIRO HARADA" source="PLAYSTATION BLOG, 2017" size={60} />;
		case 'recap':
			return <RecapCard />;
		case 'ball':
			return <BallCard />;
		case 'review':
			return <ReviewCard />;
		case 'sales':
			return <SalesCard />;
		case 'hw':
			return s.v === 'specs' ? <SpecsCard /> : <HardwareScene v={s.v!} />;
		case 's3d':
			switch (s.scene) {
				case 'arcade':
					return <ArcadeScene v={s.v!} gameplayId={s.id} srcFrom={s.srcFrom} volume={0.25} />;
				case 'living':
					return <LivingRoomScene v={s.v!} gameplayId={s.id} srcFrom={s.srcFrom} volume={0.18} />;
				case 'bgtrick':
					return <BgTrickScene v={s.v!} />;
				case 'compress':
					return <CompressScene v={s.v!} />;
				case 'models':
					return <ModelsScene />;
				default:
					return null;
			}
		default:
			return null;
	}
};

const isGameplay = (k: string) => k === 'g' || k === 'vs' || k === 'hook';

// ---------- 3D render cache (scripts/tekken3/prerender.py) ----------
const PRERENDER_DIR = 'tekken3/prerender';
const PRERENDER = prerender as Record<string, {file: string; sig: string}>;
export const isCachedShot = (s: Shot) => s.k === 's3d' || (s.k === 'hw' && s.v !== 'specs');
// keep in step with sig() in scripts/tekken3/prerender.py
const shotSig = (s: Shot) => [s.k, s.scene ?? '', s.v ?? '', s.id ?? '', String(Number(s.srcFrom.toFixed(3))), String(s.dur)].join('|');
const cacheFile = (beat: Beat, i: number, s: Shot): string | undefined => {
	const e = PRERENDER[`${beat.id}-${i}`];
	return e && e.sig === shotSig(s) ? e.file : undefined;
};
/** Sound of the gameplay shown on the 3D screens (the cached picture is silent). Mirrors ArcadeScene / LivingRoomScene defaults. */
const ScreenAudio: React.FC<{s: Shot}> = ({s}) => {
	const id = s.id ?? (s.scene === 'arcade' ? 'G01' : 'G02');
	const vol = s.scene === 'arcade' ? 0.25 : s.scene === 'living' ? 0.18 : 0;
	if (!vol || !hasFootage(id)) return null;
	return <Audio src={footageSrc(id)} trimBefore={Math.round(s.srcFrom * T3_FPS)} volume={vol} />;
};

// Chapter labels sit bottom-left for CHAPTER_LABEL frames: credits in that corner wait until they are gone.
const CHAPTER_LABEL = {offset: 8, dur: 230};
const creditDelay = (s: Shot): number => {
	for (const c of TL.chapters) {
		if (!c.title) continue;
		const a = c.from + CHAPTER_LABEL.offset;
		const b = a + CHAPTER_LABEL.dur;
		if (s.from < b && s.from + s.dur > a) return Math.max(0, b - s.from);
	}
	return 0;
};

export const Tekken3Doc: React.FC = () => {
	const ch2 = TL.chapters.find((c) => c.ch === 2)!.from;
	const endBeat = TL.beats[TL.beats.length - 1];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{TL.beats.map((b) =>
				b.shots.map((s, i) => (
					<Sequence key={`${b.id}-${i}`} from={s.from} durationInFrames={s.dur} name={`${b.id} ${s.k}${s.id ? ' ' + s.id : ''}${s.scene ? ' ' + s.scene : ''}`}>
						<ShotDuration.Provider value={s.dur}>
							{isGameplay(s.k) ? (
								<ShotView s={s} beat={b} />
							) : (
								<Finish grain={0.05} vignette={0.3} grade="none">
									{isCachedShot(s) ? (
										<Prerendered dir={PRERENDER_DIR} file={cacheFile(b, i, s)}>
											<ShotView s={s} beat={b} />
										</Prerendered>
									) : (
										<ShotView s={s} beat={b} />
									)}
								</Finish>
							)}
							{s.txt ? <KineticText txt={s.txt} sub={s.sub} /> : null}
							{isCachedShot(s) && prerenderAvailable(PRERENDER_DIR, cacheFile(b, i, s)) ? <ScreenAudio s={s} /> : null}
							{s.k === 's3d' && s.id && hasFootage(s.id) ? (
								<GameCredit platforms={[clipSpec(s.id).platform]} size={16} delay={creditDelay(s)} style={{left: 56, bottom: 44}} />
							) : null}
						</ShotDuration.Provider>
					</Sequence>
				)),
			)}
			{TL.chapters
				.filter((c) => c.title)
				.map((c) => (
					<Sequence key={`ch${c.ch}`} from={c.from + CHAPTER_LABEL.offset} durationInFrames={CHAPTER_LABEL.dur} name={`chapter ${c.ch}`}>
						<ShotDuration.Provider value={CHAPTER_LABEL.dur}>
							<ChapterLabel index={c.ch} title={c.title!} />
						</ShotDuration.Provider>
					</Sequence>
				))}
			<Sequence from={ch2} durationInFrames={endBeat.from - ch2} name="watermark">
				<Watermark opacity={0.4} />
			</Sequence>
			{/* narration */}
			{TL.beats
				.filter((b) => b.voAt !== null)
				.map((b) => (
					<Sequence key={`vo-${b.id}`} from={b.voAt!} durationInFrames={b.voDur + 6} name={`VO ${b.id}`}>
						<Audio src={staticFile(`tekken3/vo/${b.id}.wav`)} volume={1} />
					</Sequence>
				))}
			{/* original score with ducking under the voice and under gameplay breaths */}
			<Audio src={staticFile('tekken3/audio/score.wav')} volume={(f) => MUSIC[Math.min(MUSIC.length - 1, f)]} />
			{/* sound design */}
			{TL.sfx.map((c, i) => (
				<Sequence key={`sfx${i}`} from={c.at} durationInFrames={150} name={`sfx ${c.kind}`}>
					<Audio src={staticFile(`tekken3/audio/sfx/${c.kind}.wav`)} volume={c.gain * SFX_TRIM * (sfxUnderVoice(c.at) ? 0.55 : 1)} />
				</Sequence>
			))}
			{/* arcade room tone under the arcade reconstructions */}
			{TL.beats.flatMap((b) =>
				b.shots
					.filter((s) => s.k === 's3d' && s.scene === 'arcade')
					.map((s) => (
						<Sequence key={`amb-${b.id}`} from={s.from} durationInFrames={s.dur} name="arcade room tone">
							<Audio src={staticFile('tekken3/audio/sfx/arcade_room.wav')} volume={0.4} />
						</Sequence>
					)),
			)}
		</AbsoluteFill>
	);
};
