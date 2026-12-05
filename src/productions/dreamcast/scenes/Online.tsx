import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {theme} from '../../../glitchlab';
import {Callout, ChapterTag, CutFlash, DC, DotGlobe, ez, Kicker, Particles, Photo, Typed, Win} from '../parts';
import {sceneStart} from '../timing';

const S = sceneStart(1); // 389
const L = (abs: number) => abs - S;

/** 0:13.5–0:23 · Chapter 1: the modem in the box → chat / race / fight → Phantasy Star Online. */
export const Online: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void, overflow: 'hidden'}}>
		<Win from={0} to={L(501)}>
			<Modem />
		</Win>
		<Win from={L(501)} to={L(578)}>
			<Triptych />
		</Win>
		<Win from={L(578)} to={400}>
			<Pso />
		</Win>
		<ChapterTag index="01" title="Online out of the box" start={L(407)} end={L(498)} />
		<CutFlash at={L(501)} seed="o1" />
		<CutFlash at={L(578)} seed="o2" />
	</AbsoluteFill>
);

const Modem: React.FC = () => {
	const f = useCurrentFrame();
	const orbit = ez(f, [0, 112], [-28, -6], theme.ease.inOut);
	const push = ez(f, [0, 112], [0.92, 1.1], theme.ease.inOut);
	const wave = new Array(97).fill(0).map((_, i) => {
		const x = i * 20;
		const amp = 40 * Math.sin(i * 0.5 + f * 0.6) * Math.sin(i * 0.11 + f * 0.05) + (random(`w${i}${Math.floor(f / 2)}`) - 0.5) * 24;
		return `${x},${amp}`;
	});
	return (
		<AbsoluteFill>
			{/* blueprint paper */}
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(rgba(0,224,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,224,255,.07) 1px, transparent 1px)`,
					backgroundSize: '48px 48px',
					backgroundPosition: `${f * 0.6}px ${f * 0.3}px`,
				}}
			/>
			<Particles count={30} seed="md" depth={0.1} color={theme.color.cyan} />
			<AbsoluteFill style={{perspective: 1600, scale: push, transformOrigin: '60% 50%'}}>
				<svg width={1920} height={1080} style={{position: 'absolute', rotate: `${f * 0.4}deg`, transformOrigin: '1160px 540px'}}>
					<circle cx={1160} cy={540} r={430} fill="none" stroke={theme.color.cyan} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="6 14" />
					<circle cx={1160} cy={540} r={360} fill="none" stroke={DC.orange} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="120 40" />
				</svg>
				<div style={{position: 'absolute', left: 760, top: 170, width: 800, rotate: `y ${orbit}deg`, transformStyle: 'preserve-3d'}}>
					<Photo src="modem.png" style={{position: 'relative', width: 800}} />
				</div>
			</AbsoluteFill>
			<Callout x={1000} y={330} dx={-260} dy={-60} start={30} label="DIAL-UP MODEM" sub="IN EVERY BOX" align="right" />
			<Callout x={1290} y={760} dx={110} dy={110} start={52} label="56K · NORTH AMERICA" sub="33.6K · JAPAN / EUROPE" />
			<svg width={1920} height={200} style={{position: 'absolute', left: 0, top: 900, opacity: ez(f, [10, 30], [0, 0.8])}}>
				<polyline points={wave.join(' ')} transform="translate(0,100)" fill="none" stroke={theme.color.cyan} strokeWidth={2} />
			</svg>
			<Kicker text="HANDSHAKE · DIAL-UP" color={theme.color.cyan} style={{position: 'absolute', left: 110, bottom: 190, opacity: ez(f, [14, 30], [0, 1])}} />
		</AbsoluteFill>
	);
};

const PANELS = [
	{word: 'CHAT', at: 0, hue: DC.blue},
	{word: 'RACE', at: 22, hue: DC.orange},
	{word: 'FIGHT', at: 40, hue: theme.color.signal},
];

const Triptych: React.FC = () => {
	const f = useCurrentFrame() - L(501);
	return (
		<AbsoluteFill style={{background: theme.color.void}}>
			{PANELS.map((p, i) => {
				const r = ez(f, [p.at, p.at + 12], [0, 1], theme.ease.snap);
				const w = 700;
				return (
					<div
						key={p.word}
						style={{
							position: 'absolute',
							top: -60,
							height: 1200,
							left: -80 + i * 690,
							width: w,
							transform: 'skewX(-8deg)',
							overflow: 'hidden',
							clipPath: `inset(${(1 - r) * 100}% 0 0 0)`,
							borderRight: `6px solid ${theme.color.void}`,
						}}
					>
						<div style={{position: 'absolute', inset: 0, transform: 'skewX(8deg) scale(1.2)', background: `linear-gradient(160deg, ${p.hue}55, ${theme.color.void} 70%)`}}>
							<PanelBody kind={p.word} f={f - p.at} />
						</div>
						<div style={{position: 'absolute', left: 120, bottom: 170, transform: 'skewX(8deg)', fontFamily: theme.font.display, fontSize: 170, color: theme.color.ink, translate: `0 ${(1 - r) * 80}px`}}>{p.word}</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const PanelBody: React.FC<{kind: string; f: number}> = ({kind, f}) => {
	if (kind === 'CHAT') {
		const lines = ['> GG!', '> ANYONE UP FOR A RUN?', '> BRB, MOM NEEDS THE PHONE'];
		return (
			<>
				<div style={{position: 'absolute', left: 150, top: 240, display: 'flex', flexDirection: 'column', gap: 18}}>
					{lines.map((l, i) => (
						<Typed key={l} text={l} start={i * 14} cps={34} cursor={i === 2} style={{fontSize: 30, color: i === 1 ? theme.color.cyan : theme.color.ink}} />
					))}
				</div>
				<Photo src="keyboard.png" style={{width: 820, left: 40, top: 520, rotate: '-6deg', translate: `${-f * 1.2}px 0`}} />
			</>
		);
	}
	if (kind === 'RACE') {
		return (
			<>
				<AbsoluteFill style={{backgroundImage: `repeating-linear-gradient(90deg, transparent 0 60px, rgba(255,255,255,.14) 60px 64px)`, backgroundPositionX: -f * 40, maskImage: 'radial-gradient(ellipse at 50% 45%, transparent 18%, black 60%)'}} />
				<div style={{position: 'absolute', left: 180, top: 260, fontFamily: theme.font.mono, color: theme.color.ink}}>
					<div style={{fontSize: 30, letterSpacing: '0.2em', opacity: 0.7}}>LAP 2/3</div>
					<div style={{fontSize: 84, fontWeight: 700}}>{`1:${String(12 + Math.floor(f / 30)).padStart(2, '0')}.${String(Math.floor(((f % 30) / 30) * 100)).padStart(2, '0')}`}</div>
					<div style={{fontSize: 30, color: DC.orange, marginTop: 10}}>P1 ▲ +0.42</div>
				</div>
			</>
		);
	}
	const hp = (k: number) => ez(f, [10 + k * 6, 60], [1, k ? 0.3 : 0.55]);
	return (
		<div style={{position: 'absolute', left: 140, top: 270, width: 480}}>
			{[0, 1].map((k) => (
				<div key={k} style={{marginBottom: 26}}>
					<div style={{fontFamily: theme.font.mono, fontSize: 24, color: theme.color.ink, letterSpacing: '0.2em'}}>{k ? 'P2 · TOKYO' : 'P1 · OHIO'}</div>
					<div style={{height: 26, border: `2px solid ${theme.color.ink}`, marginTop: 6}}>
						<div style={{height: '100%', width: `${hp(k) * 100}%`, background: k ? theme.color.cyan : theme.color.signal}} />
					</div>
				</div>
			))}
			<div style={{fontFamily: theme.font.display, fontSize: 120, color: theme.color.amber, textAlign: 'center', scale: `${1 + Math.max(0, 1 - f / 8) * 0.6}`}}>VS</div>
		</div>
	);
};

const Pso: React.FC = () => {
	const f = useCurrentFrame() - L(578);
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 62% 50%, #0b1a33 0%, ${theme.color.void} 65%)`}}>
			<Particles count={60} seed="ps" depth={0} color={theme.color.cyan} />
			<div style={{position: 'absolute', left: 1000, top: 140, scale: ez(f, [0, 110], [0.9, 1.12], theme.ease.inOut)}}>
				<DotGlobe size={820} spin={0.7} arcs={16} arcStart={L(578) + 4} arcEvery={5} dots={900} />
			</div>
			<div style={{position: 'absolute', left: 110, top: 600}}>
				<Kicker text="DEC 2000 · SONIC TEAM" color={DC.orange} style={{opacity: ez(f, [6, 18], [0, 1])}} />
				<div style={{fontFamily: theme.font.display, fontSize: 150, lineHeight: 0.92, color: theme.color.ink, marginTop: 14, clipPath: `inset(0 ${ez(f, [4, 26], [100, 0], theme.ease.snap)}% 0 0)`}}>
					PHANTASY STAR
					<br />
					<span style={{color: theme.color.cyan}}>ONLINE</span>
				</div>
				<div style={{fontFamily: theme.font.mono, fontSize: 26, letterSpacing: '0.16em', color: theme.color.inkDim, marginTop: 20}}>
					<Typed text="CONSOLE ONLINE RPG · CROSS-REGION PARTIES" start={30} cps={45} cursor={false} />
				</div>
			</div>
			<Particles count={10} seed="psf" depth={1} color={DC.orange} />
		</AbsoluteFill>
	);
};
