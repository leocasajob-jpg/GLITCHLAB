import {getStaticFiles, staticFile} from 'remotion';

/**
 * Footage and archive manifest for "Tekken 3 on PS1 Shouldn't Have Worked".
 * Gameplay must be the user's own capture (or publisher-authorised). Drop each clip at
 * public/tekken3/footage/<id>.mp4 (original frame rate, original aspect, game audio kept).
 * Until a file exists, the edit shows a clearly labelled slate instead: never fake gameplay.
 */
export type Platform = 'ARCADE' | 'PS1';
export type ClipSpec = {id: string; platform: Platform; what: string; minSec: number; aspect?: number};

export const CLIPS: ClipSpec[] = [
	{id: 'G01', platform: 'ARCADE', what: 'Jin Kazama fight: clean launcher or big hit (cold open, match cut to G02)', minSec: 10},
	{id: 'G02', platform: 'PS1', what: 'Jin Kazama fight, same stage/moment as G01 if possible (match cut)', minSec: 12},
	{id: 'G03', platform: 'ARCADE', what: 'Attract mode / title screen (System 12)', minSec: 5},
	{id: 'G04', platform: 'PS1', what: 'PS1 opening FMV or title screen', minSec: 8},
	{id: 'G05', platform: 'ARCADE', what: 'General arcade match, any two fighters', minSec: 8},
	{id: 'G06', platform: 'ARCADE', what: 'Sidestep demonstration: step into the screen, attack whiffs', minSec: 8},
	{id: 'G07', platform: 'ARCADE', what: 'Character select screen (arcade roster)', minSec: 6},
	{id: 'G08', platform: 'PS1', what: 'Character select screen (PS1, with Gon / Dr. B unlocked if possible)', minSec: 6},
	{id: 'G09', platform: 'ARCADE', what: 'A stage with full 3D background; round-start camera sweep', minSec: 12},
	{id: 'G10', platform: 'PS1', what: 'SAME stage as G09 on PS1 (2D panoramic backdrop)', minSec: 14},
	{id: 'G11', platform: 'PS1', what: 'Camera rotating around fighters showing the backdrop turning (for zoom)', minSec: 8},
	{id: 'G12', platform: 'PS1', what: 'Close-up of a fighter (win pose), PS1', minSec: 6},
	{id: 'G13', platform: 'ARCADE', what: 'Same fighter close-up / win pose on arcade', minSec: 6},
	{id: 'G14', platform: 'PS1', what: 'Eddy Gordo capoeira strings', minSec: 14},
	{id: 'G15', platform: 'ARCADE', what: 'Eddy Gordo capoeira on arcade (move comparison with G14)', minSec: 8},
	{id: 'G16', platform: 'PS1', what: 'Hwoarang stance switching and kick chains', minSec: 12},
	{id: 'G17', platform: 'PS1', what: 'Jin Kazama combo', minSec: 14},
	{id: 'G18', platform: 'PS1', what: 'King chain throw (full multi-part sequence)', minSec: 11},
	{id: 'G19', platform: 'ARCADE', what: 'King throw on arcade (comparison)', minSec: 6},
	{id: 'G20', platform: 'PS1', what: 'Sidestep into punish, PS1', minSec: 14},
	{id: 'G21', platform: 'PS1', what: 'Yoshimitsu fight (spins, sword moves)', minSec: 8},
	{id: 'G22', platform: 'PS1', what: 'Ogre and True Ogre (final boss fight / transformation)', minSec: 12},
	{id: 'G23', platform: 'PS1', what: 'Tekken Force mode', minSec: 12},
	{id: 'G24', platform: 'PS1', what: 'Tekken Ball', minSec: 16},
	{id: 'G25', platform: 'PS1', what: 'Gon fighting (fire breath, ducking under attacks)', minSec: 8},
	{id: 'G26', platform: 'PS1', what: 'Dr. Bosconovitch fighting (falling, getting up)', minSec: 8},
	{id: 'G27', platform: 'PS1', what: 'Practice Mode', minSec: 6},
	{id: 'G28', platform: 'PS1', what: 'A character CG ending (FMV)', minSec: 12},
	{id: 'G29', platform: 'PS1', what: 'Unlock / new challenger screen', minSec: 5},
	{id: 'G32', platform: 'ARCADE', what: 'Ogre on arcade', minSec: 6},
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
