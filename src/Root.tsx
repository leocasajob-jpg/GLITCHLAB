import React from 'react';
import {Composition, Folder} from 'remotion';
import {GlitchlabIntro, GlitchlabOutro, INTRO_FRAMES, OUTRO_FRAMES} from './glitchlab/branding';
import {IsaacFilm, TIMELINE} from './productions/isaac/Isaac';
import {IsaacThumbnail} from './productions/isaac/Thumbnail';
import {IsaacFilmV2} from './productions/isaac/v2/IsaacV2';
import {Lab3D, LabAudio, LabChapter, LabEffects, LabRemocn, LabTransitions, RenderCheck} from './lab/Lab';

const HD = {fps: 30, width: 1920, height: 1080} as const;

export const RemotionRoot: React.FC = () => (
	<>
		{/* Productions go in their own <Folder> under src/productions/<slug>. */}
		<Folder name="GLITCHLAB">
			<Composition id="GlitchlabIntro" component={GlitchlabIntro} durationInFrames={INTRO_FRAMES} {...HD} defaultProps={{sound: true}} />
			<Composition id="GlitchlabOutro" component={GlitchlabOutro} durationInFrames={OUTRO_FRAMES} {...HD} defaultProps={{sound: true, guides: false}} />
		</Folder>
		<Folder name="Isaac">
			<Composition id="IsaacDarkestSecrets" component={IsaacFilm} durationInFrames={TIMELINE.total} {...HD} defaultProps={{audio: true}} />
			<Composition id="IsaacDarkestSecretsV2" component={IsaacFilmV2} durationInFrames={TIMELINE.total} {...HD} defaultProps={{audio: true}} />
			<Composition id="IsaacThumbnail" component={IsaacThumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
		</Folder>
		<Folder name="Lab">
			<Composition id="LabEffects" component={LabEffects} durationInFrames={120} {...HD} />
			<Composition id="LabChapter" component={LabChapter} durationInFrames={90} {...HD} />
			<Composition id="Lab3D" component={Lab3D} durationInFrames={120} {...HD} />
			<Composition id="LabTransitions" component={LabTransitions} durationInFrames={120} {...HD} />
			<Composition id="LabRemocn" component={LabRemocn} durationInFrames={200} {...HD} />
			<Composition id="LabAudio" component={LabAudio} durationInFrames={180} {...HD} />
			<Composition id="RenderCheck" component={RenderCheck} durationInFrames={202} {...HD} />
		</Folder>
	</>
);
