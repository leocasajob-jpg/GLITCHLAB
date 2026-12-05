# PRODUCTION STATUS · The Darkest Secrets of The Binding of Isaac

Branch: `claude/isaac-documentary-production-4vpqpp` · Composition: `IsaacDarkestSecrets` (folder **Isaac**) · 18,911 frames · 10:30 · 1920×1080 · 30 fps.

## Done
- [x] Research + fact sheet with certainty levels: `RESEARCH.md`
- [x] Script (1,378 words): `audio-src/script.json` → `SCRIPT.md`
- [x] Narration: Kokoro-82M (Apache-2.0), voice `am_michael`, speed 0.97, per sentence (`audio-src/gen_vo.py`)
- [x] Timing: `audio-src/build_timeline.py` → `timeline.json` (frame-accurate; every scene keys its animation to narration line starts)
- [x] Score + SFX + mix (all synthesized): `audio-src/build_audio.py` → `public/productions/isaac/audio/{narration,music,sfx}.flac`, `master.m4a` (Studio), `master.wav` (local only, gitignored; −14 LUFS, −1.4 dBTP)
- [x] All 52 scenes: `scenes/Open|Lost|Keeper|Floor|Voice|Ending.tsx`; kit `kit.tsx`; 3D `three.tsx`; assembly `Isaac.tsx`
- [x] Visual QA via stills (`scripts/isaac-stills.mjs`) of every chapter
- [x] Thumbnail (`IsaacThumbnail` composition → `publish/thumbnail-1280x720.png`)
- [x] Publishing package: `publish/PUBLISHING.md`
- [x] Full render: `out/isaac/the-darkest-secrets-of-the-binding-of-isaac.mp4` (630.37 s, 18,911 frames, H.264 CRF 17 + AAC 320k 48 kHz, −14.5 LUFS, 288 MB; 11 chunks, ~42 min in the cloud). Delivered to the user as a file attachment on 2026-12-05 (out/ is gitignored).

## Render / resume
```bash
npm ci                                   # only if node_modules is missing
npx remotion bundle --out-dir=build
scripts/isaac-render.sh                  # renders 1800-frame silent chunks to out/isaac/chunks (skips finished ones),
                                         # concatenates, muxes master.wav as AAC 320k
```
`master.wav` is gitignored; to rebuild it in a fresh session:
```bash
# narration_raw.wav needs the per-line Kokoro wavs (regenerate with gen_vo.py; see README in audio-src docstrings), or
# decode the committed stem:  ffmpeg -i public/productions/isaac/audio/narration.flac ... (already processed)
python src/productions/isaac/audio-src/build_audio.py public/productions/isaac/audio   # needs narration_raw.wav
# quickest: ffmpeg -i public/productions/isaac/audio/master.m4a public/productions/isaac/audio/master.wav (lossy fallback)
```

## Asset sources & permissions
- Imagery: 100% original (code-drawn SVG/CSS, Three.js reconstructions). No game footage, sprites, screenshots, logos or soundtrack. Reconstructions carry an on-screen "ILLUSTRATIVE RECONSTRUCTION" label.
- Quotes: short verbatim quotes of public statements by Edmund McMillen (attributed on screen); Genesis 22:2 from the King James Version (public domain).
- Voice: Kokoro-82M weights (Apache-2.0) via npm `kokoro-q8-shards` + `kokoro-js` voices, run locally with `kokoro-onnx` (MIT).
- Fonts: Instrument Serif, JetBrains Mono, Space Grotesk, Anton (SIL OFL), self-hosted.
- Music/SFX: synthesized with NumPy/SciPy in `build_audio.py`.

## Next step
Production complete. Optional follow-ups: vertical Shorts re-cuts (see `publish/PUBLISHING.md`), a human listen-through of the synthesized narration/mix, and YouTube upload by the channel owner (nothing is published automatically).

---

## V2 · second-pass edit (separate cut; V1 untouched)

Composition `IsaacDarkestSecretsV2` (`src/productions/isaac/v2/`). Same narration, timeline and duration (18,911 frames, 10:30).
V1 files (`Isaac.tsx`, `scenes/`, `three.tsx`, `master.*`) are not modified; V2 reuses every V1 scene it does not replace.

**Replaced scenes (weakest in the V1 review contact sheets)**
- h1–h7 chapter cards: seven identical red title cards → a trapdoor dive per chapter, each a different floor palette (basement, cellar, caves, home, depths, womb, dark).
- c0c, c1b: 2D ghost glyph / heart → 3D cloth-sheet ghost in a lit basement room; "one hit" collapses the sheet; rumours scratched into the floor.
- c3a, c3d: flat room grid → dollhouse floor maps with stacked floors beneath; Red Key, red rooms spilling off the grid, Ultra Secret Room.
- c4c, c4d: glyph figures → backlit closet (silhouette only), corridor of 17 closet doors lighting in sync with the 17 clicks; Tainted Lost / Keeper doors (ghost, coin spill).
- c1f, c2c, c5c, c5e, c6e: text on gradient → slides thrown by a projector on a 3D basement/wallpapered wall (dust in the beam, gate weave, bulb flicker); c1f ends on the trapdoor slamming shut, c5e burns the slide and leaves a wall crack, c6e's bulb dies.
- c7e: concentric squares → continuous fall through five stacked floors.
- Transitions: scenes after a chapter card "land" (settle from scale + blur).

**3D world kit** `v2/world.tsx`: procedural canvas textures (stone, brick, wood, wallpaper), 13×7 room with arched doorways and trapdoor shaft, ghost, coins, silhouette, corridor, floor map. All original; nothing taken from the game.

**Audio** `audio-src/build_audio_v2.py`: re-executes the unchanged V1 audio script in a scratch dir (bit-identical V1 master verified), adds a V2 sound layer (trapdoor creaks/falls, cloth, chalk, projector hum/clicks, coin spill, red-room hits) and remixes to `master_v2.wav` / `master_v2.m4a` (−14.4 LUFS).
`python build_audio_v2.py ../../../../public/productions/isaac/audio <scratch>`

**Gameplay slot** `v2/footage.json` (empty): authorised gameplay could not be sourced here (no capture of the game is available in this environment and no reuse licence was established). Map a segment id to a clip you have the right to use (e.g. your own capture) and V2 shows it, labelled GAMEPLAY with its source, instead of the reconstruction. Record the licence in the entry.

**Render (resumable)**
`COMP=IsaacDarkestSecretsV2 OUTDIR=out/isaac-v2 MASTER=public/productions/isaac/audio/master_v2.wav NAME=the-darkest-secrets-of-the-binding-of-isaac-v2 bash scripts/isaac-render.sh`
Review stills: `COMP=IsaacDarkestSecretsV2 node scripts/isaac-stills.mjs <dir> c3d+450 …` (after `npx remotion bundle --out-dir=build`).

**V2 render complete** (2026-12-05): `out/isaac-v2/the-darkest-secrets-of-the-binding-of-isaac-v2.mp4`, 630.37 s, 18,911 frames, H.264 1920×1080 30 fps + AAC 320k 48 kHz, 435 MB (gitignored; re-render with the command above).

---

## Final cut (V3) · publication-ready

`out/isaac-v3/the-darkest-secrets-of-the-binding-of-isaac-final.mp4`: 10:51.87, 19,556 frames, H.264 1080p30 + AAC 320k, −14.5 LUFS, 313 MB.
Built by `scripts/isaac-v3-assemble.sh` from the V2 render (no re-render): per-segment gamma lift for dark scenes (`v3/grade.json`, measured luma),
GLITCHLAB intro inserted after the cold open (before the title crossfade, V2 frame 1081; audio faded 0.45 s into it), GLITCHLAB outro appended as end screen.
Publishing: `publish/PUBLISHING_FINAL.md` (title, description, chapters for this cut, tags, end-screen placement). Thumbnail unchanged.
Gameplay: none authorised; exact missing shots in `GAMEPLAY_SHOTLIST.md`; integration path via `v2/footage.json` (full / inset).
Branding (reusable, also on main): `src/glitchlab/branding/`, renders in `exports/glitchlab/`.
Licences: all imagery original (3D/procedural), music/SFX synthesised, narration Kokoro-82M (Apache-2.0), fonts via @remotion/google-fonts (OFL). No third-party media.

## Shorts (6 × vertical)
- Compositions `IsaacShort-<lost|keeper|redkey|tainted|dogma|beast>` in `shorts/` (config.ts = clip list + framing).
- Source: copy the V3 final to `public/productions/isaac/shorts-src/final.mp4` (gitignored), then `npx remotion bundle --out-dir=build`.
- Render (resumable): `for id in lost keeper redkey tainted dogma beast; do [ -s out/isaac-shorts/isaac-short-$id.mp4 ] || scripts/agent/quiet.sh npx remotion render build IsaacShort-$id out/isaac-shorts/isaac-short-$id.mp4 --crf=18 --concurrency=4; done`
- QC: all six are 1080×1920 at 30 fps with AAC audio. Durations: 45.0 / 52.0 / 35.5 / 40.4 / 48.5 / 47.4 s. Loudness: −13.6 to −14.4 LUFS.
- Publishing kit: `publish/SHORTS.md`. Not published.
