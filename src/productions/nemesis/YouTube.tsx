/**
 * "I Killed the Hero by Accident" (YouTube, 1920x1080, 30 fps, 2:05).
 * Seven scenes in sequence; every scene owns its picture, dialogue and effects. Music lives here, on the
 * global timeline, and is gone well before the final line.
 */
import React from 'react';
import {AbsoluteFill, Sequence, Series, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {Finish} from '../../glitchlab';
import {C} from './kit';
import {Watermark} from './scenes/common';
import {S1Prova, S1_FRAMES} from './scenes/S1Prova';
import {S2Giorno, S2_FRAMES} from './scenes/S2Giorno';
import {S3Promozione, S3_FRAMES} from './scenes/S3Promozione';
import {S4Capitano, S4_FRAMES} from './scenes/S4Capitano';
import {S5Minaccia, S5_FRAMES} from './scenes/S5Minaccia';
import {S6Rivincita, S6_FRAMES} from './scenes/S6Rivincita';
import {S7Terzo, S7_FRAMES} from './scenes/S7Terzo';

export const YT_SCENES = [
	{C: S1Prova, d: S1_FRAMES, name: 'La prova'},
	{C: S2Giorno, d: S2_FRAMES, name: 'Il giorno prima'},
	{C: S3Promozione, d: S3_FRAMES, name: 'La promozione'},
	{C: S4Capitano, d: S4_FRAMES, name: 'Il primo giorno da capitano'},
	{C: S5Minaccia, d: S5_FRAMES, name: 'Una minaccia da capitano'},
	{C: S6Rivincita, d: S6_FRAMES, name: 'La rivincita'},
	{C: S7Terzo, d: S7_FRAMES, name: 'Il terzo incontro'},
];
export const YT_FRAMES = YT_SCENES.reduce((a, s) => a + s.d, 0);

const ramp = (f: number, pts: [number, number][]) => {
	if (f <= pts[0][0]) return pts[0][1];
	for (let i = 1; i < pts.length; i++) {
		if (f <= pts[i][0]) {
			const [a, va] = pts[i - 1];
			const [b, vb] = pts[i];
			return va + ((vb - va) * (f - a)) / (b - a);
		}
	}
	return pts[pts.length - 1][1];
};

/** Music cues (global frames). */
const Music: React.FC = () => (
	<>
		<Sequence from={250} durationInFrames={242} name="MUSIC kitchen (flashback, cut on the clang)" layout="none">
			<Audio src={staticFile('nemesis/music/kitchen_theme.wav')} volume={(f) => ramp(f, [[0, 0], [30, 0.22]])} />
		</Sequence>
		<Sequence from={1286} durationInFrames={634} name="MUSIC captain march" layout="none">
			<Audio src={staticFile('nemesis/music/captain_march.wav')} loop volume={(f) => ramp(f, [[0, 0.3], [360, 0.3], [372, 0.09], [600, 0.09], [630, 0]])} />
		</Sequence>
		<Sequence from={1920} durationInFrames={380} name="MUSIC sneaky (mirror)" layout="none">
			<Audio src={staticFile('nemesis/music/sneaky.wav')} loop volume={(f) => ramp(f, [[0, 0], [20, 0.2], [300, 0.2], [380, 0]])} />
		</Sequence>
		<Sequence from={2580} durationInFrames={304} name="MUSIC kitchen (rematch, cut on the shove)" layout="none">
			<Audio src={staticFile('nemesis/music/kitchen_theme.wav')} volume={(f) => ramp(f, [[0, 0], [20, 0.18]])} />
		</Sequence>
		<Sequence from={3240} durationInFrames={180} name="MUSIC kitchen (epilogue, out before the dark)" layout="none">
			<Audio src={staticFile('nemesis/music/kitchen_theme.wav')} volume={(f) => ramp(f, [[0, 0.2], [26, 0.1], [140, 0.1], [178, 0]])} />
		</Sequence>
	</>
);

export const NemesisYouTube: React.FC = () => (
	<AbsoluteFill style={{background: C.paper}}>
		<Finish grain={0.05} vignette={0.35}>
			<Series>
				{YT_SCENES.map((s) => (
					<Series.Sequence key={s.name} durationInFrames={s.d} name={s.name}>
						<s.C />
					</Series.Sequence>
				))}
			</Series>
		</Finish>
		<Watermark />
		<Music />
	</AbsoluteFill>
);
