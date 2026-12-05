import {Easing} from 'remotion';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import {theme} from '../../glitchlab';

const serif = loadSerif('italic', {weights: ['400'], subsets: ['latin']});
loadSerif('normal', {weights: ['400'], subsets: ['latin']});

/** Production look: cold archival steel with a single electric-blue light and warm skin/date highlights. */
export const look = {
	void: '#050609',
	deep: '#0A0D14',
	steel: '#C9CFD8',
	ink: theme.color.ink,
	dim: 'rgba(225,230,240,0.55)',
	light: '#8FB8FF', // key light / streak tint
	blue: '#2E6BFF',
	warm: '#FFC27A', // archival dates
	serif: serif.fontFamily,
	display: theme.font.display,
	sans: theme.font.sans,
	mono: theme.font.mono,
	ease: {
		...theme.ease,
		glide: Easing.bezier(0.33, 0, 0.15, 1),
		drift: Easing.bezier(0.45, 0.05, 0.55, 0.95),
	},
	/** 2.39 scope picture area inside 1080p. */
	scopeBar: Math.round((1080 - 1920 / 2.39) / 2),
} as const;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
