/** Chapters 4-6: the bullet that had to decide, the first jump, the island in eight pixels. */
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {Bench, C, Chip, F, GP, ip, lin, on, Panel, Px, SP, Src, Tag, Txt} from './kit';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>{children}</svg>;

// ---------------------------------------------------------------- chapter 4
const Diary: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const n = ip(f, [c.eleven, c.eleven + 70], [0, 11], lin);
	const d2 = on(f, c.day2, 14), rest = on(f, c.rest ?? 1e9, 40);
	return (
		<Bench>
			<Txt x={64} y={150} size={92} font="d">11 DAYS OF NOTES</Txt>
			<Txt x={64} y={262} size={34} font="m" color={C.grey}>22 June – 2 July 2026 · 30 sessions with Claude Code</Txt>
			{Array.from({length: 11}, (_, i) => {
				const o = Math.min(1, Math.max(0, n - i)), is2 = i === 1, later = i > 1;
				const col = is2 && d2 ? C.green : later && rest > (i - 2) / 9 ? C.magenta : C.panel;
				return (
					<div key={i} style={{position: 'absolute', left: 64 + i * 163, top: 380 - (is2 ? 26 * d2 : 0), width: 146, height: 210, background: col, border: `4px solid ${C.line}`, boxSizing: 'border-box', opacity: o, textAlign: 'center'}}>
						<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 26, color: col === C.panel ? C.grey : C.void, marginTop: 22}}>DAY</div>
						<div style={{fontFamily: F.d, fontSize: 100, lineHeight: 1.1, color: col === C.panel ? C.ink : C.void}}>{i + 1}</div>
					</div>
				);
			})}
			<div style={{position: 'absolute', left: 64, top: 660, opacity: d2 * (1 - on(f, c.rest ?? 1e9)), borderLeft: `12px solid ${C.green}`, paddingLeft: 30}}>
				<div style={{fontFamily: F.s, fontWeight: 700, fontSize: 56, color: C.ink}}>“By the end of day two, the game was playable end to end.”</div>
				<div style={{fontFamily: F.m, fontSize: 32, color: C.grey, marginTop: 14}}>Casmo · Spaceshooter 3 development log</div>
			</div>
			<Txt x={390} y={680} size={110} font="d" color={C.magenta} o={on(f, c.rest ?? 1e9)}>AND THE OTHER NINE?</Txt>
			<Src text="Casmo, “Spaceshooter 3: a dev log” (itch.io)" at={10} />
		</Bench>
	);
};
/** Shoot-em-up diagram: A straight ahead, B from the side. The bullet stops halfway. */
const Homing: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const S = {x: 760, y: 900}, A = {x: 760, y: 190};
	const arrive = ip(f, [c.b, c.half], [0, 1], lin);
	const B = {x: 1650 - arrive * 560, y: 250 + arrive * 210 + Math.sin(f * 0.07) * (f < c.half ? 10 : 0)};
	const h = {x: 760, y: 560};
	const bp = ip(f, [c.shot, c.half], [0, 1], lin);
	const go = ip(f, [c.win + 10, c.win + 46], [0, 1], lin);
	const by = f < c.win ? S.y - 90 - bp * (S.y - 90 - h.y) : h.y - go * (h.y - A.y - 60);
	const ask = on(f, c.turn, 12), win = on(f, c.win, 14);
	const nearO = on(f, c.near, 12) * (1 - on(f, c.stick, 12)), stickO = on(f, c.stick, 12) * (1 - win);
	const frozen = f >= c.half && f < c.win + 10;
	const boom = on(f, c.win + 46, 20);
	const side = f >= c.side && f < c.win ? 1 : 0;
	// ghost shot: previews the option under discussion while the real bullet waits
	const gt = Math.min(1, (((f - (f >= c.stick ? c.stick : c.near)) % 110) - 14) / 70);
	const ex = B.x - 90, qx = h.x + 40, qy = B.y + 20;
	const gx = f >= c.stick ? h.x : (1 - gt) ** 2 * h.x + 2 * gt * (1 - gt) * qx + gt * gt * ex;
	const gy = f >= c.stick ? h.y - gt * (h.y - A.y - 80) : (1 - gt) ** 2 * h.y + 2 * gt * (1 - gt) * qy + gt * gt * B.y;
	return (
		<Bench>
			{Array.from({length: 26}, (_, i) => <div key={i} style={{position: 'absolute', left: 300 + random(`st${i}`) * 1560, top: (random(`sy${i}`) * 1080 + (frozen ? c.half : f) * 2.2) % 1080, width: 6, height: 6, background: C.line}} />)}
			<Tag text="MECHANIC DIAGRAM" />
			<Svg>
				<g opacity={ask * (1 - go)}>
					<path d={`M ${h.x} ${h.y} L ${A.x} ${A.y + 80}`} stroke={C.cyan} strokeWidth={10 + 8 * Math.max(stickO, win)} strokeDasharray="26 20" strokeDashoffset={-f * 0.8} opacity={1 - 0.75 * nearO} />
					<path d={`M ${h.x} ${h.y} Q ${h.x + 40} ${B.y + 20} ${B.x - 90} ${B.y}`} stroke={C.magenta} strokeWidth={10 + 8 * nearO} strokeDasharray="26 20" strokeDashoffset={-f * 0.8} fill="none" opacity={1 - 0.75 * Math.max(stickO, win)} />
				</g>
			</Svg>
			<Px map={SP.foe} s={14} style={{position: 'absolute', left: A.x - 77, top: A.y - 56, opacity: on(f, c.a) * (1 - boom)}} pal={{r: '#2ca7bd', y: C.ink}} />
			{boom > 0 && boom < 1 ? <div style={{position: 'absolute', left: A.x - 130 * boom, top: A.y - 130 * boom, width: 260 * boom, height: 260 * boom, border: `${20 * (1 - boom)}px solid ${C.amber}`, boxSizing: 'border-box', transform: 'rotate(45deg)'}} /> : null}
			<Txt x={A.x + 110} y={A.y - 70} size={64} font="d" color={C.cyan} o={on(f, c.a) * (1 - boom)}>A</Txt>
			<div style={{position: 'absolute', left: A.x - 80, top: A.y + 34, width: 160, height: 14, background: C.line, opacity: on(f, c.a) * (1 - boom)}}><div style={{width: 24, height: 14, background: C.magenta}} /></div>
			<Txt x={A.x - 110} y={A.y - 40} size={36} align="right" w={420} color={C.grey} o={on(f, c.a) * (1 - boom)}>almost dead</Txt>
			{win > 0 ? <div style={{position: 'absolute', left: A.x - 112, top: A.y - 92, width: 224, height: 190, border: `10px solid ${C.cyan}`, boxSizing: 'border-box', opacity: win * (1 - boom)}} /> : null}
			<Px map={SP.foe} s={14} style={{position: 'absolute', left: B.x - 77, top: B.y - 56, opacity: on(f, c.b)}} />
			<Txt x={B.x + 90} y={B.y - 60} size={64} font="d" color={C.magenta} o={on(f, c.b)}>B</Txt>
			{f >= c.half && f < c.near ? <Txt x={B.x + 90} y={B.y + 16} size={36} color={C.grey} o={on(f, c.half)}>now closer</Txt> : null}
			<Px map={SP.ship} s={15} style={{position: 'absolute', left: S.x - 82, top: S.y - 60}} />
			{side ? <Txt x={S.x + 120} y={S.y - 10} size={36} color={C.magenta} o={nearO}>protects your side</Txt> : null}
			{boom < 1 && f >= c.shot ? <div style={{position: 'absolute', left: h.x - 16, top: by - 32, width: 32, height: 64, background: C.amber, boxShadow: `0 0 ${frozen ? 50 : 24}px ${C.amber}`}} /> : null}
			{(nearO > 0 || stickO > 0) && gt > 0 ? <div style={{position: 'absolute', left: gx - 14, top: gy - 26, width: 28, height: 52, background: C.ink, boxShadow: `0 0 26px ${stickO > nearO ? C.cyan : C.magenta}`, opacity: 0.85 * Math.max(nearO, stickO) * (1 - ip(gt, [0.8, 1], [0, 1], lin)), transform: `rotate(${stickO > nearO ? 0 : 62}deg)`}} /> : null}
			{frozen ? <Px map={['ww.ww', 'ww.ww', 'ww.ww', 'ww.ww', 'ww.ww']} s={9} style={{position: 'absolute', left: h.x - 120, top: h.y - 22, opacity: on(f, c.half, 6)}} /> : null}
			{p.again ? <Txt x={1080} y={640} size={84} font="d" w={760} o={on(f, c.turn)}>ONE PAUSE.<br /><span style={{color: C.amber}}>THE WHOLE DECISION.</span></Txt> : null}
			<div style={{opacity: p.again ? 0 : on(f, c.turn - 30, 10) * (1 - on(f, c.near, 10))}}><Txt x={1080} y={690} size={112} font="d" color={C.ink} w={800}>SHOULD IT TURN?</Txt></div>
			<div style={{opacity: nearO}}><Txt x={1080} y={690} size={84} font="d" color={C.magenta}>CLOSEST ENEMY WINS</Txt><Txt x={1080} y={800} size={42} color={C.grey}>it might save you from the side</Txt></div>
			<div style={{opacity: stickO}}><Txt x={1080} y={690} size={84} font="d" color={C.cyan}>STICK WITH THE FIRST</Txt><Txt x={1080} y={800} size={42} color={C.grey}>you finish the job you started</Txt></div>
			<div style={{opacity: win}}><Txt x={1080} y={660} size={84} font="d" color={C.cyan}>IT STAYS WITH A</Txt><Txt x={1080} y={770} size={40} color={C.ink} w={740}>Locks the closest enemy when it spawns, then keeps that target while it’s there.</Txt></div>
			<div style={{opacity: win}}><Src text="Casmo, dev log, session 4 (target lock)" /></div>
		</Bench>
	);
};
const FanFlow: React.FC<{render: (f: number) => React.ReactNode}> = ({render}) => <>{render(useCurrentFrame())}</>;
const UpCard: React.FC<{x: number; y?: number; name: string; col: string; fan: number; o?: number; s?: number}> = ({x, y = 270, name, col, fan, o = 1, s = 1}) => (
	<div style={{position: 'absolute', left: x, top: y, width: 380, height: 520, background: C.panel, border: `6px solid ${col}`, boxSizing: 'border-box', opacity: o, transform: `scale(${s})`}}>
		<FanFlow render={(f) => <svg width={368} height={330}>{Array.from({length: fan}, (_, i) => { const a = ((i - (fan - 1) / 2) * 15 * Math.PI) / 180; return <line key={i} x1={184} y1={300} x2={184 + Math.sin(a) * 240} y2={300 - Math.cos(a) * 240} stroke={col} strokeWidth={14} strokeDasharray="34 18" strokeDashoffset={-f * 1.1} />; })}</svg>} />
		<div style={{textAlign: 'center', fontFamily: F.d, fontSize: name.length > 11 ? 60 : 72, color: C.ink}}>{name}</div>
	</div>
);
const Merge: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const m = on(f, c.one, 34), gone = on(f, c.gone, 20);
	return (
		<Bench>
			<Tag text="DIAGRAM · NOT THE GAME’S MENU" />
			<UpCard x={400 + 370 * m} name="SPREAD" col={C.magenta} fan={5} o={on(f, c.up) * (1 - m)} />
			<UpCard x={1140 - 370 * m} name="MULTISHOT" col={C.cyan} fan={m > 0.6 ? 5 : 3} o={on(f, c.up + 8)} s={1 + 0.08 * Math.sin(m * Math.PI)} />
			<Txt x={960} y={450} size={150} font="d" align="center" w={200} o={on(f, c.up + 8) * (1 - m)}>+</Txt>
			<div style={{position: 'absolute', left: 230, top: 270, width: 380, height: 520, border: `6px dashed ${C.line}`, boxSizing: 'border-box', opacity: gone}} />
			<Txt x={420} y={500} size={44} align="center" w={360} color={C.grey} o={gone}>separate choice, gone</Txt>
			<Txt x={1200} y={470} size={52} color={C.cyan} o={on(f, c.fan)} w={600}>the fan survived</Txt>
			<Src text="Casmo, dev log v0.4.0, session 18: Spread “folded its fan into Multishot”" at={c.one} />
		</Bench>
	);
};
const Three: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const same = on(f, c.same, 10);
	return (
		<Bench>
			<Tag text="ILLUSTRATION · IMAGINED CARDS" />
			<UpCard x={250} y={200} name="MORE SHOTS" col={same ? C.magenta : C.grey} fan={4} o={on(f, 0)} s={1 + 0.05 * same} />
			<UpCard x={770} y={200} name="MORE SHOTS II" col={same ? C.magenta : C.grey} fan={4} o={on(f, 8)} s={1 + 0.05 * same} />
			<UpCard x={1290} y={200} name="BIG SHOT" col={C.grey} fan={1} o={on(f, 16) * (1 - 0.6 * same)} />
			<Txt x={960} y={820} size={76} align="center" w={1700} o={same}>Hang on. Aren’t these the same thing?</Txt>
		</Bench>
	);
};
const Ask: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const t = 'Give me homing bullets'; const n = Math.floor(ip(f, [c.give, c.give + 50], [0, t.length], lin));
	const e2 = on(f, c.second, 26);
	return (
		<Bench>
			<Tag text="ILLUSTRATION · ORIGINAL TEXT, NOT A REAL CHAT" />
			<Txt x={64} y={180} size={56} o={on(f, 4) * (1 - on(f, c.give - 6, 8))} w={1500}>Casmo’s habit: <span style={{color: C.cyan}}>ask Claude to question the design first,</span> then write code.</Txt>
			<Panel x={64} y={330} w={1400} h={190} color={C.cyan} o={on(f, 26)}><div style={{padding: '44px 40px', fontFamily: F.m, fontWeight: 700, fontSize: 76, color: C.ink}}>{t.slice(0, n)}<span style={{color: C.cyan, opacity: n > 0 && n < t.length ? 1 : f % 60 < 34 ? 1 : 0}}>▌</span></div></Panel>
			<Chip text="SOUNDS COMPLETE" color={C.green} size={44} o={on(f, c.complete) * (1 - e2)} style={{position: 'absolute', left: 64, top: 570}} />
			<Px map={SP.foe} s={22} style={{position: 'absolute', left: 1940 - e2 * 420, top: 590}} />
			<Chip text="WHICH ONE?" color={C.magenta} ink={C.ink} size={64} o={e2} style={{position: 'absolute', left: 64, top: 600}} />
			<Px map={SP.foe} s={22} pal={{r: '#2ca7bd', y: C.ink}} style={{position: 'absolute', left: 900, top: 590, opacity: on(f, c.complete)}} />
			<Src text="Casmo, Spaceshooter 3 dev log" />
		</Bench>
	);
};

// ---------------------------------------------------------------- chapter 5
const Ground: React.FC<{x: number; y: number; w: number; edge?: string; h?: number}> = ({x, y, w, edge = '#6a7a52', h = 700}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: '#2d2a36'}}><div style={{height: 32, background: edge}} /></div>
);
const Level: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const L: React.FC<{x: number; y: number; t: string; at: number; col?: string}> = ({x, y, t, at, col = C.ink}) => <Txt x={x} y={y} size={38} color={col} o={on(f, at)} align="center" w={360}>{t}</Txt>;
	return (
		<Bench tint={C.amber}>
			<Tag text="DIAGRAM · WHAT’S IN THE LEVEL, NOT THE GAME’S LAYOUT" />
			<Ground x={0} y={760} w={520} /><Ground x={640} y={660} w={380} h={800} /><Ground x={1140} y={760} w={780} />
			<Px map={SP.jumper} s={11} style={{position: 'absolute', left: 120, top: 650}} />
			{[[330, 560], [790, 400], [1640, 470]].map(([x, y], i) => <Px key={i} map={SP.flame} s={13} style={{position: 'absolute', left: x, top: y + Math.sin(f * 0.07 + i) * 8, opacity: on(f, c.frag + i * 12)}} />)}
			<L x={840} y={320} t="3 flame fragments" at={c.frag + 10} col={C.amber} />
			<Px map={SP.blob} s={13} style={{position: 'absolute', left: 1240 + Math.sin(f * 0.04) * 40, top: 656, opacity: on(f, c.enemy)}} /><L x={1300} y={590} t="1 enemy" at={c.enemy} />
			<Px map={SP.flag} s={15} style={{position: 'absolute', left: 1520, top: 640, opacity: on(f, c.check)}} /><L x={1560} y={570} t="checkpoint" at={c.check} />
			<div style={{position: 'absolute', right: 64, top: 130, display: 'flex', gap: 18}}>{[0, 1, 2].map((i) => <Px key={i} map={SP.heart} s={12} style={{opacity: on(f, c.lives + i * 7)}} />)}</div>
			<Src text="LaddasOriginal, A Última Chama (demo page on itch.io)" />
		</Bench>
	);
};
const Roles: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const mv = ip(f, [c.first - 14, c.first + 16], [0, 1]);
	const rows: [string, string, string, number][] = [['CHATGPT', 'structure and code', C.green, c.gpt], ['THE CREATOR', 'the artwork', C.amber, c.art], ['AI ASSISTANCE', 'listed for sound, too', C.cyan, c.sound]];
	return (
		<Bench tint={C.amber}>
			<Txt x={150} y={130} size={100} font="d" o={on(f, c.first)}>A FIRST PROJECT</Txt><Txt x={152} y={256} size={42} color={C.grey} o={on(f, c.study)}>by someone who is still studying</Txt>
			<Px map={SP.jumper} s={20} style={{position: 'absolute', left: 820 + 510 * mv, top: 400 - 260 * mv, opacity: on(f, 8)}} /><Px map={SP.flame} s={16} style={{position: 'absolute', left: 1020 + 510 * mv, top: 410 - 260 * mv + Math.sin(f * 0.07) * 8, opacity: on(f, 20)}} />
			{rows.map(([a, b, col, at], i) => <div key={a} style={{position: 'absolute', left: 150 - (1 - on(f, at, 16)) * 80, top: 370 + i * 170, opacity: on(f, at, 16), width: 1500, height: 140, background: C.panel, borderLeft: `16px solid ${col}`, display: 'flex', alignItems: 'center'}}>
				<div style={{fontFamily: F.d, fontSize: 76, color: col, width: 560, paddingLeft: 40}}>{a}</div><div style={{fontFamily: F.s, fontWeight: 700, fontSize: 54, color: C.ink}}>{b}</div>
			</div>)}
			<Src text="LaddasOriginal, project page · AI disclosure (Portuguese): “Usado ChatGPT para codificação e sons.”" at={c.gpt} />
		</Bench>
	);
};
/** One gap, watched in silence; then three different explanations of the same fall. */
const Jump: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const G0 = 760, EX = 860, NX = 1230;
	const walk = ip(f, [c.play, c.play + 170], [140, 650], lin);
	const fall = f - c.edge;
	const px = fall < 0 ? walk : Math.min(650 + fall * 4, 930), py = px > EX - 30 ? 640 + Math.pow(Math.max(0, fall - 45), 2) * 0.32 : 640;
	const hop = Math.abs(Math.sin(f * 0.25)) * (f < c.play + 170 || (fall > 0 && fall < 55) ? 10 : 0);
	const qs: [string, string, number][] = [['CAN I JUMP?', 'didn’t know', c.q1], ['IS THAT A GAP?', 'didn’t see it', c.q2], ['TOO LATE!', 'pressed it late', c.q3]];
	const light = on(f, c.light, 20), forg = on(f, c.forgive, 20) * (1 - light);
	const ghost = (dx: number, col: string, o: number) => <Px map={SP.jumper} s={11} tint={col} style={{position: 'absolute', left: EX - 88 + dx, top: 650, opacity: o * 0.55}} />;
	const press = on(f, c.space ?? 1e9, 10) * (1 - forg) * (1 - light);
	return (
		<Bench tint={C.amber}>
			<Tag text="HYPOTHETICAL PLAYTEST · DIAGRAM" />
			<div style={{position: 'absolute', left: EX, top: G0, width: NX - EX, height: 400, background: '#22212c'}} />
			<Ground x={0} y={G0} w={EX} /><Ground x={NX} y={G0} w={800} />
			<div style={{position: 'absolute', left: EX - 46, top: G0, width: 46, height: 32, background: C.amber, opacity: light, boxShadow: `0 0 40px ${C.amber}`}} />
			<div style={{position: 'absolute', left: NX, top: G0, width: 46, height: 32, background: C.amber, opacity: light, boxShadow: `0 0 40px ${C.amber}`}} />
			{qs.map(([a, b, at], i) => { const o = on(f, at, 12); return <React.Fragment key={a}>
				{ghost([-150, 10, 74][i], [C.cyan, C.magenta, C.green][i], o * (1 - forg) * (1 - light))}
				<div style={{position: 'absolute', left: 120 + i * 590, top: 190, width: 540, height: 230, background: C.panel, borderTop: `12px solid ${[C.cyan, C.magenta, C.green][i]}`, opacity: o, transform: `translateY(${(1 - o) * 40}px)`, padding: '26px 30px', boxSizing: 'border-box'}}>
					<div style={{fontFamily: F.d, fontSize: 74, color: C.ink}}>{a}</div><div style={{fontFamily: F.s, fontWeight: 500, fontSize: 40, color: C.grey, marginTop: 12}}>{b}</div>
				</div></React.Fragment>; })}
			{py < 1200 ? <Px map={SP.jumper} s={11} style={{position: 'absolute', left: px - 44, top: py - hop + 10}} /> : null}
			<div style={{position: 'absolute', left: EX - 130, top: 560, width: 260, height: 190, border: `8px dashed ${C.green}`, boxSizing: 'border-box', opacity: forg}} /><Txt x={EX} y={490} size={44} align="center" w={700} color={C.green} o={forg}>a more forgiving jump?</Txt>
			<Txt x={1045} y={500} size={56} align="center" w={1000} color={C.amber} o={light}>…or just a lighter edge</Txt>
			<div style={{position: 'absolute', left: 1330, top: 540, opacity: press, display: 'flex', gap: 20, alignItems: 'center'}}><div style={{fontFamily: F.m, fontWeight: 700, fontSize: 46, color: C.void, background: C.ink, padding: '14px 60px'}}>SPACE</div></div>
			<div style={{opacity: light, position: 'absolute', left: 1290, bottom: 150, width: 560, lineHeight: 1.5, fontFamily: F.m, fontSize: 32, color: C.ink}}>controls: A/D or arrows · SPACE to jump · ESC</div>
			{f >= c.quiet && f < c.edge - 60 && c.quiet > 0 ? <Txt x={960} y={300} size={120} font="d" align="center" w={1600} color={C.ink} o={on(f, c.quiet, 6) * (1 - on(f, c.edge - 74, 12))}>…</Txt> : null}
		</Bench>
	);
};

// ---------------------------------------------------------------- chapter 6
const N = 34; // columns of the island grid
const hillH = (i: number) => { const t = i / (N - 1); return Math.round(2 + 8 * Math.exp(-Math.pow((t - 0.36) / 0.13, 2)) + 5 * Math.exp(-Math.pow((t - 0.74) / 0.1, 2))); };
const SH = ['#9fe6b0', '#56bd7d', '#2f8a63', '#1f5f52'];
/** Original geometric hill in square tiles: light side, dark side. `p` reveals columns. */
const Hill: React.FC<{y0: number; t: number; p?: number; grid?: number; mono?: number; only?: [number, number]}> = ({y0, t, p = 1, grid = 0, mono = 0, only}) => {
	const cells: React.ReactNode[] = [];
	for (let i = 0; i < N; i++) {
		if (i / N > p) break;
		if (only && (i < only[0] || i > only[1])) continue;
		const h = hillH(i), s = (hillH(Math.min(N - 1, i + 1)) - hillH(Math.max(0, i - 1))) / 2;
		for (let j = 0; j < h; j++) {
			const top = h - j;
			let k = s > 0.3 ? 0 : s < -0.3 ? 2 : 1;
			if (top > 3) k = Math.min(3, k + (random(`h${i},${j}`) > 0.72 ? 1 : 0)); if (top === 1 && k > 0) k--;
			cells.push(<rect key={`${i},${j}`} x={i * t} y={y0 - (j + 1) * t} width={t - grid} height={t - grid} fill={mono ? SH[1] : SH[k]} />);
		}
	}
	return <g shapeRendering="crispEdges">{cells}</g>;
};
const T = 1920 / N;
const Sea: React.FC<{y: number}> = ({y}) => {
	const f = useCurrentFrame();
	return <g shapeRendering="crispEdges"><rect x={0} y={y} width={1920} height={150} fill="#1d4a63" />{Array.from({length: 22}, (_, i) => <rect key={i} x={((random(`sx${i}`) * 2100 + Math.floor(f / 4) * (2 + (i % 3))) % 2100) - 120} y={y + 16 + (i % 6) * 22} width={60 + (i % 4) * 28} height={7} fill="#2f6c88" opacity={0.75} />)}</g>;
};
const Occl: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const y0 = 930, x = 960 - 600 * Math.cos((f - (c.go ?? 0)) * 0.0118), r = 74;
	const fill = p.fill ? on(f, c.fill, 30) : 0;
	const u = (x / 1920);
	const ground = 2 + 8 * Math.exp(-Math.pow((u - 0.36) / 0.13, 2)) + 5 * Math.exp(-Math.pow((u - 0.74) / 0.1, 2));
	const cy = y0 - ground * T * 0.8 - 46; // walks behind the slope: the ridge always hides part of the disc
	return (
		<Bench tint={C.green}>
			<Svg>
				<Sea y={y0} />
				<path d={`M ${x - 52} ${cy - 46} L ${x} ${cy - 150} L ${x + 52} ${cy - 46} Z`} fill={C.amber} /><circle cx={x} cy={cy} r={r} fill={C.magenta} /><rect x={x + 16} y={cy - 26} width={16} height={22} fill={C.void} /><rect x={x + 42} y={cy - 26} width={16} height={22} fill={C.void} />
				<Hill y0={y0} t={T} grid={p.grid ? 2 : 0} />
				{fill ? <circle cx={x} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="16 14" opacity={fill} /> : null}
			</Svg>
			<Tag text={'DIAGRAM • BASED ON BENJ EDWARDS’ BX3D NOTES'} color={C.green} />
			{fill ? <Txt x={960} y={170} size={64} align="center" w={1700} o={fill}>You never saw the rest. <span style={{color: C.magenta}}>You filled it in.</span></Txt> : null}
			{p.exp ? <Txt x={960} y={170} size={52} align="center" w={1700} o={on(f, 6) * (1 - fill)}>Experimental demo · limited camera angles · movement still in progress</Txt> : null}
		</Bench>
	);
};
/** A generic grey console and a TV showing our own diagram: hardware is named, never faked. */
const Console: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const x = 960 + (f - 60) * 1.6;
	return (
		<Bench tint={C.green}>
			<Tag text="DIAGRAM · NOT NES FOOTAGE" color={C.green} />
			<div style={{position: 'absolute', left: 200, top: 170, width: 900, height: 680, background: '#4a4550', border: `10px solid ${C.void}`, boxSizing: 'border-box'}}>
				<svg style={{position: 'absolute', left: 50, top: 50}} width={780} height={560} viewBox="300 120 1300 934"><rect x={300} y={120} width={1300} height={934} fill="#8fc7e8" /><rect x={300} y={930} width={1300} height={130} fill="#1d4a63" /><circle cx={x} cy={430} r={72} fill={C.magenta} /><Hill y0={930} t={T} grid={2} /></svg>
			</div>
			<div style={{position: 'absolute', left: 1210, top: 560, width: 520, height: 250, background: '#c9c7cf', border: `10px solid ${C.void}`, boxSizing: 'border-box'}}><div style={{height: 86, background: '#8c8a96'}} /><div style={{position: 'absolute', left: 40, bottom: 34, width: 130, height: 34, background: C.void}} /><div style={{position: 'absolute', left: 190, bottom: 42, width: 18, height: 18, background: '#e33'}} /></div>
			<Txt x={1210} y={250} size={84} font="d">BENJ EDWARDS</Txt>
			<Txt x={1212} y={360} size={44} w={620} color={C.grey} o={on(f, c.nes)}>shown running on an original 8-bit Nintendo</Txt>
			<Src text="Benj Edwards, BX3D (bxfoundry.com)" />
		</Bench>
	);
};
const Shade: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const g = on(f, c.squares, 30);
	return (
		<Bench tint={C.green}>
			<Svg><Sea y={930} /><Hill y0={930} t={T} grid={g * 7} mono={f < c.shading ? 1 : 0} /></Svg>
			<Tag text={'DIAGRAM • BASED ON BENJ EDWARDS’ BX3D NOTES'} color={C.green} />
			<div style={{opacity: on(f, c.shading + 6) * (1 - on(f, c.squares - 10))}}><Txt x={400} y={300} size={46} color={SH[0]}>light side</Txt><Txt x={860} y={300} size={46} color="#58b9a0">dark side</Txt></div>
			<Txt x={960} y={180} size={64} align="center" w={1700} o={g}>One landscape. Only little squares.</Txt>
		</Bench>
	);
};
/** Tile vocabulary: 8x8 patterns. */
const TP = ['....' + '....', 'L', 'R', 'T', 'B', 'D', 'X', 'C'];
const TileSq: React.FC<{k: number; s: number; style?: React.CSSProperties; hl?: number}> = ({k, s, style, hl = 0}) => {
	const cell = (x: number, y: number) => {
		switch (TP[k]) { case 'L': return x + y < 7 ? 0 : 2; case 'R': return x - y > 0 ? 3 : 1; case 'T': return y < 3 ? 0 : 1; case 'B': return y > 4 ? 3 : 1; case 'D': return (x + y) % 2 ? 1 : 2; case 'X': return x < 3 && y < 3 ? 0 : 2; case 'C': return x > 4 && y > 4 ? 3 : 1; default: return 1; }
	};
	return <svg width={s} height={s} viewBox="0 0 8 8" shapeRendering="crispEdges" style={{position: 'absolute', outline: hl ? `8px solid ${C.amber}` : undefined, ...style}}>{Array.from({length: 64}, (_, i) => <rect key={i} x={i % 8} y={Math.floor(i / 8)} width={1.02} height={1.02} fill={SH[cell(i % 8, Math.floor(i / 8))]} />)}</svg>;
};
const Steps: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const a = on(f, c.views, 18), b = on(f, c.tiles, 40);
	return (
		<Bench tint={C.green}>
			<Tag text="DIAGRAM · ORIGINAL ARTWORK" color={C.green} />
			<Chip text="1 · BREATHING EARTH" color={C.amber} size={48} style={{position: 'absolute', left: 64, top: 140}} /><Txt x={760} y={150} size={48} color={C.amber}>Claude Code</Txt>
			<div style={{position: 'absolute', left: 64, top: 290, width: 820, height: 560, overflow: 'hidden', background: '#10222c', opacity: on(f, 16, 24)}}>
				<svg width={820} height={560}>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={410 + i * 14} cy={300 + i * 12} rx={(400 - i * 84) * (1 + 0.07 * Math.sin(f * 0.045 - i * 0.5))} ry={(270 - i * 56) * (1 + 0.09 * Math.sin(f * 0.045 - i * 0.5))} fill={['#2b5a66', '#24505f', '#1c3f4e', '#142e3b', '#0b1a24'][i]} />)}</svg>
			</div>
			<Txt x={64} y={870} size={42} color={C.grey} o={a}>cave views, prepared ahead of time</Txt>
			<Svg><path d="M 910 570 L 1010 570" stroke={C.ink} strokeWidth={12} opacity={b} /><path d="M 1000 540 L 1040 570 L 1000 600 Z" fill={C.ink} opacity={b} /></Svg>
			{Array.from({length: 40}, (_, i) => <TileSq key={i} k={Math.floor(random(`tl${i}`) * 8)} s={88} style={{left: 1064 + (i % 8) * 98, top: 320 + Math.floor(i / 8) * 98, opacity: ip(b, [i / 60, i / 60 + 0.3], [0, 1], lin)}} />)}
			<Txt x={1064} y={870} size={42} color={C.grey} o={b}>little tiles the console can draw</Txt>
			<Src text="Benj Edwards, BX3D notes (bxfoundry.com)" />
		</Bench>
	);
};
const Library: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const use = on(f, c.other, 60);
	return (
		<Bench tint={C.green}>
			<Tag text="DIAGRAM · ORIGINAL ARTWORK" color={C.green} />
			<Txt x={64} y={130} size={76} font="d">A SHARED COLLECTION OF PATTERNS</Txt>
			{Array.from({length: 8}, (_, i) => <TileSq key={i} k={i} s={180} hl={(i === 6 && f >= c.light && f < c.dark) || (i === 7 && f >= c.dark && f < c.other) || (f > 60 && f < c.light - 10 && i === Math.floor((f - 60) / 22) % 8) ? 1 : 0} style={{left: 64 + (i % 4) * 206, top: 270 + Math.floor(i / 4) * 206, opacity: on(f, 6 + i * 5)}} />)}
			<Txt x={64} y={720} size={52} color={SH[0]} o={on(f, c.light)}>a light corner here</Txt><Txt x={64} y={790} size={52} color="#58b9a0" o={on(f, c.dark)}>a dark edge there</Txt>
			<svg style={{position: 'absolute', left: 980, top: 240, opacity: use > 0 ? Math.min(1, use * 6) : 0}} width={880} height={620} viewBox="0 0 1920 1353"><rect x={0} y={1150} width={1920} height={200} fill="#1d4a63" /><Hill y0={1150} t={T} p={use} grid={3} /></svg>
			<Txt x={1420} y={890} size={46} align="center" w={900} o={use}>same pieces, new picture</Txt>
		</Bench>
	);
};
const Counts: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const card = (at: number) => on(f, at, 16);
	return (
		<Bench tint={C.green}>
			<Chip text="2 · THE ISLAND DEMO (OBLO)" size={48} style={{position: 'absolute', left: 64, top: 90}} /><Txt x={960} y={100} size={48} color={C.cyan} o={on(f, c.codex)}>Codex, directed by Benj Edwards</Txt>
			<Panel x={64} y={220} w={570} h={680} o={card(c.views)}>
				<svg width={562} height={330}>{Array.from({length: 32}, (_, i) => { const a = (i / 32) * Math.PI * 2, o = on(f, c.views + i * 1.6, 8); return <line key={i} x1={281 + Math.cos(a) * 60} y1={172 + Math.sin(a) * 60} x2={281 + Math.cos(a) * 140} y2={172 + Math.sin(a) * 140} stroke={C.green} strokeWidth={9} opacity={o * (0.5 + 0.5 * Math.max(0, Math.cos(a - f * 0.05)))} />; })}</svg>
				<div style={{textAlign: 'center', fontFamily: F.d, fontSize: 200, color: C.green, lineHeight: 1}}>32</div><div style={{textAlign: 'center', fontFamily: F.s, fontWeight: 700, fontSize: 44, color: C.ink, marginTop: 14}}>ground angles</div>
			</Panel>
			<Panel x={675} y={220} w={570} h={680} o={card(c.tiles)}>
				<TileSq k={1} s={248} style={{left: 157, top: 50}} />
				<svg width={562} height={330} style={{display: 'block', position: 'relative'}}>{Array.from({length: 9}, (_, i) => <React.Fragment key={i}><line x1={157 + i * 31} y1={50} x2={157 + i * 31} y2={298} stroke={C.void} strokeWidth={3} /><line x1={157} y1={50 + i * 31} x2={405} y2={50 + i * 31} stroke={C.void} strokeWidth={3} /></React.Fragment>)}</svg>
				<div style={{textAlign: 'center', fontFamily: F.d, fontSize: 200, color: C.cyan, lineHeight: 1}}>8 × 8</div><div style={{textAlign: 'center', fontFamily: F.s, fontWeight: 700, fontSize: 44, color: C.ink, marginTop: 14}}>pixels per tile</div>
			</Panel>
			<Panel x={1286} y={220} w={570} h={680} o={card(c.sizes)}>
				<svg width={562} height={330}>{Array.from({length: 16}, (_, i) => { const r = 5 + i * 1.25; return <circle key={i} cx={52 + (i % 8) * 65} cy={(i < 8 ? 120 : 230) - 6 * Math.max(0, Math.sin(f * 0.09 - i * 0.4))} r={r + 3} fill={C.magenta} opacity={on(f, c.sizes + i * 2.5, 8)} />; })}</svg>
				<div style={{textAlign: 'center', fontFamily: F.d, fontSize: 200, color: C.magenta, lineHeight: 1}}>16</div><div style={{textAlign: 'center', fontFamily: F.s, fontWeight: 700, fontSize: 44, color: C.ink, marginTop: 14}}>sizes for Oblo</div>
			</Panel>
			<Src text="Benj Edwards, BX3D notes (bxfoundry.com). Diagram, not NES footage." />
		</Bench>
	);
};
const Inputs: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const rows: [string, number, string][] = [['WHERE HE IS', c.where, C.cyan], ['HOW HIGH THE GROUND IS', c.high, C.amber], ['WHERE THE CAMERA FACES', c.cam, C.green]];
	const pick = on(f, c.pick, 24);
	const y0 = 700, cy = y0 - 385;
	return (
		<Bench tint={C.green}>
			<Tag text={'DIAGRAM • BASED ON BENJ EDWARDS’ BX3D NOTES'} color={C.green} />
			{rows.map(([t, at, col], i) => <div key={t} style={{position: 'absolute', left: 64, top: 230 + i * 170, width: 700, height: 130, background: C.panel, borderLeft: `16px solid ${col}`, opacity: on(f, at, 14), display: 'flex', alignItems: 'center', paddingLeft: 36, boxSizing: 'border-box', fontFamily: F.d, fontSize: 58, color: C.ink}}>{t}</div>)}
			<Svg><path d="M 800 465 L 900 465" stroke={C.ink} strokeWidth={12} opacity={pick} /><path d="M 890 435 L 930 465 L 890 495 Z" fill={C.ink} opacity={pick} /></Svg>
			<svg style={{position: 'absolute', left: 960, top: 190}} width={896} height={600} viewBox="300 100 1060 710" opacity={0.25 + 0.75 * pick}>
				<rect x={300} y={y0} width={1100} height={130} fill="#1d4a63" />
				<path d={`M 848 ${cy - 6} L 900 ${cy - 110} L 952 ${cy - 6} Z`} fill={C.amber} /><circle cx={900} cy={cy + 40} r={72} fill={C.magenta} /><rect x={916} y={cy + 12} width={16} height={22} fill={C.void} /><rect x={942} y={cy + 12} width={16} height={22} fill={C.void} />
				<Hill y0={y0} t={T} grid={2} />
			</svg>
			<Txt x={1408} y={820} size={50} align="center" w={900} o={on(f, c.hide)}>draw this part, <span style={{color: C.magenta}}>skip that part</span></Txt>
		</Bench>
	);
};
/** Platform edge -> eight-pixel grid -> the island. */
const Grid8: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const g = on(f, c.pix, 40), h = ip(f, [c.hill - 20, c.hill + 60], [0, 1]);
	return (
		<Bench tint={C.green}>
			<Svg>
				<rect x={0} y={930} width={1920} height={150} fill={h > 0.5 ? '#1d4a63' : '#2d2a36'} />
				{Array.from({length: N}, (_, i) => <rect key={i} x={i * T} y={930 - 40 - 8 * Math.round(2.4 * Math.max(0, Math.sin(f * 0.05 - i * 0.42)) * ip(f, [20, 60], [0, 1]) * (1 - h))} width={T - g * 6} height={40} fill={i / N < 0.45 || i / N > 0.64 ? C.amber : 'none'} opacity={1 - h} />)}
				{h > 0 ? <Hill y0={930} t={T} p={h} grid={5} /> : null}
			</Svg>
			<Px map={SP.jumper} s={20} style={{position: 'absolute', left: 560, top: 690, opacity: 1 - h}} />
			<Txt x={960} y={200} size={72} align="center" w={1600} o={g * (1 - h)}>A handful of pixels.</Txt>
		</Bench>
	);
};

export const G2: Record<string, React.FC<GP>> = {diary: Diary, homing: Homing, merge: Merge, three: Three, ask: Ask, level: Level, roles: Roles, jump: Jump, occl: Occl, shade: Shade, console: Console, steps: Steps, library: Library, counts: Counts, inputs: Inputs, grid8: Grid8};
