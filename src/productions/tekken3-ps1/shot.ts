import React, {useContext} from 'react';
import {useVideoConfig} from 'remotion';

/** Duration of the current shot. useVideoConfig() inside a <Sequence> reports the whole composition, so the edit provides it. */
export const ShotDuration = React.createContext<number | null>(null);
export const useShotDuration = (): number => {
	const ctx = useContext(ShotDuration);
	const {durationInFrames} = useVideoConfig();
	return ctx ?? durationInFrames;
};
