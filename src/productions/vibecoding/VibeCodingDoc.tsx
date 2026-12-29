/**
 * 'If AI Writes the Code, Who Makes the Game Fun?': the whole film, driven by timeline.json
 * (scripts/vibecoding/timeline.py: real narration + edit.py). The official intro sits after chapter 1, as the
 * production brief asks for this episode, so the 5-10 s hook helper <LongForm> is not used here.
 * No music in this episode: narration, original effects and silence.
 */
import React from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {GlitchlabIntro, INTRO_FRAMES} from '../../glitchlab/branding';
import {G1} from './g1';
import {G2} from './g2';
import {G3} from './g3';
import {Box, C, Chapter, Chip, Cues, Foot, FootP, GP, NameTag, on, ShotLen, Still, Watermark} from './kit';
import TLj from './timeline.json';

type Over = [string, Record<string, unknown>];
type Shot = {beat: string; f0: number; f1: number; what: string; props: Record<string, unknown>; cues: Cues; over: Over[]; chapter?: string[]};
const TL = TLj as unknown as {total_frames: number; intro: number; end: number; vo: {id: string; wav: string; f0: number; a: number; z: number}[]; shots: Shot[]};
export const VIBE_FRAMES = TL.total_frames;
const G: Record<string, React.FC<GP>> = {...G1, ...G2, ...G3};
const COL: Record<string, string> = {c: C.cyan, m: C.magenta, a: C.amber, g: C.green};

const OverlayChip: React.FC<{at: number; text: string; x: number; y: number; color?: string}> = ({at, text, x, y, color = 'c'}) => {
	const f = useCurrentFrame();
	return <Chip text={text} size={42} color={COL[color]} ink={color === 'm' ? C.ink : C.void} o={on(f, at)} style={{position: 'absolute', left: x, top: y}} />;
};
const Overlay: React.FC<{o: Over}> = ({o: [k, p]}) => {
	if (k === 'tag') return <NameTag {...(p as React.ComponentProps<typeof NameTag>)} />;
	if (k === 'box') return <Box {...(p as React.ComponentProps<typeof Box>)} color={COL[(p.color as string) ?? 'm']} />;
	return <OverlayChip {...(p as React.ComponentProps<typeof OverlayChip>)} />;
};
const View: React.FC<{s: Shot}> = ({s}) => {
	const Gx = G[s.what];
	return (
		<AbsoluteFill>
			{s.what === 'foot' ? <Foot {...(s.props as FootP)} /> : s.what === 'still' ? <Still {...(s.props as React.ComponentProps<typeof Still>)} /> : <Gx c={s.cues} p={s.props} D={s.f1 - s.f0} />}
			{s.over.map((o, i) => <Overlay key={i} o={o} />)}
			{s.chapter ? <Chapter num={s.chapter[0]} title={s.chapter[1]} /> : null}
		</AbsoluteFill>
	);
};

export const VibeCodingDoc: React.FC = () => (
	<AbsoluteFill style={{background: C.void}}>
		{TL.shots.map((s, i) => (
			<Sequence key={i} from={s.f0} durationInFrames={s.f1 - s.f0} name={`${s.beat} ${s.what}`}>
				<ShotLen.Provider value={s.f1 - s.f0}><View s={s} /></ShotLen.Provider>
			</Sequence>
		))}
		<Sequence from={TL.intro} durationInFrames={INTRO_FRAMES} name="GLITCHLAB intro">
			<GlitchlabIntro />
		</Sequence>
		<Sequence durationInFrames={TL.intro} layout="none"><Watermark /></Sequence>
		<Sequence from={TL.intro + INTRO_FRAMES} durationInFrames={TL.end - TL.intro - INTRO_FRAMES} layout="none"><Watermark /></Sequence>
		{TL.vo.map((v) => (
			<Sequence key={v.id} from={v.f0} durationInFrames={Math.ceil((v.z - v.a) * 60) + 2} layout="none" name={`VO ${v.id}`}>
				<Audio src={staticFile(`vibecoding/vo/${v.wav}.wav`)} trimBefore={Math.round(v.a * 60)} />
			</Sequence>
		))}
		<Audio src={staticFile('vibecoding/audio/sfx.wav')} name="Original effects" />
	</AbsoluteFill>
);
