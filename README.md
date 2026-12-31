# GLITCHLAB: Remotion production workspace

A Remotion 4 workspace for gaming documentaries. It has a brand theme, a component library, vendored open-source motion components, Three.js, audio sync and a verified headless MP4 render.

## Quick start
```bash
npm ci
npm run dev            # Remotion Studio (Lab folder = component previews)
npm run render:check   # renders out/render-check.mp4 (3D + shaders + transitions + audio)
npx remotion render <CompositionId> out/<name>.mp4
```

## Layout
```
src/
  glitchlab/            GLITCHLAB library: import from './glitchlab'
    theme.ts            colours, fonts (Anton / Space Grotesk / JetBrains Mono), easings, safe areas
    effects/            Finish (grade+grain+vignette+letterbox), FilmGrain, Scanlines, Vignette,
                        Letterbox, ChromaticAberration, CameraShake
    motion/             KenBurns (stills), MaskReveal (wipe / iris / diagonal / bars)
    typography/         ChapterCard, LowerThird, DataCallout
    audio/              useAudioSpectrum, useBassLevel, beatPulse, bpmToFrames, cuesToFrames, AudioBars
    three/              ThreeStage (cinematic R3F canvas), RetroGrid, HeroObject
    transitions/        `transitions.*`: official fade/wipe/slide/flip/clockWipe + Remocn glitchCut,
                        whipPan, zoomBlur, lensZoom, lightLeak, irisWipe, pixelSort, grainDissolve,
                        ditherDissolve, displacement
    explainer/          explanatory scenes: canvas perspective painter, orbit camera, titles, tags, callouts
    remocn.ts           `remocn.*`: curated vendored components (CrtScreen, VhsFilter, SustainedGlitch,
                        RGBGlitchText, BossBar, ComboCounter, AchievementPop, VersusSplit, CrosshairLock,
                        XRayScan, DollyZoom, ParallaxDepth, AnamorphicFlare, QuoteHero, YearInReview, ...)
  vendor/remocn/        MIT source from github.com/Remocn/remocn (owned copy, edit freely)
  fonts/google/         generated self-hosted font loaders (npm run fonts:sync)
  lab/                  library preview compositions + RenderCheck (not productions)
  productions/<slug>/   put each documentary here, in its own <Folder>
public/fonts/google/    self-hosted woff2 files
.agents/skills/         official Remotion agent skills (also at .claude/skills)
.agents/skills/yt-*     YouTube skills (script, titles, thumbnails, Shorts, SEO...), MIT, by pedrambuilds
.agents/skills/glitchlab-channel/ our own: runs the channel from its private archive (no channel data here)
.agents/skills/glitchlab-studio/ our own: how the gl-* agents produce a video, step by step
.claude/agents/gl-*.md  the eight production agents
scripts/production/     timeline + SRT from the voice, sound effects, delivery checks, publish check
.agents/skills/yt-windsor/ our own: Windsor.ai as the data source for the yt-* skills
```

## Usage sketch
```tsx
import {TransitionSeries} from '@remotion/transitions';
import {Finish, ChapterCard, LowerThird, transitions as T, remocn} from '../glitchlab';

<Finish grain={0.1} letterbox={2.39}>
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={90}><ChapterCard index={1} title="The Lost Build" /></TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={T.glitchCut()} timing={T.linearTiming({durationInFrames: 14})} />
    <TransitionSeries.Sequence durationInFrames={150}><remocn.VhsFilter><Footage /></remocn.VhsFilter></TransitionSeries.Sequence>
  </TransitionSeries>
</Finish>
```

## Rendering notes (cloud / headless)
- `remotion.config.ts` uses the pre-installed Chromium headless shell at `/opt/pw-browsers/...` when present, because the cloud proxy blocks Remotion's Chrome download. Set `REMOTION_BROWSER_EXECUTABLE` to override this. On a normal machine nothing is needed.
- `--gl=angle` is the default, so Three.js and WebGL shaders render without a GPU.
- Fonts are self-hosted, so renders never call Google. After importing a new `@remotion/google-fonts/<Font>`, run `npm run fonts:sync`. In the cloud, prefix it with `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Remocn shader **transitions** (glitchCut, pixelSort, ...) use Chrome's HTML-in-canvas in headless renders. Shader **filters** (CrtScreen, VhsFilter, ...) default to their CSS fallback because the experimental path drops frames in headless Chrome 158. Opt in with `REMOTION_GL_FILTERS=1` in `.env`.
- Some Remocn pieces are light-theme designs (for example `RGBGlitchText` paints a `#fafafa` plate). Re-theme a copy for dark scenes.
- Measured speed in the cloud: a 202-frame 1080p30 RenderCheck takes about 80 s at concurrency 2 (4 vCPU).

## Agent token optimization
Claude Code sessions load `.claude/settings.json`: a SessionStart hook builds a pinned, audited [RTK](https://github.com/rtk-ai/rtk) (Apache-2.0 edition) and a Bash hook compresses command output through it. Renders and FFmpeg go through `scripts/agent/quiet.sh` (full log in `out/logs/`, short summary in the transcript). See `.claude/skills/glitchlab-token-optimization/` for the rules, the generated component index, measurements and the tool evaluation. `npm run agent:report` shows measured savings; `GLITCHLAB_RTK=0` turns the hook off.

## License
Remotion is free for individuals and companies of up to 3 people. See `THIRD_PARTY_LICENSES.md` for all third-party code and assets.
