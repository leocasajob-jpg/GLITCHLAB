import React from 'react';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionPresentation, TransitionSeries} from '@remotion/transitions';
import {Finish, transitions as T} from '../../glitchlab';
import {C, clamp, F} from './kit';
import {ColdOpen, Hardware, Launch, Title, VMU} from './ScenesA';
import {Fall, Legacy, Outro, PSO, Town} from './ScenesB';

export const DREAMCAST_DURATION = 1800; // 60 s @ 30 fps

/** Scene cut points (frames). Scenes start exactly on these; transitions play over the head of the next scene. */
const CUTS = [0, 210, 300, 465, 675, 825, 990, 1155, 1380, 1590, 1800];
const SCENES = [ColdOpen, Title, Launch, Hardware, VMU, PSO, Town, Fall, Legacy, Outro];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TRANS: {p: TransitionPresentation<any>; d: number}[] = [
	{p: T.glitchCut(), d: 12},
	{p: T.zoomBlur(), d: 14},
	{p: T.whipPan({direction: 'left'}), d: 12},
	{p: T.displacement(), d: 14},
	{p: T.irisWipe({color: '#02060B', centerX: 0.63}), d: 16},
	{p: T.lightLeak(), d: 18},
	{p: T.glitchCut({intensity: 1.4}), d: 12},
	{p: T.fade(), d: 10},
	{p: T.ditherDissolve(), d: 16},
];

/** Narration clips: [file, start second]. Generated offline with Kokoro-82M (see scripts/dreamcast). */
const VO: [string, number][] = [
	['vo00', 0.4],
	['vo01', 10.2],
	['vo02', 15.6],
	['vo03', 22.7],
	['vo04', 27.7],
	['vo05', 33.3],
	['vo06', 38.9],
	['vo07', 46.3],
	['vo08', 53.4],
];
const VO_LEN = [6.52, 5.28, 6.92, 4.64, 5.15, 4.91, 6.92, 5.61, 2.47];

const musicVolume = (f: number) => {
	let duck = 0;
	VO.forEach(([, s], i) => {
		const a = s * 30;
		const b = (s + VO_LEN[i]) * 30;
		duck = Math.max(duck, interpolate(f, [a - 8, a, b, b + 12], [0, 1, 1, 0], clamp));
	});
	return 0.42 - duck * 0.2;
};

const Bug: React.FC = () => {
	const f = useCurrentFrame();
	const o = interpolate(f, [300, 320, 1660, 1680], [0, 0.75, 0.75, 0], clamp);
	return (
		<div style={{position: 'absolute', right: 70, bottom: 56, fontFamily: F.display, fontSize: 34, letterSpacing: '0.08em', color: C.ink, opacity: o, textShadow: `2px 0 0 ${C.signal}, -2px 0 0 ${C.cyan}`}}>
			GLITCHLAB
		</div>
	);
};

export const Dreamcast: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Finish grain={0.08} vignette={0.55} scanlines={0.05}>
			<TransitionSeries>
				{SCENES.map((Scene, i) => {
					const len = CUTS[i + 1] - CUTS[i] + (TRANS[i]?.d ?? 0);
					return (
						<React.Fragment key={i}>
							<TransitionSeries.Sequence durationInFrames={len} name={Scene.name}>
								<Scene />
							</TransitionSeries.Sequence>
							{TRANS[i] ? <TransitionSeries.Transition presentation={TRANS[i].p} timing={T.linearTiming({durationInFrames: TRANS[i].d})} /> : null}
						</React.Fragment>
					);
				})}
			</TransitionSeries>
		</Finish>
		<Bug />
		<Audio src={staticFile('dreamcast/audio/music.mp3')} volume={musicVolume} />
		<Audio src={staticFile('dreamcast/audio/sfx.mp3')} volume={0.75} />
		{VO.map(([file, s]) => (
			<Sequence key={file} from={Math.round(s * 30)} name={`VO ${file}`} layout="none">
				<Audio src={staticFile(`dreamcast/audio/${file}.mp3`)} volume={1} />
			</Sequence>
		))}
	</AbsoluteFill>
);
