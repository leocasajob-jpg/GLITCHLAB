# GLITCHLAB branding (reusable across every production)

| Composition | Length | Use |
|---|---|---|
| `GlitchlabIntro` | 3.0 s (180 f @ 60 fps) | **official intro** (sigla ufficiale): every long-form video, right after the 5–10 s hook. Never in Shorts |
| `GlitchlabIntroDraft` | 3.5 s (105 f @ 30 fps) | superseded animated draft, Lab only: do not use in productions |
| `GlitchlabOutro` | 18 s (540 f) | last 18 s of every video; YouTube end-screen zones built in |

Props: `GlitchlabOutro({sound, guides, cta, nextLabel, subLabel})`.
Primitives in `Brand.tsx`: `Wordmark`, `SignalField`, `PowerLine`, `Brackets`, `BRAND` tokens (from `../theme`).

**End screen zones** (`ENDSCREEN`): video 150,300 896×504 · subscribe circle centre 1470,552 Ø300. Render with `guides: true` to preview.

**Sound**: `public/glitchlab/branding/{intro,outro}.wav` (draft intro and outro), synthesised by `python scripts/branding/build_branding_audio.py`
(original, no samples). The two-note E5→B5 ping is the sonic logo.

## Official intro in long-form videos (mandatory)

Source: `public/glitchlab/branding/glitchlab-intro-official.mp4` (1920×1080, 60 fps, 180 frames, AAC 48 kHz stereo).
Play it unchanged: original length, audio at unity gain, aspect ratio and 60 fps. Never trim, retime, re-crop or re-grade it.

```tsx
import {LongForm, LONGFORM_VIDEO, longFormDuration} from '../../glitchlab';
// Root.tsx: <Composition id="MyDoc" component={MyDoc} {...LONGFORM_VIDEO} durationInFrames={longFormDuration(HOOK, BODY)} />
<LongForm hookFrames={HOOK} hook={<Hook />} music={{src: 'productions/my-doc/music.mp3', volume: 0.35}}>
  <Body />   {/* body frame 0 = first frame after the intro */}
</LongForm>
```

- Long-form compositions run at **60 fps** (`LONGFORM_VIDEO`); the hook is 5–10 s (300–600 frames), enforced.
- **Narration** goes inside `hook` or `children`, never at the top level: it stops when the intro starts and resumes
  on the first frame after it. Hook narration must finish before `hookFrames`.
- **Music** goes in the `music` prop: ducked to `INTRO_MUSIC_DUCK` (0.18, about −15 dB) under the intro, ramping down over the
  last 12 frames of the hook and back up over 18 frames after it. Other background beds can use `introDuck(frame, hookFrames)`.
- Hard cuts on both sides of the intro: no black frames, no pause. `longFormMarks(hook)` gives `introFrom` / `bodyFrom`.
- `assertIntroAllowed` throws in vertical (Shorts) or non-60 fps compositions. Shorts never get the intro.
- `LongFormDemo` (GLITCHLAB folder) is the reference render of this structure.
