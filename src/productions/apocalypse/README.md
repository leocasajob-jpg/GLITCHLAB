# When Players Become the Apocalypse

GLITCHLAB documentary, English, 1920×1080, 30 fps, **11:17** (20,306 frames). The length comes from the real narration read; the brief's ~10:03 was an estimate.
Composition: `Apocalypse / WhenPlayersBecomeTheApocalypse` (`src/Root.tsx`). Delivered file: `out/apocalypse/when-players-become-the-apocalypse.mp4` (H.264 CRF 17 + AAC 320k; gitignored, not committed).

## Layout

| Path | What |
|---|---|
| `Apocalypse.tsx` | Maps the 29 timeline segments (H01–F02) to scenes; Vignette and FilmGrain; `audio` prop mounts `master.m4a` |
| `timeline.json` | Generated from the real narration clip lengths: segment starts, durations, line starts |
| `kit.tsx` | Shared tokens and primitives: palette, `useL`/`useW` (frame of a line or word), `Title`, `Tag`, `Photo`, `Print`, `Checkbox`, `Schematic`, `SourceCard`, ... |
| `uo.tsx`, `wow.tsx`, `eve.tsx` | Per-world drawing kits: isometric UO world and items; pet/status/city plan; sovereignty map, 75-Titan grid, TiDi clocks, depth planes |
| `scenes/` | `Hook`, `Ultima`, `Warcraft`, `Eve`, `Finale` (one component per segment) |
| `audio-src/` | `script_en.txt`, `script.json` (scenes, lines, pauses); `gen_vo.py` (Kokoro); `build_timeline.py`; `build_audio.py` (score, SFX, mix, master) |
| `gameplay.json`, `gameplay.tsx` | Gameplay edit list (segment, narration line, clip, source in-point) and the overlay that plays it over the scene |
| `SOURCES.md` | Sources S01–S13, media provenance, audio and credits text |
| `public/productions/apocalypse/` | `img/` (publisher images), `audio/` (stems as FLAC, `master.m4a`; WAVs are regenerated and gitignored) |

Animation is keyed to the voice: scenes read line/word frames from `timeline.json`, so a new read only needs `gen_vo.py`, `build_timeline.py` and `build_audio.py` rerun.

## Rebuild

```bash
# 1. narration (needs kokoro-onnx + model.onnx/voices.npz, see gen_vo.py header) -> per-line WAVs
python src/productions/apocalypse/audio-src/gen_vo.py <vo_dir>
# 2. timeline + narration_raw.wav
python src/productions/apocalypse/audio-src/build_timeline.py <vo_dir>
# 3. score, SFX, stems, master.wav / master.m4a (~2.5 min)
python src/productions/apocalypse/audio-src/build_audio.py public/productions/apocalypse/audio
# 4. review stills and the full render (chunked, resumable)
npx remotion bundle --out-dir=build
node scripts/apocalypse-stills.mjs out/apoc/check U05:L2+10 E05+60
scripts/apocalypse-render.sh
```

## Seven signature sequences

1. **Checkbox in the hook** (H01): an unlabelled box, one click, then a match cut into the UO tile.
2. **Wool → shirt → chest** (U05): the material track, timed to "clothing", "crafting" and "held"; then RESOURCE LOCKED.
3. **Correcting the famous version** (U03–U04): the Garriott card, then the Koster card and a timeline that places the removal in BETA, with two separate threads.
4. **Status surviving the dismiss** (W01): the pet goes into storage and the status icon stays on it; summoned in the city, it is still there.
5. **Healing and its possible consequence** (W04–W05): the heal, then a "possible" branch kept conditional.
6. **The exact grid of 75 Titans** (E05): 5 × 15 symbols, legend "1 symbol = 1 Titan destroyed", one impact only at the end.
7. **Back from the memorial to the checkbox** (F02): the grid collapses into the hook's box, with the same click, now labelled AUTO PAYMENT · OFF.

## Limits (read before publishing)

- **Gameplay (v2).** 15 supplied MP4s are cut in: WoW (Stanford How They Got Game, 2008) and EVE (official CCP gameplay video). Together they give **159 s of visible gameplay, about 2:39 of 11:17**, not the 4 minutes the correction brief aimed for. The 15 files hold about 245 s in total, and about 12 s of that is burned-in trailer captions in the EVE clips ("SHIPS", "SKILL TRAINING", "ACTIVITIES", "COMMUNITY"), which are cut around. Reaching 240 s would mean using almost every remaining frame and covering the mechanism graphics, the source cards and the 75 grid, or repeating clips as filler. I chose not to do either. **UO_01/02/03 were not delivered** (nor GAMEPLAY_MANIFEST.json): their five slots (29 s) are listed in `gameplay.json` as `pending`. Copy the files into `public/apocalypse_gameplay/`, remove the flags and re-render. Edit list, sources and checks: `gameplay.json`, `gameplay.tsx`, `python3 scripts/apocalypse-gameplay-report.py`. Footage is labelled for what it is (2008 / not the 2005 outbreak; official gameplay, not B-R5RB; First Aid quest, illustrative). No contagion effects were added to it. The clips are muted and the v1 voice and mix are unchanged.
- **The ZIP was not received.** Its 5 storyboard boards, 3 utility WAVs (ui_click, soft_lock, air_transition) and the CSV/JSON manifest were not available. The 8 publisher images were fetched again from their original official pages. Diagrams and SFX were rebuilt from scratch, so they are not the boards from the package.
- **Voice.** No approved Dreamcast WAV file was found. The narration is a fresh synthetic read with the same voice configuration as the Dreamcast test cut (Kokoro `am_michael`, 0.97). The pronunciation of Zul'Gurub, Titanomachy, ISK and the years was steered with respellings. **It has not been listened to by a person.**
- **Music.** This is not a licensed library track: it is an original NumPy synthesis, a modest pad-and-pluck score, and it may sound plain next to a composed score. A licensed track can replace `music.flac` in `build_audio.py`.
- **The mix was checked by measurement only**: ffmpeg ebur128 (−14.1 LUFS integrated, −1.8 dBTP on the AAC), per-scene stem RMS and level plots. Nobody has listened to the mix; I have no audio playback. A human pass on speech intelligibility at low volume, SFX levels and the H02 click rhythm is still needed.
- **Length** is 11:17 against the 10:03 estimate. Nothing was sped up; the read sets the length.
- **br_image_1/2/3** (CCP report images with no stated author) no longer appear on screen in v2: gameplay inserts cover the scenes that used them.
- **No publishing, no upload, no email.** Distribution is left to you.

## Shorts (vertical, 1080×1920)

Five separate compositions in Studio folder **Apocalypse-Shorts** (`ApocalypseShort-<id>-<slug>`); the long film is untouched.

| Id | Proposed title | Length | Gameplay |
|---|---|---|---|
| S1 | Ultima Online Ran Out of Sheep Because of Shirts | 50.5 s | 0 % (no UO footage delivered) |
| S2 | The Pet That Carried a Plague Out of a WoW Raid | 44.7 s | 53 %, 4 clips |
| S3 | Could Helping Make a WoW Outbreak Worse? | 47.5 s | 53 %, 4 clips |
| S4 | The Missed Payment That Started EVE's Biggest Battle | 54.0 s | 55 %, 7 clips |
| S5 | Why EVE Online Slowed Time to 10 Percent | 54.1 s | 55 %, 6 clips |

Files: `shorts/script.json` (English narration, titles, sources), `shorts/shots.json` (edit lists: clip, in point, framing, SFX, labels),
`shorts/timeline.json` (built from the real WAVs), `shorts/srt/*.srt`, `shorts/{kit,anim,Shorts}.tsx`.
Framing: EVE 16:9 is cropped to 9:16 following the action (`crop`, focus `fx`); WoW 2008 1024–1280 px footage is shown at 940 px height
with the sides trimmed (`zoom`), the 320×240 files stay in an archive window (`archive`), stills keep their aspect (`fit`) where cropping cut the content.
Every clip keeps its provenance label (2008 / NOT THE 2005 OUTBREAK; OFFICIAL GAMEPLAY · ILLUSTRATIVE · NOT B-R5RB).

```bash
python src/productions/apocalypse/audio-src/shorts_vo.py <vo_dir>             # per-sentence WAVs (same Kokoro voice)
python src/productions/apocalypse/audio-src/build_shorts_timeline.py <vo_dir>  # timeline, subtitle cues, SRT
python src/productions/apocalypse/audio-src/build_shorts_audio.py              # bed + SFX + master (-14 LUFS)
python3 scripts/apocalypse-shorts-report.py                                     # checks clip ranges, caption windows, share
npx remotion bundle --out-dir=build && node scripts/apocalypse-shorts-stills.mjs out/sst S4
scripts/apocalypse-shorts-render.sh                                             # out/apocalypse/shorts/<id>-<slug>.mp4
```

Shorts limits: **S1 has no gameplay** (UO_01/02/03 never delivered): it is built from mechanism animations, the Koster source card and the
official 2015 tailoring-menu image; swap clips into `shots.json` S1 once the files exist. The Shorts voice and mix have not been listened to
by a person (measured only: −14 LUFS integrated, about −2.6 dBTP). Subtitles are burned in (max two lines) and also delivered as SRT.
