import {getStaticFiles, staticFile} from 'remotion';

/**
 * Footage and archive manifest for "Tekken 3 on PS1 Shouldn't Have Worked".
 * Gameplay: authentic Tekken 3 footage from World of Longplays (credited on screen), cut by
 * scripts/tekken3/extract_clips.py from the list in scripts/tekken3/clips.json into
 * public/tekken3/footage/<id>.mp4. If a file is missing, the edit shows a labelled slate: never fake gameplay.
 */
export type Platform = 'ARCADE' | 'PS1';
export type ClipSpec = {id: string; platform: Platform; what: string; minSec: number; aspect?: number};

export const CLIPS: ClipSpec[] = [
	{id: 'G01', platform: 'ARCADE', what: 'Arcade: Jin launches King and juggles him, King\'s stage', minSec: 6},
	{id: 'G02', platform: 'PS1', what: 'PS1: Jin vs King, King\'s stage (match for G01)', minSec: 6},
	{id: 'G03', platform: 'ARCADE', what: 'Arcade attract mode (Hwoarang, Paul, Xiaoyu demo)', minSec: 6},
	{id: 'G04', platform: 'PS1', what: 'PS1 opening FMV into the title screen', minSec: 6},
	{id: 'G05', platform: 'ARCADE', what: 'Arcade: Jin vs Nina', minSec: 6},
	{id: 'G06', platform: 'ARCADE', what: 'Arcade: Jin vs Law, fighters moving around the 3D arena', minSec: 6},
	{id: 'G07', platform: 'ARCADE', what: 'Arcade character select screen', minSec: 6},
	{id: 'G08', platform: 'PS1', what: 'PS1 character select with the full home roster (Gon highlighted), then Gon vs Jin', minSec: 6},
	{id: 'G09', platform: 'ARCADE', what: 'Arcade: Jin vs Eddy, jungle stage, round start', minSec: 6},
	{id: 'G10', platform: 'PS1', what: 'PS1: King vs Eddy, same jungle stage as G09', minSec: 6},
	{id: 'G11', platform: 'PS1', what: 'PS1: King vs Law, camera turns and the backdrop turns with it', minSec: 6},
	{id: 'G12', platform: 'PS1', what: 'PS1: Jin vs King, King\'s stage (side-by-side with G13)', minSec: 6},
	{id: 'G13', platform: 'ARCADE', what: 'Arcade: Jin vs King, King\'s stage (side-by-side with G12)', minSec: 6},
	{id: 'G14', platform: 'PS1', what: 'PS1: Eddy Gordo (player) capoeira', minSec: 6},
	{id: 'G15', platform: 'ARCADE', what: 'Arcade: Eddy Gordo (CPU) vs Jin, jungle stage', minSec: 6},
	{id: 'G16', platform: 'PS1', what: 'PS1: Hwoarang (player) kick chains', minSec: 6},
	{id: 'G17', platform: 'PS1', what: 'PS1: Jin (player) vs Yoshimitsu', minSec: 6},
	{id: 'G18', platform: 'PS1', what: 'PS1: King vs Paul, King grabs and throws', minSec: 6},
	{id: 'G20', platform: 'PS1', what: 'PS1: Jin vs Law, movement around the arena', minSec: 6},
	{id: 'G21', platform: 'PS1', what: 'PS1: Yoshimitsu (player) sword moves', minSec: 6},
	{id: 'G22', platform: 'PS1', what: 'PS1: Ogre, transformation, True Ogre', minSec: 6},
	{id: 'G23', platform: 'PS1', what: 'PS1: Tekken Force (Law), stage 2', minSec: 6},
	{id: 'G24', platform: 'PS1', what: 'PS1: Tekken Ball (Paul vs Gon)', minSec: 6},
	{id: 'G25', platform: 'PS1', what: 'PS1: Gon (player)', minSec: 6},
	{id: 'G26', platform: 'PS1', what: 'PS1: Dr. Bosconovitch (player)', minSec: 6},
	{id: 'G28', platform: 'PS1', what: 'PS1: Lei Wulong CG ending', minSec: 6},
	{id: 'G29', platform: 'PS1', what: 'PS1: Tekken Force result, \'You saved Dr. Boskonovitch!\' (unlocks him)', minSec: 6},
	{id: 'G32', platform: 'ARCADE', what: 'Arcade: Ogre and True Ogre', minSec: 6},
	{id: 'G33', platform: 'ARCADE', what: 'Arcade attract-mode demo fights (System 12 cabinet footage)', minSec: 6},
];

export const ARCHIVE: Record<string, {title: string; author: string; license: string; url: string}> = {
	'hey-akihabara-shmup.jpg': {title: 'Players at Hey arcade, Akihabara (2017)', author: 'TarkusAB', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Japanese_shmup_arcade.jpg'},
	'astro-city-candy-cab.jpg': {title: 'Sega Astro City candy cabinet', author: 'The real dog god', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Sega_astro_city_candy_cab.jpg'},
	'akihabara-arcade-2011a.jpg': {title: 'Amusement arcade in Akihabara (2011)', author: 'Luca Mascaro', license: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:Amusement_arcade_in_Akihabara_(2011-04-08_10.24.17_by_Luca_Mascaro).jpg'},
	'namco-system11-pcb.gif': {title: 'System 11 PCB', author: 'II...Richard...II', license: 'CC BY 3.0', url: 'https://commons.wikimedia.org/wiki/File:System_11_PCB.gif'},
	'ps1-scph1000-motherboard.jpg': {title: 'Sony PlayStation SCPH-1000 motherboard (top)', author: 'Evan-Amos', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:Sony-PlayStation-SCPH-1000-Motherboard-Top.jpg'},
	'ps1-scph1001-controller.jpg': {title: 'PlayStation console with DualShock controller', author: 'Evan-Amos', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:PSX-Console-wController.jpg'},
	'ps1-scph1000-controller.jpg': {title: 'PlayStation SCPH-1000 with controller', author: 'Evan-Amos', license: 'Public domain', url: 'https://commons.wikimedia.org/wiki/File:PlayStation-SCPH-1000-with-Controller.jpg'},
};

export const clipSpec = (id: string): ClipSpec => CLIPS.find((c) => c.id === id) ?? {id, platform: 'PS1', what: 'unlisted clip', minSec: 5};

let cache: Set<string> | null = null;
const files = (): Set<string> => {
	if (!cache) {
		cache = new Set(getStaticFiles().map((f) => f.name));
	}
	return cache;
};

export const footagePath = (id: string) => `tekken3/footage/${id}.mp4`;
export const hasFootage = (id: string) => files().has(footagePath(id));
export const footageSrc = (id: string) => staticFile(footagePath(id));
export const archivePath = (name: string) => `tekken3/archive/${name}`;
export const hasArchive = (name: string) => files().has(archivePath(name));
