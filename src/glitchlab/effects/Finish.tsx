import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FilmGrain} from './FilmGrain';
import {Letterbox, Scanlines, Vignette} from './Overlays';

export type FinishProps = {
	grain?: number;
	vignette?: number;
	scanlines?: number;
	letterbox?: number | false;
	grade?: string;
	children: React.ReactNode;
};

/** Wrap a whole scene for a consistent GLITCHLAB finish. */
export const Finish: React.FC<FinishProps> = ({
	grain = 0.1,
	vignette = 0.6,
	scanlines = 0,
	letterbox = false,
	grade = 'contrast(1.06) saturate(1.05)',
	children,
}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{filter: grade}}>{children}</AbsoluteFill>
		{scanlines > 0 ? <Scanlines opacity={scanlines} /> : null}
		{vignette > 0 ? <Vignette strength={vignette} /> : null}
		{grain > 0 ? <FilmGrain opacity={grain} /> : null}
		{letterbox !== false ? <Letterbox ratio={letterbox} /> : null}
	</AbsoluteFill>
);
