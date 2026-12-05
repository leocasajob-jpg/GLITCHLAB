import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {theme} from '../../../glitchlab';
import {CutFlash, DC, DotGlobe, ez, FloorGrid, GlitchText, Kicker, Particles, Photo, PixelLcd, Spiral, Win} from '../parts';
import {sceneStart} from '../timing';

const S = sceneStart(5); // 1490
const L = (abs: number) => abs - S;
const END = L(1734);

/** 0:50.4–1:00 · Legacy: color returns → three ideas that became standard → title → GLITCHLAB end card. */
export const Outro: React.FC = () => (
	<AbsoluteFill style={{background: theme.color.void, overflow: 'hidden'}}>
		<Win from={0} to={L(1592)}>
			<Hero />
		</Win>
		<Win from={L(1586)} to={END}>
			<Legacy />
		</Win>
		<Win from={END} to={400}>
			<EndCard />
		</Win>
		<CutFlash at={END} seed="e1" />
	</AbsoluteFill>
);

const Hero: React.FC = () => {
	const f = useCurrentFrame();
	const sat = ez(f, [20, 100], [0, 1], theme.ease.inOut);
	const sweep = ez(f, [30, 100], [-30, 130], theme.ease.inOut);
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 60%, #14101c 0%, ${theme.color.void} 70%)`}}>
			<FloorGrid opacity={0.18 * sat} speed={0.8} />
			<AbsoluteFill style={{perspective: 2000}}>
				<div style={{position: 'absolute', left: 360, top: 230, width: 1200, rotate: `y ${ez(f, [0, 102], [-14, 8], theme.ease.inOut)}deg`, scale: ez(f, [0, 102], [0.92, 1.05])}}>
					<Photo src="console.png" style={{position: 'relative', width: 1200, filter: `grayscale(${1 - sat}) brightness(${0.45 + sat * 0.55}) drop-shadow(0 50px 60px rgba(0,0,0,.7))`}} />
					<div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 10}%, rgba(255,240,220,.35) ${sweep}%, transparent ${sweep + 10}%)`, mixBlendMode: 'overlay'}} />
				</div>
			</AbsoluteFill>
			<div style={{position: 'absolute', left: 110, top: 110, opacity: ez(f, [20, 34], [0, 1])}}>
				<Kicker text="1998 — 2001" color={DC.orange} />
			</div>
			<Particles count={30} seed="oh" depth={0.2} color={DC.orange} />
		</AbsoluteFill>
	);
};

const CARDS = [
	{title: 'ONLINE PLAY', at: L(1592), icon: 'globe'},
	{title: 'SECOND SCREENS', at: L(1627), icon: 'lcd'},
	{title: 'CONNECTED WORLDS', at: L(1658), icon: 'net'},
] as const;

const Icon: React.FC<{kind: string}> = ({kind}) => {
	if (kind === 'globe') return <DotGlobe size={240} spin={1.2} arcs={5} arcStart={L(1600)} arcEvery={7} dots={350} />;
	if (kind === 'lcd')
		return (
			<div style={{padding: 8, background: '#2C3328', borderRadius: 8}}>
				<PixelLcd cell={5} />
			</div>
		);
	return (
		<div style={{rotate: '0deg'}}>
			<Spiral size={220} progress={1} width={10} color={theme.color.cyan} />
		</div>
	);
};

const Legacy: React.FC = () => {
	const f = useCurrentFrame();
	const exit = ez(f, [L(1700), L(1712)], [0, 1], theme.ease.inOut);
	const t0 = L(1702);
	return (
		<AbsoluteFill style={{background: theme.color.void}}>
			<FloorGrid color={theme.color.cyan} opacity={0.16} speed={2} horizon={760} />
			<Particles count={40} seed="lg" depth={0.1} color={theme.color.cyan} />
			<AbsoluteFill style={{perspective: 1400, opacity: 1 - exit, filter: exit > 0 ? `blur(${exit * 16}px)` : undefined, scale: 1 + exit * 0.3}}>
				{CARDS.map((c, i) => {
					const p = ez(f, [c.at, c.at + 18], [0, 1], theme.ease.out);
					return (
						<div
							key={c.title}
							style={{
								position: 'absolute',
								left: 150 + i * 560,
								top: 220,
								width: 500,
								height: 600,
								background: 'linear-gradient(160deg, rgba(255,255,255,.08), rgba(255,255,255,.02))',
								border: `2px solid ${i === 1 ? DC.orange : 'rgba(255,255,255,.25)'}`,
								borderRadius: 18,
								opacity: p,
								translate: `0 ${(1 - p) * 120}px ${(1 - p) * -700}px`,
								rotate: `y ${(1 - p) * 40}deg`,
								display: 'flex',
								flexDirection: 'column',
								alignItems: 'center',
								justifyContent: 'space-between',
								padding: '50px 30px',
								boxShadow: '0 30px 80px rgba(0,0,0,.5)',
							}}
						>
							<div style={{height: 260, display: 'flex', alignItems: 'center'}}>
								<Icon kind={c.icon} />
							</div>
							<div style={{textAlign: 'center'}}>
								<div style={{fontFamily: theme.font.display, fontSize: 64, color: theme.color.ink, lineHeight: 1}}>{c.title}</div>
								<div style={{fontFamily: theme.font.mono, fontSize: 22, letterSpacing: '0.2em', color: DC.orange, marginTop: 14}}>DREAMCAST 1999 → STANDARD TODAY</div>
							</div>
						</div>
					);
				})}
			</AbsoluteFill>
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: ez(f, [t0, t0 + 4], [0, 1])}}>
				<div style={{display: 'flex', gap: 34}}>
					{['IT', 'SAW', 'THE', 'FUTURE', 'FIRST.'].map((w, i) => {
						const p = ez(f, [t0 + i * 3, t0 + i * 3 + 8], [0, 1], theme.ease.snap);
						return (
							<div key={w} style={{fontFamily: theme.font.display, fontSize: 170, color: w === 'FUTURE' ? DC.orange : theme.color.ink, opacity: p, scale: `${1.6 - p * 0.6}`, filter: `blur(${(1 - p) * 10}px)`}}>
								{w}
							</div>
						);
					})}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const EndCard: React.FC = () => {
	const f = useCurrentFrame() - END;
	return (
		<AbsoluteFill style={{background: theme.color.void, justifyContent: 'center', alignItems: 'center'}}>
			<FloorGrid color={theme.color.signal} opacity={0.2} speed={1.5} horizon={720} />
			<div style={{position: 'absolute', left: 960 - 360, top: 540 - 360, opacity: 0.25, rotate: `${f * 0.6}deg`}}>
				<Spiral size={720} progress={ez(f, [0, 30], [0, 1])} width={4} color={theme.color.signal} />
			</div>
			<div style={{scale: ez(f, [0, 66], [1.1, 1]), textAlign: 'center'}}>
				<GlitchText text="GLITCHLAB" size={230} hits={[0, 20, 44]} style={{letterSpacing: '0.04em'}} />
				<div style={{fontFamily: theme.font.mono, fontSize: 30, letterSpacing: '0.45em', color: theme.color.signal, marginTop: 20, opacity: ez(f, [8, 20], [0, 1])}}>GAMING HISTORY, DECODED</div>
			</div>
			<div style={{position: 'absolute', bottom: 60, left: 0, right: 0, textAlign: 'center', fontFamily: theme.font.mono, fontSize: 17, color: theme.color.inkDim, letterSpacing: '0.08em', opacity: ez(f, [14, 26], [0, 1])}}>
				HARDWARE PHOTOS: EVAN-AMOS / WIKIMEDIA COMMONS (PUBLIC DOMAIN) · NARRATION: KOKORO TTS · MUSIC &amp; SFX: ORIGINAL · ALL GRAPHICS RECREATED
			</div>
		</AbsoluteFill>
	);
};
