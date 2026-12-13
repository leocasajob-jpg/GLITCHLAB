import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {LogoFinalBlock, LogoFinalBold, LogoFinalLigature, LogoGGeometry, LogoGLLiquid, LogoGLNegative, LogoWordmark, LogoGlitch, LogoMinimal, LogoPremium, AVATAR_SIZE, AvatarCrt, AvatarFlask, AvatarMonogram, AvatarRedG, AvatarStack, GlitchlabIntro, GlitchlabOutro, INTRO_FRAMES, OUTRO_FRAMES} from './glitchlab/branding';
import {Lab3D, LabAudio, LabChapter, LabEffects, LabRemocn, LabTransitions, RenderCheck} from './lab/Lab';

const HD = {fps: 30, width: 1920, height: 1080} as const;

export const RemotionRoot: React.FC = () => (
	<>
		{/* Productions go in their own <Folder> under src/productions/<slug>. */}
		<Folder name="GLITCHLAB">
			<Composition id="GlitchlabIntro" component={GlitchlabIntro} durationInFrames={INTRO_FRAMES} {...HD} defaultProps={{sound: true}} />
			<Composition id="GlitchlabOutro" component={GlitchlabOutro} durationInFrames={OUTRO_FRAMES} {...HD} defaultProps={{sound: true, guides: false}} />
			<Folder name="LogoFinal">
				<Still id="LogoFinalBlock" component={LogoFinalBlock} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoFinalBold" component={LogoFinalBold} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoFinalLigature" component={LogoFinalLigature} width={AVATAR_SIZE} height={AVATAR_SIZE} />
			</Folder>
			<Folder name="Logo">
				<Still id="LogoMinimal" component={LogoMinimal} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoGlitch" component={LogoGlitch} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoPremium" component={LogoPremium} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoGLLiquid" component={LogoGLLiquid} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoGLNegative" component={LogoGLNegative} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoGGeometry" component={LogoGGeometry} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="LogoWordmark" component={LogoWordmark} width={AVATAR_SIZE} height={AVATAR_SIZE} />
			</Folder>
			<Folder name="Avatar">
				<Still id="AvatarMonogram" component={AvatarMonogram} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="AvatarRedG" component={AvatarRedG} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="AvatarFlask" component={AvatarFlask} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="AvatarCrt" component={AvatarCrt} width={AVATAR_SIZE} height={AVATAR_SIZE} />
				<Still id="AvatarStack" component={AvatarStack} width={AVATAR_SIZE} height={AVATAR_SIZE} />
			</Folder>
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
