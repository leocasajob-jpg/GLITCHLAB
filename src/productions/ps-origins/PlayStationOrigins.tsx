import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries} from '@remotion/transitions';
import {Finish, transitions as T} from '../../glitchlab';
import {clamp, look} from './look';
import {CUTS, seqLength, TRANS, YEARS} from './timing';
import {ShotBetrayal, ShotController, ShotKutaragi, ShotLaunch, ShotPartnership, ShotSilicon, ShotTitle} from './shots';

/**
 * Continuity device: a running chronometer in the lower-left of the scope frame.
 * Each digit rolls independently when the year advances, the caption wipes over.
 */
const Chronometer: React.FC = () => {
	const frame = useCurrentFrame();
	const idx = YEARS.reduce((acc, y, i) => (frame >= y.at ? i : acc), 0);
	const cur = YEARS[idx];
	const prev = YEARS[Math.max(0, idx - 1)];
	const p = idx === 0 ? 1 : interpolate(frame, [cur.at, cur.at + 18], [0, 1], {...clamp, easing: look.ease.snap});
	const show = interpolate(frame, [18, 34, CUTS.title - 20, CUTS.title], [0, 1, 1, 0], clamp);
	const a = String(prev.year);
	const b = String(cur.year);
	const labelP = idx === 0 ? interpolate(frame, [24, 44], [0, 1], clamp) : interpolate(frame, [cur.at + 6, cur.at + 24], [0, 1], clamp);
	return (
		<div style={{position: 'absolute', left: 150, bottom: look.scopeBar + 28, display: 'flex', alignItems: 'center', gap: 20, opacity: show}}>
			<div style={{display: 'flex', fontFamily: look.mono, fontSize: 30, fontWeight: 700, color: look.ink, letterSpacing: '0.08em'}}>
				{b.split('').map((d, i) => {
					const changes = a[i] !== d;
					const local = changes ? p : 1;
					return (
						<div key={i} style={{height: 36, overflow: 'hidden', position: 'relative', width: '0.68em'}}>
							<div style={{transform: `translateY(${-local * 36}px)`}}>
								<div style={{height: 36}}>{changes ? a[i] : d}</div>
								<div style={{height: 36, color: changes && local < 1 ? look.light : undefined}}>{d}</div>
							</div>
						</div>
					);
				})}
			</div>
			<div style={{width: 40, height: 1.5, background: look.light, opacity: 0.8}} />
			<div style={{fontFamily: look.mono, fontSize: 16, letterSpacing: '0.32em', color: look.dim, clipPath: `inset(0 ${(1 - labelP) * 100}% 0 0)`, whiteSpace: 'nowrap'}}>
				{cur.label}
			</div>
		</div>
	);
};

const t = (n: number) => T.linearTiming({durationInFrames: n});

export const PlayStationOrigins: React.FC = () => (
	<AbsoluteFill style={{background: look.void}}>
		<Finish grain={0.075} vignette={0.5} letterbox={2.39} grade="contrast(1.06) saturate(0.96)">
			<TransitionSeries>
				<TransitionSeries.Sequence durationInFrames={seqLength('partnership')} name="1 · Partnership">
					<ShotPartnership />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={T.zoomBlur({blur: 18})} timing={t(TRANS.betrayal)} />
				<TransitionSeries.Sequence durationInFrames={seqLength('betrayal')} name="2 · Betrayal">
					<ShotBetrayal />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition
					presentation={T.lightLeak({colors: ['#3A6BFF', '#8FB8FF', '#CFE0FF', '#F4F8FF'], origin: 'right', intensity: 0.8})}
					timing={t(TRANS.kutaragi)}
				/>
				<TransitionSeries.Sequence durationInFrames={seqLength('kutaragi')} name="3 · Kutaragi">
					<ShotKutaragi />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={T.whipPan({direction: 'up', blur: 30})} timing={t(TRANS.silicon)} />
				<TransitionSeries.Sequence durationInFrames={seqLength('silicon')} name="4 · Silicon">
					<ShotSilicon />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={T.whipPan({direction: 'left', blur: 30})} timing={t(TRANS.controller)} />
				<TransitionSeries.Sequence durationInFrames={seqLength('controller')} name="5 · Controller">
					<ShotController />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition presentation={T.fade()} timing={t(TRANS.launch)} />
				<TransitionSeries.Sequence durationInFrames={seqLength('launch')} name="6 · Launch">
					<ShotLaunch />
				</TransitionSeries.Sequence>
				<TransitionSeries.Transition
					presentation={T.lightLeak({colors: ['#8FB8FF', '#CFE0FF', '#FFFFFF', '#FFFFFF'], origin: 'left', intensity: 0.9})}
					timing={t(TRANS.title)}
				/>
				<TransitionSeries.Sequence durationInFrames={seqLength('title')} name="7 · Title">
					<ShotTitle />
				</TransitionSeries.Sequence>
			</TransitionSeries>
			<Chronometer />
		</Finish>
		<Audio src={staticFile('productions/ps-origins/score.wav')} />
	</AbsoluteFill>
);
