import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {KitBanner, KitLockup, KitProfile, KitSymbol, KitWatermark, LOCKUP_H, LOCKUP_S, LogoSting, STING_FRAMES, SymbolProbe, LogoFinalBlock, LogoFinalBold, LogoFinalLigature, LogoGGeometry, LogoGLLiquid, LogoGLNegative, LogoWordmark, LogoGlitch, LogoMinimal, LogoPremium, AVATAR_SIZE, AvatarCrt, AvatarFlask, AvatarMonogram, AvatarRedG, AvatarStack, GlitchlabIntro, GlitchlabOutro, INTRO_FRAMES, OUTRO_FRAMES} from './glitchlab/branding';
import {Lab3D, LabAudio, LabChapter, LabEffects, LabRemocn, LabTransitions, RenderCheck} from './lab/Lab';

const HD = {fps: 30, width: 1920, height: 1080} as const;
// Official brand kit: lockup canvases keep the lockup's aspect ratio (clear space included).
const LH = {width: 3000, height: Math.round((3000 * (LOCKUP_H.h + 240)) / (LOCKUP_H.w + 240))};
const LS = {width: 2000, height: Math.round((2000 * (LOCKUP_S.h + 220)) / (LOCKUP_S.w + 220))};

export const RemotionRoot: React.FC = () => (
	<>
		{/* Productions go in their own <Folder> under src/productions/<slug>. */}
		<Folder name="GLITCHLAB">
			<Folder name="BrandKit">
				<Composition id="LogoSting" component={LogoSting} durationInFrames={STING_FRAMES} {...HD} defaultProps={{sound: true, transparent: false}} />
				<Composition id="LogoStingAlpha" component={LogoSting} durationInFrames={STING_FRAMES} {...HD} defaultProps={{sound: true, transparent: true}} />
				<Still id="KitProfile" component={KitProfile} width={1024} height={1024} />
				<Still id="KitSymbolTransparent" component={KitSymbol} width={2048} height={2048} defaultProps={{bg: false}} />
				<Still id="KitSymbolBlack" component={KitSymbol} width={2048} height={2048} defaultProps={{bg: true}} />
				<Still id="KitLockupHorizontal" component={KitLockup} {...LH} defaultProps={{orientation: 'horizontal' as const, bg: false, width: LH.width}} />
				<Still id="KitLockupHorizontalBlack" component={KitLockup} {...LH} defaultProps={{orientation: 'horizontal' as const, bg: true, width: LH.width}} />
				<Still id="KitLockupStacked" component={KitLockup} {...LS} defaultProps={{orientation: 'stacked' as const, bg: false, width: LS.width}} />
				<Still id="KitLockupStackedBlack" component={KitLockup} {...LS} defaultProps={{orientation: 'stacked' as const, bg: true, width: LS.width}} />
				<Still id="KitWatermarkColor" component={KitWatermark} width={512} height={512} defaultProps={{mono: false}} />
				<Still id="KitWatermarkWhite" component={KitWatermark} width={512} height={512} defaultProps={{mono: true}} />
				<Still id="KitBanner" component={KitBanner} width={2560} height={1440} defaultProps={{guides: false}} />
				<Still id="KitBannerGuides" component={KitBanner} width={2560} height={1440} defaultProps={{guides: true}} />
			</Folder>
			<Composition id="GlitchlabIntro" component={GlitchlabIntro} durationInFrames={INTRO_FRAMES} {...HD} defaultProps={{sound: true}} />
			<Composition id="GlitchlabOutro" component={GlitchlabOutro} durationInFrames={OUTRO_FRAMES} {...HD} defaultProps={{sound: true, guides: false}} />
			<Folder name="LogoFinal">
				<Still id="SymbolProbe" component={SymbolProbe} width={800} height={800} />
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
