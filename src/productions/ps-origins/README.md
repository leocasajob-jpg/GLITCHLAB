# PlayStation Origins: 30-second documentary opening

Final render: `renders/playstation-origins.mp4` (H.264 + AAC, -16 LUFS).

Composition `PlayStationOrigins` (folder *PlayStation-Origins*), 1920×1080, 30 fps, 900 frames, no voiceover.

```bash
npx remotion render PlayStationOrigins out/playstation-origins.mp4
python3 scripts/ps-origins-score.py public/productions/ps-origins/score.wav   # rebuild the score after re-timing
```

## Edit (frames, see `timing.ts`)
| Cut | Shot | Beats | In |
|---|---|---|---|
| 0 | 1 · Partnership, 1988 | anamorphic streak reveals the SNES-CD prototype → rack/push to the "PlayStation" badge | — |
| 120 | 2 · Betrayal, CES 1991 | disc tray push → frame fractures along a diagonal at 166, "Nintendo walked away" set inside the crack | `zoomBlur` |
| 225 | 3 · Kutaragi | portrait window opens, lower third → "Nov 1993 · Sony Computer Entertainment" | `lightLeak` (cool) |
| 345 | 4 · Silicon | tilted board flattens under raking light → CPU callout → GPU + RAM callouts | `whipPan` up |
| 465 | 5 · Controller | macro rack focus on face buttons → pull back, memory card crosses foreground | `whipPan` left |
| 570 | 6 · Launch, 3 Dec 1994 | low-key lid macro → impact reveal at 627: full console, outlined date behind it, ¥39,800 | `fade` |
| 720 | 7 · Title | streak reveals "PLAYSTATION" cut out of the mainboard, episode line, fade | `lightLeak` (white) |

A running chronometer (1988 → 1991 → 1993 → 1994) and the blue light line (streak → fracture → window edge → callouts → title flare) carry continuity across shots.

## Files
- `look.ts`: palette, fonts (Instrument Serif italic + GLITCHLAB Anton / Space Grotesk / JetBrains Mono), easings
- `components.tsx`: `Camera`/`Plane` 2.5D rig (parallax by depth, `camAt`/`project` for screen-space overlays), `Atmosphere`, `LightShaft`, `Dust`, `Photo` (alpha-masked specular sweep + reflection), `Kicker`, `Statement`, `SpecCallout`
- `shots.tsx`: the seven shots. `PlayStationOrigins.tsx`: TransitionSeries, chronometer, `Finish`, score.
- Library pieces used: `Finish`, `CameraShake`, `LowerThird`, `remocn.AnamorphicFlare`, `transitions.zoomBlur / lightLeak / whipPan / fade`.

Asset sources and licences are listed in `THIRD_PARTY_LICENSES.md`. Hardware cut-outs were made with a border flood-fill on the white studio backgrounds.
