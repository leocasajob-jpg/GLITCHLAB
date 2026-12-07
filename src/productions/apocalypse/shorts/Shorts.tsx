/**
 * Five vertical Shorts cut from "When Players Become the Apocalypse".
 * Edit lists live in shots.json, timing in timeline.json (built from the real narration WAVs).
 * Each Short is its own composition (Root.tsx, folder "Apocalypse-Shorts").
 */
import React from 'react';
import {AbsoluteFill, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import SHOTS_J from './shots.json';
import {ANIMS} from './anim';
import {EndCard, Footage, FootageMode, Mark, SHORTS, ShortProvider, ShortTL, Still, Subtitles, Tags, WORLD_BG, World} from './kit';

type Ref = number | {s: number; off?: number};
type Shot = {
	s: number;
	off?: number;
	v: 'clip' | 'still' | 'anim';
	clip?: string;
	in?: number;
	mode?: FootageMode;
	fx?: [number, number];
	src?: string;
	label?: string;
	credit?: string;
	name?: string;
	props?: Record<string, Ref>;
	sfx?: [string, Ref, number][];
	tags?: [string, Ref][];
};
type Edit = {world: World; end: string; shots: Shot[]};
export const EDITS = SHOTS_J as unknown as Record<string, Edit>;
export const END_FRAMES = 54;

/** Frame offset of a reference relative to a shot that starts at `start`. */
const rel = (r: Ref, tl: ShortTL, start: number) => (typeof r === 'number' ? r : tl.sentences[r.s].at + (r.off ?? 0) - start);

export type Resolved = Shot & {from: number; dur: number};
export const resolveShots = (id: string): Resolved[] => {
	const tl = SHORTS.find((x) => x.id === id)!;
	const shots = EDITS[id].shots;
	const starts = shots.map((sh, i) => (i === 0 ? 0 : tl.sentences[sh.s].at + (sh.off ?? 0)));
	return shots.map((sh, i) => ({...sh, from: starts[i], dur: (i + 1 < shots.length ? starts[i + 1] : tl.total) - starts[i]}));
};

const ShotView: React.FC<{sh: Resolved; tl: ShortTL}> = ({sh, tl}) => {
	const tags = (sh.tags ?? []).map(([t, r]) => [t, rel(r, tl, sh.from)] as [string, number]);
	let body: React.ReactNode = null;
	if (sh.v === 'clip') body = <Footage clip={sh.clip!} inSec={sh.in ?? 0} mode={sh.mode ?? 'crop'} dur={sh.dur} fx={sh.fx} />;
	else if (sh.v === 'still') body = <Still src={sh.src!} dur={sh.dur} mode={sh.mode === 'fit' ? 'fit' : 'crop'} fx={sh.fx} label={sh.label ?? ''} credit={sh.credit} />;
	else {
		const A = ANIMS[sh.name!];
		if (!A) throw new Error(`Unknown anim ${sh.name}`);
		const props = Object.fromEntries(Object.entries(sh.props ?? {}).map(([k, r]) => [k, typeof r === 'object' ? rel(r, tl, sh.from) : r]));
		body = <A dur={sh.dur} {...props} />;
	}
	return (
		<>
			{body}
			{tags.length ? <Tags tags={tags} /> : null}
		</>
	);
};

const MarkLayer: React.FC<{end: number}> = ({end}) => {
	const f = useCurrentFrame();
	return f < end ? <Mark /> : null;
};

export const ApocalypseShort: React.FC<{id: string; audio?: boolean}> = ({id, audio = true}) => {
	const tl = SHORTS.find((x) => x.id === id)!;
	const edit = EDITS[id];
	const shots = resolveShots(id);
	const endFrom = tl.total - END_FRAMES;
	return (
		<ShortProvider s={tl}>
			<AbsoluteFill style={{background: WORLD_BG[edit.world], overflow: 'hidden'}}>
				{shots.map((sh, i) => (
					<Sequence key={i} from={sh.from} durationInFrames={sh.dur} layout="absolute-fill" name={`${i} · ${sh.v === 'anim' ? sh.name : sh.v === 'clip' ? sh.clip : 'still'}`}>
						<ShotView sh={sh} tl={tl} />
					</Sequence>
				))}
				<Subtitles />
				<MarkLayer end={endFrom} />
				<EndCard text={edit.end} from={endFrom} />
				{audio ? <Audio src={staticFile(`productions/apocalypse/shorts/${id}/master.m4a`)} /> : null}
			</AbsoluteFill>
		</ShortProvider>
	);
};

export const SHORT_COMPS = SHORTS.map((s) => ({id: s.id, comp: `ApocalypseShort-${s.id}-${s.slug}`, total: s.total}));
