/**
 * "I Stole a Dead Guy's Boots" (YouTube Short, 1080x1920, 30 fps, 0:50).
 * Standalone. Reuses the horizontal film's drawings, set, gestures and voices: every cut below renders a
 * scene picture from the 16:9 film at a remapped frame, through a vertical camera, with the gestures
 * recomposed for the tall frame. English subtitles in short blocks, kept clear of the decisive gestures.
 */
import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {Finish} from '../../glitchlab';
import {theme} from '../../glitchlab/theme';
import {C, Cue, blink, ease, lip, tr} from './kit';
import {Ladle} from './puppets/parts';
import {Ranger} from './puppets/Ranger';
import {Black, Fx, GameTitle, Lines, Sfx, Watermark, World, camAt, Bed} from './scenes/common';
import {MESS_EATERS, MessStage, seatedCook, standingRanger} from './scenes/mess';
import {S1Picture} from './scenes/S1Prova';
import {S2Picture} from './scenes/S2Giorno';
import {S3Picture} from './scenes/S3Promozione';
import {S4Picture} from './scenes/S4Capitano';
import {S6Picture} from './scenes/S6Rivincita';
import {S7Picture} from './scenes/S7Terzo';

export const SHORT_FRAMES = 1500;

// ---- voices (Short timeline) ----------------------------------------------------------------------
const CUES: Cue[] = [
	{id: 'orc_robbed', at: 8},
	{id: 'orc_soup', at: 336},
	{id: 'sarge_who_killed', at: 394},
	{id: 'narr_grunt', at: 548},
	{id: 'narr_remembers', at: 702},
	{id: 'orc_seconds_fun', at: 918},
	{id: 'ranger_just_boots', at: 1182},
	{id: 'orc_thirds', at: 1406},
];

const FX: Fx[] = [
	{s: 'creak', at: 100, v: 0.9},
	{s: 'bowl_set', at: 124, v: 0.4},
	{s: 'run_steps', at: 150, v: 0.35},
	{s: 'whoosh', at: 190, v: 0.6},
	{s: 'lid_clang', at: 200, v: 1},
	{s: 'fall_away', at: 255, v: 0.8},
	{s: 'ladle_tap', at: 332, v: 0.5},
	{s: 'helmet_drop', at: 440, v: 0.9},
	{s: 'lid_ping', at: 480, v: 0.3},
	{s: 'strap_snap', at: 520, v: 0.8},
	{s: 'boot_on', at: 541, v: 0.6},
	...[0, 1, 2, 3, 4].map((k) => ({s: 'creak', at: 577 + 22 * k, v: 0.5})),
	...[0, 1, 2].map((k) => ({s: 'stomp_salute', at: 579 + 44 * k, v: 0.55})),
	{s: 'creak', at: 752, v: 0.8},
	{s: 'lid_ping', at: 820, v: 0.3},
	{s: 'whoosh', at: 988, v: 0.5},
	{s: 'lid_ping', at: 1000, v: 0.7},
	{s: 'thud', at: 1000, v: 0.35},
	{s: 'shove', at: 1034, v: 0.8},
	{s: 'helmet_bounce', at: 1060, v: 0.8},
	{s: 'boot_on', at: 1144, v: 0.7},
	{s: 'creak', at: 1290, v: 0.9},
	{s: 'bowl_slide', at: 1336, v: 0.7},
	{s: 'bowl_set', at: 1366, v: 0.5},
	{s: 'ladle_double', at: 1450, v: 0.9},
];

// ---- subtitles ------------------------------------------------------------------------------------
type Sub = {from: number; to: number; text: string; pos?: 'low' | 'high'};
const SUBS: Sub[] = [
	{from: 8, to: 40, text: 'I robbed a dead guy.', pos: 'high'},
	{from: 41, to: 84, text: 'He wants his boots back.', pos: 'high'},
	{from: 336, to: 376, text: 'I was just making soup!', pos: 'high'},
	{from: 394, to: 434, text: 'Who killed the ranger?', pos: 'low'},
	{from: 548, to: 610, text: 'In Shadow of Mordor, the orc who kills you', pos: 'low'},
	{from: 611, to: 690, text: 'can go from grunt to captain.', pos: 'low'},
	{from: 702, to: 744, text: 'And he remembers you.', pos: 'low'},
	{from: 918, to: 954, text: 'Back for seconds?', pos: 'low'},
	{from: 1182, to: 1226, text: 'Just the boots.', pos: 'low'},
	{from: 1290, to: 1322, text: '*creak*', pos: 'high'},
	{from: 1406, to: 1440, text: 'Back for thirds?', pos: 'low'},
];

const Subtitles: React.FC = () => {
	const f = useCurrentFrame();
	const s = SUBS.find((x) => f >= x.from && f < x.to);
	if (!s) return null;
	const o = Math.min(tr(f, [[s.from, 0], [s.from + 4, 1]]), tr(f, [[s.to - 4, 1], [s.to, 0]]));
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				right: 90,
				top: s.pos === 'high' ? 330 : 1390,
				textAlign: 'center',
				opacity: o,
			}}
		>
			<span
				style={{
					fontFamily: theme.font.sans,
					fontWeight: 700,
					fontSize: 60,
					lineHeight: 1.2,
					color: '#fff',
					background: 'rgba(20,14,10,0.55)',
					padding: '8px 22px',
					borderRadius: 14,
					boxDecorationBreak: 'clone',
					WebkitBoxDecorationBreak: 'clone',
					textShadow: '0 2px 0 rgba(0,0,0,0.5)',
				}}
			>
				{s.text}
			</span>
		</div>
	);
};

// ---- cuts -----------------------------------------------------------------------------------------
/** One cut: renders `render(g)` with the Short's global frame g, between `from` and `to`. */
const Cut: React.FC<{from: number; to: number; name: string; render: (g: number) => React.ReactNode}> = ({from, to, name, render}) => (
	<Sequence from={from} durationInFrames={to - from} name={name}>
		<CutBody from={from} render={render} />
	</Sequence>
);
const CutBody: React.FC<{from: number; render: (g: number) => React.ReactNode}> = ({from, render}) => {
	const lf = useCurrentFrame();
	return <>{render(from + lf)}</>;
};

/** 0:00-0:04 · The dead man is behind him: the cook lacing the boot, the ranger's face over his shoulder. */
const Opening: React.FC<{g: number}> = ({g}) => {
	const ol = lip(CUES, 'orc', g);
	const shift = tr(g, [[94, 0], [102, 1, ease.out]]);
	const cook = seatedCook({
		lean: 44,
		headTilt: -30,
		lookX: g < 84 ? -0.6 : 1,
		lookY: g < 84 ? -0.4 : 0,
		brow: g < 84 ? 0.2 : -1,
		smile: g < 84 ? 0.3 : -0.4,
		open: ol.open,
		width: ol.width,
		lids: blink(g, 2),
		sweat: tr(g, [[84, 0], [110, 0.7]]),
		armF: {sh: 34, el: 30, hand: 'pinch'},
		armB: {sh: 26, el: 30, hand: 'pinch'},
		legF: {hip: 70 - shift * 6, knee: 96, wear: 'bootCord', shine: 0.6},
	});
	const ranger = standingRanger({
		x: tr(g, [[30, 560], [70, 690, ease.out]]),
		face: 1,
		fold: false,
		lean: tr(g, [[30, -4], [70, 18]]),
		lookY: tr(g, [[60, 0.2], [90, 1]]),
		lookX: 0.6,
		brow: 0.5,
		lids: blink(g, 5) * 0.6,
		armF: {sh: 6, el: 8, hand: 'fist'},
		armB: {sh: -4, el: 8, hand: 'fist'},
	});
	return (
		<World cam={{x: 760, y: -300, z: 2.6}}>
			{/* the ranger leans in behind the cook, over his shoulder */}
			<MessStage f={g} cook={cook} eaters={MESS_EATERS} behind={<Ranger p={ranger} />} />
		</World>
	);
};


export const NemesisShort: React.FC = () => (
	<AbsoluteFill style={{background: C.paper}}>
		<Finish grain={0.05} vignette={0.35}>
			<Cut from={0} to={120} name="Il morto è dietro di lui" render={(g) => <Opening g={g} />} />
			{/* 0:04-0:13 · È successo a pranzo */}
			<Cut from={120} to={150} name="Helmet as a bowl" render={(g) => <S2Picture f={150 + (g - 120)} cam={{x: 1720, y: -230, z: 1.9}} />} />
			<Cut
				from={150}
				to={180}
				name="Ranger running"
				render={(g) => {
					const f2 = 60 + (g - 150);
					return <S2Picture f={f2} cam={{x: 1180 + f2 * 11.54, y: -500, z: 1.7}} />;
				}}
			/>
			<Cut from={180} to={215} name="Turn, accidental strike" render={(g) => <S2Picture f={262 + (g - 180)} cam={{x: 2250, y: -270, z: 1.25}} />} />
			<Cut from={215} to={245} name="Heel over the void" render={(g) => <S2Picture f={324 + (g - 215)} cam={{x: 2600, y: -90, z: 3.4}} />} />
			<Cut from={245} to={275} name="The fall" render={(g) => <S2Picture f={362 + (g - 245)} cam={{x: 2520, y: -120, z: 1.25}} />} />
			<Cut
				from={275}
				to={390}
				name="He peeks; the ladle slips"
				render={(g) => {
					const f2 = 470 + (g - 275);
					const cx = tr(f2, [[470, 2120], [540, 2470, ease.io]]);
					const drop = g >= 320;
					const ly = tr(g, [[320, -150], [332, -96, ease.in], [336, -104], [340, -96, ease.in]]);
					return (
						<S2Picture
							f={f2}
							cam={{x: 2430, y: -200, z: 2.2}}
							cookPatch={(p) => (drop ? {...p, armB: {sh: 40, el: 10, hand: 'open'}, browUp: 1, open: Math.max(p.open ?? 0, lip(CUES, 'orc', g).open)} : p)}
							extra={drop ? <g transform={`translate(${cx - 60} ${ly}) rotate(${tr(g, [[320, 30], [332, 90]])})`}><Ladle /></g> : null}
						/>
					);
				}}
			/>
			{/* 0:13-0:23 · Il nuovo grado */}
			<Cut from={390} to={420} name="A finger points" render={(g) => <S3Picture f={112 + (g - 390)} cam={{x: 2130, y: -300, z: 1.15}} />} />
			<Cut from={420} to={470} name="Helmet to the nose" render={(g) => <S3Picture f={292 + (g - 420)} cam={{x: 2300, y: -290, z: 2.3}} />} />
			<Cut
				from={470}
				to={510}
				name="Lifts it with one finger"
				render={(g) => (
					<S3Picture
						f={342 + (g - 470)}
						cam={{x: 2318, y: -290, z: 3.4}}
						cookPatch={(p) => ({...p, hatY: tr(g, [[476, 1], [490, 0.42, ease.out]]), armF: {sh: tr(g, [[472, 20], [482, 168, ease.out]]), el: 40, hand: 'point'}, smile: 0, open: 0, lookY: 0, lookX: 0.2, browUp: 0.8})}
					/>
				)}
			/>
			<Cut from={510} to={535} name="Broken sandal" render={(g) => <S4Picture f={20 + (g - 510)} cam={{x: 1915, y: -40, z: 3.4}} />} />
			<Cut from={535} to={560} name="Boot with the cord" render={(g) => <S4Picture f={176 + (g - 535)} cam={{x: 6000, y: -70, z: 3.6}} />} />
			<Cut
				from={560}
				to={690}
				name="Salutes"
				render={(g) => {
					const f4 = 250 + (g - 560);
					const mx = 300 + (f4 - 240) * 4.5;
					return <S4Picture f={f4} cam={{x: mx + 40, y: -250, z: 1.65}} />;
				}}
			/>
			{/* 0:23-0:32 · Si riconoscono */}
			<Cut from={690} to={736} name="Eyes go down" render={(g) => <S1Picture f={g - 690} cam={{x: 1136, y: -404, z: 5.2}} />} />
			<Cut from={736} to={760} name="The boots" render={(g) => <S1Picture f={50 + (g - 736) + (g >= 748 ? 120 : 0)} cam={{x: 830, y: -50, z: 3.4}} />} />
			<Cut
				from={760}
				to={800}
				name="Eyes slide to the railing"
				render={(g) => <S6Picture f={92 + (g - 760) * 0.2} cam={{x: 2030, y: -255, z: 3.6}} cookPatch={(p) => ({...p, lookX: tr(g, [[766, -0.2], [780, 1.3]]), lookY: tr(g, [[766, 0], [780, -0.2]]), brow: 0.2, smile: 0})} />}
			/>
			<Cut
				from={800}
				to={860}
				name="Twirls the lid"
				render={(g) => <S6Picture f={100} cam={{x: 2030, y: -230, z: 2.4}} cookPatch={(p) => ({...p, armB: {sh: 70, el: 70, hand: 'grip', held: 'lid', propSpin: (g - 800) * 0.09}, armF: {sh: 10, el: 30, hand: 'grip', held: 'ladle', propRot: 90}, smile: 0.2, lookX: 1})} />}
			/>
			<Cut
				from={860}
				to={960}
				name="The smile comes after"
				render={(g) => {
					const ol = lip(CUES, 'orc', g);
					return (
						<S6Picture
							f={100}
							cam={camAt(g, [[860, {x: 2040, y: -300, z: 3.0}], [910, {x: 2048, y: -318, z: 5.0}, 'move']])}
							cookPatch={(p) => ({...p, armF: {sh: 10, el: 30, hand: 'grip', held: 'ladle', propRot: 90}, smile: tr(g, [[896, 0], [912, 1, ease.out]]), open: ol.open, width: Math.max(0.6, ol.width), brow: tr(g, [[896, 0], [912, 0.6]]), lookX: 1})}
						/>
					);
				}}
			/>
			{/* 0:32-0:41 · La risposta */}
			<Cut from={960} to={1040} name="Same arc; blocked" render={(g) => <S6Picture f={230 + (g - 960)} cam={{x: 2420, y: -250, z: 1.8}} />} />
			<Cut from={1040} to={1100} name="Out the bottom of the frame" render={(g) => <S6Picture f={310 + (g - 1040)} cam={{x: 2420, y: -330, z: 2.1}} />} />
			<Cut from={1100} to={1160} name="Boot back on his foot" render={(g) => <S6Picture f={380 + (g - 1100)} cam={{x: 2480, y: -150, z: 2.4}} />} />
			<Cut from={1160} to={1230} name="Just the boots" render={(g) => <S6Picture f={500 + (g - 1160)} cam={{x: 2120, y: -270, z: 2.1}} />} />
			{/* 0:41-0:50 · La seconda ciotola */}
			<Cut from={1230} to={1300} name="Bandaged" render={(g) => <S7Picture f={40 + (g - 1230)} cam={{x: 1500, y: -240, z: 2.0}} />} />
			<Cut from={1300} to={1370} name="Second bowl, stopped" render={(g) => <S7Picture f={240 + (g - 1300)} cam={{x: 1380, y: -200, z: 2.0}} />} />
			<Cut from={1370} to={1420} name="Smile, line" render={(g) => <S7Picture f={326 + (g - 1370)} cam={{x: 1470, y: -250, z: 3.0}} />} />
			<Cut from={1420} to={1472} name="Two taps" render={(g) => <S7Picture f={410 + (g - 1420)} cam={{x: 1500, y: -210, z: 2.4}} />} />
		</Finish>
		<Sequence from={1472} name="Black">
			<Black o={1} />
		</Sequence>
		<GameTitle from={562} to={680} vertical />
		<Subtitles />
		<Watermark vertical />
		<Lines cues={CUES} />
		<Sfx fx={FX} />
		<Bed s="crowd_loop" from={0} dur={150} vol={() => 0.12} />
		<Bed s="wind_loop" from={202} dur={190} vol={() => 0.18} />
		<Sequence from={120} durationInFrames={82} name="MUSIC kitchen (cut on the clang)" layout="none">
			<Audio src={staticFile('nemesis/music/kitchen_theme.wav')} volume={0.2} />
		</Sequence>
		<Sequence from={556} durationInFrames={134} name="MUSIC captain march" layout="none">
			<Audio src={staticFile('nemesis/music/captain_march.wav')} volume={(f) => (f < 130 ? 0.1 : 0.1 * (1 - (f - 130) / 4))} />
		</Sequence>
		<Sequence from={760} durationInFrames={200} name="MUSIC sneaky" layout="none">
			<Audio src={staticFile('nemesis/music/sneaky.wav')} volume={(f) => Math.min(0.16, f / 100) * (f > 180 ? (200 - f) / 20 : 1)} />
		</Sequence>
	</AbsoluteFill>
);
