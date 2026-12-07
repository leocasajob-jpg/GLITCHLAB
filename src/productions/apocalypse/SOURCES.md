# When Players Become the Apocalypse: sources, media and credits

## Documentary sources (as cited on the on-screen source cards)

| ID | Source | Used for |
|---|---|---|
| S01 | Richard Garriott, Ars Technica "War Stories" interview, 2017. arstechnica.com/video/watch/war-stories-ultima-online-the-virtual-ecology/ | The famous version, attributed to Garriott |
| S02 | Raph Koster, "Did players destroy the UO ecology?", updated 2024. raphkoster.com/games/snippets/did-players-destroy-the-uo-ecology/ | Correction: removal in beta; economic hoarding and AI cost as separate causes |
| S03 | Koster, "UO's resource system", 2006. raphkoster.com/2006/06/03/uos-resource-system/ | Items made of materials |
| S04 | Koster, "UO's resource system, part 2", 2006. raphkoster.com/2006/06/04/uos-resource-system-part-2/ | Behaviours and technical trade-offs |
| S05 | Blizzard developers interviewed by PC Gamer, 2019. pcgamer.com/how-blizzard-coped-with-world-of-warcrafts-blood-plague-and-other-early-disasters/ | Pets, status persistence, reactions, fix |
| S06 | Lofgren & Fefferman, The Lancet Infectious Diseases, 2007 (PubMed 17714675) | NPC carriers; possible effect of healers; limits of the analogy |
| S07 | CCP Dolan, "The Bloodbath of B-R5RB", 2014. eveonline.com/news/view/the-bloodbath-of-b-r5rb | Missed payment, escalation, 75 Titans, ~21 h, 11 trillion ISK, TiDi 10%, Titanomachy |
| S08 | CCP, "The 49-U6U Slaughterhouse", 2014. eveonline.com/news/view/the-49-u6u-slaughterhouse | Later historical comparison of the battle |
| S09 | EVE Online, "17 must-see locations". eveonline.com/news/view/17-must-see-locations-in-eve-online | Titanomachy as a place players can visit (text only; its image is credited to a third-party blog and is not used) |
| S10 | Koster, "Ultima Online's influence", 2017. raphkoster.com/2017/09/28/ultima-onlines-influence/ | Interactive world and resources |
| S11 | Official UO wiki, Tailoring. uo.com/wiki/ultima-online-wiki/skills/tailoring/ | Provenance of the 2015 crafting menu image; not evidence of the alpha system |
| S12 | CCP Veritas, "Introducing Time Dilation", 2011. eveonline.com/news/view/introducing-time-dilation-tidi | How TiDi slows the simulation |
| S13 | Blizzard, Classic Zul'Gurub article, 2020. worldofwarcraft.blizzard.com/en-us/news/23391283/ | Location and character images; not footage of the 2005 outbreak |

Editorial constraints kept: the UO ecology removal is placed in beta, following Koster's account, which separates the economic and technical causes. The healers' effect is presented as a possibility the authors discussed, not a measurement. The B-R5RB battle took place inside a war that was already running. 11 trillion is ISK, with no dollar conversion. The "Imagine..." choices are hypothetical.

## Media in the video (all local in `public/productions/apocalypse/img/`)

| File | Origin | On-screen label |
|---|---|---|
| Wreck_New_02.jpg, Wreck_New_08.jpg | Official wreck-model renders published in S07 (images.ctfassets.net, CCP CDN). EVE/faction marks kept intact. | "CCP Games · official wreck model". Never called a recording of B-R5RB. |
| Titanomachy.png | In-game UI screenshot of the memorial, published in S07 | "CCP Games · in-game screenshot, 2014" |
| src-extra/br_image_1/2/3.jpg | Images published in S07 (600 px thumbnails); the article does not name who captured them | "Image from CCP's B-R5RB report, 2014" |
| wow_zulgurub_2020_01/02/03.jpg | S13, Blizzard, World of Warcraft Classic 2020 | "World of Warcraft Classic · 2020 image · Blizzard" |
| uo_tailor_menu2.jpg | S11, official UO wiki, uploaded 2015 | Shown as a 2015 menu, as modern context only |

v2: gameplay inserts now cover every scene that showed br_image_1/2/3 (H01 L1, E04 L0, E04 L3), so none of the three appears on screen; the files stay in the project, unused. Not used: uo_tailor_menu.jpg, the S09 Titanomachy image (third-party creator), and any video by other creators.

Everything else on screen is an original GLITCHLAB graphic: isometric world, food web, pet mechanism, city plan, sovereignty map, the 75-Titan grid, TiDi clocks and the checkbox. Schematics carry a "SCHEMATIC" / "RECONSTRUCTION" label and claim no geography, observed data or simulation.

## Gameplay footage (v2; `public/apocalypse_gameplay/`, muted)

Used intervals and episode times: `python3 scripts/apocalypse-gameplay-report.py`.

Ultima Online archival demo (UO_01–03, **not delivered yet**, slots pending): "Contact Consortium: Demos of Content from Gravity, Space, Ultima Online at Avatars97 (Oct 1997)", Bruce Damer Collection / Contact Consortium, via Internet Archive (archive.org/details/avatars97demosgravityspaceultima). CC BY 3.0 US. Changes: extracts, audio removed, H.264/30 fps.

World of Warcraft (WOW_01–07): "World of Warcraft: PVP -- Learn to PvP Raids Stormwind and Ironforge" and "World of Warcraft: Quest - Horde Trauma", How They Got Game Project, Stanford University / Preserving Virtual Worlds, 2008, via Internet Archive (archive.org/details/WoW_PvPStormwindIronforgeRaid, archive.org/details/WoW_HordeTrauma). CC BY 3.0 US (creativecommons.org/licenses/by/3.0/us/). Changes: selected extracts, original audio removed, H.264/30 fps. Illustrative; these recordings do not show Corrupted Blood in 2005. Underlying game imagery: World of Warcraft / Blizzard Entertainment.

EVE Online (EVE_01–08): publisher-provided "Gameplay Updated EU", official Steam store page for EVE Online, app 8500 (store.steampowered.com/app/8500/EVE_Online/). Changes: selected extracts, audio omitted, 30 fps, and burned-in trailer captions cut around. Illustrative gameplay, not a recording of B-R5RB. This material is used with limited permission of CCP Games. No official affiliation or endorsement by CCP Games is stated or implied.

The Creative Commons notices apply to those recordings only; they do not relicense the GLITCHLAB video or the underlying game IP.

## Audio

- Narration: Kokoro-82M (Apache-2.0), voice `am_michael` at 0.97 speed, generated locally by `audio-src/gen_vo.py`. This is the same voice used for the Dreamcast test cut and the Isaac documentary. The model files are not in the repo.
- Music and sound effects: original, synthesised in NumPy/SciPy by `audio-src/build_audio.py`. No samples, no library tracks, no third-party music. The three motifs are the click, the material tock and the status thrum.
- Mix: two-stage voice chain (high-pass plus a 3:1 compressor), music ducked under speech and set about 18 dB below the voice. The master is limited to −14 LUFS integrated, measured at −14.1 LUFS and −1.8 dBTP on the AAC file (ffmpeg ebur128).

## Credits (for the description)

Game imagery: Ultima Online / Electronic Arts / Broadsword; World of Warcraft / Blizzard Entertainment; EVE Online / CCP Games. Historical EVE materials credited to CCP Games. Original script, explanatory graphics, music, sound design and editing: GLITCHLAB. Narration: synthetic voice (Kokoro-82M, Apache-2.0).

This material is used with limited permission of CCP Games. No official affiliation or endorsement by CCP Games is stated or implied.

This project is not endorsed by or affiliated with EA or its licensors.

World of Warcraft images are used under the Blizzard Video Policy. Blizzard does not endorse this video.

## Shorts (vertical cut-downs)

Same sources and footage as the long film; per-Short source ids are in `shorts/script.json` (`sources`):
S1 Koster S02/S03/S04; S2 Blizzard developers via PC Gamer 2019 (S05), Blizzard Zul'Gurub 2020 (S13);
S3 Lofgren & Fefferman, Lancet Infectious Diseases 2007 (S06), stated as a possibility the authors discuss, not a measurement;
S4 CCP, The Bloodbath of B-R5RB, 2014 (S07); S5 CCP Veritas, Introducing Time Dilation, 2011 (S12) and S07.
Clip intervals used per Short: `python3 scripts/apocalypse-shorts-report.py --md out/apocalypse/shorts-report.md`.
Credits above apply to each Short's description.
