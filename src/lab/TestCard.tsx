import React from 'react';
import {AbsoluteFill} from 'remotion';
import {theme} from '../glitchlab';

/** Neutral stand-in plate used by the library previews (replace with real footage in productions). */
export const TestCard: React.FC<{label: string; hue?: number}> = ({label, hue = 330}) => (
	<AbsoluteFill
		style={{
			background: `radial-gradient(circle at 30% 30%, hsl(${hue} 80% 45%), ${theme.color.void} 70%)`,
			justifyContent: 'center',
			alignItems: 'center',
		}}
	>
		<div style={{fontFamily: theme.font.display, fontSize: 200, color: theme.color.ink, textTransform: 'uppercase'}}>{label}</div>
	</AbsoluteFill>
);
