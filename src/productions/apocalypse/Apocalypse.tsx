/**
 * GLITCHLAB · When Players Become the Apocalypse (EN). 1920×1080 · 30 fps.
 * Scene bounds come from timeline.json (built from the real narration by audio-src/build_timeline.py).
 */
import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {FilmGrain, Vignette} from '../../glitchlab';
import {Bug, SEGS, SegProvider} from './kit';
import {H01, H02, H03} from './scenes/Hook';
import {U01, U02, U03, U04, U05, U06, U07, U08} from './scenes/Ultima';
import {W01, W02, W03, W04, W05, W06, W07, W08} from './scenes/Warcraft';
import {E01, E02, E03, E04, E05, E06, E07, E08} from './scenes/Eve';
import {F01, F02} from './scenes/Finale';
import {GameplayLayer} from './gameplay';

export {TOTAL as APOCALYPSE_FRAMES} from './kit';

const SCENES: Record<string, React.FC> = {
	H01, H02, H03,
	U01, U02, U03, U04, U05, U06, U07, U08,
	W01, W02, W03, W04, W05, W06, W07, W08,
	E01, E02, E03, E04, E05, E06, E07, E08,
	F01, F02,
};
// The channel mark is off in the hook and the finale.
const NO_BUG = new Set(['H01', 'H02', 'H03', 'F01', 'F02']);

export const Apocalypse: React.FC<{audio: boolean}> = ({audio}) => (
	<AbsoluteFill style={{background: '#0C0908'}}>
		{SEGS.map((s) => {
			const Scene = SCENES[s.id];
			return (
				<Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id} layout="absolute-fill">
					<SegProvider seg={s}>
						<Scene />
						<GameplayLayer />
						{NO_BUG.has(s.id) ? null : <Bug />}
					</SegProvider>
				</Sequence>
			);
		})}
		<Vignette strength={0.35} />
		<FilmGrain opacity={0.05} />
		{audio ? <Audio src={staticFile('productions/apocalypse/audio/master.m4a')} /> : null}
	</AbsoluteFill>
);
