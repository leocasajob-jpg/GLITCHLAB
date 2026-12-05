import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {TransitionSeries} from '@remotion/transitions';
import {
	AudioBars,
	beatPulse,
	bpmToFrames,
	CameraShake,
	ChapterCard,
	ChromaticAberration,
	DataCallout,
	Finish,
	HeroObject,
	LowerThird,
	MaskReveal,
	remocn,
	RetroGrid,
	theme,
	ThreeStage,
	transitions as T,
} from '../glitchlab';
import {TestCard} from './TestCard';

/** Library preview: finishing stack, masks, shake, lower third, data callout. */
export const LabEffects: React.FC = () => (
	<Finish grain={0.12} vignette={0.6} scanlines={0.12} letterbox={2.39}>
		<CameraShake intensity={4} impactAt={30}>
			<ChromaticAberration amount={3} jitter={1}>
				<TestCard label="Effects" hue={200} />
			</ChromaticAberration>
		</CameraShake>
		<MaskReveal shape="diagonal" start={20} duration={24}>
			<AbsoluteFill style={{background: theme.color.void, justifyContent: 'center', paddingLeft: '9%'}}>
				<DataCallout value={2400000} label="Copies sold, first week" />
			</AbsoluteFill>
		</MaskReveal>
		<Sequence from={45} durationInFrames={70} layout="none">
			<LowerThird name="Lead Designer" role="Interview · 2004" />
		</Sequence>
	</Finish>
);

export const LabChapter: React.FC = () => <ChapterCard index={1} title="The Lost Build" subtitle="How a leaked alpha changed everything" />;

/** Library preview: Three.js stage. */
export const Lab3D: React.FC = () => (
	<Finish grain={0.08} vignette={0.5}>
		<ThreeStage>
			<RetroGrid />
			<HeroObject shape="torusKnot" />
		</ThreeStage>
	</Finish>
);

/** Library preview: GLITCHLAB transition palette (vendored Remocn + official). */
export const LabTransitions: React.FC = () => {
	const t = T.linearTiming({durationInFrames: 20});
	return (
		<TransitionSeries>
			<TransitionSeries.Sequence durationInFrames={40}><TestCard label="A" hue={330} /></TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={T.glitchCut()} timing={t} />
			<TransitionSeries.Sequence durationInFrames={40}><TestCard label="B" hue={190} /></TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={T.whipPan()} timing={t} />
			<TransitionSeries.Sequence durationInFrames={40}><TestCard label="C" hue={80} /></TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={T.lightLeak()} timing={t} />
			<TransitionSeries.Sequence durationInFrames={40}><TestCard label="D" hue={40} /></TransitionSeries.Sequence>
			<TransitionSeries.Transition presentation={T.zoomBlur()} timing={t} />
			<TransitionSeries.Sequence durationInFrames={40}><TestCard label="E" hue={270} /></TransitionSeries.Sequence>
		</TransitionSeries>
	);
};

/** Library preview: vendored Remocn gaming / glitch components. */
export const LabRemocn: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void}}>
		<Sequence durationInFrames={90}>
			<remocn.CrtScreen>
				{/* RGBGlitchText is a light-theme design (own #fafafa plate + multiply blend). Re-theme a copy for dark scenes. */}
				<AbsoluteFill>
					<remocn.RGBGlitchText text="GLITCHLAB" fontSize={200} glitchAt={20} />
				</AbsoluteFill>
			</remocn.CrtScreen>
		</Sequence>
		<Sequence from={90}>
			<remocn.BossBar boss="THE ARCHIVIST" />
		</Sequence>
	</AbsoluteFill>
);

/** Library preview: audio-synced motion (spectrum + beat pulse from BPM grid). */
export const LabAudio: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pulse = beatPulse(frame, bpmToFrames(120, fps), 8);
	const src = staticFile('lab/beat-test.wav');
	return (
		<AbsoluteFill style={{background: theme.color.void, justifyContent: 'center', alignItems: 'center', gap: 40}}>
			<Html5Audio src={src} />
			<div style={{width: 160, height: 160, borderRadius: '50%', background: theme.color.signal, transform: `scale(${1 + pulse * 0.5})`}} />
			<AudioBars src={src} />
		</AbsoluteFill>
	);
};

/** Short end-to-end render check: 3D + effects + vendored shader filter + transitions + audio. */
export const RenderCheck: React.FC = () => (
	<TransitionSeries>
		<TransitionSeries.Sequence durationInFrames={60}><Lab3D /></TransitionSeries.Sequence>
		<TransitionSeries.Transition presentation={T.glitchCut()} timing={T.linearTiming({durationInFrames: 14})} />
		<TransitionSeries.Sequence durationInFrames={60}><LabEffects /></TransitionSeries.Sequence>
		<TransitionSeries.Transition presentation={T.whipPan()} timing={T.linearTiming({durationInFrames: 14})} />
		<TransitionSeries.Sequence durationInFrames={60}><LabRemocn /></TransitionSeries.Sequence>
		<TransitionSeries.Transition presentation={T.fade()} timing={T.linearTiming({durationInFrames: 10})} />
		<TransitionSeries.Sequence durationInFrames={60}><LabAudio /></TransitionSeries.Sequence>
	</TransitionSeries>
);
