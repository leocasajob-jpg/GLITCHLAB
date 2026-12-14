import React from 'react';
import {AbsoluteFill} from 'remotion';
import {theme} from '../glitchlab/theme';
import {BRAND, LongForm} from '../glitchlab/branding';

export const LONGFORM_DEMO_HOOK = 300;
export const LONGFORM_DEMO_BODY = 240;

const Panel: React.FC<{label: string; note: string; color: string}> = ({label, note, color}) => (
	<AbsoluteFill style={{background: color, justifyContent: 'center', alignItems: 'center', gap: 24}}>
		<div style={{fontFamily: theme.font.display, fontSize: 140, color: BRAND.ink}}>{label}</div>
		<div style={{fontFamily: theme.font.mono, fontSize: 30, letterSpacing: 6, color: BRAND.ink}}>{note}</div>
	</AbsoluteFill>
);

/** Structure check for long-form videos: 5 s hook → official intro → body, music ducked under the intro. */
export const LongFormDemo: React.FC = () => (
	<LongForm
		hookFrames={LONGFORM_DEMO_HOOK}
		hook={<Panel label="HOOK" note="5–10 S · NARRATION STOPS AT THE CUT" color="#3a0a1e" />}
		music={{src: 'glitchlab/branding/outro.wav', volume: 0.6}}
	>
		<Panel label="BODY" note="NARRATION RESUMES ON THE FIRST FRAME" color="#06303a" />
	</LongForm>
);
