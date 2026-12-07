# Nemesis: "I Killed the Hero by Accident"

An original animated comedy inspired by the Nemesis System in *Middle-earth: Shadow of Mordor*.
The cook, the soup, the boots and every line are GLITCHLAB inventions. The game is named only by the
narrator and in the discreet title card.

| Composition | Format | Length | Export |
|---|---|---|---|
| `NemesisYouTube` | 1920×1080, 30 fps | 2:05 (3750 f) | `out/nemesis/GLITCHLAB_Nemesis_YouTube.mp4` |
| `NemesisShort` | 1080×1920, 30 fps | 0:50 (1500 f) | `out/nemesis/GLITCHLAB_Nemesis_Short.mp4` |
| `NemesisSheet` | model sheet | 4 s | — |

```bash
scripts/agent/quiet.sh npx remotion render NemesisYouTube out/nemesis/GLITCHLAB_Nemesis_YouTube.mp4 --codec=h264 --audio-codec=aac
scripts/agent/quiet.sh npx remotion render NemesisShort out/nemesis/GLITCHLAB_Nemesis_Short.mp4 --codec=h264 --audio-codec=aac
# audio master after each render: -14 LUFS, true peak <= -1 dBFS, video copied untouched
scripts/nemesis/master.sh out/nemesis/GLITCHLAB_Nemesis_YouTube.mp4
scripts/nemesis/master.sh out/nemesis/GLITCHLAB_Nemesis_Short.mp4
```

**Description:** An original animated comedy inspired by the Nemesis System in Middle-earth: Shadow of Mordor.

## Layout
- `kit.ts`: palette sampled from the character sheet, keyframe tracks (`tr`, `st`), walk/run cycles, lip sync (`lip`).
- `puppets/`: `Orc` (cook, sergeant and grunts share one rig), `Ranger`, `parts` (limbs, hands, footwear, lid, ladle, bowl).
  Torso, head, each arm segment, hands and props are separate SVG groups; expressions are props (brow, lids, look, mouth open/width/smile/twist, sweat).
- `set/Courtyard.tsx`: the single set in world units (mess table, counter, cauldron, two steps, platform and edge, walkway, the drop).
- `scenes/`: one file per scene from the brief. Each exports `SxPicture({f, cam, cookPatch, extra})`, so the Short reuses the same staging through vertical cameras.
- `YouTube.tsx`: scene series + music cues. `Short.tsx`: cuts that remap frames from the scenes, subtitles, its own sound.

## Sound (all free and local, regenerate any time)
- Voices: Kokoro-82M (Apache-2.0) via `kokoro-onnx`. `KOKORO_DIR=<models> python scripts/nemesis/build_vo.py`
  writes `public/nemesis/vo/*.wav` and `data/vo.json` (durations + per-frame mouth data). Cook `am_puck` −3 st,
  ranger `bm_george` slow and quiet, sergeant `am_fenrir` −4.5 st, narrator `am_michael`.
- Effects and music: `python scripts/nemesis/build_sfx.py` (synthesised, no samples). Lid, ladle and helmet each have
  their own voice; one boot creak is reused every time the wearer puts weight on that boot.
- Music is out before the final line in both films.
