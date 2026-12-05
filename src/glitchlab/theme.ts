import {Easing} from 'remotion';
import {loadFont as loadDisplay} from '@remotion/google-fonts/Anton';
import {loadFont as loadSans} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

const display = loadDisplay('normal', {weights: ['400'], subsets: ['latin']});
const sans = loadSans('normal', {weights: ['400', '500', '700'], subsets: ['latin']});
const mono = loadMono('normal', {weights: ['400', '700'], subsets: ['latin']});

/** GLITCHLAB brand tokens. Change here, everything downstream follows. */
export const theme = {
	color: {
		ink: '#F2F2F0',
		inkDim: 'rgba(242,242,240,0.62)',
		void: '#07070A',
		panel: '#111118',
		signal: '#FF2A5A', // primary accent (glitch red)
		cyan: '#00E0FF', // secondary accent (RGB split partner)
		acid: '#C6FF3A', // highlight / data
		amber: '#FFB000', // archival / warning
	},
	font: {
		display: display.fontFamily,
		sans: sans.fontFamily,
		mono: mono.fontFamily,
	},
	ease: {
		out: Easing.bezier(0.16, 1, 0.3, 1),
		inOut: Easing.bezier(0.65, 0, 0.35, 1),
		snap: Easing.bezier(0.85, 0, 0.15, 1),
	},
	safe: {x: 0.06, y: 0.08}, // title-safe margins as fraction of frame
} as const;

export type GlitchlabTheme = typeof theme;
