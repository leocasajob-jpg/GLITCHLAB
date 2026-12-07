import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {theme} from '../../glitchlab/theme';
import {C, blink} from './kit';
import {Orc} from './puppets/Orc';
import {Ranger} from './puppets/Ranger';
import {GRUNTS, SARGE} from './scenes/common';

const Label: React.FC<{x: number; children: React.ReactNode}> = ({x, children}) => (
	<text x={x} y={1010} textAnchor="middle" fontFamily={theme.font.mono} fontSize={20} letterSpacing={3} fill="#8a3b22">
		{children}
	</text>
);

/** Model sheet: the cast in their key looks, drawn by the same rigs the films use. */
export const NemesisSheet: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: C.paper}}>
			<svg width="100%" height="100%" viewBox="0 0 1920 1080">
				<g transform="translate(200 940) scale(1.5)">
					<Orc p={{x: 0, y: 0, lids: blink(f), brow: 1, armF: {sh: 40, el: 60, hand: 'grip', held: 'ladle', propRot: 0}, armB: {sh: 20, el: 30, hand: 'grip', held: 'lid'}}} />
				</g>
				<g transform="translate(520 940) scale(1.5)">
					<Orc p={{x: 0, y: 0, hat: 'captain', hatY: 0.2, smile: 1, lookX: 1, lids: blink(f, 3), legF: {hip: 30, knee: 40, wear: 'bootCord', shine: 0.8}, legB: {hip: -4, knee: 4, wear: 'boot'}, armF: {sh: 120, el: 120, hand: 'fist'}, armB: {sh: 110, el: 120, hand: 'fist'}}} />
				</g>
				<g transform="translate(840 940) scale(1.5)">
					<Orc p={{x: 0, y: 0, hat: 'captainDent', hatY: 0.25, bandage: true, smile: 0.6, lids: blink(f, 5), armF: {sh: 30, el: 60, hand: 'grip', held: 'bowlFull'}}} />
				</g>
				<g transform="translate(1180 940) scale(1.5)">
					<Orc p={{...SARGE, x: 0, y: 0, brow: 1, lids: blink(f, 7), armF: {sh: 120, el: 0, hand: 'point'}}} />
				</g>
				<g transform="translate(1440 940) scale(1.5)">
					<Orc p={{...GRUNTS[0], x: 0, y: 0, lids: blink(f, 9), armF: {sh: 60, el: 10, hand: 'grip', held: 'helmet'}}} />
				</g>
				<g transform="translate(1700 940) scale(1.5)">
					<Ranger p={{x: 0, y: 0, face: -1, fold: true, lookX: 0.6, lookY: 0.6, lids: blink(f, 11) * 0.6}} />
				</g>
				<Label x={200}>THE COOK</Label>
				<Label x={520}>CAPTAIN</Label>
				<Label x={840}>THIRD MEETING</Label>
				<Label x={1180}>SERGEANT</Label>
				<Label x={1440}>GRUNT</Label>
				<Label x={1700}>THE RANGER</Label>
			</svg>
		</AbsoluteFill>
	);
};
