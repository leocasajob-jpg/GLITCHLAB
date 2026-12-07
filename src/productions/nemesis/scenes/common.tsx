/**
 * Shared stage pieces: camera over the world, audio cues, soldiers, overlays.
 */
import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {C, Cue, VO, blink, ease, lin, wob} from '../kit';
import {Orc, OrcPose} from '../puppets/Orc';
import {Sky} from '../set/Courtyard';
import {theme} from '../../../glitchlab/theme';

export type Cam = {x: number; y: number; z: number; r?: number};

/** Renders world-space children through a camera. (x, y) is the world point at the frame centre. */
export const World: React.FC<{cam: Cam; children: React.ReactNode; sky?: boolean; filter?: string; shake?: number}> = ({cam, children, sky = true, filter, shake = 0}) => {
	const {width, height} = useVideoConfig();
	const f = useCurrentFrame();
	const sx = shake ? wob(f, 3, 3) * shake : 0;
	const sy = shake ? wob(f, 7, 2.6) * shake : 0;
	const w = width / cam.z;
	const h = height / cam.z;
	const x = cam.x - w / 2 + sx / cam.z;
	const y = cam.y - h / 2 + sy / cam.z;
	return (
		<AbsoluteFill style={{filter}}>
			<svg width={width} height={height} viewBox={`${x} ${y} ${w} ${h}`} style={{position: 'absolute', inset: 0}}>
				<g transform={cam.r ? `rotate(${cam.r} ${cam.x} ${cam.y})` : undefined}>
					{sky ? <Sky camX={cam.x} camY={cam.y} /> : null}
					{children}
				</g>
			</svg>
		</AbsoluteFill>
	);
};

/** Camera track: step between shots, ease within a shot. keys: [frame, cam, 'cut' | 'move'] */
export const camAt = (f: number, keys: [number, Cam, ('cut' | 'move')?][]): Cam => {
	let cur = keys[0][1];
	for (let i = 0; i < keys.length; i++) {
		const [k, cam, mode] = keys[i];
		if (f < k) {
			if (mode === 'move' && i > 0) {
				const [k0, c0] = keys[i - 1];
				const t = ease.io((f - k0) / (k - k0));
				return {x: c0.x + (cam.x - c0.x) * t, y: c0.y + (cam.y - c0.y) * t, z: c0.z * Math.pow(cam.z / c0.z, t), r: (c0.r ?? 0) + ((cam.r ?? 0) - (c0.r ?? 0)) * t};
			}
			return cur;
		}
		cur = cam;
	}
	return cur;
};

// ---- audio -----------------------------------------------------------------------------------------
export type Fx = {s: string; at: number; v?: number; dur?: number};

export const Lines: React.FC<{cues: Cue[]; v?: number}> = ({cues, v = 1}) => (
	<>
		{cues.map((c, i) => (
			<Sequence key={`${c.id}-${i}`} from={c.at} durationInFrames={VO[c.id].frames + 6} name={`VO ${c.id}`} layout="none">
				<Audio src={staticFile(`nemesis/vo/${c.id}.wav`)} volume={(VO[c.id].who === 'narrator' ? 0.86 : 0.9) * v} />
			</Sequence>
		))}
	</>
);

export const Sfx: React.FC<{fx: Fx[]}> = ({fx}) => (
	<>
		{fx.map((e, i) => (
			<Sequence key={`${e.s}-${i}`} from={e.at} durationInFrames={e.dur ?? 90} name={`SFX ${e.s}`} layout="none">
				<Audio src={staticFile(`nemesis/sfx/${e.s}.wav`)} volume={(e.v ?? 0.7) * 0.82} />
			</Sequence>
		))}
	</>
);

/** Looping bed (crowd, wind) with a frame-driven volume curve. */
export const Bed: React.FC<{s: string; from: number; dur: number; vol: (f: number) => number}> = ({s, from, dur, vol}) => (
	<Sequence from={from} durationInFrames={dur} name={`BED ${s}`} layout="none">
		<Audio src={staticFile(`nemesis/sfx/${s}.wav`)} loop volume={(f) => vol(f)} />
	</Sequence>
);

// ---- soldiers ----------------------------------------------------------------------------------------
export const GRUNTS: Partial<OrcPose>[] = [
	{skin: '#7f8f4f', skinShade: '#626f38', hat: 'grunt', tunic: '#3a2e2a', outfit: 'grunt'},
	{skin: '#96915a', skinShade: '#77723f', hat: 'none', tunic: '#46302a', outfit: 'grunt', scale: 1.05},
	{skin: '#6f8255', skinShade: '#55653e', hat: 'grunt', tunic: '#2f2a2a', outfit: 'grunt', scale: 0.95},
	{skin: '#8a9a5e', skinShade: '#6c7a44', hat: 'none', tunic: '#3b2a24', outfit: 'grunt', scale: 1.1},
	{skin: '#7a8a46', skinShade: '#5d6a33', hat: 'grunt', tunic: '#4a3a30', outfit: 'grunt'},
];

export const SARGE: Partial<OrcPose> = {outfit: 'sarge', hat: 'sarge', scale: 1.32, skin: '#6f7d58', skinShade: '#56623f', tunic: '#2f2725'};

/** A soldier eating at the table. `stopAt` freezes the spoon mid-way; `lookUp` 0..1 lifts the head. */
export const Eater: React.FC<{i: number; x: number; f: number; stopAt?: number; lookUp?: number; lookX?: number; face?: 1 | -1; mouthOpen?: number}> = ({i, x, f, stopAt = 1e9, lookUp = 0, lookX = 0, face, mouthOpen}) => {
	const g = GRUNTS[i % GRUNTS.length];
	const ff = Math.min(f, stopAt);
	const ph = ((ff + i * 23) % 50) / 50;
	const lift = Math.sin(ph * Math.PI) ** 2;
	const frozen = f >= stopAt;
	return (
		<Orc
			p={{
				...g,
				x,
				y: 0,
				face: face ?? (i % 2 ? -1 : 1),
				bodyY: 18,
				lean: 8 - lookUp * 10,
				headTilt: -lookUp * 14 + (frozen ? 0 : lift * 6),
				lookY: -lookUp,
				lookX,
				lids: frozen ? 0 : blink(f, i),
				browUp: frozen ? 0.6 : 0,
				open: mouthOpen ?? (frozen ? 0.35 : lift > 0.8 ? 0.5 : 0),
				armF: {sh: 40 + lift * 70, el: 60 + lift * 50, hand: 'grip', held: 'spoon', propRot: 40},
				armB: {sh: 30, el: 70, hand: 'fist'},
				legF: {hip: 80, knee: 80, wear: 'sandal'},
				legB: {hip: 76, knee: 80, wear: 'sandal'},
			}}
		/>
	);
};

// ---- overlays ----------------------------------------------------------------------------------------
/** Flashback look: warm, slightly faded, soft vignette and a gate weave. */
export const FLASHBACK = 'sepia(0.35) saturate(0.85) contrast(0.95) brightness(1.04)';

export const FlashbackFrame: React.FC<{o?: number}> = ({o = 1}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,30,10,0.55) 100%)'}} />
			<AbsoluteFill style={{background: `rgba(255,220,170,${0.05 + 0.02 * Math.sin(f * 1.7)})`, mixBlendMode: 'overlay'}} />
		</AbsoluteFill>
	);
};

export const Watermark: React.FC<{vertical?: boolean}> = ({vertical}) => {
	const {width} = useVideoConfig();
	const s = vertical ? 26 : 24;
	return (
		<div
			style={{
				position: 'absolute',
				right: vertical ? 48 : 52,
				top: vertical ? 150 : undefined,
				bottom: vertical ? undefined : 40,
				fontFamily: theme.font.display,
				fontSize: s,
				letterSpacing: s * 0.08,
				color: '#fff',
				opacity: 0.55,
				textShadow: '0 1px 6px rgba(0,0,0,0.45)',
				maxWidth: width,
			}}
		>
			GLITCH<span style={{color: theme.color.signal}}>LAB</span>
		</div>
	);
};

/** Discreet game title, appears only when the narrator names the game. */
export const GameTitle: React.FC<{from: number; to: number; vertical?: boolean}> = ({from, to, vertical}) => {
	const f = useCurrentFrame();
	const o = Math.min(lin(f, from, from + 12, 0, 1, ease.out), lin(f, to - 12, to, 1, 0));
	if (o <= 0) return null;
	const y = lin(f, from, from + 18, 14, 0, ease.out);
	return (
		<div
			style={{
				position: 'absolute',
				left: vertical ? 0 : 72,
				right: vertical ? 0 : undefined,
				top: vertical ? 300 : undefined,
				bottom: vertical ? undefined : 70,
				textAlign: vertical ? 'center' : 'left',
				opacity: o,
				translate: `0 ${y}px`,
				color: '#fff',
				textShadow: '0 2px 12px rgba(0,0,0,0.6)',
			}}
		>
			<div style={{fontFamily: theme.font.mono, fontSize: vertical ? 30 : 22, letterSpacing: 6, opacity: 0.85}}>MIDDLE-EARTH</div>
			<div style={{fontFamily: theme.font.display, fontSize: vertical ? 76 : 58, letterSpacing: 2, lineHeight: 1.05}}>SHADOW OF MORDOR</div>
		</div>
	);
};

/** Impact star for hits (world space). */
export const Impact: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
	if (t <= 0 || t >= 1) return null;
	const k = ease.out(t);
	return (
		<g transform={`translate(${x} ${y}) scale(${s * (0.5 + k)})`} opacity={1 - t}>
			<path d="M 0 -60 L 14 -18 L 58 -24 L 22 6 L 44 48 L 0 22 L -40 50 L -22 6 L -60 -20 L -14 -18 Z" fill="#fff4c2" stroke={C.line} strokeWidth={3} />
			{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
				<path key={a} d={`M 0 ${-70 - k * 30} L 0 ${-90 - k * 50}`} transform={`rotate(${a})`} stroke={C.line} strokeWidth={4} strokeLinecap="round" />
			))}
		</g>
	);
};

/** Speed/action lines in world space. */
export const SpeedLines: React.FC<{x: number; y: number; dir?: number; o?: number; len?: number}> = ({x, y, dir = 1, o = 1, len = 120}) => (
	<g transform={`translate(${x} ${y}) scale(${dir} 1)`} opacity={o}>
		{[-40, -15, 10, 35].map((dy, i) => (
			<path key={i} d={`M ${-30 - i * 8} ${dy} L ${-30 - len - i * 20} ${dy}`} stroke={C.line} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
		))}
	</g>
);

export const Black: React.FC<{o: number}> = ({o}) => (o > 0 ? <AbsoluteFill style={{background: '#000', opacity: o}} /> : null);
