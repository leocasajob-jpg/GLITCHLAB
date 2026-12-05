/**
 * GLITCHLAB · The Darkest Secrets of The Binding of Isaac (≈10:30, 1920×1080, 30 fps).
 * Timing comes from timeline.json (generated from the narration by audio-src/build_timeline.py).
 * Each segment is a scene; scenes overlap by XF frames and cross-dissolve in.
 */
import React from 'react';
import {AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Finish} from '../../glitchlab';
import timeline from './timeline.json';
import {ip, P, Seg} from './kit';
import {SCENES} from './scenes';

export const TIMELINE = timeline as {fps: number; total: number; segs: Seg[]};
export const XF = 10;

/** Fades a scene in over xf frames, holding its first frame while it fades (keeps narration sync exact). */
const In: React.FC<{children: React.ReactNode; xf: number}> = ({children, xf}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{opacity: xf ? ip(f, [0, xf], [0, 1]) : 1}}>
			<Freeze frame={xf} active={f < xf}>
				<Sequence from={xf} layout="none">
					{children}
				</Sequence>
			</Freeze>
		</AbsoluteFill>
	);
};

/** Renders a frame range of the film (used for chunked renders as well as the full film). */
export const IsaacFilm: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: P.void}}>
		<Finish grain={0.09} vignette={0.6} grade="contrast(1.05) saturate(0.92)">
			{TIMELINE.segs.map((seg, i) => {
				const Scene = SCENES[seg.id] ?? SCENES.__fallback;
				const xf = i === 0 ? 0 : XF;
				return (
					<Sequence key={seg.id} name={seg.id} from={seg.from - xf} durationInFrames={seg.dur + xf} premountFor={30}>
						<In xf={xf}>
							<Scene seg={seg} />
						</In>
					</Sequence>
				);
			})}
		</Finish>
		{audio ? <Audio src={staticFile('productions/isaac/audio/master.m4a')} /> : null}
	</AbsoluteFill>
);
