# Asset manifest: "Tekken 3 on PS1 Shouldn't Have Worked"

Every asset in the master, where it came from, its rights and where it is used.
Code-side copy of the footage and archive lists: `src/productions/tekken3-ps1/footage.ts`.

## 1. Authentic gameplay (30 clips, all from World of Longplays)

All gameplay in the film is real Tekken 3 footage from three World of Longplays videos, downloaded through the
official links on each longplay page (the files are hosted on archive.org). Nothing is faked, re-created or taken
from Tekken 7/8. The clips are cut with `scripts/tekken3/extract_clips.py` from the list in `scripts/tekken3/clips.json`
(which records source, timestamps and notes) and saved as `public/tekken3/footage/<ID>.mp4` (640×480, source frame
rate, game audio kept). The clip files are not in git: re-download the sources and run the script to rebuild them.

### Sources

| Key | Longplay | Longplayer | Platform | Page | File downloaded |
|---|---|---|---|---|---|
| LP | Tekken 3 (PlayStation), 34:07 | Spazbo4 | PS1 (US), King in Arcade Mode, Law in Tekken Force | https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052 | `PSX_Longplay_Tekken_3-Deinterlaced.mp4` (archive.org, item PSX_Longplay_Tekken_3v2) |
| AR | Tekken 3 (Arcade, Namco), published 30/09/2018 | Darius320 | Arcade, Namco System 12 (real arcade version, not the PS1 Arcade Mode), Jin | https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110 | `Arcade_Longplay_933_Tekken_3.mkv` (archive.org, item Arcade_Longplay_939_Tekken_3) |
| P5 | Tekken 3 (PS1 Classic), published 08/05/2026 | Spazbo4 | The PS1 game running as a PS1 Classic on PS5 (same PS1 software, emulated by Sony); used for characters and modes LP does not show (Jin, Eddy, Hwoarang, Yoshimitsu, Gon, Dr. B, Tekken Ball, full roster) | https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028 | `PS5_Longplay_Tekken_3.ia.mp4` (archive.org h.264 derivative of the 33 GB original), cropped 658:480:12:0 to the 4:3 picture |

World of Longplays records on emulators (with savestates), so the arcade footage is the System 12 game in emulation,
not a capture from a physical cabinet. The film's labels say "Arcade" / "PlayStation"; they do not claim cabinet capture.

### Terms of use (checked on the source pages during this session)

- **World of Longplays FAQ** (https://longplays.org/infusions/faq/faq.php?cat_id=1): footage may be used in other
  videos, including documentaries, reviews and compilations, if the video *and* its description credit the website,
  the channel and the longplayer(s). Not allowed: plain re-uploads, unedited streams, AI training. Compilations must be
  edited, with no more than one minute between edits. **This film:** the longest single gameplay shot is about 13 s;
  a credit ("Gameplay: Spazbo4 / Darius320 · World of Longplays · longplays.org") is on screen whenever gameplay is on screen,
  and the description block is in `YOUTUBE_DESCRIPTION.md`.
- **Bandai Namco Entertainment video policy** (https://d3higcrxmg2ykm.cloudfront.net/english/videopolicy/, enacted 26 Jan 2022):
  allows individuals to post videos using its game footage. Commercial use is prohibited except platform revenue
  features (e.g. YouTube Partner Program), which Bandai Namco or a third-party rights holder can ask you to switch off.
  It applies to individuals, not companies. Third-party content inside a game (for example Gon, a character by
  manga artist Masashi Tanaka) may need that rights holder's permission. No implied endorsement. See `MISSING_AND_LIMITATIONS.md`.

### Clips

Source time is the position in the downloaded file (hours:minutes:seconds). "3D screen" means the clip plays on the
CRT or arcade screen inside a 3D scene.

| ID | Platform | Longplay (World of Longplays) | Longplayer | Source time | Content | Used in |
|---|---|---|---|---|---|---|
| G01 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:02:04–0:02:18 | Arcade: Jin launches King and juggles him, King's stage | b01, b01 (3D screen), b03, b47, b48 |
| G02 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:08:38–0:09:10 | PS1: Jin vs King, King's stage (match for G01) | b03 (3D screen), b03, b04, b24, b46a (3D screen), b47 |
| G03 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:00:07–0:00:21 | Arcade attract mode (Hwoarang, Paul, Xiaoyu demo) | b09, b10 |
| G04 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:01:28–0:01:42 | PS1 opening FMV into the title screen | b16 |
| G05 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:04:32–0:04:46 | Arcade: Jin vs Nina | b07 |
| G06 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:03:36–0:03:52 | Arcade: Jin vs Law, fighters moving around the 3D arena | b09, b33 |
| G07 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:01:02–0:01:18 | Arcade character select screen | b09 |
| G08 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 2:18:28–2:18:38 | PS1 main menu scrolling to the home-only modes (Tekken Ball, Tekken Force), then the Tekken Ball select screen | b35 |
| G09 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:02:42–0:03:04 | Arcade: Jin vs Eddy, jungle stage, round start | b12, b14, b17 |
| G10 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:06:43–0:07:05 | PS1: King vs Eddy, same jungle stage as G09 | b17, b19, b19a, b45 |
| G11 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:04:58–0:05:14 | PS1: King vs Law, camera turns and the backdrop turns with it | b18, b33 |
| G12 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:08:52–0:09:06 | PS1: Jin vs King, King's stage (side-by-side with G13) | b13, b20 |
| G13 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:02:09–0:02:23 | Arcade: Jin vs King, King's stage (side-by-side with G12) | b20 |
| G14 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:49:55–0:50:25 | PS1: Eddy Gordo (player) capoeira | b23, b25, b26, b27, b49 |
| G15 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:02:44–0:03:08 | Arcade: Eddy Gordo (CPU) vs Jin, jungle stage | b15, b27 |
| G16 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:43:40–0:44:10 | PS1: Hwoarang (player) kick chains | b28, b29, b34 |
| G17 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:04:40–0:05:10 | PS1: Jin (player) vs Yoshimitsu | b21, b30, b34, b49, b50 (3D screen) |
| G18 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:07:38–0:07:55 | PS1: King vs Paul, King grabs and throws | b31, b32 |
| G20 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:06:20–0:06:46 | PS1: Jin vs Law, movement around the arena | b04, b33, b33b, b34 |
| G21 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 0:25:00–0:25:16 | PS1: Yoshimitsu (player) sword moves | b33a |
| G22 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:10:15–0:11:25 | PS1: Ogre, transformation, True Ogre | b33a, b46 |
| G23 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:28:15–0:28:55 | PS1: Tekken Force (Law), stage 2 | b36, b37, b44 (3D screen) |
| G24 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 2:18:32–2:19:28 | PS1: Tekken Ball (Paul vs Gon) | b41, b42, b43 |
| G25 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 2:35:20–2:36:00 | PS1: Gon (player) | b38 |
| G26 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 2:27:40–2:28:10 | PS1: Dr. Bosconovitch (player) | b39 |
| G28 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:17:25–0:18:05 | PS1: Lei Wulong CG ending | b40, b40a, b46a |
| G29 | PS1 | [LP](https://longplays.org/infusions/longplays/longplays.php?cat_id=21&longplay_id=1052) | Spazbo4 | 0:33:58–0:34:06 | PS1: Tekken Force result, 'You saved Dr. Boskonovitch!' (unlocks him) | b44 |
| G32 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:10:20–0:11:05 | Arcade: Ogre and True Ogre | b11 |
| G33 | Arcade (System 12) | [AR](https://longplays.org/infusions/longplays/longplays.php?cat_id=1143&longplay_id=9110) | Darius320 | 0:00:24–0:00:44 | Arcade attract-mode demo fights (System 12 cabinet footage) | b06 |
| G34 | PS1 (PS1 Classic on PS5) | [P5](https://longplays.org/infusions/longplays/longplays.php?cat_id=1113&longplay_id=17028) | Spazbo4 | 2:19:25–2:19:29 | PS1 main menu listing Tekken Force, Practice Mode and Theater Mode | b40 |

Removed during the edit: G19 (arcade King throw: no clean King throw on the arcade longplay, so the arcade-vs-PS1 throw
comparison was dropped) and G27 (a Practice Mode session: neither longplay enters the mode; b40 now shows the PS1 main menu
listing "Practice Mode" instead, clip G34). G30/G31 were never used.

**Game audio.** Every clip's audio is levelled to −20 LUFS when it is cut (`extract_clips.py`); the three longplays were
recorded up to 18 dB apart (arcade about −29 LUFS, PS1 about −14 LUFS), which made the game sound jump between shots.

**PS1 Classic (PS5) check.** The P5 longplay shows the same title screen and copyright line as the original PS1 disc
("TM&©1994 1995 1996 1998 NAMCO LTD."), the same CG intro, the same PS1 option and memory-card menus and the same in-game HUD
as the LP longplay: it is the PlayStation software running in Sony's PS1 emulator, not a remaster. In that run Spazbo4 set
the PS1 option "BGM select" to "Arcade", so P5 clips play the arcade music arrangement that ships on the PS1 disc.

## 2. Archive photos (in the repo, `public/tekken3/archive/`)

All from Wikimedia Commons. Credits are shown on screen whenever a photo is on screen.

| File | Subject | Author | Licence | Source | Used |
|---|---|---|---|---|---|
| hey-akihabara-shmup.jpg | Players at Hey arcade, Akihabara (2017) | TarkusAB | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Japanese_shmup_arcade.jpg | b06 |
| astro-city-candy-cab.jpg | Sega Astro City candy cabinet | The real dog god | Public domain | https://commons.wikimedia.org/wiki/File:Sega_astro_city_candy_cab.jpg | b07 |
| akihabara-arcade-2011a.jpg | Amusement arcade in Akihabara (2011) | Luca Mascaro | CC BY-SA 2.0 | see `footage.ts` | b07a |
| namco-system11-pcb.gif | Namco System 11 PCB | II...Richard...II | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:System_11_PCB.gif | b08 |
| ps1-scph1000-motherboard.jpg | PlayStation SCPH-1000 motherboard | Evan-Amos | Public domain | see `footage.ts` | b13 |
| ps1-scph1000-controller.jpg | PlayStation SCPH-1000 with controller | Evan-Amos | Public domain | see `footage.ts` | b21 |
| ps1-scph1001-controller.jpg | PlayStation with DualShock | Evan-Amos | Public domain | see `footage.ts` | not used (spare) |

The CC BY-SA images need the attribution kept in the YouTube description as well; a ready-made block is in `YOUTUBE_DESCRIPTION.md`.

## 3. Made for this production (owned by the channel)

| Asset | How it was made | Rights |
|---|---|---|
| 3D sequences: arcade room, System 12 vs PS1, background trick, compression, models, living room | Procedural three.js scenes in `src/productions/tekken3-ps1/three/`. No third-party models or textures. All on-screen labels say *reconstruction / illustrative / schematic* | Original |
| Graphics: title, chapter labels, quote, timeline, specs, memory, review, sales, recap, end cards, watermark | React/Remotion, `Graphics.tsx` | Original |
| Music score (`public/tekken3/audio/score.wav`) | Synthesised in Python/numpy (`scripts/tekken3/music.py`). 100 BPM breakbeat / industrial / synth in D minor, one section per chapter. No samples, no Tekken OST | Original |
| SFX (`public/tekken3/sfx/*.wav`): whoosh, swish, impact, sub, crt, blip, click, coin, arcade_room | Synthesised in the same script | Original |
| Narration (`public/tekken3/vo/*.wav`) | GLITCHLAB channel voice: Chatterbox TTS (Resemble AI, MIT), run locally on CPU (`scripts/agent/voice/narrate.py`), speaker reference `scripts/agent/voice/glitchlab-narrator-ref.wav`, which is itself synthetic (Kokoro-82M, Apache-2.0, am_michael 0.6 + am_onyx 0.4; no real person cloned). Each chunk was checked with Whisper. No paid service | MIT / Apache-2.0; output usable commercially. Chatterbox embeds an inaudible Perth watermark identifying AI audio |
| Fonts | Theme fonts from `src/glitchlab` (Google Fonts, OFL) | OFL |

## 4. Not used, on purpose

- Tekken 7 / Tekken 8 footage or art: none.
- Tekken 3 OST: none.
- Namco/Bandai Namco logos and character art: none. Characters are named, never drawn.
- Photos of identifiable minors and pachinko halls that were first downloaded: removed.
