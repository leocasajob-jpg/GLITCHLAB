/**
 * SUPERSEDED DRAFT: do not use in productions. The official intro is OfficialIntro.tsx (GlitchlabIntro).
 * Earlier animated intro · 3.5 s (105 frames @ 30 fps), 1920×1080. Production-independent.
 * Signal on (dot → line) → the line tears open into the extruded wordmark on the impact →
 * settle with tagline → glitch-out back to a line → signal off. Sound: public/glitchlab/branding/intro.wav
 * (synthesised by scripts/branding/build_branding_audio.py), cues at frames 4, 8–26, 34, 52, 66, 78–100.
 */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {noise2D} from '@remotion/noise';
import {theme} from '../theme';
import {bip, BRAND, PowerLine, SignalField, Wordmark} from './Brand';

export const INTRO_DRAFT_FRAMES = 105;
export const INTRO_DRAFT_HIT = 34;

export const GlitchlabIntroDraft: React.FC<{sound?: boolean; tagline?: string}> = ({sound = true, tagline = BRAND.tagline}) => {
	const f = useCurrentFrame();
	const H = INTRO_DRAFT_HIT;
	// line: dot at 4, stretch 8→26, gone when the mark opens; back at 82, shrink to a dot 90→100
	const lineW = f < 60 ? bip(f, [4, 8, 26], [0, 0.004, 0.62], theme.ease.snap) : bip(f, [82, 90, 100], [0.62, 0.62, 0.003], theme.ease.snap);
	const lineO = f < 60 ? bip(f, [3, 5, H - 4, H], [0, 1, 1, 0]) : bip(f, [80, 84, 100, 103], [0, 1, 1, 0]);
	const reveal = f < 60 ? bip(f, [H - 6, H + 2], [0.015, 1], theme.ease.snap) : bip(f, [78, 86], [1, 0.015], theme.ease.snap);
	const spike = (a: number) => bip(f, [a, a + 1, a + 4], [0, 0.8, 0]);
	const glitch = f < 60 ? bip(f, [H - 6, H, H + 14], [1, 1, 0.08]) + spike(52) + spike(66) : bip(f, [72, 80], [0.08, 1]);
	const markO = bip(f, [H - 6, H - 4], [0, 1]) * bip(f, [86, 88], [1, 0]);
	const tilt = bip(f, [H, 80], [16, -3], theme.ease.inOut);
	const shake = Math.exp(-Math.max(0, f - H) / 4) * (f >= H ? 1 : 0) * 18;
	const flash = bip(f, [H, H + 1, H + 10], [0, 0.55, 0]);
	const tagChars = Math.floor(bip(f, [44, 70], [0, tagline.length], (t) => t));
	const ray = bip(f, [H, H + 10, 78, 86], [0, 1, 1, 0]);
	return (
		<AbsoluteFill style={{background: BRAND.void}}>
			<SignalField intensity={bip(f, [H, H + 12, 84, 100], [0.15, 1, 1, 0])} seed="intro" />
			<AbsoluteFill style={{translate: `${noise2D('ish', f, 0) * shake}px ${noise2D('ish', 0, f) * shake}px`}}>
				{/* volumetric rays behind the mark */}
				<AbsoluteFill
					style={{
						opacity: ray * 0.9,
						background: `conic-gradient(from ${180 + f * 0.4}deg at 50% 46%, transparent 0deg, ${BRAND.red}26 8deg, transparent 18deg, transparent 40deg, ${BRAND.cyan}1c 50deg, transparent 60deg, transparent 150deg, ${BRAND.red}1e 160deg, transparent 172deg, transparent 230deg, ${BRAND.ink}12 240deg, transparent 250deg, transparent 360deg)`,
						maskImage: 'radial-gradient(circle at 50% 46%, black 10%, transparent 62%)',
						WebkitMaskImage: 'radial-gradient(circle at 50% 46%, black 10%, transparent 62%)',
					}}
				/>
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 70, opacity: markO, scale: String(bip(f, [H, 84], [1.08, 1], theme.ease.out))}}>
					<Wordmark size={250} glitch={Math.min(1, glitch)} reveal={reveal} tilt={tilt} depth={bip(f, [H, H + 16], [0.2, 1])} seed="intro" />
				</AbsoluteFill>
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingTop: 270}}>
					<div style={{fontFamily: theme.font.mono, fontSize: 24, letterSpacing: 11, color: BRAND.ink, opacity: bip(f, [44, 48, 76, 80], [0, 0.85, 0.85, 0])}}>
						{tagline.slice(0, tagChars)}
						<span style={{color: BRAND.red, opacity: f % 8 < 4 ? 1 : 0}}>_</span>
					</div>
				</AbsoluteFill>
				<PowerLine w={lineW} h={f < 60 ? bip(f, [26, H], [3, 12]) : 3} o={lineO} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: '#fff', opacity: flash, mixBlendMode: 'screen'}} />
			{sound ? <Audio src={staticFile('glitchlab/branding/intro.wav')} /> : null}
		</AbsoluteFill>
	);
};
