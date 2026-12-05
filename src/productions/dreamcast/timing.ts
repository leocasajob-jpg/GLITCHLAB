/** Absolute frame cues (30 fps). Narration placement lives in audio-src/build_audio.py (CUES, seconds). */
export const FPS = 30;
export const DURATION = 1800;

/** Chapter boundaries: the frame each incoming transition completes on. */
export const BOUNDS = [0, 405, 690, 948, 1206, 1512, DURATION] as const;
/** Incoming transition length per scene (scene 0 has none). */
export const TRANS = [0, 16, 14, 16, 18, 22] as const;

export const sceneStart = (k: number) => BOUNDS[k] - TRANS[k];
export const sceneLength = (k: number) => BOUNDS[k + 1] - sceneStart(k);
