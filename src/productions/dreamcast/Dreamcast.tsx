import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries} from '@remotion/transitions';
import {Finish, theme, transitions as T} from '../../glitchlab';
import {ez} from './parts';
import {Fall} from './scenes/Fall';
import {Hook} from './scenes/Hook';
import {Online} from './scenes/Online';
import {Outro} from './scenes/Outro';
import {Power} from './scenes/Power';
import {Vmu} from './scenes/Vmu';
import {BOUNDS, DURATION, sceneLength, TRANS} from './timing';

/**
 * GLITCHLAB · "Why the Sega Dreamcast Was Ahead of Its Time" (60 s, 1920×1080, 30 fps).
 * Audio: public/productions/dreamcast/audio/master.wav (stems + build script alongside, see audio-src/).
 */
export const Dreamcast: React.FC = () => {
	const t = (k: number) => T.linearTiming({durationInFrames: TRANS[k]});
	return (
		<AbsoluteFill style={{background: theme.color.void}}>
			<Finish grain={0.07} vignette={0.5} scanlines={0.05} grade="contrast(1.05) saturate(1.06)">
				<TransitionSeries>
					<TransitionSeries.Sequence durationInFrames={sceneLength(0)}>
						<Hook />
					</TransitionSeries.Sequence>
					<TransitionSeries.Transition presentation={T.glitchCut()} timing={t(1)} />
					<TransitionSeries.Sequence durationInFrames={sceneLength(1)}>
						<Online />
					</TransitionSeries.Sequence>
					<TransitionSeries.Transition presentation={T.whipPan()} timing={t(2)} />
					<TransitionSeries.Sequence durationInFrames={sceneLength(2)}>
						<Vmu />
					</TransitionSeries.Sequence>
					<TransitionSeries.Transition presentation={T.zoomBlur()} timing={t(3)} />
					<TransitionSeries.Sequence durationInFrames={sceneLength(3)}>
						<Power />
					</TransitionSeries.Sequence>
					{/* fade, not a shader transition: canvas transitions premount over the 3D city shot */}
					<TransitionSeries.Transition presentation={T.fade()} timing={t(4)} />
					<TransitionSeries.Sequence durationInFrames={sceneLength(4)}>
						<Fall />
					</TransitionSeries.Sequence>
					<TransitionSeries.Transition presentation={T.lightLeak()} timing={t(5)} />
					<TransitionSeries.Sequence durationInFrames={sceneLength(5)}>
						<Outro />
					</TransitionSeries.Sequence>
				</TransitionSeries>
			</Finish>
			<Brand />
			<Audio src={staticFile('productions/dreamcast/audio/master.wav')} />
		</AbsoluteFill>
	);
};

/** Persistent GLITCHLAB bug + chapter progress rail. */
const Brand: React.FC = () => {
	const f = useCurrentFrame();
	const vis = ez(f, [20, 40], [0, 1]) * ez(f, [1726, 1734], [1, 0]);
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: vis}}>
			<div style={{position: 'absolute', right: 90, top: 70, display: 'flex', alignItems: 'center', gap: 12, fontFamily: theme.font.mono, fontWeight: 700, fontSize: 22, letterSpacing: '0.3em', color: theme.color.ink, mixBlendMode: 'difference'}}>
				<div style={{width: 12, height: 12, background: theme.color.signal, opacity: Math.floor(f / 15) % 2 ? 1 : 0.35}} />
				GLITCHLAB
			</div>
			<div style={{position: 'absolute', left: 110, right: 110, bottom: 52, display: 'flex', gap: 10}}>
				{BOUNDS.slice(0, -1).map((b, i) => {
					const end = BOUNDS[i + 1];
					return (
						<div key={b} style={{flex: end - b, height: 3, background: 'rgba(255,255,255,.18)'}}>
							<div style={{height: '100%', width: `${ez(f, [b, end], [0, 100], (x) => x)}%`, background: theme.color.signal}} />
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

export const DREAMCAST_DURATION = DURATION;
