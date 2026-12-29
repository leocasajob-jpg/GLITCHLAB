/**
 * Three vertical Shorts cut from 'If AI Writes the Code, Who Makes the Game Fun?' (1080x1920, 60 fps).
 * First videos with the channel voice, version 2. No official intro (never in Shorts), no music.
 * Timing + word captions: shorts.gen.json (scripts/vibecoding/shorts.py). Every cue hangs on a spoken word. All motion is frame-driven.
 */
import React from 'react';
import {Video} from '@remotion/media';
import type {Caption} from '@remotion/captions';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {GameplayCredit} from '../../../glitchlab';
import {ShortsCaptions} from '../../../glitchlab/typography/ShortsCaptions';
import {CLIP} from '../clips.gen';
import {Bench, C, Chip, F, ip, lin, on, Px, SP, Txt} from '../kit';
import GEN from './shorts.gen.json';

export type VibeShortId = 'v1' | 'v2' | 'v3';
type Gen = {lines: {id: string; start: number; dur: number}[]; captions: Caption[]; total: number};
const data = (id: VibeShortId) => (GEN as Record<VibeShortId, Gen>)[id];
export const vibeShortFrames = (id: VibeShortId) => Math.round(data(id).total * 60);
const nrm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Frame at which `word` (its nth use) is spoken in line `line`. */
const cue = (id: VibeShortId, line: string, word: string, nth = 0) => {
	const l = data(id).lines.find((x) => x.id === line)!;
	const hit = data(id).captions.filter((c) => c.startMs >= l.start * 1000 - 60 && c.startMs < (l.start + l.dur) * 1000 + 60 && nrm(c.text) === word)[nth];
	if (!hit) throw new Error(`cue ${line}/${word} not found`);
	return Math.round(hit.startMs * 0.06);
};
const start = (id: VibeShortId, line: string) => Math.round(data(id).lines.find((x) => x.id === line)!.start * 60);

const T = 400, H = 1000; // picture window
/** Gameplay in the window. px: 0 shows the left of the picture, 1 the right. */
const G: React.FC<{x: string; from?: number; px?: number; px1?: number; z0?: number; z1?: number; len: number; rate?: number}> = ({x, from = 0, px: pa = 0.5, px1 = pa, z0 = 1.02, z1 = 1.12, len, rate = 1}) => {
	const f = useCurrentFrame(), k = CLIP[x], px = ip(f, [10, len], [pa, px1]);
	if (from + (len / 60) * rate > k.dur - 0.05) throw new Error(`${x}: shot needs ${(from + (len / 60) * rate).toFixed(2)} s, clip has ${k.dur}`); // never a black window
	const w = Math.max(1080, (H * k.w) / k.h);
	return (
		<>
			<div style={{position: 'absolute', left: 0, top: T, width: 1080, height: H, overflow: 'hidden', background: C.void}}>
				<div style={{position: 'absolute', left: -(w - 1080) * px, top: 0, width: w, height: H, transform: `scale(${ip(f, [0, len], [z0, z1], lin) + 0.05 * (1 - on(f, 0, 9))})`, transformOrigin: `${px * 100}% 50%`}}>
					<Video src={staticFile(k.file)} muted trimBefore={Math.round(from * 60)} playbackRate={rate} objectFit="cover" style={{width: '100%', height: '100%'}} />
				</div>
				<AbsoluteFill style={{background: C.ink, opacity: 0.25 * (1 - on(f, 0, 6))}} />
			</div>
			<GameplayCredit text={k.credit} size={21} style={{left: 28, right: 28, bottom: undefined, top: T + H + 14, color: C.grey, textAlign: 'left'}} />
		</>
	);
};
const Note: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 28, right: 28, top: T + H + 14, fontFamily: F.m, fontSize: 22, lineHeight: 1.3, color: C.grey}}>{text}</div>;
const Tick: React.FC<{x: number; y: number; o?: number; color?: string; s?: number; glow?: number}> = ({x, y, o = 1, color = C.cyan, s = 1, glow = 0}) => (
	<div style={{position: 'absolute', left: x - 15, top: y - 75, width: 30, height: 150, background: color, opacity: o, transform: `scaleY(${s})`, boxShadow: `0 0 ${40 * glow}px ${color}`}} />
);

/** Slow push over a whole graphic shot, so a held diagram never looks like a frozen frame. */
const Push: React.FC<{len: number; children: React.ReactNode}> = ({len, children}) => {
	const f = useCurrentFrame();
	return <AbsoluteFill style={{transform: `scale(${ip(f, [0, len], [0.965, 1.015], lin)})`, transformOrigin: `540px ${T + H / 2}px`}}>{children}</AbsoluteFill>;
};

// ---------------------------------------------------------------- 1 · the missing hit
const Swing: React.FC<{off: number}> = ({off}) => {
	const f = useCurrentFrame() + off, a = cue('v1', 'v1a', 'swings'), hits = [a, a + 22];
	const last = hits.filter((h) => f >= h).pop(), t = last === undefined ? 99 : f - last, hit = t < 11, s = 30;
	return (
		<>
			<div style={{position: 'absolute', left: 170, top: T + 170}}>
				<Px map={hit ? SP.guyHit : SP.guy} s={s} style={{transform: `translateX(${hit ? 1.5 * s : 0}px)`}} />
				<div style={{position: 'absolute', left: 15.5 * s, top: 0, transform: `translateX(${t < 16 ? Math.sin(t * 1.4) * (16 - t) * 2.7 : 0}px)`}}><Px map={SP.dummy} s={s} tint={t < 4 ? '#ffffff' : undefined} /></div>
			</div>
			<div style={{position: 'absolute', left: 90, top: T + 600, width: 900, height: 10, background: C.line}} />
			<div style={{position: 'absolute', left: 0, width: 1080, top: T + 690, textAlign: 'center'}}><Chip text="+1 EXTRA ATTACK" color={C.magenta} ink={C.ink} size={56} o={on(f, a + 20, 8)} /></div>
			<Note text="ILLUSTRATION" />
		</>
	);
};
const Count: React.FC<{off: number}> = ({off}) => {
	const f = useCurrentFrame() + off, q = (w: string, n = 0) => cue('v1', 'v1c', w, n);
	const four = q('four'), up = q('upgrade', 1), dbl = q('double'), miss = q('missing'), still = q('still');
	const X = (t: number) => 210 + t * 215, y1 = T + 270, y2 = T + 640, gone = on(f, miss, 26);
	const rowA = Math.max(start('v1', 'v1c') + 20, four - 70);
	return (
		<>
			<Txt x={80} y={T + 90} size={56} font="d" color={C.cyan}>NORMAL</Txt>
			<div style={{position: 'absolute', left: 130, top: y1 - 4, width: 800, height: 8, background: C.line}} />
			{[0, 1, 2, 3].map((t, i) => <Tick key={t} x={X(t)} y={y1} o={f >= rowA + i * 16 ? 1 : 0} s={ip(f, [rowA + i * 16, rowA + i * 16 + 8], [1.6, 1])} />)}
			<Txt x={1010} y={y1 - 110} size={190} font="d" align="right" w={200} color={C.cyan} o={on(f, four, 6)}>4</Txt>
			<Txt x={80} y={T + 460} size={56} font="d" color={C.magenta} o={on(f, up)}>WITH THE UPGRADE</Txt>
			<div style={{position: 'absolute', left: 130, top: y2 - 4, width: 800, height: 8, background: C.line, opacity: on(f, up)}} />
			{[0, 0.4, 1, 2, 3].map((t) => {
				const b = t === 0.4, a = b ? dbl : up + t * 8;
				return <Tick key={t} x={X(t)} y={y2 + (t === 1 ? gone * 130 : 0)} color={b ? C.magenta : C.cyan} o={f >= a ? (t === 1 ? 1 - gone : 1) : 0} s={ip(f, [a, a + 9], [1.7, 1])} glow={t < 0.5 && f >= dbl ? 1 - on(f, dbl, 50) : 0} />;
			})}
			<div style={{position: 'absolute', left: X(1) - 15, top: y2 - 75, width: 30, height: 150, border: `4px dashed ${C.grey}`, boxSizing: 'border-box', opacity: gone}} />
			<Txt x={1010} y={y2 - 110} size={190} font="d" align="right" w={200} color={C.magenta} o={on(f, still, 6)}>4</Txt>
			<Note text="ILLUSTRATION · PRE-FIX BEHAVIOR · HYPOTHETICAL TIMING" />
		</>
	);
};
const HotfixNote: React.FC<{off: number}> = ({off}) => {
	const f = useCurrentFrame(), g = f + off, m = on(g, cue('v1', 'v1d', 'replacing'), 24);
	return (
		<>
			<div style={{position: 'absolute', left: 60, top: T + 130, width: 960, background: C.panel, borderLeft: `14px solid ${C.magenta}`, padding: '46px 50px 54px', boxSizing: 'border-box', transform: `translateY(${(1 - on(f, 0, 14)) * 70}px)`, opacity: on(f, 0, 10)}}>
				<Chip text="SLOTBOUND · HOTFIX v1.0.4 (1)" size={34} />
				<div style={{fontFamily: F.d, fontSize: 84, color: C.ink, marginTop: 34}}>VOLLEY</div>
				<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 52, lineHeight: 1.35, color: C.ink, marginTop: 14}}>
					“…on melee units it <span style={{backgroundImage: `linear-gradient(${C.magenta}, ${C.magenta})`, backgroundRepeat: 'no-repeat', backgroundSize: `${m * 100}% 100%`}}>replaced the next basic attack</span>, so it added almost nothing.”
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, width: 1080, top: T + 760, textAlign: 'center'}}><Chip text="FIXED" color={C.green} size={56} o={on(g, cue('v1', 'v1d', 'fixed'), 6)} /></div>
			<Note text="SOURCE · Slotbound hotfix notes, Steam" />
		</>
	);
};

// ---------------------------------------------------------------- 3 · one bullet (the whole Short is one paused shot)
const Bullet: React.FC = () => {
	const f = useCurrentFrame(), q = (l: string, w: string, n = 0) => cue('v3', l, w, n);
	const half = q('v3a', 'halfway'), second = q('v3a', 'second'), closer = q('v3a', 'closer'), turn = q('v3a', 'turn');
	const close = q('v3b', 'closest'), stick = q('v3b', 'sticks'), c0 = start('v3', 'v3c'), locks = q('v3d', 'locks'), stays = q('v3d', 'stays'), e0 = start('v3', 'v3e'), which = q('v3e', 'which');
	const A = {x: 400, y: T + 124 + Math.sin(f * 0.05) * 9}, S = {x: 400 + Math.sin(f * 0.037) * 10, y: T + 800 + Math.sin(f * 0.06) * 7}, h = {x: 400, y: T + 470};
	const inB = ip(f, [second - 10, closer], [0, 1]), B = {x: 1180 - inB * 370, y: T + 190 + inB * 190 + (f > closer ? Math.sin(f * 0.06) * 6 : 0)};
	const go = ip(f, [stays, stays + 34], [0, 1], lin), boom = on(f, stays + 34, 22), back = on(f, e0, 14);
	const nearO = on(f, close, 12) * (1 - on(f, stick, 12)), stickO = on(f, stick, 12) * (1 - on(f, c0, 12)), win = on(f, locks, 14) * (1 - back);
	const by = f < half ? S.y - 80 - ip(f, [0, half], [0, 1], lin) * (S.y - 80 - h.y) : h.y - go * (h.y - A.y - 60);
	const frozen = f >= half && (f < stays || f >= e0);
	const curve = `M ${h.x} ${h.y} Q ${h.x + 60} ${B.y + 10} ${B.x - 80} ${B.y}`;
	const lines = on(f, turn - 20, 12) * (1 - go) + back;
	const aAlive = Math.max(1 - boom, back);
	const tA = 1 - 0.75 * nearO, tB = 1 - 0.75 * Math.max(stickO, win);
	// ghost shots show both options at the end, one after the other
	const lab = (o: number, a: string, b: string, col: string) => <div style={{position: 'absolute', left: 520, top: T + 560, width: 520, opacity: o}}><div style={{fontFamily: F.d, fontSize: 76, lineHeight: 1.05, color: col}}>{a}</div><div style={{fontFamily: F.s, fontWeight: 700, fontSize: 38, color: C.ink, marginTop: 14}}>{b}</div></div>;
	const gho = (i: number) => { const g = ((f - (i ? 55 : 0)) % 110) / 70; if (g > 1) return null; const ex = B.x - 80, qx = h.x + 60; const x = i ? (1 - g) ** 2 * h.x + 2 * g * (1 - g) * qx + g * g * ex : h.x, y = i ? (1 - g) ** 2 * h.y + 2 * g * (1 - g) * (B.y + 10) + g * g * B.y : h.y - g * (h.y - A.y - 70);
		const o = i ? Math.max(nearO, on(f, which, 12)) : Math.max(stickO, on(f, which, 12)); return <div key={i} style={{position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, background: C.ink, boxShadow: `0 0 26px ${i ? C.magenta : C.cyan}`, opacity: o * (1 - ip(g, [0.8, 1], [0, 1], lin))}} />; };
	return (
		<>
			{Array.from({length: 24}, (_, i) => <div key={i} style={{position: 'absolute', left: random(`st${i}`) * 1070, top: T + ((random(`sy${i}`) * H + (frozen ? half * 2.2 + (f - half) * 0.35 : f * 2.2)) % H), width: 7, height: 7, background: C.line}} />)}
			<svg width={1080} height={1920} style={{position: 'absolute'}}><g fill="none" opacity={Math.min(1, lines)}>
				<path d={`M ${h.x} ${h.y} L ${A.x} ${A.y + 80}`} stroke={C.cyan} strokeWidth={10 + 8 * Math.max(stickO, win)} strokeDasharray="26 20" strokeDashoffset={-f * 0.8} opacity={tA} />
				<path d={curve} stroke={C.magenta} strokeWidth={10 + 8 * nearO} strokeDasharray="26 20" strokeDashoffset={-f * 0.8} opacity={tB} />
			</g></svg>
			<Px map={SP.foe} s={15} pal={{r: '#2ca7bd', y: C.ink}} style={{position: 'absolute', left: A.x - 82, top: A.y - 60, opacity: aAlive}} />
			<div style={{position: 'absolute', left: A.x - 80, top: A.y + 34, width: 160, height: 14, background: C.line, opacity: aAlive}}><div style={{width: 24, height: 14, background: C.magenta}} /></div>
			{win > 0 ? <div style={{position: 'absolute', left: A.x - 120, top: A.y - 96, width: 240, height: 196, border: `10px solid ${C.cyan}`, boxSizing: 'border-box', opacity: win * (1 - boom)}} /> : null}
			{boom > 0 && boom < 1 ? <div style={{position: 'absolute', left: A.x - 150 * boom, top: A.y - 150 * boom, width: 300 * boom, height: 300 * boom, border: `${22 * (1 - boom)}px solid ${C.amber}`, boxSizing: 'border-box', transform: 'rotate(45deg)'}} /> : null}
			<Txt x={A.x - 180} y={A.y - 44} size={76} font="d" color={C.cyan} o={aAlive}>A</Txt>
			<Px map={SP.foe} s={15} style={{position: 'absolute', left: B.x - 82, top: B.y - 60}} />
			<Txt x={B.x + 100} y={B.y - 44} size={76} font="d" color={C.magenta}>B</Txt>
			<Txt x={B.x - 60} y={B.y + 60} size={38} color={C.ink} o={on(f, closer, 10) * (1 - on(f, close, 8))}>closer!</Txt>
			<Px map={SP.ship} s={17} style={{position: 'absolute', left: S.x - 93, top: S.y - 70}} />
			{gho(0)}{gho(1)}
			{boom < 1 || back > 0 ? <div style={{position: 'absolute', left: h.x - 18, top: (back > 0 ? h.y : by) - 36, width: 36, height: 72, background: C.amber, opacity: back > 0 ? back : 1, boxShadow: `0 0 ${frozen ? 50 : 24}px ${C.amber}`}} /> : null}
			{frozen ? <Px map={['ww.ww', 'ww.ww', 'ww.ww', 'ww.ww', 'ww.ww']} s={11} style={{position: 'absolute', left: h.x - 140, top: h.y - 27, opacity: on(f, half, 6)}} /> : null}
			{lab(on(f, turn - 20, 8) * (1 - on(f, close, 8)), 'SHOULD IT TURN?', '', C.ink)}
			{lab(nearO, 'CLOSEST WINS', 'it might save your life', C.magenta)}
			{lab(stickO, 'FIRST ONE STAYS', 'it finishes the job', C.cyan)}
			{lab(on(f, c0, 12) * (1 - on(f, locks, 10)), 'SPACESHOOTER 3', 'by Casmo · built with Claude Code', C.amber)}
			{lab(win, 'LOCKED ON A', 'and it stays there', C.cyan)}
			{lab(on(f, which, 10), 'A OR B?', 'tell me in the comments', C.ink)}
			<Note text="MECHANIC DIAGRAM, NOT GAME FOOTAGE · SOURCE: Casmo, dev log (target lock)" />
		</>
	);
};

// ---------------------------------------------------------------- edit
type Shot = {at: number; el: (len: number, off: number) => React.ReactNode};
const game = (at: number, x: string, from = 0, px = 0.5, z0?: number, z1?: number, px1?: number): Shot => ({at, el: (len) => <G x={x} from={from} px={px} px1={px1} z0={z0} z1={z1} len={len} />});
const SPEC: Record<VibeShortId, {kicker: string; title: [string, string]; accent: string; shots: () => Shot[]}> = {
	v1: {kicker: 'A REAL BUG · SLOTBOUND', title: ['THE UPGRADE', 'THAT DID NOTHING'], accent: C.magenta, shots: () => [
		game(0, 'sb-war', 0.3, 0.75, 1.1, 1.2),
		{at: cue('v1', 'v1a', 'your') - 8, el: (len, off) => <Push len={len}><Swing off={off} /></Push>},
		game(cue('v1', 'v1a', 'and') - 4, 'sb-boss', 0.1, 0.75, 1.1, 1.2),
		game(start('v1', 'v1b') - 6, 'sb-cave', 0.4, 0),
		game(cue('v1', 'v1b', 'game') - 14, 'sb-spin', 0.2, 0),
		{at: start('v1', 'v1c') - 8, el: (len, off) => <Push len={len}><Count off={off} /></Push>},
		{at: start('v1', 'v1d') - 8, el: (len, off) => <Push len={len}><HotfixNote off={off} /></Push>},
		game(start('v1', 'v1e') - 8, 'sb-war', 3.4, 0.75, 1.05, 1.18),
		game(cue('v1', 'v1e', 'honestly') - 6, 'sb-boss', 3.6, 0.75, 1.05, 1.18),
	]},
	v2: {kicker: 'MY OWN GAME · BUILT WITH CLAUDE', title: ['I MADE IT.', 'I BEAT IT. NOW WHAT?'], accent: C.amber, shots: () => [
		game(0, 'cr-title', 0.1, 0, 1, 1.02, 0.85),
		game(cue('v2', 'v2a', 'and') - 6, 'cr-boss1', 6, 0.6),
		game(start('v2', 'v2b') - 8, 'cr-run_a', 3, 0.5),
		game(cue('v2', 'v2b', 'fight') - 10, 'cr-slash', 6, 0.5),
		game(cue('v2', 'v2b', 'sword') - 20, 'cr-sword', 3.8, 0.5, 1.05, 1.18),
		game(start('v2', 'v2c') - 8, 'cr-boss1', 14, 0.6),
		game(cue('v2', 'v2c', 'characters') - 4, 'cr-chars', 0.6, 0.5),
		game(cue('v2', 'v2c', 'daily') - 6, 'cr-daily', 0.2, 0.5),
		game(cue('v2', 'v2c', 'endless') - 6, 'cr-endless', 5, 0.5),
		game(start('v2', 'v2d') - 8, 'cr-exit', 16, 0.5),
		game(cue('v2', 'v2d', 'why') - 8, 'cr-door', 8, 0, 1, 1.2),
		game(start('v2', 'v2e') - 8, 'cr-title', 1.9, 0.85, 1, 1.02, 0),
	]},
	v3: {kicker: 'GAME DESIGN IN ONE BULLET', title: ['SHOULD', 'IT TURN?'], accent: C.cyan, shots: () => [{at: 0, el: () => <Bullet />}]},
};
export const VibeCodingShort: React.FC<{id: VibeShortId}> = ({id}) => {
	const f = useCurrentFrame(), {lines, captions, total} = data(id), sp = SPEC[id], shots = sp.shots();
	const last = lines[lines.length - 1], end = Math.round((last.start + last.dur) * 60) + 14, dur = Math.round(total * 60);
	return (
		<Bench tint={sp.accent}>
			{shots.map((s, i) => { const len = (shots[i + 1]?.at ?? end) - s.at; return <Sequence key={i} from={s.at} durationInFrames={len} layout="none">{s.el(len, s.at)}</Sequence>; })}
			<Sequence durationInFrames={end} layout="none">
				{[T - 5, T + H].map((y) => <div key={y} style={{position: 'absolute', left: 0, top: y, height: 5, width: 1080, background: sp.accent}} />)}
				<div style={{position: 'absolute', left: 40, right: 40, top: 112, textAlign: 'center'}}>
					<Chip text={sp.kicker} color={sp.accent} ink={id === 'v1' ? C.ink : C.void} size={30} />
					<div style={{fontFamily: F.d, fontSize: 92, lineHeight: 1.06, color: C.ink, marginTop: 20, transform: `scale(${ip(f, [0, 10], [1.12, 1])})`}}>{sp.title[0]}{id === 'v3' ? ' ' : <br />}<span style={{color: sp.accent}}>{sp.title[1]}</span></div>
				</div>
				<ShortsCaptions captions={captions} y={0.765} size={82} accent={sp.accent} maxChars={22} />
				<Img src={staticFile('glitchlab/brand/watermark-white.svg')} style={{position: 'absolute', right: 30, top: 36, width: 76, height: 76, opacity: 0.7}} />
			</Sequence>
			<Sequence from={end} durationInFrames={dur - end} layout="none"><End accent={sp.accent} /></Sequence>
			{lines.map((l) => <Sequence key={l.id} from={Math.round(l.start * 60)} layout="none" name={`VO ${l.id}`}><Audio src={staticFile(`vibecoding/shorts/vo/${l.id}.wav`)} /></Sequence>)}
			<Audio src={staticFile(`vibecoding/shorts/sfx-${id}.wav`)} name="SFX" />
		</Bench>
	);
};
const End: React.FC<{accent: string}> = ({accent}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `scale(${1 + f * 0.0002})`}}>
			<Img src={staticFile('glitchlab/brand/watermark-white.svg')} style={{width: 240, height: 240, transform: `scale(${ip(f, [0, 16], [0.8, 1])})`}} />
			<div style={{marginTop: 50}}><Chip text="FULL VIDEO ON GLITCHLAB" color={accent} size={42} /></div>
			<div style={{fontFamily: F.d, fontSize: 88, lineHeight: 1.1, color: C.ink, width: 920, marginTop: 40, opacity: on(f, 6, 12)}}>IF AI WRITES THE CODE, <span style={{color: accent}}>WHO MAKES THE GAME FUN?</span></div>
		</AbsoluteFill>
	);
};
