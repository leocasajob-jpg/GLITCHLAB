# Why the Sega Dreamcast Was Ahead of Its Time

GLITCHLAB mini-documentary · 1920×1080 · 30 fps · 1800 frames (60 s).
Composition: `DreamcastAheadOfItsTime` (Studio folder "Dreamcast").

```bash
npx remotion render DreamcastAheadOfItsTime out/why-the-sega-dreamcast-was-ahead-of-its-time.mp4 --crf=18
```

## Structure
| # | Frames | Scene | Technique |
|---|--------|-------|-----------|
| 00 | 0–210 | Cold open: "shipped the future in a small white box" | light sweep masked to the console alpha, outlined year counter 1999→2001, slice glitch + desaturation |
| 01 | 210–300 | Title | Three.js retro grid, anamorphic flare, mask-up type with RGB split |
| 02 | 300–465 | 9.9.99 launch + modem | split-flap date, perspective modem entrance, self-drawing phone line with data packets, callout |
| 03 | 465–675 | Hardware | motherboard on a 3D plane, scanner revealing an x-ray/blueprint pass, spec cards |
| 04 | 675–825 | VMU | push-in on the controller, rack focus, VMU rises with an original pixel mascot on its LCD |
| 05 | 825–990 | Phantasy Star Online | Three.js dot globe, animated region links, Word Select chat bubbles |
| 06 | 990–1155 | Shenmue | procedural parallax town, day→night, rain, NPC walkers, spinning clock |
| 07 | 1155–1380 | The fall | stamps with impact shake, draining momentum bar, 2001 / 9.13M, CRT power-off |
| 08 | 1380–1590 | Legacy | masked triptych, 1999→2009 timeline |
| 09 | 1590–1800 | Outro + GLITCHLAB end card | reflection floor, sway, glitch to end card with credits |

Timing lives in `Dreamcast.tsx` (`CUTS`, `TRANS`, `VO`). Each scene is a component in `ScenesA.tsx` / `ScenesB.tsx`; shared pieces are in `kit.tsx`.

## Sources and rights
- **Photos** (`public/dreamcast/img`): Evan-Amos, Wikimedia Commons, released into the **public domain**:
  `Sega-Dreamcast-Console-FL.png`, `Sega-Dreamcast-Controller-wVMU-FL.png`, `Sega-Dreamcast-VMU.png`,
  `Sega-Dreamcast-Modem-Dialup-FL.png`, `Sega-Dreamcast-Motherboard-Top.jpg`, `Sega-Dreamcast-Deconstructed-01.jpg` (1920 px renditions).
- **Narration** (`public/dreamcast/audio/vo*.mp3`): synthesised locally with Kokoro-82M (Apache-2.0), voice `am_michael`, speed 1.05.
  Weights from the npm package `kokoro-q8-shards` (byte-identical to onnx-community/Kokoro-82M-v1.0-ONNX), voices from `kokoro-js`, run with `kokoro-onnx`.
- **Music and SFX** (`music.mp3`, `sfx.mp3`): original, synthesised from scratch by `scripts/dreamcast/gen_audio.py` (no samples).
- No game footage or screenshots are used. The globe, town, VMU mascot and all graphics are original.
- Dreamcast, Shenmue and Phantasy Star Online are trademarks of SEGA; this video is not affiliated with or endorsed by SEGA.

## Script
1. In 1999, Sega shipped the future in a small white box. Within two years, it was gone.
2. On nine, nine, ninety-nine, it launched in North America, with a modem built right in.
3. A two hundred megahertz Hitachi SH-4 and PowerVR graphics brought arcade-grade 3D home.
4. Even the memory card had a screen: a second display, and a tiny handheld.
5. Phantasy Star Online let console players around the world adventure together.
6. Shenmue built a living town, with weather, routines, and a clock that never stopped.
7. But PlayStation 2 hype, piracy, and mounting losses caught up. By 2001, production ended.
8. Online play. Second screens. Living worlds. The industry spent a decade catching up.
9. The Dreamcast wasn't wrong. It was early.

## Regenerating audio
```bash
python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile scipy
.venv/bin/python scripts/dreamcast/gen_audio.py public/dreamcast/audio   # writes music.wav / sfx.wav (convert to mp3)
# narration: gen_vo.py <dir with model.onnx + kokoro-js/package/voices> am_michael <out> scripts/dreamcast/narration.txt 1.05
```
