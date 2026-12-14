/**
 * GLITCHLAB official intro (sigla ufficiale, approved 2026-12-14).
 * Source: public/glitchlab/branding/glitchlab-intro-official.mp4 · 1920×1080 · 60 fps · 180 frames (3.0 s)
 * · H.264 + AAC 48 kHz stereo. Play it as-is: never trim, retime, re-grade, re-crop or re-mix it.
 * Use it in every long-form video, right after the 5–10 s hook. Never in Shorts. Use <LongForm> (LongForm.tsx).
 */
import React from 'react';
import {AbsoluteFill, staticFile, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';

export const OFFICIAL_INTRO = {
	src: 'glitchlab/branding/glitchlab-intro-official.mp4',
	fps: 60,
	width: 1920,
	height: 1080,
	frames: 180,
} as const;

/** Composition settings for every long-form GLITCHLAB video: 60 fps so the intro keeps its native frame rate. */
export const LONGFORM_VIDEO = {fps: OFFICIAL_INTRO.fps, width: OFFICIAL_INTRO.width, height: OFFICIAL_INTRO.height} as const;
export const INTRO_FRAMES = OFFICIAL_INTRO.frames;

/** Throws when the intro would not play at its original frame rate, or in a vertical (Shorts) composition. */
export const assertIntroAllowed = (cfg: {fps: number; width: number; height: number}) => {
	if (cfg.height > cfg.width) {
		throw new Error('GLITCHLAB intro: not allowed in Shorts / vertical compositions.');
	}
	if (cfg.fps !== OFFICIAL_INTRO.fps) {
		throw new Error(`GLITCHLAB intro: composition must run at ${OFFICIAL_INTRO.fps} fps (got ${cfg.fps}); use LONGFORM_VIDEO.`);
	}
	if (cfg.width * OFFICIAL_INTRO.height !== cfg.height * OFFICIAL_INTRO.width) {
		throw new Error(`GLITCHLAB intro: composition must be 16:9 (got ${cfg.width}×${cfg.height}).`);
	}
};

/** The official intro, full length, original audio at unity gain, original aspect ratio. Place it in a 180-frame Sequence. */
export const GlitchlabIntro: React.FC = () => {
	const cfg = useVideoConfig();
	assertIntroAllowed(cfg);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Video src={staticFile(OFFICIAL_INTRO.src)} volume={1} objectFit="contain" style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
	);
};
