# Asset manifest: "Tekken 3 on PS1 Shouldn't Have Worked"

Every asset in the master, where it came from, its rights and where it is used.
Code-side copy of the footage and archive lists: `src/productions/tekken3-ps1/footage.ts`.

## 1. Authentic gameplay (30 clips): NOT INCLUDED, all pending

No legally reusable Tekken 3 footage could be obtained in this session. Footage on YouTube is not
reusable just because it is public, and no publisher press kit or licensed archive was reachable.
Every gameplay slot in the edit therefore shows a labelled slate
("AUTHENTIC GAMEPLAY REQUIRED · G##"). Nothing was faked, emulated, or replaced with Tekken 7/8.

**How to fill them:** capture each clip yourself from your own hardware/cabinet (or publisher-authorised
material). Keep the original frame rate and aspect ratio, and keep the game audio. Save each as
`public/tekken3/footage/<ID>.mp4` and re-render. The edit picks the files up automatically: no code change.

| ID | Platform | What to capture | Min length | Used at (beats) |
|---|---|---|---|---|
| G01 | Arcade (System 12) | Jin fight, clean launcher / big hit (cold open, shown in the 3D cabinet and full-screen) | 10 s | b01, b48, vs b03 |
| G02 | PS1 | Jin fight, same stage/moment as G01 (match cut) | 12 s | b03, b04, b24, b46a, CRT in 3D room |
| G03 | Arcade | Attract mode / title screen | 5 s | b09 |
| G04 | PS1 | Opening FMV or title screen | 8 s | b16 |
| G05 | Arcade | General arcade match | 8 s | b07 |
| G06 | Arcade | Sidestep demonstration | 8 s | b09, vs |
| G07 | Arcade | Character select (arcade roster) | 6 s | b09 |
| G08 | PS1 | Character select (Gon / Dr. B unlocked if possible) | 6 s | b35 |
| G09 | Arcade | Stage with full 3D background, round-start sweep | 12 s | b12, b14, vs |
| G10 | PS1 | SAME stage as G09 (2D panoramic backdrop) | 14 s | b19, b19a, b45, vs |
| G11 | PS1 | Camera turning around fighters, backdrop rotating (zoomed) | 8 s | b18 |
| G12 | PS1 | Fighter close-up / win pose | 6 s | vs b20 |
| G13 | Arcade | Same close-up on arcade | 6 s | vs b20 |
| G14 | PS1 | Eddy Gordo capoeira strings | 14 s | b23, b25, b26, b49, vs |
| G15 | Arcade | Eddy Gordo on arcade | 8 s | b15, vs |
| G16 | PS1 | Hwoarang stance switching / kick chains | 12 s | b28, b29, b34 |
| G17 | PS1 | Jin combo | 14 s | b21, b30, b34, b49, b50, CRT |
| G18 | PS1 | King chain throw (full sequence) | 11 s | b31, b32, vs |
| G19 | Arcade | King throw (comparison) | 6 s | vs b31 |
| G20 | PS1 | Sidestep into punish | 14 s | b04, b33, b33b, b34, vs |
| G21 | PS1 | Yoshimitsu fight | 8 s | b33a |
| G22 | PS1 | Ogre / True Ogre | 12 s | b33a, b46 |
| G23 | PS1 | Tekken Force | 12 s | b36, b37, b44, CRT |
| G24 | PS1 | Tekken Ball | 16 s | b41, b42, b43 |
| G25 | PS1 | Gon | 8 s | b38 |
| G26 | PS1 | Dr. Bosconovitch | 8 s | b39 |
| G27 | PS1 | Practice Mode | 6 s | b40 |
| G28 | PS1 | A CG ending (FMV) | 12 s | b40, b40a, b46a |
| G29 | PS1 | Unlock / new challenger screen | 5 s | b44 |
| G32 | Arcade | Ogre on arcade | 6 s | b11 |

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
| Narration (`public/tekken3/vo/*.wav`) | Local TTS: Kokoro-82M (Apache-2.0), voice `am_michael`, run offline through kokoro-onnx (`scripts/tekken3/tts.py`). No paid service | Model Apache-2.0; output usable commercially |
| Fonts | Theme fonts from `src/glitchlab` (Google Fonts, OFL) | OFL |

## 4. Not used, on purpose

- Tekken 7 / Tekken 8 footage or art: none.
- Tekken 3 OST: none.
- Namco/Bandai Namco logos and character art: none. Characters are named, never drawn.
- Photos of identifiable minors and pachinko halls that were first downloaded: removed.
