import {theme} from '../../glitchlab';

/** Production palette: black, graphite, deep red, warm orange, electric-blue accents. */
export const P = {
	black: '#050506',
	graphite: '#17181C',
	graphite2: '#24262C',
	steel: '#3A3D45',
	bone: '#EEE9E0',
	dim: 'rgba(238,233,224,0.62)',
	red: '#D8261C',
	orange: '#FF7A1A',
	blue: '#2F8CFF',
	arcade: '#FF7A1A', // arcade tag colour
	ps1: '#2F8CFF', // PlayStation tag colour
	font: theme.font,
	ease: theme.ease,
} as const;
