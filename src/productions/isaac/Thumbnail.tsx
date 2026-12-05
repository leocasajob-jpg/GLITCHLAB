/** 1280×720 YouTube thumbnail (still). Original artwork: the dig reconstruction + type. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DigScene} from './three';
import {F, P} from './kit';

export const IsaacThumbnail: React.FC = () => (
	<AbsoluteFill style={{background: P.void}}>
		<AbsoluteFill style={{left: -160}}>
			<DigScene keys={[{f: 0, pos: [0.75, 1.25, 1.75], look: [-0.05, -0.4, 0.2]}]} depth={[0, 1, 0.75, 0.75]} doll={[-60, -30]} beam={-60} shovel={false} />
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 55%, transparent 25%, rgba(40,4,2,0.55) 60%, rgba(0,0,0,0.85) 100%)'}} />
		<AbsoluteFill style={{background: 'linear-gradient(90deg, transparent 35%, rgba(5,4,4,0.92) 62%)'}} />
		<div style={{position: 'absolute', right: 56, top: 120, width: 560, textAlign: 'right'}}>
			<div style={{fontFamily: F.display, fontSize: 132, lineHeight: 0.92, color: P.bone, letterSpacing: 1}}>
				THEY DUG
				<br />
				HIM <span style={{color: P.bloodHot}}>UP</span>
			</div>
			<div style={{height: 8, background: P.bloodHot, width: 330, marginLeft: 'auto', marginTop: 22}} />
			<div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 48, color: P.bone, marginTop: 26, lineHeight: 1.05}}>The Binding of Isaac's darkest secrets</div>
		</div>
		<div style={{position: 'absolute', left: 36, bottom: 28, fontFamily: F.mono, fontSize: 20, letterSpacing: 8, color: P.bone, opacity: 0.55}}>
			GLITCH<span style={{color: P.bloodHot}}>LAB</span>
		</div>
	</AbsoluteFill>
);
