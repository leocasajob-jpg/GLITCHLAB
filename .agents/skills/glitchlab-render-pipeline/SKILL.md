---
name: glitchlab-render-pipeline
description: How to render GLITCHLAB documentaries fast without lowering the master's quality, and how to level their audio. Load before planning or running any long render (preview or master), when a render looks slow, when a production has three.js / WebGL scenes, or when mixing narration, score and game footage. Covers measuring render cost per scene, the 3D render cache (Prerendered + prerender.mjs), concurrency and GL settings for the cloud container, 720p QA previews, 4K chunked masters, and loudness levelling of voice-over and gameplay clips.
---

# GLITCHLAB render pipeline

Measured on the Tekken 3 production (9:20, 33.6k frames at 60 fps, 1920x1080 layout, 4 CPU cores, no GPU).
Quality rule: optimise **how often** something is computed, never the master's look or resolution.

## 1. Measure before optimising

```bash
# windows.json: [{"label": "3d arcade", "from": 300, "to": 419}, ...]  (pick ~40-120 frames mid-shot per scene type)
node scripts/agent/profile-render.mjs <CompositionId> windows.json --concurrency=4
```
Bundles once, renders each window through the CLI and prints ms/frame (each window includes ~6 s CLI start-up,
so use >= 120 frames for a precise figure). Reference numbers (1080p, concurrency 4):

| Layer | ms/frame |
|---|---|
| Full-screen gameplay / 2D cards (video + DOM) | ~50 |
| three.js scene, light (few lights) | 250-400 |
| three.js scene, heavy (18 point lights x MeshStandardMaterial) | ~550 |

There is **no GPU** in the cloud container: `--gl=angle` and `--gl=swangle` both end in SwiftShader (CPU) and cost
the same. WebGL is the bottleneck: a film with 17% 3D spent most of its render time there, and a full-length 1080p
pass was estimated at ~6 h because every preview and every master recomputed the same 3D frames.

## 2. 3D render cache: compute each 3D shot once

Pattern (library code is reusable as is):
- `src/glitchlab/render/Prerendered.tsx`: `<Prerendered dir file>{live}</Prerendered>` plays the cached clip
  `public/<dir>/<file>` when it exists, else renders `live`. Cached clips are silent; keep shot sound outside.
- `scripts/agent/prerender.mjs <jobs.json> [--prune] [--dry]`: renders only missing files through one bundle.
- Production side (see `scripts/tekken3/prerender.py`, `src/productions/tekken3-ps1/ShotRender.tsx`):
  1. A composition that renders **one shot** of the edit by props (`{beat, idx}`), duration from `calculateMetadata`,
     drawn exactly like the doc but **without** the shared finishing pass (grain/vignette stay live on top).
  2. A script that lists the cacheable shots, names each file `<beat>-<idx>-<sig>.mp4` where `<sig>` hashes the shot
     params + the scene source files + the embedded clip spec, writes a manifest the doc imports, and runs prerender.mjs.
     Any edit to a shot or its code misses the cache and falls back to live rendering until rebuilt: never stale.
  3. The doc looks up the manifest entry, checks the param signature, and wraps the shot in `Prerendered`.
     Sound that lived inside the 3D scene (e.g. gameplay on a CRT) is re-added with an `<Audio>` at the same volume.
- Always run the prerender step at the start of preview and master scripts (it is a no-op when up to date).
- Quality: the three.js canvas uses `dpr={1}`, so in a `--scale=2` 4K master it was already drawn at 1920x1080 and
  upscaled. The cached 1080p clip (h264 crf 10) gives the same picture. If a scene ever needs native 4K, cache it at
  4K (`--scale=2`) instead of dropping the cache.
- Cache render settings: `--concurrency=2` for WebGL (faster than 4 or 1 on 4 cores: SwiftShader is multithreaded),
  `--crf=10 --pixel-format=yuv420p`. Each three.js shot costs once ~0.5 s/frame.

Other per-frame waste to look for: canvas textures rebuilt on every frame (wrap in `useMemo`), static images
decoded at full camera resolution when shown small (resize to <= 2x display size), and decorative lights in
three.js scenes (each point light multiplies fragment cost in software GL; fake distant ones with emissive glow sprites).

## 3. Previews and masters

- Result on Tekken 3: 3D cache 22 min (once), full 720p preview with audio 26 min, audio-only mix
  (`--codec=wav`) 7 min, versus ~6 h estimated for one uncached 1080p pass.
- QA preview: full film at 1280x720 with the final mix, one render, `--scale=0.6666666666666666 --concurrency=4
  --crf=23` (`scripts/tekken3/preview.sh`). Use 2/3 written out: `--scale=0.6667` gives a non-integer width and fails.
  Review it with contact sheets (`ffmpeg ... fps=1/2,tile=`), `blackdetect`, and `ebur128` on the audio.
- 4K master: silent video in 4 chunks sized from the timeline (`scripts/tekken3/render_parts.sh`), the `.done` marker
  stores the frame range so a changed edit re-renders; audio rendered once with `--codec=wav`, then concat + two-pass
  loudnorm + mux (`scripts/tekken3/master.sh`). Keep each background job under 2 h (the harness limit).
- Do not run lint, stills or ffmpeg analysis in parallel with a timed render: on 4 cores they skew the estimate a lot.

## 4. Audio levelling (measured problems, reusable fixes)

- TTS lines peak-normalised one by one varied by 6 LU. Fix: `python3 -I scripts/agent/loudness-match.py <vo dir>
  --target -20 --tp -2` (gain + latency-compensated limiter, exact length kept). Narration then sits at -20 LUFS.
- Gameplay from different captures varied by 18 LU (arcade ~-29, PS1 ~-14 LUFS). Level each clip's audio to -20 LUFS
  when cutting it (`extract_clips.py`, video stream copied with `--audio-only`).
- Mix targets that kept a TTS voice clear: score ~10 dB under the voice while it speaks, ~13 dB when game sound shares
  the bed; game sound -13 dB (gain 0.22) under the voice, near voice level (0.9) in the narration gaps.
- Measure the balance instead of guessing: `/opt/tts/venv/bin/python -I scripts/agent/vo-bed-ratio.py <mix.wav>
  <narration stem.wav> <timeline.json>` prints voice-over-bed dB per line (aim: median >= 12, none under ~8).
  It found two real faults: game sound kept at full level when narration started inside a "game breath" shot (duck
  those with a volume callback on the narration spans), and chapter-start hits landing on the first words
  (pull SFX that overlap narration down ~5 dB).
- FFmpeg gotchas: always pass `-nostdin` in scripts (background ffmpeg otherwise blocks reading the terminal);
  FFmpeg 6.1 `loudnorm` in its apply pass can stall when linear gain is impossible, so use it to measure only.
