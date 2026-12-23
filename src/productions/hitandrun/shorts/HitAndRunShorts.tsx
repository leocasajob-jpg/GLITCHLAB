/**
 * Three vertical Shorts cut from 'The Simpsons: Hit & Run - The Sequel We Never Got' (1080x1920, 60 fps).
 * Same narrator, footage, graphics language and sources as the documentary; no official intro (never in Shorts).
 * Timing + word captions: shorts.gen.json (scripts/hitandrun/shorts.py). All motion is frame-driven.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Caption} from '@remotion/captions';
import {theme} from '../../../glitchlab';
import {GameplayClip, GameplayCredit} from '../../../glitchlab/gameplay/GameplayClip';
import {ShortsCaptions} from '../../../glitchlab/typography/ShortsCaptions';
import {creditOf, findClip} from '../HitAndRunDoc';
import {C, Chip, ip, Stamp} from '../kit';
import GEN from './shorts.gen.json';

type ShortId = 's1' | 's2' | 's3';
type Shot = {x: string; at: number; chip?: string} | {g: string};
type Spec = {kicker: string; title: [string, string]; music: number; duck?: [number, number]; shots: Record<string, Shot[]>};

const F = {d: theme.font.display, s: theme.font.sans, m: theme.font.mono};
const BOX = {top: 400, h: 900};

/** Per line: the shots that cover it, cut at equal lengths (x = library excerpt, at = seconds into it). */
const SPECS: Record<ShortId, Spec> = {
	s1: {
		kicker: 'THE SIMPSONS: HIT & RUN',
		title: ['3 SEQUELS.', 'FOR $0.'],
		music: 252,
		shots: {
			s1a: [{x: 'hr-g', at: 22}, {x: 'hr-b', at: 26}, {x: 'hr-j', at: 30}, {x: 'hr-k', at: 62}],
			s1b: [{x: 'hr-a', at: 62, chip: "JOE McGINN'S ACCOUNT"}, {g: 'offer'}],
			s1c: [{g: 'declined'}],
			s1d: [{g: 'declinedHold'}, {x: 'hr-p', at: 20}, {x: 'hr-s', at: 20}],
			s1e: [{x: 'hr-trailer-announce', at: 8, chip: 'REMASTER · 2027'}, {x: 'hr-trailer-announce', at: 22.4}],
		},
	},
	s2: {
		kicker: 'OFFICIAL · DEC 10, 2026',
		title: ['HIT & RUN', 'IS BACK.'],
		music: 362,
		duck: [392.9, 394.9],
		shots: {
			s2a: [{x: 'hr-trailer-announce', at: 1}, {x: 'hr-trailer-announce', at: 4}],
			s2b: [{x: 'hr-trailer-announce', at: 10, chip: 'THE GAME AWARDS 2026'}, {x: 'hr-trailer-announce', at: 15, chip: 'DEVELOPER: BEENOX'}],
			s2c: [{g: 'notSequel'}, {g: 'compare'}],
			s2d: [{g: 'platforms'}],
		},
	},
	s3: {
		kicker: 'BEFORE HIT & RUN',
		title: ['THE GAME', 'SEGA SUED.'],
		music: 44,
		shots: {
			s3a: [{x: 'rr', at: 24, chip: 'THE SIMPSONS: ROAD RAGE · 2001'}, {x: 'rr', at: 1236}],
			s3b: [{x: 'rr', at: 1476}, {x: 'rr', at: 1598}, {x: 'rr', at: 2598}],
			s3c: [{g: 'lawsuit'}, {x: 'rr', at: 1838}],
			s3d: [{x: 'hr-c', at: 86, chip: 'THE SIMPSONS: HIT & RUN · 2003'}, {x: 'hr-g', at: 74}, {x: 'hr-h', at: 22}],
		},
	},
};

type Gen = {lines: {id: string; start: number; dur: number}[]; captions: Caption[]; total: number};
const data = (id: ShortId) => (GEN as Record<ShortId, Gen>)[id];
export const shortFrames = (id: ShortId, fps = 60) => Math.round(data(id).total * fps);

// ---------------------------------------------------------------- pieces
const Backdrop: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: C.graphite}}>
			<AbsoluteFill style={{opacity: 0.1, backgroundImage: `linear-gradient(${C.cyan} 1px, transparent 1px), linear-gradient(90deg, ${C.cyan} 1px, transparent 1px)`,
				backgroundSize: '60px 60px', backgroundPosition: `0 ${(f * 0.6) % 60}px`}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 40% at 50% 40%, rgba(255,46,126,0.14), rgba(6,6,8,0) 70%)'}} />
		</AbsoluteFill>
	);
};

const Header: React.FC<{spec: Spec}> = ({spec}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
			<Chip text={spec.kicker} size={30} />
			<div style={{fontFamily: F.d, fontSize: 92, color: C.ink, lineHeight: 1.02, marginTop: 18, opacity: ip(f, [4, 14], [0, 1]),
				transform: `scale(${ip(f, [4, 16], [1.25, 1])})`, textShadow: '0 8px 30px rgba(0,0,0,0.6), 4px 0 0 rgba(255,46,126,0.5), -4px 0 0 rgba(0,224,255,0.5)'}}>
				{spec.title[0]} <span style={{color: C.yellow}}>{spec.title[1]}</span>
			</div>
		</div>
	);
};

const Footage: React.FC<{x: string; at: number; chip?: string}> = ({x, at, chip}) => {
	const {clip, from} = findClip(x, at);
	return (
		<>
			<div style={{position: 'absolute', left: 0, width: 1080, top: BOX.top, height: BOX.h, overflow: 'hidden', borderTop: `5px solid ${C.yellow}`, borderBottom: `5px solid ${C.yellow}`}}>
				<AbsoluteFill style={{transform: `scale(${x === 'hr-trailer-announce' ? 1.3 : x === 'rr' ? 1.16 : 1})`}}>
					<GameplayClip clip={clip} from={from} fit="cover" zoomTo={1.08} credit={false} volume={x === 'hr-trailer-announce' ? 0.1 : 0.07} />
				</AbsoluteFill>
				{chip ? <div style={{position: 'absolute', left: 28, top: 28}}><Chip text={chip} size={30} delay={4} /></div> : null}
			</div>
			<GameplayCredit text={creditOf(x, clip)} size={22} style={{left: 28, right: 28, bottom: undefined, top: BOX.top + BOX.h + 14, textAlign: 'left'}} />
		</>
	);
};

/** A deal memo laid out for 9:16. */
const Memo: React.FC<{title: string; from: string; to: string; lines: [string, string, number, boolean?][]; stamp?: string; stampAt?: number; source: string; still?: boolean}> = ({
	title, from, to, lines, stamp, stampAt, source, still,
}) => {
	const f = useCurrentFrame();
	const enter = still ? 1 : ip(f, [0, 16], [0, 1]);
	return (
		<>
			<div style={{position: 'absolute', left: 70, right: 70, top: BOX.top - 10, background: C.paper, borderRadius: 10, padding: '30px 40px 36px', boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
				transform: `translateY(${(1 - enter) * 100}px) rotate(${(1 - enter) * 3 + 0.8}deg)`, opacity: enter, overflow: 'hidden'}}>
				<div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 14, background: `repeating-linear-gradient(90deg, ${C.yellow} 0 40px, ${C.void} 40px 80px)`}} />
				<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 26, color: C.magenta, letterSpacing: 4, marginTop: 10}}>DEAL MEMO · RECONSTRUCTED</div>
				<div style={{fontFamily: F.d, fontSize: 66, color: C.void, lineHeight: 1.05, marginTop: 6}}>{title}</div>
				<div style={{fontFamily: F.m, fontSize: 26, color: '#3c3b44', marginTop: 8, lineHeight: 1.35}}>FROM: {from}<br />TO: {to}</div>
				<div style={{marginTop: 10}}>
					{lines.map(([l, v, a, strong]) => (
						<div key={l} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24, borderBottom: '2px dashed rgba(6,6,8,0.25)', padding: '12px 0', opacity: ip(f, [a, a + 8], [0, 1])}}>
							<span style={{fontFamily: F.m, fontSize: 26, color: '#55545c', letterSpacing: 2, flexShrink: 0}}>{l}</span>
							<span style={{fontFamily: strong ? F.d : F.m, fontSize: strong ? 60 : 34, fontWeight: 700, color: C.void, textAlign: 'right'}}>{v}</span>
						</div>
					))}
				</div>
				{stampAt !== undefined && stamp ? <Stamp text={stamp} at={stampAt} x={470} y={330} size={104} /> : null}
			</div>
			<SourceLine text={source} />
		</>
	);
};

const SourceLine: React.FC<{text: string}> = ({text}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: BOX.top + BOX.h + 24, fontFamily: F.m, fontSize: 24, color: C.ink, background: 'rgba(6,6,8,0.72)',
			padding: '8px 14px', borderLeft: `4px solid ${C.cyan}`, opacity: ip(f, [12, 24], [0, 1]), lineHeight: 1.3}}>
			SOURCE · {text}
		</div>
	);
};

const Graphic: React.FC<{g: string; stampAt?: number}> = ({g, stampAt = 150}) => {
	const f = useCurrentFrame();
	switch (g) {
		case 'offer':
			return (
				<Memo title="THREE SEQUELS" from="Gracie Films" to="the publisher (Vivendi Universal Games)"
					lines={[['SEQUELS', '3', 14, true], ['RIGHTS', 'All Simpsons rights', 34], ['CAST', 'Voice actors included', 54], ['LICENCE FEE', '$0', 74, true]]}
					source="Joe McGinn, YouTube comment (Nov 2024), reported by GamesRadar+ and GameSpot" />
			);
		case 'declined':
			return (
				<Memo title="THREE SEQUELS" from="Gracie Films" to="the publisher (Vivendi Universal Games)"
					lines={[['SEQUELS', '3', 0, true], ['RIGHTS', 'All Simpsons rights', 0], ['CAST', 'Voice actors included', 0], ['LICENCE FEE', '$0', 0, true]]}
					stamp="DECLINED" stampAt={stampAt} source="Joe McGinn's account (Nov 2024). The publisher never gave its reasons." />
			);
		case 'declinedHold':
			return (
				<Memo still title="THREE SEQUELS" from="Gracie Films" to="the publisher (Vivendi Universal Games)"
					lines={[['SEQUELS', '3', -99, true], ['RIGHTS', 'All Simpsons rights', -99], ['CAST', 'Voice actors included', -99], ['LICENCE FEE', '$0', -99, true]]}
					stamp="DECLINED" stampAt={-30} source="Joe McGinn's account (Nov 2024). The publisher never gave its reasons." />
			);
		case 'lawsuit':
			return (
				<Memo title="SEGA v. FOX INTERACTIVE ET AL." from="Sega (Crazy Taxi, 1999)" to="Fox Interactive · EA · Radical Entertainment"
					lines={[['CLAIM', 'Patent infringement', 14], ['GAME', 'Simpsons: Road Rage', 34], ['OUTCOME', 'SETTLED', 60, true]]}
					source="Wikipedia (The Simpsons: Road Rage): case settled in private mediation" />
			);
		case 'notSequel':
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: BOX.top + 40, display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'center'}}>
						{[['SEQUEL', C.red, '✕', 0], ['REMASTER OF THE 2003 GAME', C.green, '✓', 18]].map(([t, c, icon, d]) => (
							<div key={t as string} style={{display: 'flex', alignItems: 'center', gap: 26, width: 900, padding: '30px 36px', background: 'rgba(6,6,8,0.82)', borderRadius: 14,
								border: `5px solid ${c}`, opacity: ip(f, [d as number, (d as number) + 12], [0, 1]), transform: `translateX(${ip(f, [d as number, (d as number) + 14], [-80, 0])}px)`}}>
								<span style={{fontFamily: F.d, fontSize: 96, color: c as string, width: 90, textAlign: 'center'}}>{icon}</span>
								<span style={{fontFamily: F.d, fontSize: 60, color: C.ink, lineHeight: 1.05}}>{t}</span>
							</div>
						))}
						<div style={{fontFamily: F.m, fontSize: 30, color: C.ink, width: 900, opacity: ip(f, [40, 52], [0, 1]), lineHeight: 1.4}}>
							&ldquo;Fully remastered and modernized&rdquo; (Activision)<br />&ldquo;Completely rebuilt&rdquo; (Steam)
						</div>
					</div>
					<SourceLine text="Activision blog (Dec 10, 2026) · Steam store page" />
				</AbsoluteFill>
			);
		case 'compare': {
			const a = findClip('hr-a', 62);
			const b = findClip('hr-trailer-announce', 22.4);
			const half = (BOX.h - 10) / 2;
			return (
				<>
					{[[a, '2003 · PS2', 0], [b, '2027 · REMASTER TRAILER', half + 10]].map(([c, label, top]) => {
						const cc = c as typeof a;
						return (
							<div key={label as string} style={{position: 'absolute', left: 0, width: 1080, top: BOX.top + (top as number), height: half, overflow: 'hidden', borderTop: `5px solid ${C.yellow}`}}>
								<AbsoluteFill style={{transform: `scale(${label === '2003 · PS2' ? 1 : 1.3})`}}>
									<GameplayClip clip={cc.clip} from={cc.from} fit="cover" credit={false} volume={0} />
								</AbsoluteFill>
								<div style={{position: 'absolute', left: 24, top: 22}}><Chip text={label as string} size={28} /></div>
							</div>
						);
					})}
					<GameplayCredit text="Spazbo4 · World of Longplays / official trailer · Activision / Beenox" size={22} style={{left: 28, right: 28, bottom: undefined, top: BOX.top + BOX.h + 14, textAlign: 'left'}} />
				</>
			);
		}
		case 'platforms': {
			const P = ['PlayStation 5', 'Xbox Series X|S', 'Nintendo Switch 2', 'PC · Steam'];
			return (
				<AbsoluteFill style={{alignItems: 'center'}}>
					<div style={{position: 'absolute', top: BOX.top, fontFamily: F.m, fontWeight: 700, fontSize: 38, letterSpacing: 8, color: C.void, background: C.yellow, padding: '10px 26px', opacity: ip(f, [0, 10], [0, 1])}}>
						COMING SUMMER 2027
					</div>
					<div style={{position: 'absolute', top: BOX.top + 110, display: 'grid', gridTemplateColumns: '460px 460px', gap: 26}}>
						{P.map((p, i) => {
							const q = ip(f, [10 + i * 8, 24 + i * 8], [0, 1]);
							return (
								<div key={p} style={{height: 230, borderRadius: 14, background: 'rgba(6,6,8,0.82)', border: `4px solid ${i % 2 ? C.cyan : C.magenta}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
									textAlign: 'center', fontFamily: F.s, fontWeight: 700, fontSize: 48, color: C.ink, padding: 20, opacity: q, transform: `translateY(${(1 - q) * 50}px)`}}>
									{p}
								</div>
							);
						})}
					</div>
					<SourceLine text="Activision blog and Steam store page (Dec 2026)" />
				</AbsoluteFill>
			);
		}
		default:
			throw new Error('unknown graphic ' + g);
	}
};

const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: C.void, alignItems: 'center', justifyContent: 'center', opacity: ip(f, [0, 8], [0, 1])}}>
			<Img src={staticFile('hitandrun/stills/gl-symbol.png')} style={{width: 260, height: 260, transform: `scale(${ip(f, [0, 18], [0.8, 1])})`}} />
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 34, color: C.cyan, letterSpacing: 8, marginTop: 40}}>FULL STORY ON GLITCHLAB</div>
			<div style={{fontFamily: F.d, fontSize: 66, color: C.ink, textAlign: 'center', lineHeight: 1.1, marginTop: 22, width: 900, opacity: ip(f, [8, 20], [0, 1])}}>
				The Simpsons: Hit &amp; Run<br /><span style={{color: C.yellow}}>The Sequel We Never Got</span>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- the Short
export const HitAndRunShort: React.FC<{id: ShortId}> = ({id}) => {
	const {fps, durationInFrames} = useVideoConfig();
	const spec = SPECS[id];
	const {lines, captions} = data(id);
	const fr = (s: number) => Math.round(s * fps);
	// the DECLINED stamp lands on the narrator's 'no.'
	const no = captions.find((c) => c.text.trim() === 'no.');
	const stampFrame = (seqFrom: number) => (no ? fr(no.startMs / 1000) - seqFrom : 150);
	const endAt = fr(lines[lines.length - 1].start + lines[lines.length - 1].dur) + 12;
	return (
		<AbsoluteFill style={{background: C.void}}>
			<Backdrop />
			{lines.map((l, i) => {
				const from = i === 0 ? 0 : fr(l.start);
				const to = i === lines.length - 1 ? endAt : fr(lines[i + 1].start);
				const shots = spec.shots[l.id];
				const each = Math.floor((to - from) / shots.length);
				return shots.map((s, k) => {
					const a = from + k * each;
					const d = k === shots.length - 1 ? to - a : each;
					return (
						<Sequence key={`${l.id}-${k}`} from={a} durationInFrames={d} name={`${l.id} ${'g' in s ? s.g : s.x + '@' + s.at}`}>
							{'g' in s ? <Graphic g={s.g} stampAt={stampFrame(a)} /> : <Footage x={s.x} at={s.at} chip={s.chip} />}
						</Sequence>
					);
				});
			})}
			<Sequence durationInFrames={endAt} layout="none">
				<Header spec={spec} />
				<ShortsCaptions captions={captions} y={0.76} size={80} accent={C.yellow} maxChars={22} />
			</Sequence>
			<Sequence from={endAt}>
				<EndCard />
			</Sequence>
			<Img src={staticFile('glitchlab/brand/watermark-white.svg')} style={{position: 'absolute', right: 36, top: 40, width: 84, height: 84, opacity: 0.78}} />
			{lines.map((l) => (
				<Sequence key={l.id} from={fr(l.start)} name={`VO ${l.id}`} layout="none">
					<Audio src={staticFile(`hitandrun/shorts/vo/${l.id}.wav`)} />
				</Sequence>
			))}
			<Audio src={staticFile('hitandrun/audio/score.wav')} trimBefore={fr(spec.music)} name="Score"
				volume={(f) => {
					const t = spec.music + f / fps;
					const duck = spec.duck && t > spec.duck[0] - 0.3 && t < spec.duck[1] + 0.3 ? 0.22 : 1;
					return 0.9 * duck * ip(f, [0, 10], [0, 1]) * ip(f, [durationInFrames - 50, durationInFrames - 2], [1, 0]);
				}} />
		</AbsoluteFill>
	);
};
