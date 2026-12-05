import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CameraShake, LowerThird, remocn} from '../../glitchlab';
import {Atmosphere, Camera, camAt, Dust, Kicker, LightShaft, Photo, Plane, project, SpecCallout, Statement, type CamKey} from './components';
import {clamp, look} from './look';

export const img = {
	protoHero: staticFile('productions/ps-origins/proto-hero.jpg'),
	protoTray: staticFile('productions/ps-origins/proto-tray.jpg'),
	kutaragi: staticFile('productions/ps-origins/kutaragi.jpg'),
	board: staticFile('productions/ps-origins/motherboard.jpg'),
	controller: staticFile('productions/ps-origins/controller.png'),
	memcard: staticFile('productions/ps-origins/memcard.png'),
	console: staticFile('productions/ps-origins/scph1000.png'),
};

/** Text block anchored to the lower-left of the 2.39 picture area. */
const LowerLeft: React.FC<{children: React.ReactNode; bottom?: number}> = ({children, bottom = 250}) => (
	<div style={{position: 'absolute', left: 150, bottom, display: 'flex', flexDirection: 'column', gap: 26}}>{children}</div>
);

/** Small attribution line, required by CC BY sources. */
export const Credit: React.FC<{text: string}> = ({text}) => (
	<div style={{position: 'absolute', right: 150, bottom: look.scopeBar + 22, fontFamily: look.mono, fontSize: 14, letterSpacing: '0.12em', color: 'rgba(220,225,235,0.42)'}}>
		{text}
	</div>
);

/** Darkened, graded photographic plate that fills the frame (for location photography). */
const Plate: React.FC<{src: string; width: number; height: number; x?: number; y?: number; grade: string; blur?: number}> = ({
	src,
	width,
	height,
	x = 960,
	y = 540,
	grade,
	blur = 0,
}) => (
	<Img
		src={src}
		style={{position: 'absolute', left: x - width / 2, top: y - height / 2, width, height, filter: `${grade} blur(${blur}px)`}}
	/>
);

const lowKey = (
	<AbsoluteFill
		style={{background: 'radial-gradient(ellipse 60% 70% at 58% 50%, transparent 20%, rgba(3,4,8,0.75) 70%, rgba(3,4,8,0.95) 100%)'}}
	/>
);

/* =================================================================== 1 · PARTNERSHIP (1988) */
export const ShotPartnership: React.FC = () => {
	const frame = useCurrentFrame();
	// Rack focus: soft until the streak passes, then sharp on the "PlayStation" badge.
	const blur = interpolate(frame, [10, 40, 62, 80], [6, 0.5, 0.5, 0], clamp);
	return (
		<AbsoluteFill style={{background: look.void}}>
			<Sequence from={6} layout="none">
				<remocn.AnamorphicFlare tint={look.light} coreColor="#FFFFFF" backgroundColor="transparent" ghosts={3} y={0.56} speed={0.8}>
					<AbsoluteFill>
						<Camera
							keys={[
								{f: 0, x: -140, y: 30, z: 1.04},
								{f: 60, x: 40, y: 10, z: 1.1},
								{f: 126, x: 300, y: 40, z: 1.42},
							]}
							handheld={6}
						>
							<Plane depth={0.92}>
								<Plate src={img.protoHero} width={2240} height={1608} grade="brightness(0.66) contrast(1.28) saturate(0.55) sepia(0.12) hue-rotate(185deg) saturate(0.5)" blur={blur} />
								{lowKey}
							</Plane>
							<Plane depth={1.5}>
								<Dust count={9} seed="p1-near" near opacity={0.8} />
							</Plane>
							<Dust count={36} seed="p1" />
						</Camera>
					</AbsoluteFill>
				</remocn.AnamorphicFlare>
			</Sequence>
			<LowerLeft>
				<Kicker text="TOKYO · 1988" at={26} out={112} />
				<div style={{position: 'relative', height: 190}}>
					<div style={{position: 'absolute', bottom: 0}}>
						<Statement text="It began as a partnership." at={30} out={60} size={92} />
					</div>
					<div style={{position: 'absolute', bottom: 0}}>
						<Statement text="Sony would build Nintendo a CD-ROM drive." at={70} out={116} size={78} emphasis={['Sony', 'Nintendo']} maxWidth={980} />
					</div>
				</div>
			</LowerLeft>
			<Credit text="NINTENDO PLAY STATION PROTOTYPE · PHOTO MATS LINDH · CC BY 2.0" />
		</AbsoluteFill>
	);
};

/* =================================================================== 2 · BETRAYAL (CES 1991) */
const SPLIT = 52;
const CRACK_ANGLE = (Math.atan2(-0.24 * 1080, 1920) * 180) / Math.PI;
export const ShotBetrayal: React.FC = () => {
	const frame = useCurrentFrame();
	const open = interpolate(frame, [SPLIT, SPLIT + 26], [0, 1], {...clamp, easing: look.ease.out});
	const drift = interpolate(frame, [SPLIT, 122], [0, 1], clamp);
	const gap = open * 46 + drift * 30;
	const flash = interpolate(frame, [SPLIT - 2, SPLIT, SPLIT + 10], [0, 1, 0], clamp);
	const desat = interpolate(frame, [SPLIT, SPLIT + 30], [0.55, 0.05], clamp);
	const plate = (
		<Camera keys={[{f: 0, x: -60, y: 10, z: 1.06}, {f: 122, x: 120, y: -10, z: 1.2}]} handheld={5}>
			<Plane depth={1}>
				<Plate
					src={img.protoTray}
					width={2200}
					height={1467}
					x={980}
					grade={`brightness(${0.7 - open * 0.15}) contrast(1.3) saturate(${desat}) hue-rotate(-8deg)`}
				/>
				{lowKey}
			</Plane>
			<Dust count={28} seed="p2" />
		</Camera>
	);
	// Diagonal cut line through (960,540) at ~-14° (screen-space).
	const a = 'polygon(0 0, 100% 0, 100% 38%, 0 62%)';
	const b = 'polygon(0 62%, 100% 38%, 100% 100%, 0 100%)';
	return (
		<AbsoluteFill style={{background: look.void}}>
			<CameraShake intensity={0.6} impactAt={SPLIT} impactDecay={22}>
				<AbsoluteFill style={{clipPath: a, transform: `translate(${-gap * 0.5}px, ${-gap}px) rotate(${-open * 0.6}deg)`}}>{plate}</AbsoluteFill>
				<AbsoluteFill style={{clipPath: b, transform: `translate(${gap * 0.5}px, ${gap}px) rotate(${open * 0.6}deg)`}}>{plate}</AbsoluteFill>
				{/* the void between the halves */}
				<AbsoluteFill style={{pointerEvents: 'none', opacity: open > 0 ? 1 : 0}}>
					<div style={{position: 'absolute', left: -200, top: 540, width: 2320, height: 0, rotate: `${CRACK_ANGLE}deg`}}>
						<div style={{position: 'absolute', left: 0, right: 0, top: -gap * 0.55, height: gap * 1.1, background: look.void}} />
					</div>
				</AbsoluteFill>
				{/* light leaking through the fracture */}
				<AbsoluteFill style={{mixBlendMode: 'screen', opacity: open > 0 ? 1 : 0, pointerEvents: 'none'}}>
					<div
						style={{
							position: 'absolute',
							left: -200,
							top: 540,
							width: 2320,
							height: 0,
							rotate: `${CRACK_ANGLE}deg`,
							transformOrigin: '50% 50%',
						}}
					>
						<div style={{position: 'absolute', left: 0, right: 0, top: -1.5, height: 3, background: 'linear-gradient(90deg, transparent, #FFFFFF 50%, transparent)', opacity: 1 - drift * 0.6, boxShadow: `0 0 20px ${look.light}`}} />
					</div>
				</AbsoluteFill>
				<AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.35, mixBlendMode: 'screen'}} />
			</CameraShake>
			<LowerLeft>
				<Kicker text="JUNE 1991 · CES · CHICAGO" at={8} out={SPLIT - 6} />
				<Statement text="Sony unveils the “Play Station”." at={12} out={SPLIT - 8} size={84} />
			</LowerLeft>
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{transform: `translateY(${-6}px) rotate(-7deg)`}}>
					<Statement text="The next day, Nintendo walked away." at={SPLIT + 6} size={96} align="center" emphasis={['walked', 'away.']} maxWidth={1500} stagger={2.5} />
				</div>
			</AbsoluteFill>
			<Credit text="PHOTO MATS LINDH · CC BY 2.0" />
		</AbsoluteFill>
	);
};

/* =================================================================== 3 · KUTARAGI */
export const ShotKutaragi: React.FC = () => {
	const frame = useCurrentFrame();
	const win = interpolate(frame, [0, 30], [0, 1], {...clamp, easing: look.ease.out});
	const edge = interpolate(frame, [4, 34], [0, 1], {...clamp, easing: look.ease.out});
	return (
		<AbsoluteFill style={{background: look.void}}>
			<Camera keys={[{f: 0, x: 60, y: 10, z: 1.0}, {f: 139, x: -40, y: -6, z: 1.1}]} handheld={4}>
				<Plane depth={0.2}>
					<Atmosphere keyX={0.7} keyY={0.4} haze={0.35} />
				</Plane>
				<Plane depth={0.35}>
					<LightShaft x={0.72} angle={10} width={640} opacity={0.22} />
				</Plane>
				{/* portrait window */}
				<Plane depth={1}>
					<div
						style={{
							position: 'absolute',
							left: 1150,
							top: 150,
							width: 440,
							height: 780,
							overflow: 'hidden',
							clipPath: `inset(${(1 - win) * 50}% 0 ${(1 - win) * 50}% 0)`,
						}}
					>
						<Img
							src={img.kutaragi}
							style={{
								position: 'absolute',
								left: -40 + interpolate(frame, [0, 139], [0, -20]),
								top: -60,
								width: 520,
								filter: 'grayscale(1) contrast(1.25) brightness(0.92)',
							}}
						/>
						<AbsoluteFill style={{background: look.blue, mixBlendMode: 'color', opacity: 0.32}} />
						<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,9,0.0) 55%, rgba(5,6,9,0.9) 100%)'}} />
						<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(5,6,9,0.55), transparent 35%)'}} />
					</div>
					{/* light edges of the window */}
					<div style={{position: 'absolute', left: 1148, top: 540 - 390 * edge, width: 2, height: 780 * edge, background: look.light, boxShadow: `0 0 18px ${look.light}`}} />
				</Plane>
				<Plane depth={1.6}>
					<Dust count={7} seed="p3-near" near />
				</Plane>
				<Dust count={30} seed="p3" />
			</Camera>
			<div style={{position: 'absolute', left: 150, top: 300, width: 900}}>
				<div style={{position: 'relative', height: 260}}>
					<div style={{position: 'absolute', top: 0}}>
						<Statement text="One engineer refused to let it die." at={16} out={68} size={88} maxWidth={900} emphasis={['engineer']} />
					</div>
					<div style={{position: 'absolute', top: 0}}>
						<Kicker text="NOV 1993 · SONY COMPUTER ENTERTAINMENT" at={74} out={130} />
						<div style={{height: 26}} />
						<Statement text="Sony would build its own machine." at={78} out={128} size={88} maxWidth={900} emphasis={['own']} />
					</div>
				</div>
			</div>
			<Sequence from={30} durationInFrames={100} layout="none">
				<AbsoluteFill style={{translate: '0 -120px'}}>
					<LowerThird name="Ken Kutaragi" role="Sony engineer · “Father of the PlayStation”" accent={look.light} />
				</AbsoluteFill>
			</Sequence>
			<Credit text="PHOTO OFFICIAL GDC · CC BY 2.0" />
		</AbsoluteFill>
	);
};

/* =================================================================== 4 · SILICON */
// Board shown 3800 px wide, centred on the subject plane; chip centres measured on the 3600 px source photo.
const BOARD_W = 3800;
const BOARD_K = BOARD_W / 3600;
const BOARD_H = 3184 * BOARD_K;
const chip = (ox: number, oy: number) => ({x: 960 + (ox - 1800) * BOARD_K, y: 540 + (oy - 1592) * BOARD_K});
const CPU = chip(3000, 1860); // CXD8530BQ
const GPU = chip(2280, 1980); // CXD8514Q
const RAM = chip(3000, 2580); // SEC KM48V514 x4
const SILICON_CAM: CamKey[] = [
	{f: 0, x: -200, y: 260, z: 1.05},
	{f: 56, x: 300, y: 120, z: 1.0},
	{f: 70, x: 1100, y: 328, z: 1.3},
	{f: 96, x: 1080, y: 320, z: 1.32},
	{f: 110, x: 330, y: 508, z: 0.8},
	{f: 135, x: 300, y: 500, z: 0.83},
];

export const ShotSilicon: React.FC = () => {
	const frame = useCurrentFrame();
	const tilt = interpolate(frame, [0, 56], [58, 0], {...clamp, easing: look.ease.inOut});
	const spin = interpolate(frame, [0, 56], [-14, 0], {...clamp, easing: look.ease.inOut});
	const sweep = interpolate(frame, [0, 70], [-0.3, 1.3], clamp);
	const cam = camAt(frame, SILICON_CAM, look.ease.glide);
	const cpu = project(CPU, cam);
	const gpu = project(GPU, cam);
	const ram = project(RAM, cam);
	return (
		<AbsoluteFill style={{background: look.void, perspective: 1500}}>
			<AbsoluteFill style={{transform: `rotateX(${tilt}deg) rotateZ(${spin}deg) scale(${1 + tilt / 120})`, transformOrigin: '50% 60%'}}>
				<Camera keys={SILICON_CAM} ease={look.ease.glide}>
					<Plane depth={1}>
						<Img
							src={img.board}
							style={{
								position: 'absolute',
								left: 960 - BOARD_W / 2,
								top: 540 - BOARD_H / 2,
								width: BOARD_W,
								height: BOARD_H,
								filter: 'saturate(0.35) contrast(1.2) brightness(0.62) hue-rotate(40deg)',
							}}
						/>
					</Plane>
				</Camera>
				{/* raking light across the copper */}
				<AbsoluteFill
					style={{
						mixBlendMode: 'overlay',
						background: `linear-gradient(115deg, transparent ${sweep * 100 - 25}%, rgba(170,200,255,0.9) ${sweep * 100}%, transparent ${sweep * 100 + 25}%)`,
					}}
				/>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 75% at 55% 55%, transparent 35%, rgba(3,4,8,0.85) 100%)'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(3,4,8,0.85) 10%, transparent 30%)'}} />
			<Sequence from={64} durationInFrames={44} layout="none">
				<SpecCallout x={cpu.x} y={cpu.y} dx={-560} dy={-170} at={2} out={34} title="CPU · CXD8530BQ" value="32-bit MIPS R3000A · 33.8 MHz" />
			</Sequence>
			<Sequence from={104} layout="none">
				<SpecCallout x={gpu.x} y={gpu.y} dx={-380} dy={-40} at={4} title="GPU · CXD8514Q" value="360,000 polygons / sec" />
				<SpecCallout x={ram.x} y={ram.y} dx={-380} dy={0} at={12} title="MAIN RAM" value="2 MB" />
			</Sequence>
			<div style={{position: 'absolute', left: 150, top: look.scopeBar + 60}}>
				<Kicker text="1994 · PU-7 MAINBOARD · BUILT FROM SCRATCH" at={6} color={look.ink} />
			</div>
			<Credit text="SCPH-1000 MAINBOARD · PHOTO EVAN-AMOS · PUBLIC DOMAIN" />
		</AbsoluteFill>
	);
};

/* =================================================================== 5 · CONTROLLER */
export const ShotController: React.FC = () => {
	const frame = useCurrentFrame();
	const rotY = interpolate(frame, [0, 117], [-16, 10], {...clamp, easing: look.ease.drift});
	const rotX = interpolate(frame, [0, 117], [24, 16], clamp);
	const focus = interpolate(frame, [0, 18, 52, 66], [10, 0, 0, 0], clamp);
	const sweep = interpolate(frame, [8, 60], [-0.2, 1.2], clamp);
	const card = interpolate(frame, [58, 117], [0, 1], {...clamp, easing: look.ease.glide});
	return (
		<AbsoluteFill style={{background: look.void}}>
			<Camera
				keys={[
					{f: 0, x: 330, y: -80, z: 2.25},
					{f: 50, x: 380, y: -60, z: 2.1},
					{f: 72, x: 40, y: 10, z: 1.0},
					{f: 117, x: 70, y: 0, z: 0.96},
				]}
				ease={look.ease.glide}
			>
				<Plane depth={0.15}>
					<Atmosphere keyX={0.55} keyY={0.35} haze={0.3} />
				</Plane>
				<Plane depth={0.3}>
					<LightShaft x={0.42} angle={-14} width={700} opacity={0.2} />
				</Plane>
				<Plane depth={1} style={{perspective: 1800}}>
					<div style={{position: 'absolute', inset: 0, transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`, transformStyle: 'preserve-3d'}}>
						<Photo
							src={img.controller}
							width={900}
							x={1000}
							y={560}
							grade={`brightness(0.85) contrast(1.12) blur(${focus}px)`}
							sweep={sweep}
							sweepColor="#CFE0FF"
						/>
					</div>
				</Plane>
				{/* foreground memory card glides through, out of focus */}
				<Plane depth={1.7}>
					<Photo
						src={img.memcard}
						width={620}
						x={interpolate(card, [0, 1], [2500, 1560])}
						y={interpolate(card, [0, 1], [900, 780])}
						grade={`brightness(0.6) contrast(1.1) blur(${interpolate(card, [0, 1], [14, 5])}px)`}
						shadow={false}
						style={{rotate: `${interpolate(card, [0, 1], [-30, -12])}deg`, opacity: card > 0 ? 1 : 0}}
					/>
				</Plane>
				<Dust count={30} seed="p5" />
			</Camera>
			<AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(3,4,8,0.88) 0%, rgba(3,4,8,0.55) 32%, transparent 55%)'}} />
			<div style={{position: 'absolute', left: 150, top: look.scopeBar + 70, width: 820}}>
				<div style={{position: 'relative'}}>
					<div style={{position: 'absolute', top: 0}}>
						<Kicker text="DUAL GRIPS · FOUR SYMBOLS" at={10} out={52} />
						<div style={{height: 22}} />
						<Statement text="Shaped for the hands of a new generation." at={14} out={54} size={76} maxWidth={820} />
					</div>
					<div style={{position: 'absolute', top: 0}}>
						<Kicker text="MEMORY CARD · 128 KB · 15 BLOCKS" at={72} out={96} />
						<div style={{height: 22}} />
						<Statement text="Games you could save, and carry." at={76} out={98} size={76} maxWidth={820} />
					</div>
				</div>
			</div>
			<Credit text="PHOTOS EVAN-AMOS · PUBLIC DOMAIN" />
		</AbsoluteFill>
	);
};

/* =================================================================== 6 · LAUNCH */
const REVEAL = 62;
export const ShotLaunch: React.FC = () => {
	const frame = useCurrentFrame();
	const lit = interpolate(frame, [REVEAL - 4, REVEAL + 30], [0, 1], {...clamp, easing: look.ease.out});
	const pre = interpolate(frame, [0, 20, REVEAL - 8, REVEAL], [0, 0.34, 0.42, 0.3], clamp);
	const sweep = frame < REVEAL ? interpolate(frame, [4, REVEAL], [-0.2, 1.1], clamp) : interpolate(frame, [REVEAL, REVEAL + 50], [-0.3, 1.2], clamp);
	const big = interpolate(frame, [REVEAL + 4, REVEAL + 50], [0, 1], {...clamp, easing: look.ease.out});
	return (
		<AbsoluteFill style={{background: look.void}}>
			<CameraShake intensity={0.5} impactAt={REVEAL} impactDecay={20}>
				<Camera
					keys={[
						{f: 0, x: 260, y: -150, z: 2.6},
						{f: REVEAL - 2, x: 120, y: -140, z: 2.4},
						{f: REVEAL + 40, x: 0, y: 30, z: 1.0},
						{f: 167, x: -20, y: 20, z: 1.1},
					]}
					ease={look.ease.glide}
				>
					<Plane depth={0.15}>
						<Atmosphere keyX={0.5} keyY={0.3} haze={0.4} intensity={lit} />
					</Plane>
					<Plane depth={0.3}>
						<LightShaft x={0.5} angle={0} width={900} opacity={0.32 * lit} />
					</Plane>
					{/* date set behind the console: type as scenery */}
					<Plane depth={0.55}>
						<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
							<div
								style={{
									fontFamily: look.display,
									fontSize: 360,
									letterSpacing: `${0.02 + (1 - big) * 0.1}em`,
									color: 'transparent',
									WebkitTextStroke: `2px rgba(143,184,255,${0.5 * big})`,
									marginTop: -260,
									opacity: big,
									whiteSpace: 'nowrap',
								}}
							>
								03.12.1994
							</div>
						</AbsoluteFill>
					</Plane>
					<Plane depth={1}>
						<div style={{filter: `brightness(${pre + lit * 0.6})`}}>
							<Photo src={img.console} width={1300} x={900} y={560} grade="contrast(1.12) saturate(0.9)" sweep={sweep} sweepColor="#E6EEFF" reflection={0.35 * lit} />
						</div>
					</Plane>
					<Dust count={40} seed="p6" opacity={0.4 + lit * 0.6} />
					<Plane depth={1.6}>
						<Dust count={6} seed="p6-near" near opacity={lit} />
					</Plane>
				</Camera>
			</CameraShake>
			<AbsoluteFill style={{opacity: 1 - lit, background: 'radial-gradient(ellipse 45% 55% at 62% 45%, transparent 0%, rgba(3,4,8,0.6) 45%, rgba(3,4,8,0.97) 85%)'}} />
			<div style={{position: 'absolute', left: 150, top: look.scopeBar + 70}}>
				<Kicker text="TOKYO · 3 DECEMBER 1994" at={10} color={look.warm} />
			</div>
			<div style={{position: 'absolute', right: 150, bottom: look.scopeBar + 90}}>
				<Statement text="PlayStation goes on sale." at={REVEAL + 18} size={64} align="right" maxWidth={760} />
			</div>
			<div style={{position: 'absolute', right: 150, top: look.scopeBar + 70, textAlign: 'right', opacity: interpolate(frame, [REVEAL + 40, REVEAL + 60], [0, 1], clamp)}}>
				<div style={{fontFamily: look.mono, fontSize: 20, letterSpacing: '0.3em', color: look.dim}}>SCPH-1000 · LAUNCH PRICE</div>
				<div style={{fontFamily: look.sans, fontWeight: 500, fontSize: 52, color: look.ink, marginTop: 6}}>¥39,800</div>
			</div>
			<Credit text="PHOTO EVAN-AMOS · PUBLIC DOMAIN" />
		</AbsoluteFill>
	);
};

/* =================================================================== 7 · TITLE */
/** "PLAYSTATION" cut out of the mainboard: SVG text clip-path over a silver gradient and the board photo. */
const TitleWord: React.FC<{track: number; fill: number}> = ({track, fill}) => (
	<div style={{position: 'relative', width: 1920, height: 300, filter: 'drop-shadow(0 0 30px rgba(143,184,255,0.25))'}}>
		<svg width="0" height="0" style={{position: 'absolute'}}>
			<clipPath id="ps-title-clip" clipPathUnits="userSpaceOnUse">
				<text x={960} y={250} textAnchor="middle" fontFamily={look.display} fontSize={250} letterSpacing={`${track}em`}>
					PLAYSTATION
				</text>
			</clipPath>
		</svg>
		<div style={{position: 'absolute', inset: 0, clipPath: 'url(#ps-title-clip)', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #FFFFFF 0%, #DCE4F0 55%, #A9B6CC 100%)'}} />
			<Img
				src={img.board}
				style={{
					position: 'absolute',
					width: 3000,
					left: -400 - fill * 500,
					top: -1100 + fill * 120,
					filter: 'grayscale(1) brightness(2.2) contrast(0.6)',
					mixBlendMode: 'multiply',
					opacity: 0.55,
				}}
			/>
			<AbsoluteFill
				style={{
					mixBlendMode: 'screen',
					background: `linear-gradient(100deg, transparent ${fill * 220 - 50}%, rgba(255,255,255,0.9) ${fill * 220 - 35}%, transparent ${fill * 220 - 20}%)`,
				}}
			/>
		</div>
	</div>
);

export const ShotTitle: React.FC = () => {
	const frame = useCurrentFrame();
	const fill = interpolate(frame, [20, 190], [0, 1]);
	const sub = interpolate(frame, [70, 96], [0, 1], {...clamp, easing: look.ease.out});
	const end = interpolate(frame, [166, 190], [1, 0], {...clamp, easing: look.ease.inOut});
	const track = interpolate(frame, [12, 192], [0.18, 0.06], {...clamp, easing: look.ease.out});
	return (
		<AbsoluteFill style={{background: look.void, opacity: end}}>
			{/* the console, now an after-image behind the title */}
			<Camera keys={[{f: 0, x: 0, y: 0, z: 1.15}, {f: 192, x: 60, y: -10, z: 1.3}]}>
				<Plane depth={0.4}>
					<Atmosphere keyX={0.5} keyY={0.45} haze={0.3} intensity={0.8} />
				</Plane>
				<Plane depth={0.7}>
					<Photo src={img.console} width={1500} x={960} y={640} grade="brightness(0.32) contrast(1.2) blur(10px)" shadow={false} />
				</Plane>
				<Dust count={34} seed="p7" />
			</Camera>
			<Sequence from={10} layout="none">
				<remocn.AnamorphicFlare tint={look.light} coreColor="#FFFFFF" backgroundColor="transparent" ghosts={4} y={0.5} speed={0.9}>
					<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
						<div style={{fontFamily: look.serif, fontStyle: 'italic', fontSize: 64, color: look.steel, marginBottom: -6}}>The Origins of</div>
						<TitleWord track={track} fill={fill} />
					</AbsoluteFill>
				</remocn.AnamorphicFlare>
			</Sequence>
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{marginTop: 330, display: 'flex', alignItems: 'center', gap: 28, opacity: sub}}>
					<div style={{width: 90 * sub, height: 1.5, background: look.light}} />
					<div style={{fontFamily: look.mono, fontSize: 24, letterSpacing: '0.42em', color: look.dim}}>EPISODE 01 · THE BROKEN PROMISE</div>
					<div style={{width: 90 * sub, height: 1.5, background: look.light}} />
				</div>
			</AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: look.scopeBar + 40,
					textAlign: 'center',
					fontFamily: look.mono,
					fontSize: 16,
					letterSpacing: '0.5em',
					color: 'rgba(220,225,235,0.4)',
					opacity: interpolate(frame, [100, 120], [0, 1], clamp),
				}}
			>
				A GLITCHLAB DOCUMENTARY
			</div>
		</AbsoluteFill>
	);
};
