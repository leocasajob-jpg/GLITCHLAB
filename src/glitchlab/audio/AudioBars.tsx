import React from 'react';
import {useAudioSpectrum} from './useAudioSync';
import {theme} from '../theme';

/** Simple spectrum bars bound to an audio file (podcast / VO / score visualiser). */
export const AudioBars: React.FC<{src: string; bars?: number; height?: number; color?: string}> = ({
	src,
	bars = 48,
	height = 220,
	color = theme.color.cyan,
}) => {
	const spec = useAudioSpectrum(src, Math.max(32, 2 ** Math.ceil(Math.log2(bars))));
	return (
		<div style={{display: 'flex', alignItems: 'flex-end', gap: 6, height}}>
			{Array.from({length: bars}, (_, i) => (
				<div key={i} style={{width: 10, height: `${Math.min(1, (spec?.[i] ?? 0) * 4) * 100}%`, background: color, borderRadius: 2}} />
			))}
		</div>
	);
};
