/**
 * YouTube thumbnail for "The Simpsons: Hit & Run - The Sequel We Never Got".
 * 1920x1080 layout, exported at 1280x720 (scale 2/3) and 1920x1080. Brand: Void Black dominant,
 * Space Grotesk titles, JetBrains Mono label, symbol in the top-right corner (bottom-right stays
 * clear for YouTube's duration badge). Background: authentic gameplay frame (PS2, World of Longplays).
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {theme} from '../../glitchlab';
import {C} from './kit';

export const HitAndRunThumbnail: React.FC = () => (
	<AbsoluteFill style={{background: C.void}}>
		<Img src={staticFile('hitandrun/stills/thumb-bg.png')} style={{position: 'absolute', right: 0, top: 0, height: 1080, width: 1536, objectFit: 'cover'}} />
		<AbsoluteFill style={{background: 'linear-gradient(90deg, #060608 0%, #060608 26%, rgba(6,6,8,0.8) 38%, rgba(6,6,8,0.2) 50%, rgba(6,6,8,0) 58%)'}} />
		<div style={{position: 'absolute', left: 90, top: 150}}>
			<div style={{fontFamily: theme.font.mono, fontWeight: 700, fontSize: 46, color: C.cyan, letterSpacing: 6}}>THE SIMPSONS: HIT &amp; RUN</div>
			<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 150, color: C.ink, lineHeight: 0.95, marginTop: 34, letterSpacing: -4}}>3 SEQUELS</div>
			<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 214, color: C.yellow, lineHeight: 0.95, letterSpacing: -6, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>FOR $0.</div>
		</div>
		<div style={{position: 'absolute', left: 100, top: 720, transform: 'rotate(-7deg)', border: `14px solid ${C.red}`, borderRadius: 18, padding: '4px 40px',
			fontFamily: theme.font.sans, fontWeight: 700, fontSize: 132, letterSpacing: 8, color: C.red, background: 'rgba(6,6,8,0.55)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
			DECLINED
		</div>
		<Img src={staticFile('hitandrun/stills/gl-symbol.png')} style={{position: 'absolute', right: 34, top: 30, width: 170, height: 170}} />
	</AbsoluteFill>
);
