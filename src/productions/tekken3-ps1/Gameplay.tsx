import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {clipSpec, footagePath, footageSrc, hasFootage, Platform} from './footage';
import {P} from './palette';
import {useShotDuration} from './shot';

type Box = {x: number; y: number; w: number; h: number};
export type VolumeFn = number | ((f: number) => number);

const ASPECT = 4 / 3;
/** Largest 4:3 rectangle inside a box, centred. */
export const fit43 = (b: Box): Box => {
	const w = Math.min(b.w, b.h * ASPECT);
	const h = w / ASPECT;
	return {x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h};
};

export const PlatformTag: React.FC<{platform: Platform; style?: React.CSSProperties; size?: number}> = ({platform, style, size = 22}) => (
	<div
		style={{
			position: 'absolute',
			display: 'flex',
			alignItems: 'center',
			gap: size * 0.45,
			fontFamily: P.font.mono,
			fontSize: size,
			letterSpacing: size * 0.18,
			color: P.bone,
			textTransform: 'uppercase',
			...style,
		}}
	>
		<div style={{width: size * 0.5, height: size * 0.5, background: platform === 'ARCADE' ? P.arcade : P.ps1, boxShadow: `0 0 ${size * 0.6}px ${platform === 'ARCADE' ? P.arcade : P.ps1}`}} />
		{platform === 'ARCADE' ? 'Arcade · System 12' : 'PlayStation'}
	</div>
);

/** Credit required by World of Longplays: longplayer + site/channel on every frame that shows their footage. */
export const LONGPLAYER: Record<Platform, string> = {ARCADE: 'Darius320', PS1: 'Spazbo4'};
export const GameCredit: React.FC<{platforms: Platform[]; style?: React.CSSProperties; size?: number; stacked?: boolean; delay?: number}> = ({platforms, style, size = 16, stacked, delay = 0}) => {
	const frame = useCurrentFrame();
	const names = Array.from(new Set(platforms.map((p) => LONGPLAYER[p])));
	// Fades in after `delay` frames (e.g. once a chapter label in the same corner has gone).
	const o = interpolate(frame, [delay, delay + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const line = {display: 'block'} as const;
	return (
		<div style={{position: 'absolute', fontFamily: P.font.mono, fontSize: size, letterSpacing: size * 0.1, color: 'rgba(238,233,224,0.74)', textTransform: 'uppercase', lineHeight: 1.5, textShadow: '0 1px 4px #000, 0 0 10px rgba(0,0,0,0.8)', opacity: o, ...style}}>
			<span style={{...line, color: 'rgba(238,233,224,0.5)'}}>Gameplay</span>
			<span style={line}>{names.join(' & ')}</span>
			{stacked ? (
				<>
					<span style={line}>World of Longplays</span>
					<span style={line}>longplays.org</span>
				</>
			) : (
				<span style={line}>World of Longplays · longplays.org</span>
			)}
		</div>
	);
};

/** Clearly labelled stand-in for a gameplay clip that has not been supplied yet. */
const Slate: React.FC<{id: string; w: number; srcFrom: number}> = ({id, w, srcFrom}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const spec = clipSpec(id);
	const s = w / 1440;
	const tc = srcFrom + frame / fps;
	const accent = spec.platform === 'ARCADE' ? P.arcade : P.ps1;
	return (
		<AbsoluteFill
			style={{
				background: `repeating-linear-gradient(135deg, ${P.graphite} 0px, ${P.graphite} ${18 * s}px, #1B1C21 ${18 * s}px, #1B1C21 ${36 * s}px)`,
				border: `${2 * s}px solid ${P.steel}`,
				justifyContent: 'center',
				alignItems: 'center',
				flexDirection: 'column',
				gap: 18 * s,
				color: P.bone,
				textAlign: 'center',
			}}
		>
			<div style={{fontFamily: P.font.mono, fontSize: 26 * s, letterSpacing: 6 * s, color: accent}}>AUTHENTIC GAMEPLAY REQUIRED</div>
			<div style={{fontFamily: P.font.display, fontSize: 210 * s, lineHeight: 1, letterSpacing: 4 * s}}>{id}</div>
			<div style={{fontFamily: P.font.sans, fontSize: 40 * s, maxWidth: w * 0.8, lineHeight: 1.25, fontWeight: 500}}>{spec.what}</div>
			<div style={{fontFamily: P.font.mono, fontSize: 22 * s, color: P.dim, marginTop: 12 * s}}>
				public/{footagePath(id)} · {spec.platform} · use from {srcFrom.toFixed(1)} s · ≥ {spec.minSec} s
			</div>
			<div style={{position: 'absolute', right: 26 * s, bottom: 20 * s, fontFamily: P.font.mono, fontSize: 22 * s, color: P.dim}}>
				TC {tc.toFixed(2)}
			</div>
		</AbsoluteFill>
	);
};

/** One gameplay picture at its original 4:3 aspect inside `box`. */
export const GameFrame: React.FC<{
	id: string;
	box: Box;
	srcFrom?: number;
	volume?: VolumeFn;
	muted?: boolean;
	zoom?: {from: number; to: number; ox: number; oy: number};
	/** Per-frame punch-in: scale s, with picture point (cx, cy) (0..1) brought to the centre. */
	punch?: {s: number; cx: number; cy: number};
	overlay?: React.ReactNode;
	/** playback speed of the footage (slow motion is shown muted) */
	rate?: number;
}> = ({id, box, srcFrom = 0, volume = 0.3, muted = false, zoom, punch, overlay, rate = 1}) => {
	const {fps} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const frame = useCurrentFrame();
	const r = fit43(box);
	let z = zoom
		? interpolate(frame, [0, durationInFrames], [zoom.from, zoom.to], {extrapolateRight: 'clamp', easing: P.ease.inOut})
		: 1;
	let origin = zoom ? `${zoom.ox * 100}% ${zoom.oy * 100}%` : '50% 50%';
	if (punch && punch.s > 1.001) {
		// o + s(c - o) = 0.5  ->  o = (0.5 - s c) / (1 - s); clamp the target so the picture always covers the box
		const half = 0.5 / punch.s;
		const cx = Math.min(1 - half, Math.max(half, punch.cx));
		const cy = Math.min(1 - half, Math.max(half, punch.cy));
		z = punch.s;
		origin = `${((0.5 - punch.s * cx) / (1 - punch.s)) * 100}% ${((0.5 - punch.s * cy) / (1 - punch.s)) * 100}%`;
	}
	return (
		<div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', background: '#000'}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: origin}}>
				{hasFootage(id) ? (
					<Video
						src={footageSrc(id)}
						trimBefore={Math.round(srcFrom * fps)}
						volume={volume}
						muted={muted || rate !== 1}
						playbackRate={rate}
						objectFit="contain"
						style={{width: '100%', height: '100%'}}
					/>
				) : (
					<Slate id={id} w={r.w} srcFrom={srcFrom} />
				)}
				{overlay}
			</div>
		</div>
	);
};

/** Full-screen gameplay: original 4:3 picture full height, graphite side panels (no stretching, no frame gimmicks). */
export const FullGameplay: React.FC<{id: string; srcFrom?: number; volume?: VolumeFn; zoom?: boolean; creditDelay?: number; rate?: number}> = ({id, srcFrom = 0, volume, zoom, creditDelay = 0, rate}) => {
	const {width, height} = useVideoConfig();
	const spec = clipSpec(id);
	const r = fit43({x: 0, y: 0, w: width, h: height});
	return (
		<AbsoluteFill style={{background: `linear-gradient(90deg, #0B0B0D, ${P.black} 20%, ${P.black} 80%, #0B0B0D)`}}>
			<GameFrame id={id} box={{x: 0, y: 0, w: width, h: height}} srcFrom={srcFrom} volume={volume} rate={rate} zoom={zoom ? {from: 1, to: 1.45, ox: 0.5, oy: 0.25} : undefined} />
			<div style={{position: 'absolute', left: r.x - 1, top: 0, width: 1, height, background: 'rgba(255,255,255,0.07)'}} />
			<div style={{position: 'absolute', left: r.x + r.w, top: 0, width: 1, height, background: 'rgba(255,255,255,0.07)'}} />
			<PlatformTag platform={spec.platform} size={17} style={{left: 34, top: 40, flexDirection: 'row', width: r.x - 50, flexWrap: 'wrap'}} />
			{zoom ? (
				<div style={{position: 'absolute', left: 34, top: 100, width: r.x - 60, fontFamily: P.font.mono, fontSize: 15, letterSpacing: 2, color: P.dim, lineHeight: 1.5}}>
					ZOOM ON THE BACKDROP
				</div>
			) : null}
			{hasFootage(id) ? <GameCredit platforms={[spec.platform]} size={15} stacked delay={creditDelay} style={{left: 34, bottom: 40, width: r.x - 44}} /> : null}
		</AbsoluteFill>
	);
};

export type VsNotes = {
	/** annotation on the arcade / PlayStation picture */
	la?: string;
	lb?: string;
	/** highlighted region in picture coordinates (0..1): centre x, centre y, width, height */
	box?: [number, number, number, number];
	/** punch-in scale on the box (1 = none) */
	s?: number;
	/** seconds after the shot starts when the callout begins */
	at?: number;
};

/** Highlight box drawn into the picture (inside the punch-in layer, so it tracks the zoom). */
const Callout: React.FC<{box: [number, number, number, number]; t: number; color: string; scale: number}> = ({box, t, color, scale}) => {
	const [cx, cy, w, h] = box;
	const per = 2 * (w * 4 + h * 3);
	return (
		<svg viewBox="0 0 4 3" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', zIndex: 3}}>
			<rect x={(cx - w / 2) * 4} y={(cy - h / 2) * 3} width={w * 4} height={h * 3} fill={color} fillOpacity={0.08 * t} stroke={color} strokeWidth={0.014 / scale} strokeDasharray={per} strokeDashoffset={per * (1 - t)} vectorEffect="none" style={{filter: `drop-shadow(0 0 ${0.02 / scale}px ${color})`}} />
		</svg>
	);
};

const NoteChip: React.FC<{text: string; color: string; t: number; style?: React.CSSProperties}> = ({text, color, t, style}) => (
	<div
		style={{
			position: 'absolute',
			padding: '10px 16px 9px',
			background: 'rgba(8,8,10,0.86)',
			borderLeft: `6px solid ${color}`,
			fontFamily: P.font.mono,
			fontSize: 31,
			fontWeight: 600,
			letterSpacing: 2,
			color: P.bone,
			textTransform: 'uppercase',
			whiteSpace: 'nowrap',
			opacity: t,
			transform: `translateY(${(1 - t) * 18}px)`,
			boxShadow: '0 6px 24px rgba(0,0,0,0.55)',
			...style,
		}}
	>
		{text}
	</div>
);

/** Synchronised arcade vs PlayStation comparison. Opens on the left picture full-frame, then splits (match cut).
 * Optional notes add a highlight box, a synchronised punch-in on both pictures and an annotation per side. */
export const VsSplit: React.FC<{a: string; b: string; srcFrom?: number; srcFromB?: number; volume?: VolumeFn; creditDelay?: number; notes?: VsNotes}> = ({a, b, srcFrom = 0, srcFromB, volume, creditDelay = 0, notes}) => {
	const frame = useCurrentFrame();
	const {width, fps} = useVideoConfig();
	const dur = useShotDuration();
	const {height} = useVideoConfig();
	const t = interpolate(frame, [6, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.inOut});
	const gap = 24;
	const half = (width - gap * 3) / 2;
	const top = 130;
	const boxA = {x: interpolate(t, [0, 1], [(width - height * ASPECT) / 2, gap]), y: interpolate(t, [0, 1], [0, top]), w: interpolate(t, [0, 1], [height * ASPECT, half]), h: interpolate(t, [0, 1], [height, half / ASPECT])};
	const boxB = {x: width - gap - half, y: top, w: half, h: half / ASPECT};
	const specA = clipSpec(a);
	const specB = clipSpec(b);
	const labelY = top + half / ASPECT + 24;
	// callout: box draws in, then both pictures punch in together, and ease back out before the cut
	const at = Math.max(30, Math.round((notes?.at ?? 0.9) * fps));
	const draw = interpolate(frame, [at, at + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const sMax = notes?.s ?? 1;
	const pin = interpolate(frame, [at + 14, at + 40, dur - 26, dur - 4], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.inOut});
	const sc = 1 + (sMax - 1) * pin;
	const punch = notes?.box ? {s: sc, cx: notes.box[0], cy: notes.box[1]} : undefined;
	const chip = interpolate(frame, [at + 8, at + 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const ovA = notes?.box ? <Callout box={notes.box} t={draw} color={P.arcade} scale={sc} /> : null;
	const ovB = notes?.box ? <Callout box={notes.box} t={draw} color={P.ps1} scale={sc} /> : null;
	return (
		<AbsoluteFill style={{background: P.black}}>
			<div style={{opacity: t, position: 'absolute', inset: 0}}>
				<GameFrame id={b} box={boxB} srcFrom={srcFromB ?? srcFrom} volume={volume} punch={punch} overlay={ovB} />
			</div>
			<GameFrame id={a} box={boxA} srcFrom={srcFrom} muted punch={t >= 1 ? punch : undefined} overlay={t >= 1 ? ovA : null} />
			<div style={{position: 'absolute', left: width / 2 - 1, top, width: 2, height: (half / ASPECT) * t, background: P.red, opacity: t}} />
			{notes?.la ? <NoteChip text={notes.la} color={P.arcade} t={chip * t} style={{left: gap + 22, top: top + 22}} /> : null}
			{notes?.lb ? <NoteChip text={notes.lb} color={P.ps1} t={chip * t} style={{left: boxB.x + 22, top: top + 22}} /> : null}
			<div style={{opacity: t}}>
				<div style={{opacity: interpolate(frame, [creditDelay, creditDelay + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
					<PlatformTag platform={specA.platform} size={28} style={{left: gap, top: labelY}} />
				</div>
				<PlatformTag platform={specB.platform} size={28} style={{left: boxB.x, top: labelY}} />
				<div style={{position: 'absolute', right: gap, top: labelY + 4, fontFamily: P.font.mono, fontSize: 20, color: P.dim, letterSpacing: 3}}>SEPARATE PLAYTHROUGHS</div>
				{hasFootage(a) || hasFootage(b) ? <GameCredit platforms={[specA.platform, specB.platform]} size={19} delay={creditDelay} style={{left: gap, top: labelY + 56}} /> : null}
			</div>
		</AbsoluteFill>
	);
};

export type HookCut = {id: string; from: number};
/** Cold open: rapid cuts on authentic hits (cut points found on audio onsets), each with a punch-in and a flash. */
export const HookMontage: React.FC<{cuts: HookCut[]; cutDur: number}> = ({cuts, cutDur}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const i = Math.min(cuts.length - 1, Math.floor(frame / cutDur));
	const local = frame - i * cutDur;
	const c = cuts[i];
	const s = interpolate(local, [0, 9], [1.14, 1.0], {extrapolateRight: 'clamp', easing: P.ease.out});
	const flash = interpolate(local, [0, 4], [0.85, 0], {extrapolateRight: 'clamp'});
	const shake = local < 6 ? Math.sin(local * 2.7) * (6 - local) * 1.6 : 0;
	const spec = clipSpec(c.id);
	const r = fit43({x: 0, y: 0, w: width, h: height});
	return (
		<AbsoluteFill style={{background: P.black}}>
			{cuts.map((k, j) => (
				// every cut mounted for its own window only, so each one starts its clip at the hit
				<Sequence key={j} from={j * cutDur} durationInFrames={cutDur} layout="none">
					<div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.4}px) scale(${j === i ? s : 1})`}}>
						<GameFrame id={k.id} box={{x: 0, y: 0, w: width, h: height}} srcFrom={k.from} volume={0.85} />
					</div>
				</Sequence>
			))}
			<AbsoluteFill style={{background: '#fff', opacity: flash, mixBlendMode: 'screen'}} />
			<div style={{position: 'absolute', left: r.x + 24, top: r.y + 24, width: 220, height: 6, background: spec.platform === 'ARCADE' ? P.arcade : P.ps1, opacity: 0.9}} />
			<PlatformTag platform={spec.platform} size={24} style={{left: 34, top: 40, width: r.x - 50, flexWrap: 'wrap'}} />
			{hasFootage(c.id) ? <GameCredit platforms={Array.from(new Set(cuts.map((k) => clipSpec(k.id).platform)))} size={17} stacked style={{left: 34, bottom: 40, width: r.x - 44}} /> : null}
		</AbsoluteFill>
	);
};

/** Big kinetic caption that slams in over a shot (title-safe, legible on a phone). */
export const KineticText: React.FC<{txt: string; sub?: string; at?: number; hold?: number; align?: 'center' | 'left'}> = ({txt, sub, at = 6, hold, align = 'center'}) => {
	const frame = useCurrentFrame();
	const dur = useShotDuration();
	const end = hold ? at + hold : dur - 4;
	const t = interpolate(frame, [at, at + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const out = interpolate(frame, [end - 10, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const subT = interpolate(frame, [at + 8, at + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const shake = frame >= at && frame < at + 8 ? Math.sin((frame - at) * 3.1) * (8 - (frame - at)) * 1.2 : 0;
	return (
		<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: align === 'center' ? 'center' : 'flex-start', padding: '0 140px 120px', opacity: out}}>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(0deg, rgba(0,0,0,0.78), rgba(0,0,0,0))', opacity: t}} />
			<div
				style={{
					position: 'relative',
					fontFamily: P.font.display,
					fontSize: 168,
					lineHeight: 0.95,
					letterSpacing: 4,
					color: P.bone,
					textTransform: 'uppercase',
					textAlign: align,
					opacity: t,
					transform: `translateX(${shake}px) scale(${interpolate(t, [0, 1], [1.35, 1])})`,
					filter: `blur(${(1 - t) * 10}px)`,
					textShadow: `0 0 40px rgba(216,38,28,0.45), 0 6px 0 ${P.red}`,
				}}
			>
				{txt}
			</div>
			{sub ? (
				<div style={{position: 'relative', marginTop: 18, fontFamily: P.font.mono, fontSize: 38, fontWeight: 600, letterSpacing: 8, color: P.orange, textTransform: 'uppercase', opacity: subT, transform: `translateY(${(1 - subT) * 14}px)`, textShadow: '0 2px 10px #000'}}>
					{sub}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

/** Closing callback: the picture collapses like a CRT switching off, then the title answers itself. */
export const OutroCallback: React.FC<{id: string; srcFrom: number}> = ({id, srcFrom}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const off = 54;
	const sy = interpolate(frame, [off, off + 7], [1, 0.006], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.inOut});
	const sx = interpolate(frame, [off + 7, off + 14], [1, 0.002], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.inOut});
	const bright = interpolate(frame, [off, off + 7, off + 18], [1, 2.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const dot = interpolate(frame, [off + 12, off + 30], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const a = interpolate(frame, [off + 44, off + 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const b = interpolate(frame, [off + 104, off + 124], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: P.ease.out});
	const drift = interpolate(frame, [off + 44, off + 260], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{frame < off + 15 ? (
				<div style={{position: 'absolute', inset: 0, transform: `scale(${sx}, ${sy})`, filter: `brightness(${bright})`}}>
					<GameFrame id={id} box={{x: 0, y: 0, w: width, h: height}} srcFrom={srcFrom} muted />
					<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 4px)'}} />
				</div>
			) : null}
			{frame < off + 6 && hasFootage(id) ? <GameCredit platforms={[clipSpec(id).platform]} size={17} stacked style={{left: 34, bottom: 40, width: 250}} /> : null}
			<div style={{position: 'absolute', left: width / 2 - 6, top: height / 2 - 6, width: 12, height: 12, borderRadius: 6, background: '#fff', boxShadow: '0 0 30px 10px rgba(200,220,255,0.8)', opacity: frame > off + 12 ? dot : 0}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', transform: `scale(${1 + drift * 0.04})`}}>
				<div style={{fontFamily: P.font.display, fontSize: 150, letterSpacing: 6, color: P.bone, opacity: a, transform: `translateY(${(1 - a) * 24}px)`, lineHeight: 1}}>IT SHOULDN&apos;T HAVE WORKED.</div>
				<div style={{fontFamily: P.font.display, fontSize: 190, letterSpacing: 8, color: P.red, opacity: b, transform: `scale(${interpolate(b, [0, 1], [1.25, 1])})`, filter: `blur(${(1 - b) * 8}px)`, marginTop: 24, lineHeight: 1, textShadow: '0 0 60px rgba(216,38,28,0.5)'}}>IT DID.</div>
				<div style={{marginTop: 46, fontFamily: P.font.mono, fontSize: 34, letterSpacing: 10, color: P.dim, opacity: b}}>TEKKEN 3 · PLAYSTATION · 1998</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
