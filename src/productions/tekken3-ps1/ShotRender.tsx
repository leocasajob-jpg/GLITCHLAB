import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction} from 'remotion';
import {ShotDuration} from './shot';
import {ShotView, TL} from './Tekken3Doc';

type Props = {beat: string; idx: number};

const find = ({beat, idx}: Props) => {
	const b = TL.beats.find((x) => x.id === beat);
	const s = b?.shots[idx];
	if (!b || !s) throw new Error(`T3-Shot: no shot ${beat}#${idx}`);
	return {b, s};
};

/** Renders one shot of the edit exactly as the doc does, before the shared Finish pass (grain, vignette). */
export const T3Shot: React.FC<Props> = (props) => {
	const {b, s} = find(props);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<ShotDuration.Provider value={s.dur}>
				<ShotView s={s} beat={b} />
			</ShotDuration.Provider>
		</AbsoluteFill>
	);
};

export const t3ShotMetadata: CalculateMetadataFunction<Props> = ({props}) => ({durationInFrames: find(props).s.dur});
