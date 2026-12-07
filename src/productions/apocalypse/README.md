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

- **No gameplay video.** Nothing in the manifest could be acquired from a permitted source in this environment: there are no game clients, and other creators' footage needs their permission. Missing: VID_UO_WORLD, VID_UO_ITEMS, VID_WOW_RAID, VID_WOW_CITY, VID_WOW_ARCHIVE (optional), VID_EVE_FLEET, VID_EVE_MEMORIAL. The motion in the film comes from official stills (slow camera moves and depth layers) and from labelled original schematics. Your own or authorised recordings can be dropped into the matching scenes later (search for `Photo`/`Wreck` in `scenes/`).
- **The ZIP was not received.** Its 5 storyboard boards, 3 utility WAVs (ui_click, soft_lock, air_transition) and the CSV/JSON manifest were not available. The 8 publisher images were fetched again from their original official pages. Diagrams and SFX were rebuilt from scratch, so they are not the boards from the package.
- **Voice.** No approved Dreamcast WAV file was found. The narration is a fresh synthetic read with the same voice configuration as the Dreamcast test cut (Kokoro `am_michael`, 0.97). The pronunciation of Zul'Gurub, Titanomachy, ISK and the years was steered with respellings. **It has not been listened to by a person.**
- **Music.** This is not a licensed library track: it is an original NumPy synthesis, a modest pad-and-pluck score, and it may sound plain next to a composed score. A licensed track can replace `music.flac` in `build_audio.py`.
- **The mix was checked by measurement only**: ffmpeg ebur128 (−14.1 LUFS integrated, −1.8 dBTP on the AAC), per-scene stem RMS and level plots. Nobody has listened to the mix; I have no audio playback. A human pass on speech intelligibility at low volume, SFX levels and the H02 click rhythm is still needed.
- **Length** is 11:17 against the 10:03 estimate. Nothing was sped up; the read sets the length.
- **br_image_1/2/3** come from CCP's 2014 report, but the article does not say who captured them. They are labelled "Image from CCP's B-R5RB report". Remove them if CCP's limited permission must be read narrowly.
- **No publishing, no upload, no email.** Distribution is left to you.
