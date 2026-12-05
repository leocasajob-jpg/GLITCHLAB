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
