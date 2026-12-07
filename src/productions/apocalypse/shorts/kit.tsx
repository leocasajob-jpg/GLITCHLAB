/**
 * Vertical (1080×1920) Shorts kit for "When Players Become the Apocalypse".
 * Timing comes from shorts/timeline.json (real sentence WAVs); edits from shorts/shots.json.
 */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Video} from '@remotion/media';
import {C, F, FPS, Tag, ip, inOut} from '../kit';
import TLJ from './timeline.json';
import GPJ from '../gameplay.json';

export const W = 1080;
export const H = 1920;
export type Cue = {start: number; end: number; text: string; s: number};
export type Sentence = {at: number; dur: number; text: string};
export type ShortTL = {id: string; slug: string; title: string; total: number; sentences: Sentence[]; cues: Cue[]};
export const SHORTS = (TLJ as {shorts: ShortTL[]}).shorts;
type Clip = {file: string; w: number; h: number; dur: number; kind: string; label: string; credit: string};
export const CLIPS = (GPJ as {clips: Record<string, Clip>}).clips;

const Ctx = createContext<ShortTL | null>(null);
export const ShortProvider: React.FC<{s: ShortTL; children: React.ReactNode}> = ({s, children}) => <Ctx.Provider value={s}>{children}</Ctx.Provider>;
export const useShort = () => {
	const s = useContext(Ctx);
	if (!s) throw new Error('useShort outside ShortProvider');
	return s;
};

export type World = 'uo' | 'wow' | 'eve';
export const WORLD_BG: Record<World, string> = {
	uo: '#CDBF97',
	wow: '#1D2119',
	eve: '#060A12',
};

// ---------------------------------------------------------------- labels
/** Provenance line above the picture and a credit under it: small, outside the action where possible. */
export const Provenance: React.FC<{label: string; credit?: string; top?: number; bottom?: number}> = ({label, credit, top = 196, bottom = 1735}) => (
	<>
		<div style={{position: 'absolute', left: 54, top}}>
			<Tag size={30} at={-30}>
				{label}
			</Tag>
		</div>
		{credit ? (
			<div style={{position: 'absolute', left: 54, top: bottom, fontFamily: F.mono, fontWeight: 700, fontSize: 26, letterSpacing: '0.04em', color: C.bone, opacity: 0.85, background: 'rgba(12,9,8,0.6)', padding: '4px 12px', maxWidth: 960}}>
				{credit}
			</div>
		) : null}
	</>
);

/** Large, timed on-picture labels (facts the shot is about), stacked under the provenance line. */
export const Tags: React.FC<{tags: [string, number][]; color?: string}> = ({tags, color = C.bone}) => (
	<div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
		{tags.map(([t, at]) => (
			<TagAt key={t} at={at} color={color}>
				{t}
			</TagAt>
		))}
	</div>
);
const TagAt: React.FC<{at: number; color: string; children: string}> = ({at, color, children}) => {
	const f = useCurrentFrame();
	if (f < at) return <div style={{height: 68}} />;
	return (
		<Tag size={44} at={at} color={color} bg="rgba(8,8,10,0.8)">
			{children}
		</Tag>
	);
};

// ---------------------------------------------------------------- footage
/**
 * Gameplay in a vertical frame.
 * crop: 16:9 footage scaled to full height; the window follows fx (0..1, start->end) across the shot.
 * fit: native aspect at full width over a dark, blurred copy of itself.
 * zoom: native aspect at 940 px height, side-cropped to the frame width following fx (keeps the HUD rows, loses the edges).
 * archive: low-resolution file in a framed window (no full-screen upscale).
 */
export type FootageMode = 'crop' | 'zoom' | 'fit' | 'archive';
export const Footage: React.FC<{clip: string; inSec: number; mode: FootageMode; dur: number; fx?: [number, number]}> = ({clip, inSec, mode, dur, fx = [0.5, 0.5]}) => {
	const f = useCurrentFrame();
	const c = CLIPS[clip];
	const src = staticFile('apocalypse_gameplay/' + c.file);
	const trim = Math.round(inSec * FPS);
	if (mode === 'crop') {
		const vw = Math.round((H * c.w) / c.h);
		const x = interpolate(f, [0, Math.max(1, dur)], fx, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
		const left = Math.min(0, Math.max(W - vw, W / 2 - x * vw));
		return (
			<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
				<Video src={src} trimBefore={trim} muted objectFit="fill" style={{position: 'absolute', left, top: 0, width: vw, height: H}} />
				<Provenance label={c.label} credit={c.credit} />
			</AbsoluteFill>
		);
	}
	if (mode === 'zoom') {
		const zh = 940;
		const vw = Math.round((zh * c.w) / c.h);
		const x = interpolate(f, [0, Math.max(1, dur)], fx, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
		const left = Math.min(0, Math.max(W - vw, W / 2 - x * vw));
		const top = 770 - zh / 2;
		return (
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #24211C 0%, #0A0908 70%)'}}>
				<Video src={src} trimBefore={trim} muted objectFit="cover" style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'blur(38px) brightness(0.3) saturate(0.8)', scale: '1.15'}} />
				<div style={{position: 'absolute', left: 0, top, width: W, height: zh, overflow: 'hidden'}}>
					<Video src={src} trimBefore={trim} muted objectFit="fill" style={{position: 'absolute', left, top: 0, width: vw, height: zh}} />
				</div>
				<Provenance label={c.label} credit={c.credit} />
			</AbsoluteFill>
		);
	}
	const archive = mode === 'archive';
	const w = archive ? 930 : W;
	const h = Math.round((w * c.h) / c.w);
	const top = 760 - h / 2;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #24211C 0%, #0A0908 70%)'}}>
			{archive ? null : (
				<Video src={src} trimBefore={trim} muted objectFit="cover" style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'blur(38px) brightness(0.32) saturate(0.8)', scale: '1.15'}} />
			)}
			{archive ? <div style={{position: 'absolute', left: (W - w) / 2 - 14, top: top - 14, width: w + 28, height: h + 28, background: '#16130F', border: '2px solid rgba(242,235,216,0.25)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}} /> : null}
			<Video src={src} trimBefore={trim} muted objectFit="contain" style={{position: 'absolute', left: (W - w) / 2, top, width: w, height: h}} />
			<Provenance label={c.label} credit={archive ? `${c.credit} · archive file ${c.w}×${c.h}` : c.credit} bottom={top + h + 34} />
		</AbsoluteFill>
	);
};

/** Official still image: cover-crop following fx with a slow push, or native-aspect fit. */
export const Still: React.FC<{src: string; dur: number; mode?: 'crop' | 'fit'; fx?: [number, number]; label: string; credit?: string}> = ({src, dur, mode = 'crop', fx = [0.5, 0.5], label, credit}) => {
	const f = useCurrentFrame();
	const p = ip(f, [0, Math.max(1, dur)], [0, 1], inOut);
	if (mode === 'fit') {
		return (
			<AbsoluteFill style={{background: '#06080C'}}>
				<Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', filter: 'blur(40px) brightness(0.3)', scale: '1.2'}} />
				<Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 760 - 420, width: W, height: 840, objectFit: 'contain', scale: String(1 + p * 0.04)}} />
				<Provenance label={label} credit={credit} bottom={1200} />
			</AbsoluteFill>
		);
	}
	const x = fx[0] + (fx[1] - fx[0]) * p;
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', objectPosition: `${x * 100}% 50%`, scale: String(1.02 + p * 0.05)}} />
			<Provenance label={label} credit={credit} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- subtitles
/** Burned-in English subtitles from the cue list: max two lines, large, synced to the real audio. */
export const Subtitles: React.FC = () => {
	const f = useCurrentFrame();
	const s = useShort();
	const cue = s.cues.find((c) => f >= c.start && f <= c.end);
	if (!cue) return null;
	const k = f - cue.start;
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 1300, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					fontFamily: F.sans,
					fontWeight: 700,
					fontSize: 64,
					lineHeight: 1.12,
					textAlign: 'center',
					color: '#FFFFFF',
					whiteSpace: 'pre',
					paintOrder: 'stroke fill',
					WebkitTextStroke: '13px rgba(0,0,0,0.92)',
					textShadow: '0 6px 24px rgba(0,0,0,0.7)',
					scale: String(ip(k, [0, 4], [0.94, 1])),
					opacity: ip(k, [0, 3], [0.4, 1]),
				}}
			>
				{cue.text}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- brand
/** Discreet channel mark, top centre (clear of platform UI on the right and bottom). */
export const Mark: React.FC<{o?: number}> = ({o = 0.8}) => (
	<div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', fontFamily: F.display, fontSize: 40, letterSpacing: '0.16em', color: C.bone, opacity: o, textShadow: '0 2px 12px rgba(0,0,0,0.6)'}}>
		GLITCH<span style={{color: C.red}}>LAB</span>
	</div>
);

/** Last ~1.8 s: the concrete takeaway in one line, then the mark. */
export const EndCard: React.FC<{text: string; from: number}> = ({text, from}) => {
	const f = useCurrentFrame() - from;
	if (f < 0) return null;
	return (
		<AbsoluteFill style={{background: `rgba(8,7,6,${ip(f, [0, 10], [0, 0.82])})`, justifyContent: 'center', alignItems: 'center'}}>
			<div style={{width: 900, textAlign: 'center', fontFamily: F.display, fontSize: 104, lineHeight: 1.02, color: C.bone, textTransform: 'uppercase', opacity: ip(f, [4, 14], [0, 1]), translate: `0 ${ip(f, [4, 18], [30, 0], inOut)}px`}}>{text}</div>
			<div style={{marginTop: 60, fontFamily: F.display, fontSize: 64, letterSpacing: '0.16em', color: C.bone, opacity: ip(f, [14, 24], [0, 1])}}>
				GLITCH<span style={{color: C.red}}>LAB</span>
			</div>
		</AbsoluteFill>
	);
};

export const SCHEMATIC_NOTE: React.FC<{text?: string; y?: number; color?: string}> = ({text = 'SCHEMATIC', y = 250, color = C.bone}) => (
	<div style={{position: 'absolute', left: 54, top: y}}>
		<Tag size={30} at={-30} color={color}>
			{text}
		</Tag>
	</div>
);
