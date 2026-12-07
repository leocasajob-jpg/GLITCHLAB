# When Players Become the Apocalypse (apocalypse)
updated: 2026-12-07  stage: v2 delivered (gameplay inserted; pending a human listen + UO clips)
format: 1920x1080 30fps, 11:17 (20306 f), comp: WhenPlayersBecomeTheApocalypse
files: audio-src/script_en.txt, script.json, SOURCES.md, README.md (limits), gameplay.json, scenes/, assets: public/productions/apocalypse/, public/apocalypse_gameplay/

## Locked decisions
- look: Vignette 0.35 + FilmGrain 0.05; worlds: UO warm paper/iso, WoW olive urban plan, EVE cold ice/deep blue
- narration: Kokoro am_michael 0.97 (Dreamcast/Isaac config), raw: audio/narration_raw.wav (regenerable)
- music: original NumPy synthesis (build_audio.py), no licence needed; motifs click / tock / thrum
- mix: music -18 dB under voice in speech, ducked; master -14.1 LUFS, -1.9 dBTP (m4a); unchanged in v2
- timing: everything keyed to timeline.json line/word frames (useL/useW); no fixed seconds
- gameplay: GameplayLayer overlays gameplay.json inserts per segment; mechanism graphics (resources, status, TiDi, checkbox), source cards and the 75 grid stay
- footage sizing: EVE full frame; WoW 1024x768 / 1280x800 windowed at 900 px high; 320x240 archive window 864x648

## Scenes (s)
| seg | file | dur | | seg | file | dur |
|---|---|---|---|---|---|---|
| H01-H03 | Hook.tsx | 18.0/19.7/18.3 | | W01-W08 | Warcraft.tsx | 24.9..22.2 |
| U01-U08 | Ultima.tsx | 24.6..21.1 | | E01-E08 | Eve.tsx | 27.5..20.6 |
| F01-F02 | Finale.tsx | 24.3/28.0 | | | | |

## Open
- [ ] UO_01/02/03 MP4s not delivered: copy into public/apocalypse_gameplay/, drop "pending" in gameplay.json (5 slots, 29 s), re-render
- [ ] gameplay 159 s (2:39) vs 4:00 target: limited by the footage delivered (see README limits)
- [ ] human listen: voice pronunciation, SFX levels, H02 click rhythm
- Shorts S1–S5 done (README "Shorts"): out/apocalypse/shorts/*.mp4 + shorts/srt; S1 has no UO gameplay (files missing); Shorts audio unheard by a person

## Facts verified (claim: source)
- 75 Titans (74 in system + 1 en route), N3/PL 59, CFC/DTF 16; ~21 h; 11 trillion ISK: S07
- TiDi 10%; 21 h of fighting = just over 2 h of simulation: S07, S12
- H A V O C left automatic payment unchecked; B-R5RB = PL staging; Halloween War ongoing: S07
- UO ecology removed in beta; hoarding + AI cost separate causes: S02
- healers' extra spread effect = possibility discussed, not measured: S06
