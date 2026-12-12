import React from 'react';
import {Composition, Folder} from 'remotion';
import {Tekken3Doc, T3_FPS, T3_TOTAL} from './Tekken3Doc';
import {T3Shot, t3ShotMetadata} from './ShotRender';
import {ArcadeScene} from './three/ArcadeScene';
import {LivingRoomScene} from './three/LivingRoom';
import {BgTrickScene} from './three/BgTrick';
import {CompressScene} from './three/Compress';
import {ModelsScene} from './three/Models';
import {HardwareScene} from './three/Hardware';

// Designed at 1920x1080, 60 fps. Final master: render with --scale=2 for 3840x2160.
const HD60 = {fps: T3_FPS, width: 1920, height: 1080} as const;

export const Tekken3Compositions: React.FC = () => (
	<Folder name="Tekken3-PS1">
		<Composition id="Tekken3PS1" component={Tekken3Doc} durationInFrames={T3_TOTAL} {...HD60} />
		{/* one shot of the edit on its own: source of the 3D render cache (scripts/tekken3/prerender.py) */}
		<Composition id="T3-Shot" component={T3Shot} durationInFrames={60} {...HD60} defaultProps={{beat: 'b01', idx: 1}} calculateMetadata={t3ShotMetadata} />
		<Folder name="Tekken3-Scenes">
			<Composition id="T3-Arcade" component={ArcadeScene} durationInFrames={300} {...HD60} defaultProps={{v: 'pull'}} />
			<Composition id="T3-Living" component={LivingRoomScene} durationInFrames={300} {...HD60} defaultProps={{v: 'reveal'}} />
			<Composition id="T3-BgTrick" component={BgTrickScene} durationInFrames={480} {...HD60} defaultProps={{v: 'flatten'}} />
			<Composition id="T3-Compress" component={CompressScene} durationInFrames={480} {...HD60} defaultProps={{v: 'squeeze'}} />
			<Composition id="T3-Models" component={ModelsScene} durationInFrames={360} {...HD60} />
			<Composition id="T3-Hardware" component={HardwareScene} durationInFrames={300} {...HD60} defaultProps={{v: 'face'}} />
		</Folder>
	</Folder>
);
