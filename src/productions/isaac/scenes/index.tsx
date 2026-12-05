import React from 'react';
import {AbsoluteFill} from 'remotion';
import {P, SceneProps} from '../kit';
import {ChapterScene, S_c0a, S_c0b, S_c0c, S_t0} from './Open';
import {S_c1a, S_c1b, S_c1c, S_c1d, S_c1e, S_c1f} from './Lost';
import {S_c2a, S_c2b, S_c2c, S_c2d, S_c2e, S_c2f, S_c2g, S_c2h} from './Keeper';
import {S_c3a, S_c3b, S_c3c, S_c3d, S_c4a, S_c4b, S_c4c, S_c4d} from './Floor';
import {S_c5a, S_c5b, S_c5c, S_c5d, S_c5e, S_c6a, S_c6b, S_c6c} from './Voice';
import {S_c6d, S_c6e, S_c7a, S_c7b, S_c7c, S_c7d, S_c7e, S_end} from './Ending';

const Fallback: React.FC<SceneProps> = ({seg}) => (
	<AbsoluteFill style={{background: P.soot, color: P.bone, fontSize: 60, justifyContent: 'center', alignItems: 'center'}}>{seg.id}</AbsoluteFill>
);

export const SCENES: Record<string, React.FC<SceneProps>> = {
	__fallback: Fallback,
	c0a: S_c0a, c0b: S_c0b, c0c: S_c0c, t0: S_t0,
	h1: ChapterScene, h2: ChapterScene, h3: ChapterScene, h4: ChapterScene, h5: ChapterScene, h6: ChapterScene, h7: ChapterScene,
	c1a: S_c1a, c1b: S_c1b, c1c: S_c1c, c1d: S_c1d, c1e: S_c1e, c1f: S_c1f,
	c2a: S_c2a, c2b: S_c2b, c2c: S_c2c, c2d: S_c2d, c2e: S_c2e, c2f: S_c2f, c2g: S_c2g, c2h: S_c2h,
	c3a: S_c3a, c3b: S_c3b, c3c: S_c3c, c3d: S_c3d,
	c4a: S_c4a, c4b: S_c4b, c4c: S_c4c, c4d: S_c4d,
	c5a: S_c5a, c5b: S_c5b, c5c: S_c5c, c5d: S_c5d, c5e: S_c5e,
	c6a: S_c6a, c6b: S_c6b, c6c: S_c6c, c6d: S_c6d, c6e: S_c6e,
	c7a: S_c7a, c7b: S_c7b, c7c: S_c7c, c7d: S_c7d, c7e: S_c7e, end: S_end,
};
