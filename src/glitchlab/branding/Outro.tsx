/**
 * GLITCHLAB channel outro / end screen · 18 s (540 frames @ 30 fps), 1920×1080. Production-independent.
 * Leaves two clear zones for YouTube end-screen elements (place them exactly on these in YouTube Studio):
 *   VIDEO      x 150–1046, y 300–804 (896×504, 16:9)   → "Best for viewer" / recommended video
 *   SUBSCRIBE  circle centre (1470, 552), Ø 300        → Subscribe element
 * `guides` draws placeholder content in the zones for previewing only; leave it off for export.
 */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {theme} from '../theme';
import {bip, Brackets, BRAND, PowerLine, SignalField, Wordmark} from './Brand';

export const OUTRO_FRAMES = 540;
export const ENDSCREEN = {video: {x: 150, y: 300, w: 896, h: 504}, subscribe: {cx: 1470, cy: 552, d: 300}} as const;

export const GlitchlabOutro: React.FC<{sound?: boolean; guides?: boolean; cta?: string; nextLabel?: string; subLabel?: string}> = ({
	sound = true,
	guides = false,
	cta = 'Every game has something buried in it. Help us dig.',
	nextLabel = 'WATCH NEXT',
	subLabel = 'SUBSCRIBE',
}) => {
	const f = useCurrentFrame();
	const V = ENDSCREEN.video;
	const S = ENDSCREEN.subscribe;
	const D = OUTRO_FRAMES;
	const lineW = bip(f, [2, 16], [0.004, 0.36], theme.ease.snap);
	const reveal = bip(f, [16, 24], [0.015, 1], theme.ease.snap);
	const glitch = bip(f, [16, 22, 40], [1, 1, 0.05]) + bip(f % 150, [100, 101, 104], [0, 0.6, 0]);
	const zones = bip(f, [34, 70], [0, 1], theme.ease.inOut);
	const ctaChars = Math.floor(bip(f, [70, 120], [0, cta.length], (t) => t));
	const pulse = (f - 80) % 60;
	const out = bip(f, [D - 14, D], [1, 0]);
	return (
		<AbsoluteFill style={{background: BRAND.void}}>
			<SignalField intensity={0.95 * out} seed="outro" glyphs={110} />
			<AbsoluteFill style={{opacity: out}}>
				{/* wordmark, top centre */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center'}}>
					<Wordmark size={110} glitch={Math.min(1, glitch)} reveal={reveal} depth={bip(f, [24, 44], [0, 1])} tilt={bip(f, [16, 90], [10, 0], theme.ease.inOut)} seed="outro" slices={10} />
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, top: 90, height: 150}}>
					<PowerLine w={lineW} h={4} o={bip(f, [1, 3, 18, 22], [0, 1, 1, 0])} />
				</div>
				{/* video zone */}
				<div style={{position: 'absolute', left: V.x, top: V.y, width: V.w, height: V.h, background: 'rgba(0,0,0,0.5)', opacity: zones, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: 0, right: 0, top: `${((f * 0.6) % 120) - 10}%`, height: 2, background: `linear-gradient(90deg, transparent, ${BRAND.cyan}55, transparent)`}} />
					{guides ? <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: theme.font.mono, fontSize: 28, color: '#666'}}>RECOMMENDED VIDEO</div> : null}
				</div>
				<Brackets x={V.x} y={V.y} w={V.w} h={V.h} p={zones} color={BRAND.cyan} />
				<div style={{position: 'absolute', left: V.x, top: V.y - 52, fontFamily: theme.font.mono, fontSize: 24, letterSpacing: 10, color: BRAND.cyan, opacity: zones}}>
					{nextLabel}
				</div>
				{/* subscribe zone */}
				<div style={{position: 'absolute', left: S.cx - S.d / 2, top: S.cy - S.d / 2, width: S.d, height: S.d, borderRadius: S.d, background: 'rgba(0,0,0,0.55)', opacity: zones}}>
					{guides ? <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: theme.font.mono, fontSize: 22, color: '#666'}}>SUBSCRIBE</div> : null}
				</div>
				<Brackets x={S.cx - S.d / 2} y={S.cy - S.d / 2} w={S.d} h={S.d} p={zones} color={BRAND.red} round />
				{f > 80 ? (
					<div
						style={{
							position: 'absolute',
							left: S.cx - S.d / 2,
							top: S.cy - S.d / 2,
							width: S.d,
							height: S.d,
							borderRadius: S.d,
							border: `2px solid ${BRAND.red}`,
							scale: String(1 + (pulse / 60) * 0.35),
							opacity: (1 - pulse / 60) * 0.6,
						}}
					/>
				) : null}
				<div style={{position: 'absolute', left: S.cx - 300, width: 600, top: S.cy + S.d / 2 + 40, textAlign: 'center', fontFamily: theme.font.display, fontSize: 64, letterSpacing: 6, color: BRAND.ink, opacity: zones}}>
					{subLabel}
				</div>
				{/* call to action */}
				<div style={{position: 'absolute', left: V.x, top: V.y + V.h + 48, width: 1640, fontFamily: theme.font.sans, fontSize: 34, color: BRAND.ink, opacity: 0.9}}>
					{cta.slice(0, ctaChars)}
					<span style={{color: BRAND.red, opacity: f >= 70 && f % 16 < 8 ? 1 : 0}}>▌</span>
				</div>
			</AbsoluteFill>
			{sound ? <Audio src={staticFile('glitchlab/branding/outro.wav')} /> : null}
		</AbsoluteFill>
	);
};
