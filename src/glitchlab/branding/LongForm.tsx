/**
 * Long-form GLITCHLAB timeline: hook (5–10 s) → official intro (180 f @ 60 fps) → body, back to back.
 *
 *   frame 0 ─── hook ───┤ intro (3 s) ├─── body ─── …
 *
 * - Narration lives inside `hook` and `children` only (never at the top level), so it is cut when the
 *   intro starts and resumes on the first frame after it: no pause, no black frame, no gap.
 * - `music` is the background bed for the whole video; it is ducked to `music.duck` during the intro.
 * - The intro is refused in Shorts (vertical) and in compositions that are not 60 fps 16:9.
 * Register with `{...LONGFORM_VIDEO}` and `durationInFrames={longFormDuration(hookFrames, bodyFrames)}`.
 */
import React from 'react';
import {interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {assertIntroAllowed, GlitchlabIntro, INTRO_FRAMES, LONGFORM_VIDEO} from './OfficialIntro';

export const HOOK_MIN_FRAMES = 5 * LONGFORM_VIDEO.fps;
export const HOOK_MAX_FRAMES = 10 * LONGFORM_VIDEO.fps;
/** Music level under the intro, relative to the bed's normal level (0.18 ≈ −15 dB). */
export const INTRO_MUSIC_DUCK = 0.18;
/** Duck ramps: down in the last 0.2 s of the hook, back up in the first 0.3 s of the body. */
export const INTRO_DUCK_IN = 12;
export const INTRO_DUCK_OUT = 18;

export const assertHookLength = (hookFrames: number) => {
	if (!Number.isInteger(hookFrames) || hookFrames < HOOK_MIN_FRAMES || hookFrames > HOOK_MAX_FRAMES) {
		throw new Error(`GLITCHLAB hook must be 5–10 s (${HOOK_MIN_FRAMES}–${HOOK_MAX_FRAMES} frames at 60 fps), got ${hookFrames}.`);
	}
};

/** Where the intro and the body start, for placing captions, SFX or chapter markers. */
export const longFormMarks = (hookFrames: number) => ({introFrom: hookFrames, bodyFrom: hookFrames + INTRO_FRAMES});
export const longFormDuration = (hookFrames: number, bodyFrames: number) => hookFrames + INTRO_FRAMES + bodyFrames;

/** Multiplier for any background audio: 1 outside the intro, `duck` under it. */
export const introDuck = (frame: number, hookFrames: number, duck = INTRO_MUSIC_DUCK) => {
	const {introFrom, bodyFrom} = longFormMarks(hookFrames);
	return interpolate(frame, [introFrom - INTRO_DUCK_IN, introFrom, bodyFrom, bodyFrom + INTRO_DUCK_OUT], [1, duck, duck, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
};

export type LongFormMusic = {src: string; volume?: number; duck?: number; loop?: boolean};

const MusicBed: React.FC<{music: LongFormMusic; hookFrames: number}> = ({music, hookFrames}) => {
	const frame = useCurrentFrame();
	const src = /^(https?:|data:|blob:)/.test(music.src) ? music.src : staticFile(music.src);
	return <Audio name="Music bed" src={src} loop={music.loop ?? true} volume={(music.volume ?? 1) * introDuck(frame, hookFrames, music.duck)} />;
};

export const LongForm: React.FC<{
	hookFrames: number;
	hook: React.ReactNode;
	children: React.ReactNode;
	music?: LongFormMusic;
}> = ({hookFrames, hook, children, music}) => {
	const cfg = useVideoConfig();
	assertIntroAllowed(cfg);
	assertHookLength(hookFrames);
	const {introFrom, bodyFrom} = longFormMarks(hookFrames);
	return (
		<>
			<Sequence name="Hook" durationInFrames={hookFrames}>
				{hook}
			</Sequence>
			<Sequence name="GLITCHLAB intro" from={introFrom} durationInFrames={INTRO_FRAMES}>
				<GlitchlabIntro />
			</Sequence>
			<Sequence name="Body" from={bodyFrom}>
				{children}
			</Sequence>
			{music ? <MusicBed music={music} hookFrames={hookFrames} /> : null}
		</>
	);
};
