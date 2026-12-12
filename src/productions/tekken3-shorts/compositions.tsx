import React from 'react';
import {Composition, Folder} from 'remotion';
import {SHORTS, VShort} from './Short';

// Vertical Shorts (YouTube Shorts / TikTok / Reels): 1080x1920, 60 fps.
const V60 = {fps: 60, width: 1080, height: 1920} as const;

export const Tekken3ShortsCompositions: React.FC = () => (
	<Folder name="Tekken3-Shorts">
		{Object.keys(SHORTS).map((sid, i) => (
			<Composition key={sid} id={`T3-Short${i + 1}`} component={VShort} durationInFrames={SHORTS[sid].total} {...V60} defaultProps={{sid}} />
		))}
	</Folder>
);
