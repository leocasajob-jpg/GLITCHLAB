import React from 'react';
import {AbsoluteFill, random, Sequence, useCurrentFrame} from 'remotion';
import {CameraShake, DataCallout, remocn, theme} from '../../../glitchlab';
import {ChapterTag, CutFlash, DC, ez, Kicker, Particles, Photo, Win} from '../parts';
import {sceneStart} from '../timing';

const S = sceneStart(4); // 1188
const L = (abs: number) => abs - S;

/** 0:40.2–0:50.4 · Chapter 4: the boss fight Sega lost → March 2001 → ~9.1M units. */
export const Fall: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void, overflow: 'hidden'}}>
		<Win from={0} to={L(1346)}>
			<Backdrop />
			<Sequence from={L(1206)} durationInFrames={140} layout="none">
				<CameraShake intensity={2} impactAt={30}>
					<remocn.BossBar
						boss="SEGA DREAMCAST"
						tag="FINAL STAGE"
						hits={[
							{label: 'PS2 HYPE', damage: 420},
							{label: 'PIRACY', damage: 300},
							{label: 'LOSSES', damage: 280},
						]}
						hitGap={33}
						defeated="DISCONTINUED"
						accent={theme.color.signal}
						background="transparent"
						logo={<span style={{fontFamily: theme.font.mono, fontSize: 22, letterSpacing: '0.3em', color: theme.color.ink}}>GLITCHLAB</span>}
					/>
				</CameraShake>
			</Sequence>
		</Win>
		<Win from={L(1346)} to={330}>
			<Ending />
		</Win>
		<ChapterTag index="04" title="Game over" start={L(1208)} end={L(1236)} />
		<CutFlash at={L(1346)} seed="f1" />
	</AbsoluteFill>
);

const Backdrop: React.FC = () => {
	const f = useCurrentFrame();
	const hits = [L(1236), L(1269), L(1302)];
	const k = hits.reduce((a, h) => Math.max(a, f >= h ? Math.max(0, 1 - (f - h) / 8) : 0), 0);
	return (
		<AbsoluteFill>
			<Photo
				src="console.png"
				style={{
					width: 1500,
					left: 210,
					top: 160,
					filter: `grayscale(1) brightness(${0.32 + k * 0.4}) contrast(1.2)`,
					scale: ez(f, [0, 160], [1.15, 1.0]),
					translate: `${(random(`bx${f}`) - 0.5) * 30 * k}px 0`,
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, transparent 20%, ${theme.color.void} 75%)`}} />
			<AbsoluteFill style={{background: theme.color.signal, mixBlendMode: 'multiply', opacity: 0.35 + k * 0.3}} />
			<Particles count={40} seed="fa" depth={0.3} color="#888" speed={0.5} />
		</AbsoluteFill>
	);
};

const Ending: React.FC = () => {
	const f = useCurrentFrame() - L(1346);
	const dim = ez(f, [100, 166], [1, 0.55]);
	return (
		<AbsoluteFill style={{background: '#050506'}}>
			{/* the console, taken apart: inverted to a ghostly negative, slow pull-back */}
			<AbsoluteFill style={{opacity: dim}}>
				<Photo
					src="deconstructed.jpg"
					shadow={false}
					style={{
						width: 1920,
						left: 0,
						top: -100,
						filter: 'invert(1) grayscale(1) contrast(1.4) brightness(.55)',
						scale: ez(f, [0, 166], [1.3, 1.02], theme.ease.inOut),
						rotate: `${ez(f, [0, 166], [3, 0])}deg`,
					}}
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{background: `linear-gradient(90deg, rgba(5,5,6,.92) 0%, rgba(5,5,6,.3) 60%, transparent)`}} />
			<div style={{position: 'absolute', left: 110, top: 220}}>
				<Kicker text="SEGA EXITS HARDWARE" color={theme.color.signal} style={{opacity: ez(f, [4, 14], [0, 1])}} />
				<div style={{fontFamily: theme.font.display, fontSize: 210, lineHeight: 0.9, color: theme.color.ink, marginTop: 14, clipPath: `inset(0 ${ez(f, [2, 24], [100, 0], theme.ease.snap)}% 0 0)`}}>
					MARCH 2001
				</div>
				<div style={{fontFamily: theme.font.sans, fontWeight: 700, fontSize: 44, letterSpacing: '0.18em', color: theme.color.signal, marginTop: 6, opacity: ez(f, [14, 26], [0, 1])}}>PRODUCTION ENDS</div>
			</div>
			<Sequence from={L(1440)} layout="none">
				<div style={{position: 'absolute', left: 110, top: 640}}>
					<DataCallout value={9.13} decimals={2} suffix="M" label="Consoles sold · 1998–2001" color={DC.orange} duration={40} />
				</div>
			</Sequence>
			<SignalLoss start={150} />
		</AbsoluteFill>
	);
};

/** Brief CRT collapse at the end of the chapter. */
const SignalLoss: React.FC<{start: number}> = ({start}) => {
	const f = useCurrentFrame() - L(1346);
	if (f < start) return null;
	const p = ez(f, [start, start + 14], [0, 1], theme.ease.snap);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: '#000', clipPath: `inset(0 0 ${100 - p * 50}% 0)`}} />
			<AbsoluteFill style={{background: '#000', clipPath: `inset(${100 - p * 50}% 0 0 0)`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 538, height: 4, background: '#fff', opacity: p * (1 - ez(f, [start + 14, start + 20], [0, 1])), boxShadow: '0 0 30px #fff'}} />
		</AbsoluteFill>
	);
};
