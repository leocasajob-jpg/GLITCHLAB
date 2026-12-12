import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Wordmark} from '../../glitchlab';
import {ARCHIVE, archivePath, hasArchive} from './footage';
import {P} from './palette';
import {useShotDuration} from './shot';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: P.ease.out});

/** Shared moody backdrop for typographic beats: graphite with a warm key light and drifting haze. */
export const Backdrop: React.FC<{accent?: string; children?: React.ReactNode}> = ({accent = P.red, children}) => {
	const f = useCurrentFrame();
	const dx = noise2D('bd', f / 400, 0) * 60;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(160deg, #17181e 0%, #0e0f13 55%, #0a0a0d 100%)'}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 70% 60% at ${30 + dx / 20}% 35%, ${accent}3a, transparent 70%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 50% 50% at 85% 90%, ${P.blue}26, transparent 70%)`}} />
			<AbsoluteFill
				style={{
					backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
					backgroundSize: '80px 80px',
					transform: `translate(${dx}px, 0)`,
				}}
			/>
			{children}
		</AbsoluteFill>
	);
};

export const ReconTag: React.FC<{text?: string}> = ({text = 'Illustrative visualization'}) => (
	<div style={{position: 'absolute', right: 56, top: 44, fontFamily: P.font.mono, fontSize: 22, letterSpacing: 3, color: P.dim, textTransform: 'uppercase', display: 'flex', gap: 12, alignItems: 'center'}}>
		<div style={{width: 10, height: 10, border: `2px solid ${P.orange}`}} />
		{text}
	</div>
);

/** Title drop after the hook. */
export const TitleCard: React.FC = () => {
	const f = useCurrentFrame();
	const durationInFrames = useShotDuration();
	const a = ease(f, 0, 18);
	const b = ease(f, 8, 30);
	const out = interpolate(f, [durationInFrames - 14, durationInFrames], [1, 0], clamp);
	const sweep = interpolate(f, [0, durationInFrames], [-30, 130]);
	return (
		<Backdrop accent={P.orange}>
			<AbsoluteFill style={{background: `linear-gradient(100deg, transparent ${sweep - 12}%, ${P.orange}18 ${sweep}%, transparent ${sweep + 12}%)`}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', opacity: out}}>
				<div style={{fontFamily: P.font.mono, fontSize: 30, letterSpacing: 10, color: P.orange, opacity: a, marginBottom: 18}}>NAMCO · 1997 → 1998</div>
				<div style={{fontFamily: P.font.display, fontSize: 170, color: P.bone, lineHeight: 0.95, transform: `translateY(${(1 - a) * 30}px)`, opacity: a, letterSpacing: 2}}>
					TEKKEN 3 ON PS1
				</div>
				<div
					style={{
						fontFamily: P.font.display,
						fontSize: 112,
						color: P.red,
						lineHeight: 1.05,
						clipPath: `inset(0 ${(1 - b) * 100}% 0 0)`,
						letterSpacing: 2,
					}}
				>
					SHOULDN&apos;T HAVE WORKED
				</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

/** Small spatial chapter label (max 7 words), lower-left, wipes in and out. */
export const ChapterLabel: React.FC<{index: number; title: string}> = ({index, title}) => {
	const f = useCurrentFrame();
	const durationInFrames = useShotDuration();
	const inn = ease(f, 0, 22);
	const out = interpolate(f, [durationInFrames - 18, durationInFrames], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 64, bottom: 64, opacity: out}}>
			<div style={{fontFamily: P.font.mono, fontSize: 28, color: P.orange, letterSpacing: 6, opacity: inn}}>CHAPTER {String(index).padStart(2, '0')}</div>
			<div
				style={{
					marginTop: 8,
					fontFamily: P.font.display,
					fontSize: 64,
					color: P.bone,
					letterSpacing: 1.5,
					textTransform: 'uppercase',
					clipPath: `inset(0 ${(1 - inn) * 100}% 0 0)`,
					textShadow: '0 4px 30px rgba(0,0,0,0.8)',
				}}
			>
				{title}
			</div>
			<div style={{height: 3, width: 140 * inn, background: P.red, marginTop: 10}} />
		</div>
	);
};

/** Archival photo as an evidence plate: framed, lit, slow drift. Missing file => labelled pending slate. */
export const PhotoShot: React.FC<{src: string; cap: string}> = ({src, cap}) => {
	const f = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const durationInFrames = useShotDuration();
	const meta = ARCHIVE[src];
	const t = f / durationInFrames;
	const ok = hasArchive(src);
	const product = src.startsWith('ps1-') || src.startsWith('namco-') || src.startsWith('astro-');
	const s = interpolate(t, [0, 1], [1.04, 1.12]);
	const credit = meta ? `${meta.author} · ${meta.license} · Wikimedia Commons` : '';
	return (
		<AbsoluteFill style={{background: P.black}}>
			{ok ? (
				product ? (
					<Backdrop accent={P.blue}>
						<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
							<div style={{transform: `perspective(2000px) rotateY(${interpolate(t, [0, 1], [-6, 4])}deg) scale(${interpolate(t, [0, 1], [0.97, 1.03])})`, boxShadow: '0 50px 120px rgba(0,0,0,0.7)', background: '#fff', padding: 0}}>
								<Img src={staticFile(archivePath(src))} style={{display: 'block', maxWidth: width * 0.62, maxHeight: height * 0.66, objectFit: 'contain', filter: 'contrast(1.04)'}} />
							</div>
						</AbsoluteFill>
					</Backdrop>
				) : (
					<AbsoluteFill style={{overflow: 'hidden'}}>
						<Img
							src={staticFile(archivePath(src))}
							style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s}) translateX(${interpolate(t, [0, 1], [-1.5, 1.5])}%)`, filter: 'contrast(1.08) saturate(0.82) brightness(0.9)'}}
						/>
						<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.65), transparent 35%)'}} />
					</AbsoluteFill>
				)
			) : (
				<Backdrop accent={P.steel}>
					<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 16}}>
						<div style={{fontFamily: P.font.mono, fontSize: 30, letterSpacing: 6, color: P.orange}}>ARCHIVE PHOTO PENDING</div>
						<div style={{fontFamily: P.font.sans, fontSize: 40, color: P.bone, maxWidth: 1200, textAlign: 'center'}}>{meta?.title ?? src}</div>
						<div style={{fontFamily: P.font.mono, fontSize: 26, color: P.dim}}>public/{archivePath(src)} · {meta?.url}</div>
					</AbsoluteFill>
				</Backdrop>
			)}
			<div style={{position: 'absolute', left: 64, bottom: 56, fontFamily: P.font.mono, color: P.bone, fontSize: 26, letterSpacing: 2.5, textTransform: 'uppercase', opacity: ease(f, 6, 24)}}>
				{cap}
				<div style={{fontSize: 21, color: P.dim, marginTop: 8, letterSpacing: 1.5, textTransform: 'none'}}>{credit}</div>
			</div>
		</AbsoluteFill>
	);
};

/** Harada quote, revealed word by word in sync with the narration. */
export const QuoteCard: React.FC<{text: string; voFrom: number; voDur: number; who: string; source: string; size?: number}> = ({text, voFrom, voDur, who, source, size = 64}) => {
	const f = useCurrentFrame();
	const words = text.split(' ');
	const progress = interpolate(f, [voFrom, voFrom + voDur * 0.96], [0, words.length], clamp);
	return (
		<Backdrop accent={P.red}>
			<AbsoluteFill style={{padding: '0 220px', justifyContent: 'center'}}>
				<div style={{fontFamily: P.font.display, fontSize: 200, color: P.red, lineHeight: 0.6, height: 90, opacity: ease(f, 0, 12)}}>“</div>
				<div style={{fontFamily: P.font.sans, fontWeight: 500, fontSize: size, lineHeight: 1.22, color: P.bone, letterSpacing: -0.5}}>
					{words.map((w, i) => {
						const o = interpolate(progress, [i, i + 1], [0.16, 1], clamp);
						const hot = /8–15%|100%/.test(w);
						return (
							<span key={i} style={{opacity: o, color: hot ? P.orange : undefined}}>
								{w}{' '}
							</span>
						);
					})}
				</div>
				<div style={{marginTop: 46, fontFamily: P.font.mono, fontSize: 30, letterSpacing: 3, color: P.dim, opacity: ease(f, 20, 40)}}>
					— {who}
					<span style={{color: P.steel}}> · </span>
					{source}
				</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

const ROWS = [
	{year: 'DEC 1994', game: 'Tekken', board: 'System 11', home: 'PS1 · 1995', key: 's11'},
	{year: 'AUG 1995', game: 'Tekken 2', board: 'System 11', home: 'PS1 · 1996', key: 's11'},
	{year: 'MAR 1997', game: 'Tekken 3', board: 'System 12', home: 'PS1 · 1998', key: 't3'},
];

/** Release timeline: arcade board and home version for the first three games. */
export const TimelineCard: React.FC<{v: string}> = ({v}) => {
	const f = useCurrentFrame();
	return (
		<Backdrop accent={v === 's11' ? P.blue : P.orange}>
			<AbsoluteFill style={{padding: '0 150px', justifyContent: 'center', gap: 34}}>
				<div style={{fontFamily: P.font.mono, fontSize: 28, letterSpacing: 6, color: P.dim, opacity: ease(f, 0, 14)}}>ARCADE BOARD → HOME VERSION</div>
				{ROWS.map((r, i) => {
					const a = ease(f, 6 + i * 8, 26 + i * 8);
					const focus = v === 's11' ? r.key === 's11' : r.key === 't3';
					const col = r.board === 'System 12' ? P.orange : P.blue;
					return (
						<div key={r.game} style={{display: 'flex', alignItems: 'center', gap: 40, opacity: a * (focus ? 1 : 0.32), transform: `translateX(${(1 - a) * -40}px)`}}>
							<div style={{fontFamily: P.font.mono, fontSize: 32, color: P.dim, width: 170}}>{r.year}</div>
							<div style={{fontFamily: P.font.display, fontSize: 76, color: P.bone, width: 420}}>{r.game.toUpperCase()}</div>
							<div style={{fontFamily: P.font.mono, fontSize: 34, color: col, border: `2px solid ${col}`, padding: '8px 18px', width: 210, textAlign: 'center'}}>{r.board}</div>
							<div style={{height: 2, flex: 1, background: `linear-gradient(90deg, ${col}, ${P.steel})`, transform: `scaleX(${a})`, transformOrigin: 'left'}} />
							<div style={{fontFamily: P.font.mono, fontSize: 34, color: P.bone, width: 220, textAlign: 'right'}}>{r.home}</div>
						</div>
					);
				})}
				{v === 'port' ? (
					<div style={{marginTop: 20, display: 'flex', gap: 24, alignItems: 'baseline', opacity: ease(f, 30, 50)}}>
						<div style={{fontFamily: P.font.display, fontSize: 96, color: P.orange}}>~8 MONTHS</div>
						<div style={{fontFamily: P.font.mono, fontSize: 30, color: P.dim, letterSpacing: 2}}>REPORTED CONVERSION TIME FOR TEKKEN 3 · LONGER THAN TEKKEN AND TEKKEN 2</div>
					</div>
				) : null}
			</AbsoluteFill>
		</Backdrop>
	);
};

/** Published hardware figures, side by side. */
export const SpecsCard: React.FC = () => {
	const f = useCurrentFrame();
	const rows = [
		{label: 'MAIN CPU', note: 'MIPS R3000A family', a: 48, b: 33.87, unit: 'MHz', max: 50},
		{label: 'VIDEO MEMORY', note: '', a: 2, b: 1, unit: 'MB', max: 2.1},
	];
	return (
		<Backdrop accent={P.orange}>
			<AbsoluteFill style={{padding: '0 170px', justifyContent: 'center', gap: 70}}>
				<div style={{display: 'flex', gap: 60, fontFamily: P.font.mono, fontSize: 30, letterSpacing: 4}}>
					<span style={{color: P.orange}}>■ NAMCO SYSTEM 12 (ARCADE)</span>
					<span style={{color: P.blue}}>■ PLAYSTATION</span>
				</div>
				{rows.map((r, i) => {
					const a = ease(f, 10 + i * 14, 50 + i * 14);
					return (
						<div key={r.label}>
							<div style={{fontFamily: P.font.display, fontSize: 54, color: P.bone, letterSpacing: 1}}>
								{r.label} <span style={{fontFamily: P.font.mono, fontSize: 28, color: P.dim, letterSpacing: 2}}>{r.note}</span>
							</div>
							{[
								{v: r.a, c: P.orange},
								{v: r.b, c: P.blue},
							].map((x, j) => (
								<div key={j} style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 14}}>
									<div style={{height: 34, width: (1300 * x.v * a) / r.max, background: x.c, boxShadow: `0 0 30px ${x.c}55`}} />
									<div style={{fontFamily: P.font.mono, fontSize: 34, color: P.bone, opacity: a}}>
										{(x.v * a).toFixed(r.unit === 'MHz' ? (x.v % 1 ? 2 : 0) : 0)} {r.unit}
									</div>
								</div>
							))}
						</div>
					);
				})}
				<div style={{fontFamily: P.font.mono, fontSize: 23, color: P.dim, letterSpacing: 1.5}}>Published hardware specifications. Clock speed and memory alone do not measure performance.</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

/** PS1 memory budget: blocks have to fit at the same time (illustrative, not to scale). */
export const MemCard: React.FC = () => {
	const f = useCurrentFrame();
	const box = (title: string, x: number, w: number, items: string[], col: string, delay: number) => (
		<div style={{position: 'absolute', left: x, top: 300, width: w, height: 520}}>
			<div style={{fontFamily: P.font.display, fontSize: 52, color: P.bone, marginTop: -84}}>{title}</div>
			<div style={{position: 'absolute', inset: 0, border: `3px solid ${col}`, background: 'rgba(255,255,255,0.02)'}} />
			{items.map((it, i) => {
				const drop = ease(f, delay + i * 9, delay + i * 9 + 22);
				const h = 520 / items.length;
				const squeeze = interpolate(f, [delay + items.length * 9 + 30, delay + items.length * 9 + 60], [1, 0.94], clamp);
				return (
					<div
						key={it}
						style={{
							position: 'absolute',
							left: 14,
							right: 14,
							bottom: 14 + i * (h - 4) * squeeze,
							height: (h - 14) * squeeze,
							transform: `translateY(${(1 - drop) * -700}px)`,
							opacity: drop,
							background: `linear-gradient(90deg, ${col}55, ${col}22)`,
							borderLeft: `6px solid ${col}`,
							display: 'flex',
							alignItems: 'center',
							paddingLeft: 22,
							fontFamily: P.font.mono,
							fontSize: 32,
							color: P.bone,
							letterSpacing: 2,
						}}
					>
						{it}
					</div>
				);
			})}
		</div>
	);
	return (
		<Backdrop accent={P.blue}>
			<div style={{position: 'absolute', left: 150, top: 110, fontFamily: P.font.mono, fontSize: 28, color: P.dim, letterSpacing: 5}}>PLAYSTATION · EVERYTHING ONE FIGHT NEEDS, AT ONCE</div>
			{box('MAIN RAM · 2 MB', 150, 900, ['GAME CODE', 'FIGHTER 1', 'FIGHTER 2', 'MOTION DATA', 'STAGE'], P.blue, 6)}
			{box('VIDEO RAM · 1 MB', 1170, 600, ['FRAME BUFFER', 'TEXTURES', 'BACKDROP'], P.orange, 20)}
			<ReconTag text="Illustrative allocation · not to scale" />
		</Backdrop>
	);
};

export const ReviewCard: React.FC = () => {
	const f = useCurrentFrame();
	const n = interpolate(f, [10, 50], [0, 9.9], {...clamp, easing: P.ease.out});
	return (
		<Backdrop accent={P.orange}>
			<AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 170px', gap: 110}}>
				<div>
					<div style={{fontFamily: P.font.mono, fontSize: 30, color: P.dim, letterSpacing: 5}}>GAMESPOT · 30 MARCH 1998</div>
					<div style={{fontFamily: P.font.display, fontSize: 330, color: P.bone, lineHeight: 1}}>{n.toFixed(1)}</div>
					<div style={{fontFamily: P.font.mono, fontSize: 32, color: P.orange, letterSpacing: 4}}>OUT OF 10 · PLAYSTATION VERSION</div>
				</div>
				<div style={{display: 'flex', flexDirection: 'column', gap: 30, maxWidth: 760}}>
					{['Backgrounds are 2D, and not quite as sharp as the arcade', 'Polygon count possibly slightly reduced', 'Little stands between it and a perfect score'].map((t, i) => (
						<div key={t} style={{opacity: ease(f, 30 + i * 14, 48 + i * 14), fontFamily: P.font.sans, fontSize: 40, color: P.bone, borderLeft: `4px solid ${i < 2 ? P.blue : P.orange}`, paddingLeft: 26, lineHeight: 1.2}}>
							{t}
						</div>
					))}
					<div style={{fontFamily: P.font.mono, fontSize: 23, color: P.dim, opacity: ease(f, 70, 90)}}>Paraphrased from GameSpot&apos;s original Tekken 3 (PlayStation) review</div>
				</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

export const SalesCard: React.FC = () => {
	const f = useCurrentFrame();
	const n = interpolate(f, [8, 56], [0, 8.3], {...clamp, easing: P.ease.out});
	return (
		<Backdrop accent={P.red}>
			<AbsoluteFill style={{justifyContent: 'center', padding: '0 170px'}}>
				<div style={{fontFamily: P.font.mono, fontSize: 30, color: P.dim, letterSpacing: 5}}>TEKKEN 3 · PLAYSTATION · WORLDWIDE</div>
				<div style={{fontFamily: P.font.display, fontSize: 300, color: P.bone, lineHeight: 1}}>
					≈{n.toFixed(1)}<span style={{fontSize: 150, color: P.red}}> MILLION</span>
				</div>
				<div style={{fontFamily: P.font.sans, fontSize: 40, color: P.bone, opacity: ease(f, 30, 50)}}>copies, as widely reported</div>
				<div style={{marginTop: 34, fontFamily: P.font.mono, fontSize: 26, color: P.dim, maxWidth: 1300, lineHeight: 1.6, opacity: ease(f, 50, 70)}}>
					REPORTED FIGURE, NOT AN AUDITED TOTAL. SOURCES DIFFER ON SHIPPED-TO-RETAIL VS. SOLD-TO-PLAYERS.
				</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

/** Three compromises recap with simple drawn glyphs. */
export const RecapCard: React.FC = () => {
	const f = useCurrentFrame();
	const items = [
		{t: 'PANORAMIC BACKGROUNDS', c: P.orange},
		{t: 'LIGHTER MODELS', c: P.blue},
		{t: 'SQUEEZED DATA', c: P.red},
	];
	return (
		<Backdrop accent={P.steel}>
			<AbsoluteFill style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 60}}>
				{items.map((it, i) => {
					const a = ease(f, i * 22, i * 22 + 20);
					return (
						<div key={it.t} style={{width: 470, height: 420, border: `2px solid ${it.c}`, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 34, background: 'rgba(255,255,255,0.02)'}}>
							<svg width={160} height={160} viewBox="0 0 100 100">
								{i === 0 ? (
									<>
										<ellipse cx={50} cy={62} rx={40} ry={14} fill="none" stroke={it.c} strokeWidth={3} />
										<path d="M10 62 V30 M90 62 V30" stroke={it.c} strokeWidth={3} />
										<ellipse cx={50} cy={30} rx={40} ry={14} fill="none" stroke={it.c} strokeWidth={3} strokeDasharray="6 5" />
									</>
								) : i === 1 ? (
									<polygon points="50,8 88,30 88,72 50,94 12,72 12,30" fill="none" stroke={it.c} strokeWidth={3} />
								) : (
									<>
										{new Array(12).fill(0).map((_, k) => (
											<rect key={k} x={8 + k * 7.2} y={20} width={5} height={60} fill={it.c} opacity={k % 4 === 0 ? 1 : 0.15} />
										))}
									</>
								)}
							</svg>
							<div style={{fontFamily: P.font.display, fontSize: 50, color: P.bone, lineHeight: 1.05}}>{it.t}</div>
						</div>
					);
				})}
			</AbsoluteFill>
		</Backdrop>
	);
};

export const BallCard: React.FC = () => {
	const f = useCurrentFrame();
	const steps = ['A MODE TO TEACH AIR COMBOS', 'A BEACH BALL', 'ITS OWN GAME'];
	return (
		<Backdrop accent={P.orange}>
			<AbsoluteFill style={{justifyContent: 'center', padding: '0 170px', gap: 60}}>
				<div style={{fontFamily: P.font.sans, fontWeight: 500, fontSize: 84, color: P.bone, opacity: ease(f, 0, 16)}}>
					“Tekken Ball was <span style={{color: P.orange}}>my fault.</span>”
					<div style={{fontFamily: P.font.mono, fontSize: 28, color: P.dim, letterSpacing: 3, marginTop: 14}}>— KATSUHIRO HARADA · PLAYSTATION BLOG, 2017</div>
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 30}}>
					{steps.map((s, i) => {
						const a = ease(f, 24 + i * 26, 44 + i * 26);
						return (
							<React.Fragment key={s}>
								<div style={{opacity: a, fontFamily: P.font.mono, fontSize: 30, color: i === 2 ? P.black : P.bone, background: i === 2 ? P.orange : 'transparent', border: `2px solid ${i === 2 ? P.orange : P.steel}`, padding: '20px 30px', letterSpacing: 2}}>{s}</div>
								{i < 2 ? <div style={{opacity: a, fontFamily: P.font.mono, fontSize: 40, color: P.red}}>→</div> : null}
							</React.Fragment>
						);
					})}
				</div>
			</AbsoluteFill>
		</Backdrop>
	);
};

/** Closing question + short subscribe CTA. */
export const EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const g = random(`g${Math.floor(f / 3)}`) > 0.93 ? 0.6 : 0;
	return (
		<Backdrop accent={P.red}>
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 50}}>
				<div style={{fontFamily: P.font.sans, fontWeight: 500, fontSize: 70, color: P.bone, textAlign: 'center', maxWidth: 1400, lineHeight: 1.15, opacity: ease(f, 0, 20)}}>
					What&apos;s the most impressive <span style={{color: P.orange}}>arcade-to-console port</span> you&apos;ve ever played?
				</div>
				<div style={{opacity: ease(f, 4.5 * fps, 5.2 * fps)}}>
					<Wordmark size={110} glitch={g} />
				</div>
				<div style={{fontFamily: P.font.mono, fontSize: 32, letterSpacing: 8, color: P.dim, opacity: ease(f, 5 * fps, 5.6 * fps)}}>SUBSCRIBE FOR MORE STORIES FROM INSIDE THE MACHINE</div>
			</AbsoluteFill>
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center', fontFamily: P.font.mono, fontSize: 25, letterSpacing: 3, lineHeight: 1.6, color: 'rgba(238,233,224,0.62)', opacity: ease(f, 1 * fps, 1.6 * fps)}}>
				GAMEPLAY FOOTAGE: WORLD OF LONGPLAYS · LONGPLAYS.ORG · LONGPLAYERS SPAZBO4 (PLAYSTATION) AND DARIUS320 (ARCADE)
				<br />
				TEKKEN 3 © BANDAI NAMCO ENTERTAINMENT · INDEPENDENT DOCUMENTARY, NOT AFFILIATED OR ENDORSED
			</div>
		</Backdrop>
	);
};

/** Discreet watermark, bottom-right. */
export const Watermark: React.FC<{opacity: number}> = ({opacity}) => (
	<div style={{position: 'absolute', right: 46, bottom: 36, fontFamily: P.font.display, fontSize: 32, letterSpacing: 2, opacity}}>
		<span style={{color: P.bone}}>GLITCH</span>
		<span style={{color: P.red}}>LAB</span>
	</div>
);
