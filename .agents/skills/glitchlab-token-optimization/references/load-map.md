# Progressive skill loading map

Load the skill's `SKILL.md` (via the Skill tool), then **only** the file for the task.
Sizes are on-disk; ~4 bytes per token. All Remotion skill files total ~900 KB (~715 KB of Markdown): never load a whole directory.

| Task | Load | Size |
|---|---|---|
| Any Remotion code (once per session) | `remotion-best-practices` SKILL.md (router) | 5 KB |
| Writing/restructuring scene markup | `remotion-markup` SKILL.md | 13 KB |
| Registering compositions / folders | remotion-markup/compositions.md | 5 KB |
| Multi-scene documentary structure | remotion-markup/multi-scene-video.md, then remotion-markup/sequencing.md | 1 KB + 1 KB |
| Scene transitions | remotion-markup/transitions.md (GLITCHLAB ones: components.md) | 9 KB |
| interpolate / easing / springs | remotion-markup/timing.md | 3 KB |
| Sequence/Series timing props | remotion-markup/timing-props.md | 3 KB |
| Effects, filters | remotion-markup/effects.md (GLITCHLAB ones: components.md) | 11 KB |
| Grading | remotion-markup/color-correction.md | 7 KB |
| Motion blur / trails | remotion-markup/motion-blur.md | 4 KB |
| Three.js / R3F | remotion-markup/3d.md (GLITCHLAB ThreeStage: components.md) | 2 KB |
| Footage: trim, speed, loop | remotion-markup/embedding-videos.md; editing: remotion-markup/video-editing.md | 4 KB / 6 KB |
| Stills / Ken Burns | remotion-markup/images.md | 2 KB |
| Music, VO volume/trim | remotion-markup/audio.md | 5 KB |
| Beat / spectrum visuals | remotion-markup/audio-visualization.md | 5 KB |
| Sound effects | remotion-markup/sfx.md | 2 KB |
| Fonts | already self-hosted: theme.ts + `npm run fonts:sync`; else remotion-markup/google-fonts.md | 2 KB |
| Fitting / measuring text | remotion-markup/measuring-text.md | 3 KB |
| Highlights, underlines, boxes | remotion-markup/text-highlights.md | 2 KB |
| Light leaks | remotion-markup/light-leaks.md | 3 KB |
| Data-driven duration/props | remotion-markup/calculate-metadata.md; Zod props: remotion-markup/parameters.md | 3 KB / 2 KB |
| FFmpeg prep, silence trimming | remotion-markup/ffmpeg.md; remotion-markup/silence-detection.md | 1 KB / 3 KB |
| Captions / subtitles | `remotion-captions` SKILL.md, then one ref | 1 KB |
| Maps | `remotion-maps` SKILL.md, then one ref | 1 KB |
| Rendering (only when asked) | `remotion-render` SKILL.md; run via quiet.sh | 3 KB |
| Studio editability | `remotion-interactivity` SKILL.md (large: load only when restructuring) | 14 KB |
| Upgrades | `remotion-upgrade` SKILL.md | 2 KB |
| API detail not covered above | `remotion-docs` (search one page) | 1 KB |

Within a session, a reference already loaded stays in context: do not load it again.
