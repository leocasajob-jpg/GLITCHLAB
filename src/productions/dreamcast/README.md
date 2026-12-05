# Why the Sega Dreamcast Was Ahead of Its Time

GLITCHLAB mini-documentary · 60 s · 1920×1080 · 30 fps · composition `DreamcastAheadOfItsTime` (folder **Dreamcast**).

```bash
npx remotion render DreamcastAheadOfItsTime out/dreamcast-ahead-of-its-time.mp4 --crf=18 --audio-codec=aac --audio-bitrate=320k
```

## Structure
| Time | Scene file | Beat | Look |
|---|---|---|---|
| 0:00–0:13.5 | `scenes/Hook.tsx` | CRT power-on → "1999" → network bloom from the console → whip to a 1999/2002/2006 timeline → title | light sweep masked to the console, dot globe + packet lines, dolly along timeline, RGB glitch title, spiral motif, anamorphic streak |
| 0:13.5–0:23 | `scenes/Online.tsx` | modem in every box → chat / race / fight → Phantasy Star Online | blueprint + 3D orbit, callouts, oscilloscope, skewed masked triptych, rotating globe with arcs |
| 0:23–0:31.6 | `scenes/Vmu.tsx` | VMU → pocket console → second screen | push into the VMU slot with reticle, iris mask into a light "product sheet", live 48×32 LCD mini-game, TV vs pad split, 1998→2012 rail |
| 0:31.6–0:40.2 | `scenes/Power.tsx` | specs → Shenmue → Jet Set Radio | X-ray scan reveal + tilt down the motherboard, Three.js city flythrough, comic-book cel-shading explainer |
| 0:40.2–0:50.4 | `scenes/Fall.tsx` | PS2 hype / piracy / losses → March 2001 → 9.13M | Remocn BossBar, desaturated backdrop, inverted teardown photo, counter, CRT collapse |
| 0:50.4–1:00 | `scenes/Outro.tsx` | legacy → "It saw the future first." → end card | color returns + orbit, 3D cards, kinetic title, GLITCHLAB glitch logo + credits |

Transitions: glitchCut, whipPan, zoomBlur, fade, lightLeak (`Dreamcast.tsx`). Note: a Remocn shader transition (pixelSort) placed right after the Three.js scene premounted its canvas over the city shot, so that cut is a fade.

Cue frames: `timing.ts` (chapter bounds) and the `L(abs)` helpers in each scene; narration placement lives in `audio-src/build_audio.py` (`CUES`, seconds).

## Audio (all free / owned)
- Narration: generated locally with **Kokoro-82M** (Apache-2.0) via `kokoro-onnx`, voice `bm_george`, speed 1.1. Script: `audio-src/lines.json`, generator: `audio-src/gen.py`.
- Music and SFX: synthesized from scratch with NumPy in `audio-src/build_audio.py` (no samples). Stems in `public/productions/dreamcast/audio/` (`narration.flac`, `music.flac`, `sfx.flac`); `master.wav` is the mix (ffmpeg: compressor + loudnorm to −15 LUFS, −1.5 dBTP).

Rebuild:
```bash
python audio-src/build_audio.py <dir-with-kokoro-wavs> public/productions/dreamcast/audio
ffmpeg -i narration.flac -i music.flac -i sfx.flac -filter_complex "[0]volume=1[a];[1]volume=0.6[b];[2]volume=0.65[c];[a][b][c]amix=3:normalize=0,acompressor=threshold=-14dB:ratio=3:attack=5:release=120,loudnorm=I=-15:TP=-1.5:LRA=8" master.wav
```

## Images
All hardware photos by **Evan-Amos**, Wikimedia Commons, released into the **public domain**:
| File | Source |
|---|---|
| console.png | File:Sega-Dreamcast-Console-FL.png |
| controller.png | File:Sega-Dreamcast-Controller-wVMU-FL.png |
| vmu.jpg | File:Sega-Dreamcast-VMU-Blue.jpg |
| modem.png | File:Sega-Dreamcast-Modem-Dialup-FL.png |
| keyboard.png | File:Sega-Dreamcast-Keyboard.png |
| motherboard.jpg | File:Sega-Dreamcast-Motherboard-Top.jpg |
| deconstructed.jpg | File:Sega-Dreamcast-Deconstructed-01.jpg |

No game screenshots or logos are used: games are represented by original graphics (globe, city, cel-shading demo, LCD mini-game). The spiral is an original motif, not the Dreamcast logo.

## Facts used
NA launch 09.09.99 · modem bundled (56K NA, 33.6K JP/EU) · Phantasy Star Online (Sonic Team, Dec 2000) · VMU: 48×32 LCD, 128 KB · Hitachi SH-4 200 MHz, NEC PowerVR2, 16 MB main + 8 MB video RAM, GD-ROM ~1 GB · NAOMI arcade board shares the architecture · Shenmue (1999): day/night, weather, NPC routines · Jet Set Radio (2000): cel-shading · Xbox Live 2002, PSN 2006, Wii U GamePad 2012 · production ended March 2001 · ~9.13M units sold.
