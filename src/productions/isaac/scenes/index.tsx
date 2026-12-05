import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P, SceneProps} from '../kit';
import {ChapterScene, S_c0a, S_c0b, S_c0c, S_t0} from './Open';
import {S_c1a, S_c1b, S_c1c, S_c1d, S_c1e, S_c1f} from './Lost';

const Fallback: React.FC<SceneProps> = ({seg}) => (
	<AbsoluteFill style={{background: P.soot, color: P.bone, fontSize: 60, justifyContent: 'center', alignItems: 'center'}}>{seg.id}</AbsoluteFill>
);

export const SCENES: Record<string, React.FC<SceneProps>> = {
	__fallback: Fallback,
	c0a: S_c0a, c0b: S_c0b, c0c: S_c0c, t0: S_t0,
	h1: ChapterScene, h2: ChapterScene, h3: ChapterScene, h4: ChapterScene, h5: ChapterScene, h6: ChapterScene, h7: ChapterScene,
	c1a: S_c1a, c1b: S_c1b, c1c: S_c1c, c1d: S_c1d, c1e: S_c1e, c1f: S_c1f,
};
