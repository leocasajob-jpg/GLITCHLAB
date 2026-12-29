/**
 * Visual kit of 'If AI Writes the Code, Who Makes the Game Fun?'.
 * A lab bench with an 8-pixel grid: cyan = the regular thing, magenta = the change, amber = the creator's own game.
 * Every sprite here is original pixel art drawn for this film; none of it reproduces a game shown in the episode.
 * All motion is frame-driven.
 */
import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GameplayCredit, theme} from '../../glitchlab';
import {CLIPS} from './clips.gen';

export const C = {
	void: '#060608', ink: '#F4F4F2', grey: '#A7A7B2', magenta: '#FF2E7E', cyan: '#00E0FF', amber: '#FFC24A', green: '#4BE08A',
	bg: '#191a24', panel: '#232533', line: '#3a3d50',
};
export const F = {d: theme.font.display, s: theme.font.sans, m: theme.font.mono};
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ip = (f: number, i: number[], o: number[], e: (t: number) => number = theme.ease.out) => interpolate(f, i, o, {...CL, easing: e});
export const lin = (t: number) => t;
/** 0 -> 1 in `d` frames from cue `at`. */
export const on = (f: number, at: number, d = 14) => ip(f, [at, at + d], [0, 1]);
export type Cues = Record<string, number>;
export type GP = {c: Cues; p: Record<string, unknown>; D: number};

// ---------------------------------------------------------------- backdrop + labels
/** Slow pixel dust, so a diagram that waits for the narrator is never a frozen picture. */
const Dust: React.FC<{tint: string}> = ({tint}) => {
	const f = useCurrentFrame();
	return <>{Array.from({length: 34}, (_, i) => {
		const s = 6 + Math.floor(random(`ds${i}`) * 3) * 4, v = 0.35 + random(`dv${i}`) * 0.75;
		const y = 1100 - ((random(`dy${i}`) * 1140 + f * v) % 1140), x = random(`dx${i}`) * 1920 + Math.sin(f * 0.012 + i) * 26;
		return <div key={i} style={{position: 'absolute', left: 0, top: 0, width: s, height: s, background: i % 4 ? tint : C.ink, opacity: 0.16 + 0.12 * Math.sin(f * 0.03 + i * 1.7), transform: `translate(${x}px, ${y}px)`}} />;
	})}</>;
};
export const Bench: React.FC<{children?: React.ReactNode; tint?: string}> = ({children, tint = C.cyan}) => (
	<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, #2a2c3c 0%, ${C.bg} 62%, #12131b 100%)`}}>
		<AbsoluteFill style={{opacity: 0.1, backgroundImage: `linear-gradient(${tint} 2px, transparent 2px), linear-gradient(90deg, ${tint} 2px, transparent 2px)`, backgroundSize: '64px 64px', backgroundPosition: '0 28px'}} />
		<Dust tint={tint} />
		{children}
	</AbsoluteFill>
);

/** Fixed declaration of what the viewer is looking at. */
export const Tag: React.FC<{text: string; color?: string}> = ({text, color = C.amber}) => (
	<div style={{position: 'absolute', left: 64, top: 52, display: 'flex', alignItems: 'center', gap: 16, fontFamily: F.m, fontWeight: 700, fontSize: 28, letterSpacing: 1.5, color: C.ink}}>
		<span style={{width: 18, height: 18, background: color}} />{text}
	</div>
);
export const Src: React.FC<{text: string; at?: number}> = ({text, at = 0}) => {
	const f = useCurrentFrame();
	return <div style={{position: 'absolute', left: 64, bottom: 48, fontFamily: F.m, fontSize: 23, color: C.grey, opacity: on(f, at), maxWidth: 1600}}>SOURCE · {text}</div>;
};
/** Creator + game, at every first appearance. */
export const NameTag: React.FC<{game: string; by: string; at?: number; color?: string; out?: number; y?: number}> = ({game, by, at = 0, color = C.cyan, out = 1e9, y = 800}) => {
	const f = useCurrentFrame();
	const p = on(f, at, 18) * (1 - on(f, out, 10));
	return (
		<div style={{position: 'absolute', left: 64, top: y, clipPath: `inset(0 ${100 - p * 100}% 0 0)`, background: 'rgba(6,6,8,0.86)', borderLeft: `12px solid ${color}`, padding: '16px 34px 20px 28px'}}>
			<div style={{fontFamily: F.d, fontSize: 92, lineHeight: 1.06, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap'}}>{game}</div>
			<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 32, color, marginTop: 6, whiteSpace: 'nowrap'}}>{by}</div>
		</div>
	);
};
/** Small chapter mark over the first shot of a chapter. */
export const Chapter: React.FC<{num: string; title: string}> = ({num, title}) => {
	const f = useCurrentFrame();
	const p = on(f, 4, 18) * (1 - on(f, 150, 14));
	return (
		<div style={{position: 'absolute', right: 0, top: 52, display: 'flex', alignItems: 'stretch', transform: `translateX(${(1 - p) * 900}px)`, opacity: p > 0 ? 1 : 0}}>
			<div style={{background: C.magenta, color: C.ink, fontFamily: F.d, fontSize: 46, padding: '10px 20px', lineHeight: 1.1}}>{num}</div>
			<div style={{background: C.void, color: C.ink, fontFamily: F.d, fontSize: 46, padding: '10px 70px 10px 24px', lineHeight: 1.1, letterSpacing: 1}}>{title.toUpperCase()}</div>
		</div>
	);
};
export const Txt: React.FC<{x: number; y: number; size?: number; color?: string; font?: 'd' | 's' | 'm'; children: React.ReactNode; o?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; style?: React.CSSProperties}> = ({
	x, y, size = 40, color = C.ink, font = 's', children, o = 1, w, align = 'left', weight = 700, style,
}) => (
	<div style={{position: 'absolute', left: align === 'center' ? x - (w ?? 1200) / 2 : align === 'right' ? x - (w ?? 1200) : x, top: y, width: w ?? (align === 'left' ? undefined : 1200), textAlign: align, fontFamily: F[font],
		fontWeight: font === 'd' ? 400 : weight, fontSize: size, color, lineHeight: 1.14, opacity: o, whiteSpace: w ? 'normal' : 'nowrap', ...style}}>{children}</div>
);
export const Chip: React.FC<{text: string; color?: string; ink?: string; size?: number; o?: number; style?: React.CSSProperties}> = ({text, color = C.cyan, ink = C.void, size = 32, o = 1, style}) => (
	<div style={{display: 'inline-block', background: color, color: ink, fontFamily: F.m, fontWeight: 700, fontSize: size, letterSpacing: 1, padding: `${size * 0.3}px ${size * 0.55}px`, whiteSpace: 'nowrap', opacity: o, ...style}}>{text}</div>
);
export const Panel: React.FC<{x: number; y: number; w: number; h?: number; o?: number; color?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, o = 1, color = C.line, children, style}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: C.panel, border: `4px solid ${color}`, opacity: o, boxSizing: 'border-box', ...style}}>{children}</div>
);

// ---------------------------------------------------------------- pixel art
export type Pal = Record<string, string>;
const P0: Pal = {k: '#0b0b12', w: '#F4F4F2', g: '#8d90a6', d: '#565a72', c: C.cyan, m: C.magenta, a: C.amber, s: '#f0b58a', b: '#7a4b2c', r: '#d8434f', n: '#3fae6a', N: '#27764a', p: '#7e5bd6', y: '#ffe08a', o: '#ff8a3c', D: '#30334a', t: '#6fd3c8'};
export const Px: React.FC<{map: string[]; s: number; pal?: Pal; flip?: boolean; style?: React.CSSProperties; tint?: string}> = ({map, s, pal, flip, style, tint}) => {
	const f = useCurrentFrame();
	const w = Math.max(...map.map((r) => r.length));
	const feet = IDLE.get(map); // rows that stay on the ground while the body breathes one pixel down
	const dip = feet !== undefined && (f + 60) % 104 > 62 ? 1 : 0;
	const flick = map === SP.flame && f % 44 > 21;
	const rects: React.ReactNode[] = [];
	const P = pal ? {...P0, ...pal} : P0;
	map.map((row, y) => [row, y] as const).reverse().forEach(([row, y]) => {
		for (let x = 0; x < row.length; ) {
			const ch = row[x];
			let n = 1;
			while (x + n < row.length && row[x + n] === ch) n++;
			if (ch !== '.' && ch !== ' ') rects.push(<rect key={`${x}-${y}`} x={x} y={y < map.length - (feet ?? 0) ? y + dip : y} width={n + 0.02} height={1.02} fill={tint ?? P[ch] ?? '#f0f'} />);
			x += n;
		}
	});
	return <svg width={w * s} height={map.length * s} viewBox={`0 0 ${w} ${map.length}`} shapeRendering="crispEdges" style={{display: 'block', transform: flip || flick ? 'scaleX(-1)' : undefined, ...style}}>{rects}</svg>;
};
export const SP = {
	// little guy: idle (blade up) and swing (blade forward)
	guy: ['..........w...', '....kkk...w...', '...kgggk..w...', '..kgggggk.w...', '..kgkskkk.w...', '..ksskssk.w...', '...ksssk.aaa..', '..kcccck..b...', '.kcccccckss...', '.kscccck......', '.kscccck......', '..kddddk......', '..kd..dk......', '..kk..kk......'],
	guyHit: ['..............', '....kkk.......', '...kgggk......', '..kgggggk.....', '..kgkskkk.....', '..ksskssk.....', '...ksssk......', '..kcccck.a....', '.kcccccksawwwww', '.kscccckbawwww.', '.kscccck.a....', '..kddddk......', '..kd...dk.....', '..kk...kk.....'],
	dummy: ['....kkk....', '...kbbbk...', '...kbkbk...', '...kbbbk...', '.kkkkbkkkk.', 'kbbbbbbbbbk', '.kkkbbbkkk.', '...kbbbk...', '...kbrbk...', '...kbbbk...', '....kbk....', '....kbk....', '..kkkbkkk..', '..kddddk...'],
	blob: ['...kkkk...', '..knnnnk..', '.knnnnnnk.', '.knwknwkk.', 'knnnnnnnnk', 'knNnnnnNnk', 'kNNNNNNNNk', '.kkkkkkkk.'],
	recruit: ['....kkk.....', '...kbbbk....', '..kbsssbk...', '..kskssk....', '...ksssk....', '..kpppppk.y.', '.kppppppkyyy', '.kspppk...y.', '..kdddk.....', '..kd.dk.....', '..kk.kk.....'],
	mush: ['...kkkkk...', '..kpppppk..', '.kpwppppwk.', 'kppppwppppk', 'kpwpppppwpk', '.kkkkkkkkk.', '...ksssk...', '...ksksk...', '...ksssk...', '....kkk....'],
	ship: ['.....w.....', '....kwk....', '....kck....', '...kwcwk...', '...kwwwk...', '..kwgwgwk..', '.kwwgwgwwk.', 'kwwkgwgkwwk', 'kkk.kok.kkk', '....koyk...', '.....y.....'],
	foe: ['k...kkk...k', 'rk.krrrk.kr', 'rrkrryrrkrr', '.rrrryrrrr.', '..krrrrrk..', '...krrrk...', '....krk....', '.....k.....'],
	jumper: ['..kkkk..', '.kaaaak.', '.kakkak.', '.kaaaak.', '..kook..', '.kbbbbk.', '.kbbbbk.', '..kbbk..', '..k..k..', '.kk..kk.'],
	flame: ['...y...', '..yy...', '..yoy..', '.yoooy.', '.yorroy', '.yorroy', '..yooy.', '...yy..'],
	flag: ['wmmmm..', 'wmmmmmm', 'wmmmm..', 'w......', 'w......', 'w......', 'w......', 'w......'],
	heart: ['.kk.kk.', 'krrkrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'],
	hilt: ['...a...', '...a...', 'aaaaaaa', '...b...', '...b...', '...m...'],
	blade: ['...w...', '..wwg..', '..wwg..', '..wwg..', '..wwg..', '..wwg..', '..wwg..'],
	gem: ['..mmm..', '.mwmmm.', '.mmmmm.', '..mmm..', '...m...'],
	card: ['kkkkkkk', 'kwwwwwk', 'kwmwmwk', 'kwwmwwk', 'kwmwmwk', 'kwwwwwk', 'kkkkkkk'],
	person: ['....kkkk....', '...kbbbbk...', '...kssssk...', '...kskksk...', '....kssk....', '..kkmmmmkk..', '.kmmmmmmmmk.', '.kmmmmmmmmk.', 'kggggggggggk', 'kgddddddddgk', 'kggggggggggk', '.kkkkkkkkkk.'],
	question: ['..aaaa..', '.aa..aa.', '.....aa.', '....aa..', '...aa...', '........', '...aa...'],
	skull: ['.wwwww.', 'wwwwwww', 'wkkwkkw', 'wkkwkkw', 'wwwkwww', '.wwwww.', '.wkwkw.'],
};

const IDLE = new Map<string[], number>([[SP.guy, 3], [SP.blob, 2], [SP.recruit, 3], [SP.person, 4], [SP.jumper, 2], [SP.mush, 2]]);

// ---------------------------------------------------------------- footage
/** Real length of the shot on screen: useVideoConfig() gives the whole film here, which flattened every slow push. */
export const ShotLen = React.createContext(300);
export type FootP = {x: string; from?: number; rate?: number; y?: number; z0?: number; z1?: number; ox?: number; oy?: number; credit?: string | null; dim?: number; still?: boolean};
/** Authentic footage. 3:2 captures are framed to 16:9 with `y` (0 = top of the picture, 200 = bottom); z0 -> z1 is a slow push towards (ox, oy) in %. */
export const Foot: React.FC<FootP> = ({x, from = 0, rate = 1, y = 100, z0 = 1, z1 = 1, ox = 50, oy = 50, credit, dim = 0}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const len = React.useContext(ShotLen);
	const k = CLIPS.find((c) => c.id === x);
	if (!k) throw new Error(`clip ${x} is not in clips.gen.ts`);
	const h = Math.round((1920 * k.h) / k.w);
	const z = ip(f, [0, len], [z0, z1], lin);
	return (
		<AbsoluteFill style={{background: C.void, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: `${ox}% ${oy}%`}}>
				<div style={{position: 'absolute', left: 0, top: h > 1080 ? -y : 0, width: 1920, height: h}}>
					<Video src={staticFile(k.file)} muted trimBefore={Math.round(from * fps)} playbackRate={rate} objectFit="cover" style={{width: '100%', height: '100%'}} />
				</div>
			</AbsoluteFill>
			{dim ? <AbsoluteFill style={{background: `rgba(6,6,8,${dim})`}} /> : null}
			{credit === null ? null : <GameplayCredit text={credit ?? k.credit} size={20} style={{color: C.ink, left: 34, bottom: 26, background: 'rgba(6,6,8,0.6)', padding: '4px 10px'}} />}
		</AbsoluteFill>
	);
};
export const Still: React.FC<{src: string; z0?: number; z1?: number; ox?: number; oy?: number; dim?: number; credit?: string}> = ({src, z0 = 1, z1 = 1.05, ox = 50, oy = 50, dim = 0, credit}) => {
	const f = useCurrentFrame();
	const len = React.useContext(ShotLen);
	return (
		<AbsoluteFill style={{background: C.void, overflow: 'hidden'}}>
			<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${ip(f, [0, len], [z0, z1], lin)})`, transformOrigin: `${ox}% ${oy}%`}} />
			{dim ? <AbsoluteFill style={{background: `rgba(6,6,8,${dim})`}} /> : null}
			{credit ? <GameplayCredit text={credit} size={20} style={{color: C.ink, left: 34, bottom: 26, background: 'rgba(6,6,8,0.6)', padding: '4px 10px'}} /> : null}
		</AbsoluteFill>
	);
};
export const Watermark: React.FC = () => <Img src={staticFile('glitchlab/brand/watermark-white.svg')} style={{position: 'absolute', right: 32, bottom: 32, width: 84, height: 84, opacity: 0.6}} />;

/** Callout box drawn on over footage. */
export const Box: React.FC<{x: number; y: number; w: number; h: number; at: number; text?: string; color?: string; out?: number; side?: 'top' | 'bottom'}> = ({x, y, w, h, at, text, color = C.magenta, out = 1e9, side = 'top'}) => {
	const f = useCurrentFrame();
	const p = on(f, at, 16);
	const o = 1 - on(f, out, 10);
	if (f < at) return null;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
			<svg width={w} height={h} style={{position: 'absolute', overflow: 'visible'}}><rect x={0} y={0} width={w} height={h} fill="none" stroke={color} strokeWidth={8} pathLength={1} strokeDasharray={`${p} 1`} /></svg>
			{text ? <Chip text={text} color={color} ink={color === C.magenta ? C.ink : C.void} size={34} o={on(f, at + 8)} style={{position: 'absolute', left: -4, ...(side === 'top' ? {bottom: h + 10} : {top: h + 10})}} /> : null}
		</div>
	);
};
