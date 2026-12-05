import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useWindowedAudioData, visualizeAudio} from '@remotion/media-utils';

/**
 * Frequency bins for the current frame of an audio file (for reactive visuals).
 * Use a .wav for best performance with windowed loading.
 */
export const useAudioSpectrum = (src: string, numberOfSamples = 64, smoothing = true) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {audioData, dataOffsetInSeconds} = useWindowedAudioData({src, frame, fps, windowInSeconds: 10});
	if (!audioData) return null;
	return visualizeAudio({fps, frame, audioData, numberOfSamples, optimizeFor: 'speed', dataOffsetInSeconds, smoothing});
};

/** Overall loudness 0..1 of the low end, handy for pulse/scale/shake on beats. */
export const useBassLevel = (src: string) => {
	const s = useAudioSpectrum(src, 32);
	if (!s) return 0;
	const low = s.slice(0, 4);
	return Math.min(1, (low.reduce((a, b) => a + b, 0) / low.length) * 3);
};

/** Convert a list of cue times in seconds (from a script / edit decision list) to frames. */
export const cuesToFrames = (seconds: number[], fps: number) => seconds.map((s) => Math.round(s * fps));

/** 0..1 envelope that spikes at each beat and decays over `decay` frames. */
export const beatPulse = (frame: number, beatFrames: number[], decay = 10) => {
	let v = 0;
	for (const b of beatFrames) {
		const d = frame - b;
		if (d >= 0 && d < decay) v = Math.max(v, 1 - d / decay);
	}
	return v;
};

/** Beat grid from BPM (for music-synced cutting). */
export const bpmToFrames = (bpm: number, fps: number, bars = 16, offsetFrames = 0) => {
	const step = (60 / bpm) * fps;
	return Array.from({length: bars * 4}, (_, i) => Math.round(offsetFrames + i * step));
};
