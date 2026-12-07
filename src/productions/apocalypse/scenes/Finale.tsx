import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {At, C, Checkbox, Credit, Cut, F, ip, inOut, PaperBg, Photo, Starfield, Tag, Title, useL, useSeg, useW} from '../kit';
import {Bag, Chest, Shirt} from '../uo';
import {CityPlan, Pet} from '../wow';
import {TitanGrid} from '../eve';
import {Wreck} from './Hook';

const IMG = 'productions/apocalypse/img/';

// ------------------------------------------------------------------ F01 · three kinds of responsibility
export const F01: React.FC = () => {
	const f = useCurrentFrame();
	const L = useL();
	// which panel is lit: one chain at a time, then all three
	const lit = (i: number) => {
		const solo = [L(0), L(1), L(2)][i];
		const all = L(3);
		const cause = [L(5), L(6), L(7)][i];
		if (f >= L(5)) return f >= cause && f < (i < 2 ? [L(6), L(7)][i] : 1e9) ? 1 : 0.35;
		if (f >= all) return 1;
		if (f >= solo && f < (i < 2 ? [L(1), L(2)][i] : all)) return 1;
		return 0.22;
	};
	const causes = ['EXPOSED A WEAK RULE', 'MADE IT WORSE ON PURPOSE', 'TURNED A MISTAKE INTO AN EVENT'];
	const panel = (i: number, bg: React.ReactNode, obj: React.ReactNode) => (
		<div style={{position: 'absolute', left: i * 640, top: 0, width: 640, height: 1080, overflow: 'hidden', opacity: lit(i)}}>
			{bg}
			{obj}
			{f >= L(5) ? (
				<At x={320} y={860} anchor="c">
					{f >= [L(5), L(6), L(7)][i] ? (
						<div style={{width: 560, textAlign: 'center'}}>
							<Tag size={36} at={[L(5), L(6), L(7)][i]} style={{whiteSpace: 'normal'}}>
								{causes[i]}
							</Tag>
						</div>
					) : null}
				</At>
			) : null}
		</div>
	);
	return (
		<AbsoluteFill style={{background: C.black}}>
			{panel(
				0,
				<PaperBg color="#CDBF97" />,
				<svg width={640} height={1080} style={{position: 'absolute'}}>
					<g transform="translate(320,560) scale(2.2)">
						<Chest open={0.85} />
					</g>
					<g transform="translate(320,430) scale(1.5)">
						<Shirt />
					</g>
				</svg>,
			)}
			{panel(
				1,
				<AbsoluteFill style={{background: '#2A2C24'}} />,
				<svg width={640} height={1080} style={{position: 'absolute'}}>
					<g transform="translate(320,500) scale(1.7)">
						<Pet />
					</g>
				</svg>,
			)}
			{panel(
				2,
				<AbsoluteFill style={{background: '#070B12'}} />,
				<Checkbox cx={320} cy={500} scale={1} color={C.eveIce} />,
			)}
			<At x={960} y={110} anchor="c">
				{f >= L(3) ? (
					<div style={{background: 'rgba(12,9,8,0.85)', padding: '10px 40px 0'}}>
						<Title text="SMALL ACTIONS. SHARED CONSEQUENCES." size={84} at={L(3)} />
					</div>
				) : null}
			</At>
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------ F02 · the checkbox (signature 7)
export const F02: React.FC = () => {
	const L = useL();
	const W = useW();
	return (
		<AbsoluteFill style={{background: C.black}}>
			<Cut at={0} to={W(0, 16)} name="a world full of monsters">
				<Photo src={`${IMG}wow_zulgurub_2020_02.jpg`} from={{x: 0.3, y: 0.3, s: 1.3}} to={{x: 0.3, y: 0.3, s: 1.4}} dur={W(0, 16)} />
				<Credit>World of Warcraft Classic · 2020 image · Blizzard</Credit>
			</Cut>
			<Cut at={W(0, 16)} to={W(0, 19)} name="inventory">
				<PaperBg color="#CDBF97" />
				<svg width={1920} height={1080} style={{position: 'absolute'}}>
					<g transform="translate(560,170) scale(2.4)">
						<Bag x={0} y={0} w={330} items={6} shirts={4} seed="pov" />
					</g>
				</svg>
			</Cut>
			<Cut at={W(0, 19)} to={W(0, 23)} name="city gate">
				<Gate />
			</Cut>
			<Cut at={W(0, 23)} to={L(1)} name="account setting">
				<AbsoluteFill style={{background: '#070B12'}} />
				<Checkbox cx={440} cy={540} scale={1} label panel={1} color={C.eveIce} />
			</Cut>
			<Cut at={L(1)} to={L(2)} name="back at B-R5RB">
				<Wreck src="Wreck_New_02.jpg" dur={L(2) - L(1)} s0={1.0} s1={0.97} />
				<At x={960} y={70} anchor="c">
					<Tag size={44} color={C.eveIce}>
						B-R5RB
					</Tag>
				</At>
			</Cut>
			<Cut at={L(2)} to={L(3)} name="75">
				<AbsoluteFill style={{background: C.eveDeep}} />
				<TitanGrid reveal={1} cy={540} />
			</Cut>
			<Cut at={L(3)} name="one missed payment">
				<LastBox />
			</Cut>
		</AbsoluteFill>
	);
};

const Gate: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{transformOrigin: '250px 610px', scale: String(ip(f, [0, 40], [2.2, 2.4]))}}>
			<CityPlan lit={{gate: 1}} labels={1} />
		</AbsoluteFill>
	);
};

/** Grid collapses into one square: the hook's box, same size, same click, now readable. */
const LastBox: React.FC = () => {
	const f = useCurrentFrame();
	const s = useSeg();
	const end = s.dur - s.lines[3].at;
	const c = ip(f, [0, 12], [0, 1], inOut);
	const outroAt = end - 80;
	const mark = ip(f, [outroAt, outroAt + 16], [0, 1]);
	const leave = ip(f, [outroAt - 10, outroAt], [1, 0]);
	return (
		<AbsoluteFill style={{background: C.black}}>
			<AbsoluteFill style={{opacity: 1 - c, scale: String(1 - c * 0.9)}}>
				<Starfield seed="last" n={0} />
				<TitanGrid reveal={1} cy={540} />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: Math.min(c, leave)}}>
				<Checkbox cx={960 - ip(f, [30, 60], [0, 440], inOut)} cy={480} scale={1.75 - ip(f, [30, 60], [0, 0.75], inOut)} pressAt={2} label={f > 50} labelAt={50} off={ip(f, [62, 70], [0, 1])} color={C.bone} />
				<At x={960} y={800} anchor="c">
					{f > 74 ? <Title text="ONE MISSED PAYMENT" size={120} at={74} /> : null}
				</At>
			</AbsoluteFill>
			<At x={960} y={540} anchor="c">
				<div style={{opacity: mark, fontFamily: F.display, fontSize: 120, letterSpacing: '0.12em', color: C.bone}}>
					GLITCH<span style={{color: C.red}}>LAB</span>
				</div>
			</At>
		</AbsoluteFill>
	);
};
