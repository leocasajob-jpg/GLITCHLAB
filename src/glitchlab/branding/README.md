# GLITCHLAB branding (reusable across every production)

| Composition | Length | Use |
|---|---|---|
| `GlitchlabIntro` | 3.5 s (105 f) | after a production's cold-open hook |
| `GlitchlabOutro` | 18 s (540 f) | last 18 s of every video; YouTube end-screen zones built in |

Props: `GlitchlabIntro({sound, tagline})`, `GlitchlabOutro({sound, guides, cta, nextLabel, subLabel})`.
Primitives in `Brand.tsx`: `Wordmark`, `SignalField`, `PowerLine`, `Brackets`, `BRAND` tokens (from `../theme`).

**End screen zones** (`ENDSCREEN`): video 150,300 896×504 · subscribe circle centre 1470,552 Ø300. Render with `guides: true` to preview.

**Sound**: `public/glitchlab/branding/{intro,outro}.wav`, synthesised by `python scripts/branding/build_branding_audio.py`
(original, no samples). The two-note E5→B5 ping is the sonic logo.

**Embed in a production**: `<Sequence durationInFrames={INTRO_FRAMES}><GlitchlabIntro /></Sequence>` (shift later narration by
`INTRO_FRAMES`), or render once and splice: `npx remotion render GlitchlabIntro out/glitchlab/glitchlab-intro.mp4`.

**Channel avatar**: `AvatarFlask` (pixel-liquid lab flask) is the official profile picture, exported as
`exports/glitchlab/avatar/glitchlab-avatar.png` (800×800). Re-export: `npx remotion still AvatarFlask exports/glitchlab/avatar/glitchlab-avatar.png`.
The other `Avatar*` stills are the discarded concepts, kept for reference.
