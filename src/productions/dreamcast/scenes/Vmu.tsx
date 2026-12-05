import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {MaskReveal, theme} from '../../../glitchlab';
import {ChapterTag, CutFlash, DC, ez, Kicker, Particles, Photo, PixelLcd, Typed, Win} from '../parts';
import {sceneStart} from '../timing';

const S = sceneStart(2); // 676
const L = (abs: number) => abs - S;

/** 0:23–0:31.6 · Chapter 2: the memory card with a screen → pocket console → second screen. */
export const Vmu: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void, overflow: 'hidden'}}>
		<Win from={0} to={L(790)}>
			<Controller />
		</Win>
		<Win from={L(772)} to={L(852)}>
			<MaskReveal shape="iris" start={L(772)} duration={18}>
				<Sheet />
			</MaskReveal>
		</Win>
		<Win from={L(852)} to={300}>
			<SecondScreen />
		</Win>
		<ChapterTag index="02" title="The screen in your hand" start={L(694)} end={L(770)} />
		<CutFlash at={L(852)} seed="v1" />
	</AbsoluteFill>
);

const Controller: React.FC = () => {
	const f = useCurrentFrame();
	// Push from a three-quarter view into the VMU slot.
	const push = ez(f, [0, 110], [1, 2.1], theme.ease.inOut);
	const tilt = ez(f, [0, 110], [18, 0], theme.ease.inOut);
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 55% 45%, #1a1430 0%, ${theme.color.void} 70%)`}}>
			<Particles count={40} seed="vc" depth={0.1} color={DC.orange} />
			<AbsoluteFill style={{perspective: 1800, scale: push, transformOrigin: '60.8% 25.5%'}}>
				<div style={{position: 'absolute', left: 760, top: 60, width: 800, rotate: `x ${tilt}deg`}}>
					<Photo src="controller.png" style={{position: 'relative', width: 800}} />
				</div>
			</AbsoluteFill>
			<Win from={20} to={96}>
				<Reticle x={1168} y={276} start={20} />
			</Win>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, background: `linear-gradient(0deg, ${theme.color.void} 30%, transparent)`, opacity: ez(f, [26, 40], [0, 1]) * ez(f, [88, 96], [1, 0])}} />
			<div style={{position: 'absolute', right: 120, bottom: 130, textAlign: 'right', opacity: ez(f, [30, 42], [0, 1]) * ez(f, [88, 96], [1, 0])}}>
				<Kicker text="VISUAL MEMORY UNIT" color={DC.orange} style={{justifyContent: 'flex-end'}} />
				<div style={{fontFamily: theme.font.display, fontSize: 96, color: theme.color.ink, marginTop: 8}}>A SCREEN ON THE PAD</div>
			</div>
		</AbsoluteFill>
	);
};

const Reticle: React.FC<{x: number; y: number; start: number}> = ({x, y, start}) => {
	const f = useCurrentFrame();
	const p = ez(f, [start, start + 14], [0, 1], theme.ease.snap);
	const s = 260 - p * 140;
	return (
		<svg width={1920} height={1080} style={{position: 'absolute', rotate: `${(1 - p) * 45}deg`, transformOrigin: `${x}px ${y}px`}}>
			{[0, 90, 180, 270].map((a) => (
				<path key={a} d={`M${x - s / 2},${y - s / 2 + 34} L${x - s / 2},${y - s / 2} L${x - s / 2 + 34},${y - s / 2}`} stroke={DC.orange} strokeWidth={5} fill="none" transform={`rotate(${a} ${x} ${y})`} />
			))}
			<circle cx={x} cy={y} r={6} fill={DC.orange} opacity={p} />
		</svg>
	);
};

const SPECS = [
	{k: 'DISPLAY', v: '48 × 32 PIXEL LCD'},
	{k: 'MEMORY', v: '128 KB FLASH'},
	{k: 'INPUT', v: 'D-PAD + 2 BUTTONS'},
	{k: 'MODE', v: 'POCKET MINI-GAMES'},
];

/** Light "product sheet" composition — a deliberate palette break. */
const Sheet: React.FC = () => {
	const f = useCurrentFrame() - L(772);
	const ink = '#15151A';
	return (
		<AbsoluteFill style={{background: DC.paper}}>
			<AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(0,0,0,.09) 1.5px, transparent 1.5px)', backgroundSize: '26px 26px', backgroundPosition: `${-f}px 0`}} />
			<div style={{position: 'absolute', left: 120, top: 150, width: 470, height: 620, overflow: 'hidden', borderRadius: 6, translate: `0 ${ez(f, [0, 30], [60, 0])}px`}}>
				<Photo src="vmu.jpg" shadow={false} style={{width: 470, top: 0, mixBlendMode: 'multiply', scale: ez(f, [0, 90], [1.05, 1.15])}} />
			</div>
			<div style={{position: 'absolute', left: 680, top: 140, padding: 22, background: '#2C3328', borderRadius: 18, boxShadow: '0 30px 60px rgba(0,0,0,.35)', rotate: `${ez(f, [0, 40], [-4, 0])}deg`, scale: ez(f, [0, 30], [0.9, 1])}}>
				<PixelLcd cell={14} />
			</div>
			<div style={{position: 'absolute', left: 700, top: 640, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 60, rowGap: 22, width: 1100}}>
				{SPECS.map((s, i) => (
					<div key={s.k} style={{borderTop: `3px solid ${ink}`, paddingTop: 10, opacity: ez(f, [10 + i * 7, 20 + i * 7], [0, 1])}}>
						<div style={{fontFamily: theme.font.mono, fontSize: 20, letterSpacing: '0.25em', color: DC.orange}}>{s.k}</div>
						<Typed text={s.v} start={14 + i * 7} cps={45} cursor={false} style={{fontSize: 34, color: ink, fontWeight: 700}} />
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 120, top: 800, fontFamily: theme.font.display, fontSize: 96, color: ink, lineHeight: 1}}>
				VMU <span style={{color: DC.orange}}>· 1998</span>
			</div>
		</AbsoluteFill>
	);
};

const SecondScreen: React.FC = () => {
	const f = useCurrentFrame() - L(852);
	const tl = ez(f, [36, 70], [0, 1], theme.ease.inOut);
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, #0c0f18, ${theme.color.void})`}}>
			<Particles count={30} seed="ss" depth={0.2} />
			{/* TV */}
			<div style={{position: 'absolute', left: 130, top: 150, width: 900, height: 540, borderRadius: 26, border: '14px solid #1c1c22', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.6)', translate: `${ez(f, [0, 20], [-80, 0])}px 0`}}>
				<AbsoluteFill style={{background: '#1f6b34', backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 86px, rgba(255,255,255,.5) 86px 90px)', backgroundPositionX: -f * 1.5}} />
				{[0, 1, 2, 3, 4].map((i) => (
					<div key={i} style={{position: 'absolute', left: 300 + i * 70, top: 220 + (i % 2) * 90, fontFamily: theme.font.mono, fontWeight: 700, fontSize: 44, color: i < 3 ? '#fff' : DC.orange}}>
						{i < 3 ? 'O' : 'X'}
					</div>
				))}
				<div style={{position: 'absolute', left: 24, top: 20, fontFamily: theme.font.mono, fontSize: 24, color: '#fff', letterSpacing: '0.2em'}}>SHARED TV · EVERYONE SEES</div>
			</div>
			{/* Controller + private screen */}
			<div style={{position: 'absolute', left: 1130, top: 170, translate: `${ez(f, [4, 24], [100, 0])}px 0`}}>
				<div style={{padding: 16, background: '#2C3328', borderRadius: 14, boxShadow: `0 0 50px ${DC.orange}55`}}>
					<PixelLcd cell={12} mode="play" />
				</div>
				<div style={{fontFamily: theme.font.mono, fontSize: 24, color: DC.orange, letterSpacing: '0.2em', marginTop: 20}}>PRIVATE · ON YOUR PAD</div>
			</div>
			{/* 1998 → 2012 */}
			<div style={{position: 'absolute', left: 130, right: 130, top: 800, height: 140}}>
				<div style={{position: 'absolute', top: 54, left: 0, height: 3, width: `${tl * 100}%`, background: `linear-gradient(90deg, ${DC.orange}, ${theme.color.cyan})`}} />
				<div style={{position: 'absolute', left: 0, top: 0, fontFamily: theme.font.display, fontSize: 48, color: DC.orange}}>1998 · VMU</div>
				<div style={{position: 'absolute', right: 0, top: 0, textAlign: 'right', fontFamily: theme.font.display, fontSize: 48, color: theme.color.cyan, opacity: ez(f, [62, 72], [0, 1])}}>2012 · WII U GAMEPAD</div>
				<div style={{position: 'absolute', left: '44%', top: 78, fontFamily: theme.font.mono, fontSize: 30, color: theme.color.ink, letterSpacing: '0.2em', opacity: ez(f, [70, 80], [0, 1])}}>+14 YEARS</div>
			</div>
			<Kicker text="SECOND SCREEN · DECADES EARLY" color={DC.orange} style={{position: 'absolute', left: 130, top: 92, opacity: ez(f, [6, 16], [0, 1])}} />
		</AbsoluteFill>
	);
};
