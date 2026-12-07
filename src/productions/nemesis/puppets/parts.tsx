/**
 * Shared puppet parts: limbs, hands, footwear and hand props.
 * Local convention: a limb hangs along +y from its pivot. Angles are in degrees with "forward" positive
 * (the puppet faces +x), so a positive shoulder angle swings the arm toward the face.
 */
import React from 'react';
import {C} from '../kit';

export const SW = 3.2; // outline width in world units

/** Capsule from (0,0) to (0,L), widths w0 at top and w1 at the bottom. */
export const limbPath = (L: number, w0: number, w1: number) => {
	const a = w0 / 2;
	const b = w1 / 2;
	return `M ${-a} 0 C ${-a} ${-a * 1.1} ${a} ${-a * 1.1} ${a} 0 L ${b} ${L} C ${b} ${L + b * 1.1} ${-b} ${L + b * 1.1} ${-b} ${L} Z`;
};

export const Limb: React.FC<{L: number; w0: number; w1: number; fill: string; shade?: string}> = ({L, w0, w1, fill, shade}) => (
	<g>
		<path d={limbPath(L, w0, w1)} fill={fill} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		{shade ? <path d={`M ${-w0 / 2 + 3} ${4} L ${-w1 / 2 + 3} ${L - 2} L ${-w1 / 2 + w1 * 0.38} ${L - 2} L ${-w0 / 2 + w0 * 0.34} ${4} Z`} fill={shade} opacity={0.55} /> : null}
	</g>
);

export type HandShape = 'fist' | 'open' | 'grip' | 'point' | 'palm' | 'pinch';

/** Hand at the end of a forearm, pointing along +y. `s` = size. Fingers face +x (forward). */
export const Hand: React.FC<{shape: HandShape; s: number; fill: string; shade: string}> = ({shape, s, fill, shade}) => {
	const st = {stroke: C.line, strokeWidth: SW, strokeLinejoin: 'round' as const};
	if (shape === 'open' || shape === 'palm') {
		const spread = shape === 'open' ? 1 : 0.55;
		return (
			<g>
				{[-1, -0.33, 0.33, 1].map((k, i) => (
					<path key={i} d={limbPath(s * (0.78 + (i === 1 || i === 2 ? 0.12 : 0)), s * 0.26, s * 0.22)} transform={`translate(${k * s * 0.26} ${s * 0.55}) rotate(${-k * 14 * spread})`} fill={fill} {...st} />
				))}
				<path d={limbPath(s * 0.55, s * 0.28, s * 0.22)} transform={`translate(${s * 0.42} ${s * 0.25}) rotate(${-55 * spread})`} fill={fill} {...st} />
				<ellipse cx={0} cy={s * 0.42} rx={s * 0.48} ry={s * 0.46} fill={fill} {...st} />
				<ellipse cx={-s * 0.15} cy={s * 0.48} rx={s * 0.22} ry={s * 0.3} fill={shade} opacity={0.5} />
			</g>
		);
	}
	if (shape === 'point') {
		return (
			<g>
				<path d={limbPath(s * 0.95, s * 0.24, s * 0.2)} transform={`translate(${s * 0.25} ${s * 0.5}) rotate(-80)`} fill={fill} {...st} />
				<ellipse cx={0} cy={s * 0.5} rx={s * 0.5} ry={s * 0.48} fill={fill} {...st} />
				<path d={`M ${-s * 0.3} ${s * 0.45} Q 0 ${s * 0.6} ${s * 0.3} ${s * 0.45}`} fill="none" stroke={C.line} strokeWidth={SW * 0.6} />
			</g>
		);
	}
	if (shape === 'pinch') {
		return (
			<g>
				<ellipse cx={0} cy={s * 0.45} rx={s * 0.42} ry={s * 0.45} fill={fill} {...st} />
				<path d={limbPath(s * 0.55, s * 0.22, s * 0.18)} transform={`translate(${s * 0.25} ${s * 0.6}) rotate(-40)`} fill={fill} {...st} />
				<path d={limbPath(s * 0.5, s * 0.22, s * 0.18)} transform={`translate(${s * 0.32} ${s * 0.35}) rotate(-70)`} fill={fill} {...st} />
			</g>
		);
	}
	// fist / grip
	return (
		<g>
			<path d={`M ${-s * 0.5} ${s * 0.1} C ${-s * 0.6} ${s * 0.9} ${s * 0.55} ${s * 1.0} ${s * 0.55} ${s * 0.35} C ${s * 0.55} ${-s * 0.05} ${-s * 0.45} ${-s * 0.15} ${-s * 0.5} ${s * 0.1} Z`} fill={fill} {...st} />
			<path d={`M ${s * 0.05} ${s * 0.3} Q ${s * 0.45} ${s * 0.32} ${s * 0.5} ${s * 0.55}`} fill="none" stroke={C.line} strokeWidth={SW * 0.6} />
			<path d={`M ${-s * 0.25} ${s * 0.75} L ${s * 0.3} ${s * 0.72}`} fill="none" stroke={C.line} strokeWidth={SW * 0.55} opacity={shape === 'grip' ? 1 : 0.6} />
			<ellipse cx={-s * 0.2} cy={s * 0.42} rx={s * 0.18} ry={s * 0.25} fill={shade} opacity={0.45} />
		</g>
	);
};

export type Footwear = 'sandal' | 'sandalBroken' | 'bare' | 'boot' | 'bootCord' | 'bandage' | 'bootRanger';

/** Foot/footwear, drawn at the ankle (origin), sole at y = h. Points +x. `shine` adds a polished glint. */
export const Foot: React.FC<{kind: Footwear; s: number; skin: string; toe: string; shine?: number; lift?: number}> = ({kind, s, skin, toe, shine = 0, lift = 0}) => {
	const st = {stroke: C.line, strokeWidth: SW, strokeLinejoin: 'round' as const};
	const h = s * 0.55;
	if (kind === 'bare' || kind === 'sandalBroken') {
		return (
			<g transform={`rotate(${-lift})`}>
				{kind === 'sandalBroken' ? <path d={`M ${-s * 0.2} ${h + s * 0.02} L ${s * 1.2} ${h + s * 0.12} L ${s * 1.18} ${h + s * 0.22} L ${-s * 0.24} ${h + s * 0.12} Z`} fill={C.woodDark} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" /> : null}
				<path d={`M ${-s * 0.32} ${-s * 0.15} C ${-s * 0.4} ${h} ${-s * 0.3} ${h} 0 ${h} L ${s * 0.95} ${h} C ${s * 1.1} ${h} ${s * 1.05} ${s * 0.18} ${s * 0.55} ${s * 0.15} C ${s * 0.3} ${s * 0.1} ${s * 0.3} ${-s * 0.2} ${s * 0.25} ${-s * 0.2} Z`} fill={skin} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
				{[0.62, 0.8, 0.95].map((k, i) => (
					<path key={i} d={`M ${s * k} ${h - s * 0.02} q ${s * 0.04} ${-s * 0.16} ${s * 0.1} 0`} fill={toe} stroke={C.line} strokeWidth={SW * 0.6} />
				))}
				{kind === 'sandalBroken' ? <path d={`M ${-s * 0.32} ${s * 0.12} Q ${-s * 0.7} ${s * 0.4} ${-s * 0.6} ${h}`} fill="none" stroke={C.rope} strokeWidth={s * 0.1} strokeLinecap="round" /> : null}
			</g>
		);
	}
	if (kind === 'sandal') {
		return (
			<g transform={`rotate(${-lift})`}>
				<path d={`M ${-s * 0.35} ${h} L ${s * 1.05} ${h} L ${s * 1.05} ${h + s * 0.1} L ${-s * 0.4} ${h + s * 0.1} Z`} fill={C.woodDark} {...st} />
				<path d={`M ${-s * 0.32} ${-s * 0.15} C ${-s * 0.4} ${h} ${-s * 0.3} ${h} 0 ${h} L ${s * 0.95} ${h} C ${s * 1.1} ${h} ${s * 1.05} ${s * 0.18} ${s * 0.55} ${s * 0.15} C ${s * 0.3} ${s * 0.1} ${s * 0.3} ${-s * 0.2} ${s * 0.25} ${-s * 0.2} Z`} fill={skin} {...st} />
				{[0.62, 0.8, 0.95].map((k, i) => (
					<path key={i} d={`M ${s * k} ${h - s * 0.02} q ${s * 0.04} ${-s * 0.16} ${s * 0.1} 0`} fill={toe} stroke={C.line} strokeWidth={SW * 0.6} />
				))}
				<path d={`M ${-s * 0.32} ${s * 0.12} Q ${s * 0.1} ${s * 0.32} ${s * 0.5} ${s * 0.22}`} fill="none" stroke={C.rope} strokeWidth={s * 0.11} strokeLinecap="round" />
				<path d={`M ${-s * 0.3} ${s * 0.3} Q ${s * 0.2} ${s * 0.48} ${s * 0.7} ${s * 0.32}`} fill="none" stroke={C.rope} strokeWidth={s * 0.1} strokeLinecap="round" />
				<path d={`M ${-s * 0.32} ${s * 0.12} Q ${s * 0.1} ${s * 0.32} ${s * 0.5} ${s * 0.22}`} fill="none" stroke={C.line} strokeWidth={1.2} opacity={0.6} />
			</g>
		);
	}
	if (kind === 'bandage') {
		return (
			<g transform={`rotate(${-lift})`}>
				<path d={`M ${-s * 0.35} ${-s * 0.4} C ${-s * 0.45} ${h} ${-s * 0.3} ${h} 0 ${h} L ${s * 0.95} ${h} C ${s * 1.15} ${h} ${s * 1.1} ${s * 0.12} ${s * 0.55} ${s * 0.08} C ${s * 0.3} ${s * 0.05} ${s * 0.32} ${-s * 0.4} ${s * 0.3} ${-s * 0.4} Z`} fill={C.bandage} {...st} />
				{[-0.25, 0, 0.25, 0.45].map((k, i) => (
					<path key={i} d={`M ${-s * 0.36} ${s * k} L ${s * (0.32 + i * 0.18)} ${s * (k + 0.12)}`} stroke={C.bandageShade} strokeWidth={2} fill="none" />
				))}
				<path d={`M ${s * 0.4} ${s * 0.15} L ${s * 0.95} ${s * 0.4}`} stroke={C.bandageShade} strokeWidth={2} />
			</g>
		);
	}
	// boots
	const cord = kind === 'bootCord';
	return (
		<g transform={`rotate(${-lift})`}>
			<path d={`M ${-s * 0.42} ${-s * 1.05} L ${s * 0.38} ${-s * 1.05} L ${s * 0.34} ${s * 0.05} C ${s * 0.6} ${s * 0.1} ${s * 1.15} ${s * 0.15} ${s * 1.18} ${h * 0.8} L ${s * 1.18} ${h} L ${-s * 0.42} ${h} Z`} fill={C.boot} {...st} />
			<path d={`M ${-s * 0.42} ${h} L ${s * 1.18} ${h} L ${s * 1.18} ${h + s * 0.1} L ${-s * 0.42} ${h + s * 0.1} Z`} fill={'#1e120f'} {...st} />
			<path d={`M ${-s * 0.46} ${-s * 1.05} L ${s * 0.42} ${-s * 1.05} L ${s * 0.4} ${-s * 0.82} L ${-s * 0.44} ${-s * 0.82} Z`} fill={C.bootLight} {...st} />
			<path d={`M ${-s * 0.25} ${-s * 0.7} L ${-s * 0.22} ${s * 0.2}`} stroke={C.bootLight} strokeWidth={s * 0.1} strokeLinecap="round" opacity={0.8} />
			<path d={`M ${s * 0.55} ${s * 0.18} Q ${s * 0.85} ${s * 0.2} ${s * 1.02} ${s * 0.38}`} stroke={C.bootShine} strokeWidth={s * 0.08} strokeLinecap="round" fill="none" opacity={0.5 + shine * 0.5} />
			{shine > 0 ? (
				<g transform={`translate(${s * 0.8} ${s * 0.2}) scale(${shine})`}>
					<path d={`M 0 ${-s * 0.4} L ${s * 0.07} ${-s * 0.07} L ${s * 0.4} 0 L ${s * 0.07} ${s * 0.07} L 0 ${s * 0.4} L ${-s * 0.07} ${s * 0.07} L ${-s * 0.4} 0 L ${-s * 0.07} ${-s * 0.07} Z`} fill="#fff8e8" />
				</g>
			) : null}
			{cord ? (
				<g>
					<path d={`M ${-s * 0.43} ${-s * 0.22} Q 0 ${-s * 0.1} ${s * 0.37} ${-s * 0.22}`} fill="none" stroke={C.cord} strokeWidth={s * 0.11} strokeLinecap="round" />
					<path d={`M ${-s * 0.43} ${-s * 0.1} Q 0 ${s * 0.02} ${s * 0.36} ${-s * 0.1}`} fill="none" stroke={C.cord} strokeWidth={s * 0.11} strokeLinecap="round" />
					<path d={`M ${-s * 0.45} ${-s * 0.16} q ${-s * 0.25} ${-s * 0.2} ${-s * 0.3} ${s * 0.05} M ${-s * 0.45} ${-s * 0.16} q ${-s * 0.15} ${s * 0.15} ${-s * 0.1} ${s * 0.4}`} fill="none" stroke={C.cord} strokeWidth={s * 0.09} strokeLinecap="round" />
				</g>
			) : null}
		</g>
	);
};

// ---- Hand props (drawn in hand space: origin = palm centre, +y along the arm) -----------------------
/** The pot lid: brass disc with a knob. `spin` 0..1 turns it edge-on (cos), `shine` adds a mirror flash. */
export const Lid: React.FC<{r?: number; spin?: number; shine?: number; dent?: boolean; reflect?: React.ReactNode; mirror?: boolean}> = ({r = 46, spin = 0, shine = 0, reflect, mirror}) => {
	const id = React.useId().replace(/:/g, '');
	const sx = Math.max(0.06, Math.abs(Math.cos(spin * Math.PI)));
	return (
		<g transform={`scale(${sx} 1)`}>
			<circle r={r} fill={C.brass} stroke={C.line} strokeWidth={SW} />
			<circle r={r * 0.86} fill={C.brassLight} opacity={0.35} />
			<path d={`M ${-r * 0.6} ${-r * 0.3} q ${r * 0.3} ${-r * 0.4} ${r * 0.7} ${-r * 0.25} q ${r * 0.2} ${r * 0.3} ${-r * 0.2} ${r * 0.4} Z`} fill={C.brassRust} opacity={0.55} />
			<path d={`M ${r * 0.1} ${r * 0.35} q ${r * 0.35} ${-r * 0.1} ${r * 0.5} ${r * 0.15} q ${-r * 0.1} ${r * 0.3} ${-r * 0.45} ${r * 0.1} Z`} fill={C.brassRust} opacity={0.5} />
			{reflect ? (
				<g>
					<clipPath id={`lid${id}`}>
						<circle r={r * 0.82} />
					</clipPath>
					<g clipPath={`url(#lid${id})`}>{reflect}</g>
				</g>
			) : null}
			<circle r={r} fill="none" stroke={C.brassDark} strokeWidth={r * 0.08} />
			<circle r={r} fill="none" stroke={C.line} strokeWidth={SW} />
			{!mirror ? <circle r={r * 0.17} fill={C.brassLight} stroke={C.line} strokeWidth={SW} /> : null}
			{!mirror ? <circle r={r * 0.07} cx={-r * 0.05} cy={-r * 0.05} fill="#f3d79a" /> : null}
			{[0, 90, 180, 270].map((a) => (
				<rect key={a} x={r * 0.9} y={-r * 0.06} width={r * 0.14} height={r * 0.12} transform={`rotate(${a})`} fill={C.brassDark} stroke={C.line} strokeWidth={1.5} />
			))}
			{shine > 0 ? <ellipse cx={-r * 0.25} cy={-r * 0.3} rx={r * 0.5 * shine} ry={r * 0.18 * shine} fill="#fff6dc" opacity={0.8 * shine} transform="rotate(-35)" /> : null}
		</g>
	);
};

export const Ladle: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<path d="M -4 -55 L 4 -55 L 5 22 L -5 22 Z" fill={C.wood} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		<g transform="translate(0 -62)">
			<ellipse rx={17} ry={14} fill={C.brass} stroke={C.line} strokeWidth={SW} />
			<ellipse rx={11} ry={8} cy={-1} fill={C.brassDark} />
		</g>
	</g>
);

export const Bowl: React.FC<{full?: boolean; dirty?: boolean; s?: number}> = ({full, dirty, s = 1}) => (
	<g transform={`scale(${s})`}>
		{full ? <ellipse cx={0} cy={-11} rx={21} ry={5} fill={C.soup} stroke={C.line} strokeWidth={2} /> : null}
		<path d="M -24 -12 Q -22 10 0 12 Q 22 10 24 -12 Z" fill={C.wood} stroke={C.line} strokeWidth={SW} strokeLinejoin="round" />
		<path d="M -18 -6 Q -14 6 0 8" fill="none" stroke={C.woodDark} strokeWidth={3} opacity={0.6} />
		{dirty ? <path d="M -10 -11 q 4 6 10 2 q 5 5 12 0" fill="none" stroke={C.stain} strokeWidth={3} /> : null}
		{full ? (
			<g opacity={0.5}>
				<path d="M -6 -18 q -5 -8 0 -14 q 5 -6 0 -12" fill="none" stroke="#fff" strokeWidth={2} />
				<path d="M 7 -18 q -5 -8 0 -14" fill="none" stroke="#fff" strokeWidth={2} />
			</g>
		) : null}
	</g>
);
