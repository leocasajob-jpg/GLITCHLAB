import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {GlitchlabIntro, GlitchlabIntroDraft, GlitchlabOutro, INTRO_DRAFT_FRAMES, INTRO_FRAMES, LONGFORM_VIDEO, longFormDuration, OUTRO_FRAMES} from './glitchlab/branding';
import {LONGFORM_DEMO_BODY, LONGFORM_DEMO_HOOK, LongFormDemo} from './lab/LongFormDemo';
import {BODY_FRAMES as HR_BODY, HitAndRunDoc, HOOK_FRAMES as HR_HOOK} from './productions/hitandrun/HitAndRunDoc';
import {HitAndRunThumbnail, HitAndRunThumbnailAI} from './productions/hitandrun/Thumbnail';
import {HitAndRunShort, shortFrames} from './productions/hitandrun/shorts/HitAndRunShorts';
import {VIBE_FRAMES, VibeCodingDoc} from './productions/vibecoding/VibeCodingDoc';
import {VibeCodingShort, vibeShortFrames} from './productions/vibecoding/shorts/VibeCodingShorts';
import {Lab3D, LabAudio, LabChapter, LabEffects, LabRemocn, LabTransitions, RenderCheck} from './lab/Lab';

const HD = {fps: 30, width: 1920, height: 1080} as const;

export const RemotionRoot: React.FC = () => (
	<>
		{/* Productions go in their own <Folder> under src/productions/<slug>. */}
		<Folder name="GLITCHLAB">
			{/* Official intro: 60 fps, 180 frames. Long-form videos use <LongForm> with {...LONGFORM_VIDEO}. Never in Shorts. */}
			<Composition id="GlitchlabIntro" component={GlitchlabIntro} durationInFrames={INTRO_FRAMES} {...LONGFORM_VIDEO} />
			<Composition id="LongFormDemo" component={LongFormDemo} durationInFrames={longFormDuration(LONGFORM_DEMO_HOOK, LONGFORM_DEMO_BODY)} {...LONGFORM_VIDEO} />
			<Composition id="GlitchlabOutro" component={GlitchlabOutro} durationInFrames={OUTRO_FRAMES} {...HD} defaultProps={{sound: true, guides: false}} />
		</Folder>
		<Folder name="HitAndRun">
			<Composition id="HitAndRunDoc" component={HitAndRunDoc} durationInFrames={longFormDuration(HR_HOOK, HR_BODY)} {...LONGFORM_VIDEO} />
			<Still id="HitAndRunThumbnail" component={HitAndRunThumbnail} width={1920} height={1080} />
			<Still id="HitAndRunThumbnailAI" component={HitAndRunThumbnailAI} width={1920} height={1080} />
			<Composition id="HitAndRunShort1" component={HitAndRunShort} defaultProps={{id: 's1' as const}} durationInFrames={shortFrames('s1')} fps={60} width={1080} height={1920} />
			<Composition id="HitAndRunShort2" component={HitAndRunShort} defaultProps={{id: 's2' as const}} durationInFrames={shortFrames('s2')} fps={60} width={1080} height={1920} />
			<Composition id="HitAndRunShort3" component={HitAndRunShort} defaultProps={{id: 's3' as const}} durationInFrames={shortFrames('s3')} fps={60} width={1080} height={1920} />
		</Folder>
		<Folder name="VibeCoding">
			<Composition id="VibeCodingDoc" component={VibeCodingDoc} durationInFrames={VIBE_FRAMES} {...LONGFORM_VIDEO} />
			<Composition id="VibeCodingShort1" component={VibeCodingShort} defaultProps={{id: 'v1' as const}} durationInFrames={vibeShortFrames('v1')} fps={60} width={1080} height={1920} />
			<Composition id="VibeCodingShort2" component={VibeCodingShort} defaultProps={{id: 'v2' as const}} durationInFrames={vibeShortFrames('v2')} fps={60} width={1080} height={1920} />
			<Composition id="VibeCodingShort3" component={VibeCodingShort} defaultProps={{id: 'v3' as const}} durationInFrames={vibeShortFrames('v3')} fps={60} width={1080} height={1920} />
		</Folder>
		<Folder name="Lab">
			<Composition id="LabEffects" component={LabEffects} durationInFrames={120} {...HD} />
			<Composition id="LabChapter" component={LabChapter} durationInFrames={90} {...HD} />
			<Composition id="Lab3D" component={Lab3D} durationInFrames={120} {...HD} />
			<Composition id="LabTransitions" component={LabTransitions} durationInFrames={120} {...HD} />
			<Composition id="LabRemocn" component={LabRemocn} durationInFrames={200} {...HD} />
			<Composition id="LabAudio" component={LabAudio} durationInFrames={180} {...HD} />
			<Composition id="GlitchlabIntroDraft" component={GlitchlabIntroDraft} durationInFrames={INTRO_DRAFT_FRAMES} {...HD} defaultProps={{sound: true}} />
			<Composition id="RenderCheck" component={RenderCheck} durationInFrames={202} {...HD} />
		</Folder>
	</>
);
