import React from 'react';
import {Composition, Folder} from 'remotion';
import {GlitchlabIntro, GlitchlabOutro, INTRO_FRAMES, OUTRO_FRAMES} from './glitchlab/branding';
import {NemesisSheet} from './productions/nemesis/Sheet';
import {NemesisYouTube, YT_FRAMES} from './productions/nemesis/YouTube';
import {NemesisShort, SHORT_FRAMES} from './productions/nemesis/Short';
import {Lab3D, LabAudio, LabChapter, LabEffects, LabRemocn, LabTransitions, RenderCheck} from './lab/Lab';

const HD = {fps: 30, width: 1920, height: 1080} as const;

export const RemotionRoot: React.FC = () => (
	<>
		{/* Productions go in their own <Folder> under src/productions/<slug>. */}
		<Folder name="Nemesis">
			<Composition id="NemesisYouTube" component={NemesisYouTube} durationInFrames={YT_FRAMES} {...HD} />
			<Composition id="NemesisShort" component={NemesisShort} durationInFrames={SHORT_FRAMES} fps={30} width={1080} height={1920} />
			<Composition id="NemesisSheet" component={NemesisSheet} durationInFrames={120} {...HD} />
		</Folder>
		<Folder name="GLITCHLAB">
			<Composition id="GlitchlabIntro" component={GlitchlabIntro} durationInFrames={INTRO_FRAMES} {...HD} defaultProps={{sound: true}} />
			<Composition id="GlitchlabOutro" component={GlitchlabOutro} durationInFrames={OUTRO_FRAMES} {...HD} defaultProps={{sound: true, guides: false}} />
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
