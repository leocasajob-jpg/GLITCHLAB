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

## Official identity (approved 2026-12-13)

The official logo is **`FinalMark variant="bold"`** (`LogoFinal.tsx`): glitch flask, cyan GL monogram in the magenta liquid.
`Official.tsx` builds everything around it: `OFFICIAL` tokens, GL Block Bold wordmark, `Lockup` (horizontal/stacked), `MonoMark`,
the kit stills (`Kit*` in the `GLITCHLAB/BrandKit` folder) and `LogoSting` (60 f, audio `public/glitchlab/brand/sting.wav`).
Deliverables live in `GLITCHLAB_BRAND_KIT/` (see its README); rebuild with `bash scripts/brand/build_kit.sh`.
`Logo.tsx`, `LogoGL.tsx`, `Avatar.tsx` and the `Logo*`/`Avatar*` stills are the exploration rounds, kept for reference only.
