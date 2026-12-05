/**
 * GLITCHLAB · The Darkest Secrets of The Binding of Isaac — second-pass edit (V2).
 * Same narration, timeline and duration as V1 (../Isaac.tsx, left untouched).
 * V2 swaps the weakest V1 scenes for new 3D sequences (./scenes.tsx), lands each chapter out of a
 * trapdoor dive, and uses its own mix (master_v2.m4a: V1 stems + V2 sound-design layer).
 *
 * Gameplay slot: footage.json maps a segment id to a clip in public/ that the owner has the right to use:
 *   {"c3d": {"src": "productions/isaac/footage/red-key.mp4", "trimBefore": 0, "source": "own capture", "license": "...", "mode": "inset"}}
 * mode "full" (default) replaces the scene; "inset" keeps the scene and frames the clip over it. See ../GAMEPLAY_SHOTLIST.md.
 * A mapped segment shows that clip (muted, labelled GAMEPLAY with its source) instead of the reconstruction.
 */
import React from 'react';
import {AbsoluteFill, Freeze, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {Finish} from '../../../glitchlab';
import {Bug, F, ip, P, SceneProps} from '../kit';
import {SCENES} from '../scenes';
import {TIMELINE, XF} from '../Isaac';
import {ChapterV2, S2_c0c, S2_c1b, S2_c3a, S2_c3d, S2_c4c, S2_c4d, S2_c7e} from './scenes';
import {S2_c1f, S2_c2c, S2_c5c, S2_c5e, S2_c6e} from './projector';
import footage from './footage.json';

type Clip = {src: string; trimBefore?: number; source: string; license?: string; mode?: 'full' | 'inset'};
const FOOTAGE = footage as Record<string, Clip>;

export const SCENES_V2: Record<string, React.FC<SceneProps>> = {
	...SCENES,
	h1: ChapterV2, h2: ChapterV2, h3: ChapterV2, h4: ChapterV2, h5: ChapterV2, h6: ChapterV2, h7: ChapterV2,
	c0c: S2_c0c,
	c1b: S2_c1b,
	c3a: S2_c3a,
	c3d: S2_c3d,
	c4c: S2_c4c,
	c4d: S2_c4d,
	c7e: S2_c7e,
	c1f: S2_c1f,
	c2c: S2_c2c,
	c5c: S2_c5c,
	c5e: S2_c5e,
	c6e: S2_c6e,
};

/** 'full' replaces the scene; 'inset' keeps the cinematic scene and shows the clip in a lit monitor frame over it. */
const Gameplay: React.FC<{clip: Clip; children: React.ReactNode}> = ({clip, children}) =>
	clip.mode === 'inset' ? (
		<AbsoluteFill>
			{children}
			<AbsoluteFill style={{background: 'rgba(0,0,0,0.45)'}} />
			<div style={{position: 'absolute', left: 400, top: 170, width: 1120, height: 630, boxShadow: '0 30px 120px rgba(0,0,0,0.9), 0 0 0 2px rgba(233,222,198,0.35)', overflow: 'hidden'}}>
				<Video src={staticFile(clip.src)} trimBefore={clip.trimBefore} muted objectFit="cover" style={{width: '100%', height: '100%'}} />
			</div>
			<div style={{position: 'absolute', left: 400, top: 822, fontFamily: F.mono, fontSize: 17, letterSpacing: 4, color: P.bone, opacity: 0.85}}>GAMEPLAY — {clip.source}</div>
		</AbsoluteFill>
	) : (
	<AbsoluteFill style={{background: '#000'}}>
		<Video src={staticFile(clip.src)} trimBefore={clip.trimBefore} muted objectFit="cover" style={{width: '100%', height: '100%'}} />
		<div style={{position: 'absolute', left: 120, top: 960, fontFamily: F.mono, fontSize: 17, letterSpacing: 4, color: P.bone, opacity: 0.8}}>GAMEPLAY — {clip.source}</div>
		<Bug />
	</AbsoluteFill>
	);

/** Crossfade in, holding the first frame (sync-safe). After a chapter dive the scene "lands": a short settle from scale + blur. */
const In: React.FC<{children: React.ReactNode; xf: number; land: boolean}> = ({children, xf, land}) => {
	const f = useCurrentFrame();
	const s = land ? ip(f, [0, 36], [1.08, 1]) : 1;
	const b = land ? ip(f, [0, 24], [6, 0]) : 0;
	return (
		<AbsoluteFill style={{opacity: xf ? ip(f, [0, xf], [0, 1]) : 1, scale: String(s), filter: b > 0.05 ? `blur(${b}px)` : undefined}}>
			<Freeze frame={xf} active={f < xf}>
				<Sequence from={xf} layout="none">
					{children}
				</Sequence>
			</Freeze>
		</AbsoluteFill>
	);
};

export const IsaacFilmV2: React.FC<{audio?: boolean}> = ({audio = true}) => (
	<AbsoluteFill style={{background: P.void}}>
		<Finish grain={0.08} vignette={0.5} grade="contrast(1.06) saturate(0.95)">
			{TIMELINE.segs.map((seg, i) => {
				const Scene = SCENES_V2[seg.id] ?? SCENES_V2.__fallback;
				const xf = i === 0 ? 0 : XF;
				const land = i > 0 && TIMELINE.segs[i - 1].id.startsWith('h');
				const clip = FOOTAGE[seg.id];
				return (
					<Sequence key={seg.id} name={seg.id} from={seg.from - xf} durationInFrames={seg.dur + xf} premountFor={30}>
						<In xf={xf} land={land}>
							{clip ? (
								<Gameplay clip={clip}>
									<Scene seg={seg} />
								</Gameplay>
							) : (
								<Scene seg={seg} />
							)}
						</In>
					</Sequence>
				);
			})}
		</Finish>
		{audio ? <Audio src={staticFile('productions/isaac/audio/master_v2.m4a')} /> : null}
	</AbsoluteFill>
);
