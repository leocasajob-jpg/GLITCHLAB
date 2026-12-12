import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {P} from '../tekken3-ps1/palette';
import {cachedHeight, Illustrative, VCached, YELLOW} from './Vertical';

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...C, easing: P.ease.out});
const mono = (size: number, color: string = P.dim): React.CSSProperties => ({fontFamily: P.font.mono, fontSize: size, letterSpacing: size * 0.12, color, textTransform: 'uppercase'});

/** Hardware spec card: the arcade board alone, or arcade vs PlayStation with animated bars. */
export const SpecCard: React.FC<{v: 'arcade' | 'versus'}> = ({v}) => {
	const f = useCurrentFrame();
	const rows =
		v === 'arcade'
			? [
					{k: 'CPU', a: '48 MHz', av: 1},
					{k: 'Video memory', a: '2 MB', av: 1},
					{k: 'Game data', a: 'On ROM chips', av: 1},
				]
			: [
					{k: 'CPU', a: '48 MHz', av: 1, b: '~34 MHz', bv: 33.87 / 48},
					{k: 'Video memory', a: '2 MB', av: 1, b: '1 MB', bv: 0.5},
					{k: 'Game data', a: 'ROM chips', av: 1, b: 'Loaded from CD', bv: 0.3},
				];
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 290, height: 860, display: 'flex', flexDirection: 'column', gap: v === 'versus' ? 18 : 34}}>
			<div style={{opacity: ease(f, 0, 12)}}>
				<div style={{...mono(28)}}>{v === 'arcade' ? 'Arcade board · 1997' : 'Same CPU family · different budget'}</div>
				<div style={{fontFamily: P.font.display, fontSize: 104, lineHeight: 1.05, color: P.bone, marginTop: 8}}>
					{v === 'arcade' ? (
						<>
							Namco <span style={{color: P.arcade}}>System 12</span>
						</>
					) : (
						<>
							<span style={{color: P.arcade}}>Arcade</span> vs <span style={{color: P.ps1}}>PS1</span>
						</>
					)}
				</div>
			</div>
			{rows.map((r, i) => {
				const at = 14 + i * 14;
				const t = ease(f, at, at + 22);
				return (
					<div key={r.k} style={{opacity: ease(f, at, at + 8), display: 'flex', flexDirection: 'column', gap: 8}}>
						<div style={{...mono(30, P.bone), fontWeight: 700}}>{r.k}</div>
						<Bar color={P.arcade} frac={r.av * t} label={r.a} />
						{'b' in r && r.b ? <Bar color={P.ps1} frac={(r.bv ?? 0) * t} label={r.b} /> : null}
					</div>
				);
			})}
			<div style={{...mono(22), marginTop: 6, opacity: ease(f, 50, 62)}}>Sources: Namco System 12 and PlayStation spec listings</div>
		</div>
	);
};

const Bar: React.FC<{color: string; frac: number; label: string}> = ({color, frac, label}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 22, height: 62}}>
		<div style={{width: 600, height: 46, background: 'rgba(238,233,224,0.08)', position: 'relative'}}>
			<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${frac * 100}%`, background: color, boxShadow: `0 0 24px ${color}88`}} />
		</div>
		<div style={{fontFamily: P.font.sans, fontWeight: 700, fontSize: 46, color: P.bone, whiteSpace: 'nowrap'}}>{label}</div>
	</div>
);

/** Quote card (captions are off on these beats: the card carries the words). Optional 3D cache clip below. */
export const QuoteCard: React.FC<{text: string; hi?: string; who: string; under?: {file: string; from: number; cx: number; cw: number}}> = ({text, hi, who, under}) => {
	const f = useCurrentFrame();
	const parts = hi && text.includes(hi) ? text.split(hi) : [text];
	const top = under ? 290 : 520;
	return (
		<>
			<div style={{position: 'absolute', left: 80, right: 80, top, opacity: ease(f, 0, 14), transform: `translateY(${(1 - ease(f, 0, 14)) * 20}px)`}}>
				<div style={{fontFamily: P.font.display, fontSize: 150, lineHeight: 0.6, color: P.red, height: 70}}>“</div>
				<div style={{fontFamily: P.font.sans, fontWeight: 700, fontSize: under ? 64 : 92, lineHeight: 1.18, color: P.bone}}>
					{parts.length > 1 ? (
						<>
							{parts[0].replace(/^“/, '')}
							<span style={{color: P.orange}}>{hi}</span>
							{parts[1]}
						</>
					) : (
						text.replace(/^“/, '')
					)}
				</div>
				<div style={{...mono(28), marginTop: 26}}>— {who}</div>
			</div>
			{under ? (
				<div style={{opacity: ease(f, 10, 24)}}>
					<VCached file={under.file} src={under.from} box={{y: 760}} cx={under.cx} cw={under.cw} />
					<Illustrative y={760 + cachedHeight(under.cw) + 10} text="Illustrative · not Namco's documented method" />
				</div>
			) : null}
		</>
	);
};

/** GameSpot score card: 9.9 counts up. */
export const ScoreCard: React.FC<{sub?: string}> = ({sub}) => {
	const f = useCurrentFrame();
	const t = ease(f, 6, 40);
	const v = (9.9 * t).toFixed(1);
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 340, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
			<div style={{...mono(32, P.bone), fontWeight: 700, opacity: ease(f, 0, 10)}}>GameSpot · PS1 review · 1998</div>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 16, transform: `scale(${interpolate(f, [16, 30], [1.25, 1], {...C, easing: P.ease.out})})`}}>
				<div style={{fontFamily: P.font.display, fontSize: 400, lineHeight: 1, color: P.orange, textShadow: `0 0 60px ${P.orange}55`}}>{v}</div>
				<div style={{fontFamily: P.font.display, fontSize: 110, color: P.dim}}>/10</div>
			</div>
			{sub ? <div style={{fontFamily: P.font.sans, fontWeight: 700, fontSize: 44, color: P.bone, textAlign: 'center', opacity: ease(f, 30, 44)}}>{sub}</div> : null}
			<div style={{...mono(22), opacity: ease(f, 30, 44)}}>GameSpot, 30 March 1998</div>
		</div>
	);
};

/** Tekken Ball's origin in three steps (Harada, PlayStation Blog 2017). */
export const StepsCard: React.FC = () => {
	const f = useCurrentFrame();
	const steps = ['A mode to teach air combos', 'Played with a beach ball', 'Its own popular mode'];
	return (
		<div style={{position: 'absolute', left: 90, right: 90, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 26}}>
			{steps.map((s, i) => {
				const at = 4 + i * 18;
				const t = ease(f, at, at + 12);
				const last = i === steps.length - 1;
				return (
					<React.Fragment key={s}>
						<div style={{opacity: t, transform: `translateY(${(1 - t) * 24}px)`, fontFamily: P.font.sans, fontWeight: 700, fontSize: 56, lineHeight: 1.15, color: last ? P.black : P.bone, background: last ? P.orange : 'rgba(10,10,14,0.7)', border: `3px solid ${last ? P.orange : P.steel}`, padding: '30px 34px'}}>
							{s}
						</div>
						{!last ? <div style={{opacity: t, fontFamily: P.font.display, fontSize: 64, color: YELLOW, textAlign: 'center', lineHeight: 0.9}}>↓</div> : null}
					</React.Fragment>
				);
			})}
			<div style={{...mono(22), opacity: ease(f, 40, 52)}}>Based on Katsuhiro Harada · PlayStation Blog, 2017</div>
		</div>
	);
};
