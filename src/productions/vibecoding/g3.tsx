/** Chapters 7-8: the creator's own game, the idea that is not built, and the door. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bench, C, Chip, F, Foot, FootP, GP, ip, lin, on, Panel, Px, SP, Src, Tag, Txt, Watermark} from './kit';

const Node: React.FC<{x: number; y: number; t: string; col: string; o?: number; dash?: boolean; icon?: string[]; w?: number}> = ({x, y, t, col, o = 1, dash, icon, w = 300}) => (
	<div style={{position: 'absolute', left: x - w / 2, top: y - 100, width: w, height: 200, background: C.panel, border: `7px ${dash ? 'dashed' : 'solid'} ${col}`, boxSizing: 'border-box', opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>
		{icon ? <Px map={icon} s={8} /> : null}<div style={{fontFamily: F.d, fontSize: 46, color: C.ink}}>{t}</div>
	</div>
);
const Line: React.FC<{d: string; col: string; p: number; dash?: boolean; id: string}> = ({d, col, p, dash, id}) => {
	const f = useCurrentFrame();
	return (
	<svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
		<defs><mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}><path d={d} stroke="#fff" strokeWidth={30} fill="none" pathLength={1} strokeDasharray={`${p} 1`} /></mask></defs>
		<path d={d} stroke={col} strokeWidth={12} fill="none" strokeDasharray={dash ? '30 24' : undefined} strokeDashoffset={-f * 0.7} mask={`url(#${id})`} />
	</svg>
);
};
/** Solid = already played. Dashed = an idea. */
const Link: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const idea = on(f, c.land, 50);
	const it = (t: string, at: number, x: number, icon: string[]) => <div style={{position: 'absolute', left: x, top: 640, opacity: on(f, at), textAlign: 'center', width: 330}}><div style={{display: 'flex', justifyContent: 'center', height: 100, alignItems: 'flex-end'}}><Px map={icon} s={10} /></div><div style={{fontFamily: F.s, fontWeight: 700, fontSize: 40, color: C.magenta, marginTop: 14}}>{t}</div></div>;
	return (
		<Bench tint={C.amber}>
			<Tag text="DESIGN SKETCH" />
			<Line id="l1" d="M 330 330 L 760 330" col={C.amber} p={on(f, 4, 30)} /><Line id="l2" d="M 860 330 L 1590 330" col={C.magenta} p={idea} dash />
			<Node x={240} y={330} t="DUNGEON" col={C.amber} icon={SP.skull} /><Node x={800} y={330} t="VILLAGE" col={C.amber} o={on(f, 14)} icon={SP.person.slice(0, 8)} /><Node x={1660} y={330} t="NEXT VILLAGE" col={C.magenta} dash o={idea} w={330} icon={SP.question} />
			{it('a few jumps', c.jumps, 900, SP.jumper)}{it('some exploring', c.explore, 1200, SP.flag)}{it('a path that needs a new ability', c.ability, 1500, SP.gem)}
			<div style={{position: 'absolute', left: 64, top: 640, fontFamily: F.m, fontWeight: 700, fontSize: 32, color: C.ink, lineHeight: 2}}>
				<div><span style={{display: 'inline-block', width: 110, height: 12, background: C.amber, marginRight: 24, verticalAlign: 'middle'}} />built and played</div>
				<div style={{opacity: idea}}><span style={{display: 'inline-block', width: 110, height: 12, backgroundImage: `linear-gradient(90deg, ${C.magenta} 60%, transparent 60%)`, backgroundSize: '37px 12px', marginRight: 24, verticalAlign: 'middle'}} />only an idea</div>
			</div>
		</Bench>
	);
};
/** Tainted Lost: plain editorial text, no fake save screen. */
const Marks: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const done = p.done ? on(f, c.done, 16) : 0;
	return (
		<Bench tint={C.magenta}>
			<Txt x={140} y={150} size={40} font="m" color={C.magenta}>THE BINDING OF ISAAC · EDITORIAL TEXT</Txt>
			{f < (c.name ?? 0) ? <Txt x={134} y={220} size={190} font="d" o={on(f, 24, 12)}>UNFINISHED BUSINESS</Txt> : null}
			<Txt x={134} y={220} size={190} font="d" o={f < (c.name ?? 0) ? 0 : 1}>TAINTED LOST</Txt>
			{p.done ? <Txt x={140} y={500} size={110} font="d" color={C.green} o={done}>EVERY COMPLETION MARK</Txt> : <>
				<Txt x={140} y={490} size={64} color={C.grey} o={on(f, c.empty)}>a few empty spaces left</Txt>
				<Txt x={140} y={620} size={120} font="d" color={C.magenta} o={on(f, c.mega, 12)}>STILL MISSING: MEGA SATAN</Txt>
			</>}
			{p.done ? <Txt x={140} y={660} size={52} color={C.grey} o={on(f, c.done + 30)}>done</Txt> : null}
			<Src text="Host’s own experience · earlier episode: 1,100 hours in The Binding of Isaac" />
		</Bench>
	);
};
/** Same room, different destination. */
const Route: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const habit = on(f, c.card, 30), ahead = on(f, c.ahead, 34);
	return (
		<Bench tint={C.magenta}>
			<Tag text="DIAGRAM · ROUTES, NOT GAME FOOTAGE" color={C.magenta} />
			<Line id="r1" d="M 960 560 C 1120 560, 1180 300, 1420 300" col={C.grey} p={habit} dash /><Line id="r2" d="M 960 560 C 1120 560, 1180 800, 1420 800" col={C.green} p={ahead} />
			<Node x={820} y={560} t="AFTER MOM" col={C.ink} w={360} />
			<Px map={SP.guy} s={12} style={{position: 'absolute', left: 390, top: 480}} />
			<Node x={1580} y={300} t="THE USUAL BOSS" col={C.grey} w={400} o={0.2 + 0.8 * on(f, c.usual)} />
			<Node x={1580} y={800} t="TODAY’S ROUTE" col={C.green} w={400} o={0.2 + 0.8 * ahead} />
			<div style={{position: 'absolute', left: 1080, top: 300, opacity: habit}}><Px map={SP.card} s={13} /></div><Txt x={1000} y={210} size={40} color={C.grey} o={habit}>teleport card?</Txt>
			<Txt x={1000} y={860} size={48} color={C.green} o={ahead}>just keep going</Txt>
		</Bench>
	);
};
const Book: React.FC<GP> = ({c}) => {
	const f = useCurrentFrame();
	const op = on(f, c.open, 34), it = on(f, c.item, 24), r = on(f, c.rule, 20), pool = on(f, c.pool ?? 1e9, 40);
	const W = 660;
	return (
		<Bench tint={C.amber}>
			<Tag text="DESIGN CONCEPT" />
			<div style={{position: 'absolute', left: 960 - W * op - (W / 2) * (1 - op), opacity: op > 0 ? 1 : 0, top: 170, width: W * (1 + op), height: 700, background: '#e8dcc0', border: `14px solid #6b4326`, boxSizing: 'border-box'}} />
			<div style={{position: 'absolute', left: 956 - (W / 2) * (1 - op), top: 184, width: 8, height: 672, background: '#c9b891', opacity: op}} />
			<div style={{position: 'absolute', left: 960 - W + 120, top: 270, opacity: it * op}}>
				<div style={{width: 420, height: 420, border: '6px dashed #a58a5c', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>
					<Px map={SP.question} s={34} tint={pool > 0.5 ? '#b8860b' : '#8a7650'} />
				</div>
				<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 32, color: '#5b4524', textAlign: 'center', marginTop: 24}}>an item you’ve never found</div>
			</div>
			<div style={{position: 'absolute', left: 1020, top: 300, width: 540, opacity: r}}>
				<div style={{fontFamily: F.m, fontWeight: 700, fontSize: 30, color: '#8a5a2a'}}>ONE INSTRUCTION</div>
				<div style={{fontFamily: F.d, fontSize: 80, lineHeight: 1.1, color: '#2a2016', marginTop: 20}}>Clear dungeon one without taking a hit</div>
			</div>
			<div style={{position: 'absolute', left: 960 - (W / 2) * (1 - op), top: 170, width: W * (1 - op), height: 700, background: '#5a3520', border: '14px solid #6b4326', boxSizing: 'border-box', overflow: 'hidden', opacity: op > 0.97 ? 0 : 1}}>
				<div style={{position: 'absolute', left: 60, top: 60, width: 512, height: 552, border: '6px solid #c98f3c'}} /><Px map={SP.flame} s={24} style={{position: 'absolute', left: 210, top: 200}} />
			</div>
			{pool > 0 ? <Chip text="UNLOCKED → CAN APPEAR IN FUTURE RUNS" color={C.amber} size={46} o={pool} style={{position: 'absolute', left: 420, top: 910}} /> : null}
		</Bench>
	);
};
/** Two rooms from the boss, one optional door on the left. */
const Cross: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	const R: React.FC<{x: number; y: number; t?: string; col: string; o: number; icon?: string[]; q?: boolean}> = ({x, y, t, col, o, icon, q}) => (
		<div style={{position: 'absolute', left: x - 140, top: y - 105, width: 280, height: 210, background: C.panel, border: `8px solid ${col}`, boxSizing: 'border-box', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10}}>
			{icon ? <Px map={icon} s={q ? 14 : 9} /> : null}{t ? <div style={{fontFamily: F.d, fontSize: 44, color: C.ink}}>{t}</div> : null}
		</div>
	);
	const left = on(f, c.left, 16), hit = p.stakes ? on(f, c.dodge, 14) : 0;
	return (
		<Bench tint={C.amber}>
			<Tag text="IMAGINED RUN · DIAGRAM" />
			{[[1040, 800], [1360, 1120], [560, 760]].map(([a, b], i) => <div key={i} style={{position: 'absolute', left: Math.min(a, b) - (i === 2 ? 20 : 60) + (i < 2 ? 0 : 0), top: 520, width: i === 2 ? 120 : 60, height: 40, background: i === 2 ? C.magenta : C.line, opacity: i === 2 ? left : 1}} />)}
			<R x={800} y={540} col={C.amber} o={1} t="YOU" icon={SP.guy} /><R x={1180} y={540} col={C.line} o={on(f, c.two)} /><R x={1540} y={540} col={C.magenta} o={on(f, c.boss)} t="BOSS" icon={SP.skull} />
			<div style={{position: 'absolute', left: 940, top: 520, width: 100, height: 40, background: C.line}} /><div style={{position: 'absolute', left: 1320, top: 520, width: 80, height: 40, background: C.line, opacity: on(f, c.two)}} />
			<R x={400} y={540} col={C.amber} o={left} icon={SP.question} q />
			<Txt x={400} y={680} size={44} align="center" w={500} o={left}>optional room</Txt>
			<Txt x={1360} y={680} size={44} align="center" w={700} color={C.green} o={on(f, c.enough)}>enough damage to win</Txt>
			<div style={{position: 'absolute', left: 230, top: 180, display: 'flex', gap: 40, alignItems: 'flex-end', opacity: on(f, c.piece, 14)}}><Px map={SP.hilt} s={17} /><Px map={SP.blade} s={17} /><Px map={SP.gem} s={17} tint={C.line} /><span style={{fontFamily: F.s, fontWeight: 700, fontSize: 52, color: C.ink, marginBottom: 20}}>one piece short</span></div>
			{p.stakes ? <Txt x={960} y={840} size={92} font="d" align="center" w={1700} color={C.magenta} o={hit}>ONE BAD DODGE COSTS THE UNLOCK</Txt> : null}
		</Bench>
	);
};
/** The door stays closed. */
const Door: React.FC<GP> = ({c, p}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Foot {...(p.foot as FootP)} />
			<div style={{opacity: on(f, c.ask ?? 1e9, 8)}}><AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,6,8,0) 38%, rgba(6,6,8,.72) 62%)'}} /><Txt x={940} y={350} size={186} font="d" w={960} style={{lineHeight: 1.06}}>DO YOU OPEN<br /><span style={{color: C.magenta}}>THE DOOR?</span></Txt></div>
		</AbsoluteFill>
	);
};
/** Discreet end screen over the closed door; space for YouTube's own end cards. */
const End: React.FC<GP> = ({p}) => {
	const f = useCurrentFrame();
	const o = on(f, 10, 40);
	return (
		<AbsoluteFill>
			<Foot {...(p.foot as FootP)} credit={null} />
			<AbsoluteFill style={{background: '#0b0b11', opacity: 0.86 * ip(f, [0, 50], [0, 1], lin)}} />
			<Panel x={1080} y={210} w={720} h={405} o={o * 0.9} color={C.line}><div style={{fontFamily: F.m, fontSize: 28, color: C.grey, padding: 24}}>NEXT VIDEO</div></Panel>
			<Txt x={120} y={210} size={130} font="d" o={o}>GLITCHLAB</Txt>
			<Txt x={124} y={370} size={46} o={o} color={C.grey} w={800}>Would you open it?<br />Tell me in the comments.</Txt>
			<div style={{position: 'absolute', left: 124, top: 640, width: 1676, fontFamily: F.m, fontSize: 24, lineHeight: 1.6, color: C.grey, opacity: o}}>
				Slotbound © Optima Arch: official Steam trailer and screenshots, short excerpts for commentary · GLITCHLAB’s roguelike (Cripta di Cera, built with Claude): own footage, test save · Everything labelled “diagram” or “illustration” is original artwork, not game footage · Spaceshooter 3 by Casmo · A Última Chama by LaddasOriginal · BX3D by Benj Edwards · Sources in the description
			</div>
			<div style={{opacity: o}}><Watermark /></div>
		</AbsoluteFill>
	);
};
export const G3: Record<string, React.FC<GP>> = {link: Link, marks: Marks, route: Route, book: Book, cross: Cross, door: Door, end: End};
