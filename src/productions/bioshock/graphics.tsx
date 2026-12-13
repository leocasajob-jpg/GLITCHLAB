/** Information graphics for the BioShock documentary (complementary to the footage, never in place of it). */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {C, DecoCorners, DecoRule, F, Still, ramp, useLife, ease} from './kit';
import {GameplayCredit} from '../../glitchlab';
import {CLIP} from './clips.gen';

const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{background: `linear-gradient(160deg, ${C.deep}f0, ${C.black}f2)`, border: `1.5px solid ${C.brass}`, boxShadow: `0 0 0 6px ${C.black}aa, 0 20px 60px #000c`, padding: '34px 44px', ...style}}>{children}</div>
);

/** IV: the long silence, as a release timeline. */
export const SeriesTimeline: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 16, 16);
	const items = [
		['2007', 'BioShock', 'Irrational Games'],
		['2010', 'BioShock 2', '2K Marin'],
		['2013', 'BioShock Infinite', 'Irrational Games'],
		['2014', 'Irrational wound down', ''],
		['2019', 'New BioShock announced', 'Cloud Chamber'],
		['2026', 'Remake + Memento Mori', 'The Game Awards'],
	];
	const x0 = 200, x1 = 1720, y = 610;
	const xs = [0, 0.16, 0.32, 0.4, 0.62, 1].map((t) => x0 + t * (x1 - x0));
	const draw = ramp(f, 6, 140, 0, 1, ease.inOut);
	return (
		<AbsoluteFill style={{opacity: life}}>
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${C.black}b0, ${C.black}e8 30%, ${C.black}e8 85%, ${C.black}b0)`}} />
			<div style={{position: 'absolute', left: x0, top: y - 1, height: 3, width: (x1 - x0) * draw, background: `linear-gradient(90deg, ${C.gold}, ${C.brass})`}} />
			<div style={{position: 'absolute', left: xs[2], width: xs[5] - xs[2], top: y + 36, textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: C.teal, opacity: ramp(f, 120, 150)}}>
				13 YEARS WITHOUT A NEW BIOSHOCK
			</div>
			{items.map(([yr, t, s], i) => {
				const p = ramp(f, 10 + i * 22, 34 + i * 22);
				const up = i % 2 === 0;
				return (
					<div key={yr} style={{position: 'absolute', left: xs[i] - 160, width: 320, top: up ? y - 250 : y + 90, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * (up ? 20 : -20)}px)`}}>
						{!up ? <div style={{height: 0}} /> : null}
						<div style={{fontFamily: F.deco, fontSize: 66, color: i === 5 ? C.aqua : C.gold}}>{yr}</div>
						<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 30, color: C.ivory, marginTop: 6}}>{t}</div>
						{s ? <div style={{fontFamily: F.sans, fontSize: 26, color: C.brass, marginTop: 4, letterSpacing: 2}}>{s}</div> : null}
						<div style={{position: 'absolute', left: 152, top: up ? 236 : -88, width: 16, height: 16, transform: 'rotate(45deg)', background: i === 5 ? C.aqua : C.gold, boxShadow: `0 0 16px ${C.gold}`}} />
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/** V: the remake, confirmed facts only. */
export const RemakeFacts: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 16, 16);
	const rows = [
		['WHAT', 'Ground-up remake of BioShock (2007)'],
		['WHO', 'Certain Affinity, with Lightkeeper'],
		['WHEN', 'Early 2028'],
		['WHERE', 'PS5 · Xbox Series X|S · PC'],
	];
	return (
		<div style={{position: 'absolute', right: 96, top: 170, width: 760, opacity: life, transform: `translateX(${(1 - ramp(f, 0, 24)) * 40}px)`}}>
			<Panel>
				<div style={{fontFamily: F.deco, fontSize: 54, color: C.ivory, letterSpacing: 3}}>BIOSHOCK (2028)</div>
				<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 24, color: C.teal, letterSpacing: 6, marginTop: 6}}>CONFIRMED BY 2K</div>
				<div style={{margin: '18px 0 8px'}}>
					<DecoRule w={672} p={ramp(f, 6, 30)} color={C.brass} />
				</div>
				{rows.map(([k, v], i) => {
					const p = ramp(f, 18 + i * 14, 34 + i * 14);
					return (
						<div key={k} style={{display: 'flex', gap: 22, alignItems: 'baseline', marginTop: 16, opacity: p}}>
							<div style={{width: 120, fontFamily: F.sans, fontWeight: 700, fontSize: 26, letterSpacing: 4, color: C.gold}}>{k}</div>
							<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, color: C.ivory}}>{v}</div>
						</div>
					);
				})}
			</Panel>
		</div>
	);
};

/** V: confirmed vs. unknown for Memento Mori. */
export const QuestionBoard: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const life = useLife(dur, 16, 16);
	const yes = ['Next mainline BioShock', 'Developer: Lightkeeper (ex Cloud Chamber)', 'Story-driven first-person action', 'Out after the remake', 'No prior games needed'];
	const no = ['Setting', 'Protagonist', 'Link to Rapture or Columbia', 'Release date', 'Platforms'];
	const col = (title: string, items: string[], tone: string, mark: string, d0: number) => (
		<Panel style={{width: 700}}>
			<div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 28, letterSpacing: 7, color: tone}}>{title}</div>
			<div style={{margin: '14px 0 6px'}}>
				<DecoRule w={612} p={ramp(f, d0, d0 + 24)} color={tone} />
			</div>
			{items.map((t, i) => {
				const p = ramp(f, d0 + 10 + i * 10, d0 + 24 + i * 10);
				return (
					<div key={t} style={{display: 'flex', gap: 18, alignItems: 'center', marginTop: 16, opacity: p, transform: `translateX(${(1 - p) * 16}px)`}}>
						<div style={{width: 34, fontFamily: F.sans, fontWeight: 700, fontSize: 32, color: tone}}>{mark}</div>
						<div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 33, color: C.ivory}}>{t}</div>
					</div>
				);
			})}
		</Panel>
	);
	return (
		<AbsoluteFill style={{opacity: life}}>
			<AbsoluteFill style={{background: `${C.black}a8`}} />
			<div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: F.deco, fontSize: 72, color: C.ivory, letterSpacing: 4}}>BIOSHOCK MEMENTO MORI</div>
			<div style={{position: 'absolute', top: 290, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 60}}>
				{col('CONFIRMED', yes, C.teal, '✓', 0)}
				{col('STILL UNKNOWN', no, C.gold, '?', 40)}
			</div>
		</AbsoluteFill>
	);
};

/** V: past and present, same place. Left: Remastered gameplay; right: official remake screenshot. Annotated, with a synchronised punch-in. */
export const RemakeCompare: React.FC<{dur: number; from: number}> = ({dur, from}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const life = useLife(dur, 14, 14);
	const open = ramp(f, 0, 26, 0, 1, ease.inOut);
	const punch = ramp(f, Math.round(dur * 0.45), Math.round(dur * 0.45) + 50, 1, 1.22, ease.inOut);
	const box = ramp(f, Math.round(dur * 0.3), Math.round(dur * 0.3) + 24);
	const W = 900, H = 506, top = 250;
	const clip = CLIP['b1-medical'];
	const side = (left: boolean) => (
		<div style={{position: 'absolute', top, left: left ? 60 : 1920 - 60 - W, width: W, height: H, overflow: 'hidden', border: `2px solid ${left ? C.brass : C.teal}`, boxShadow: '0 20px 60px #000', opacity: open, transform: `translateX(${(1 - open) * (left ? -60 : 60)}px)`}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${punch})`, transformOrigin: '50% 38%'}}>
				{left ? (
					<Video src={staticFile(clip.file)} muted trimBefore={Math.round(from * fps)} objectFit="cover" style={{width: '100%', height: '100%'}} />
				) : (
					<Still src="bioshock/press/remake-medical-pavilion.jpg" dur={dur} from={[0.5, 0.5, 1.0]} to={[0.5, 0.5, 1.0]} />
				)}
			</div>
			<div style={{position: 'absolute', left: W * 0.34, top: H * 0.1, width: W * 0.32, height: H * 0.42, border: `3px solid ${left ? C.gold : C.aqua}`, opacity: box, boxShadow: `0 0 18px ${left ? C.gold : C.aqua}`}} />
			<div style={{position: 'absolute', left: 18, top: 16, padding: '6px 14px', background: `${C.black}d0`, fontFamily: F.sans, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: left ? C.gold : C.aqua}}>
				{left ? 'BIOSHOCK REMASTERED · 2016' : 'BIOSHOCK · 2028'}
			</div>
		</div>
	);
	return (
		<AbsoluteFill style={{opacity: life, background: `radial-gradient(ellipse at 50% 50%, ${C.deep}, ${C.black})`}}>
			<DecoCorners p={open} inset={34} />
			<div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center', fontFamily: F.deco, fontSize: 64, color: C.ivory, letterSpacing: 4, opacity: open}}>THE MEDICAL PAVILION</div>
			{side(true)}
			{side(false)}
			<div style={{position: 'absolute', top: top + H + 34, left: 60, width: W, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.ivory, opacity: box}}>Gameplay · same location</div>
			<div style={{position: 'absolute', top: top + H + 34, right: 60, width: W, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.ivory, opacity: box}}>Official screenshot · not gameplay footage</div>
			<GameplayCredit text={`${clip.credit}  ·  right: official press image © 2K`} />
		</AbsoluteFill>
	);
};
