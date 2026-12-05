# Third-party code and assets

| What | Where | License | Source |
|---|---|---|---|
| Remotion + @remotion/* packages | node_modules (npm) | Remotion License: free for individuals and companies of up to 3 people; larger companies need a company license (remotion.dev/license) | remotion-dev/remotion |
| Remotion agent skills | `.agents/skills/` (`.claude/skills` symlink) | Remotion (official), pinned in `skills-lock.json` | github.com/remotion-dev/skills |
| Remocn components (41 items + libs) | `src/vendor/remocn/` | MIT, © 2026 Remocn (`src/vendor/remocn/LICENSE`) | github.com/Remocn/remocn |
| @paper-design/shaders-react | npm (used by Remocn shader backgrounds) | Apache-2.0 | npm |
| three, @react-three/fiber, @react-three/drei | npm | MIT | npm |
| Google Fonts (17 families) | `public/fonts/google/` | SIL Open Font License 1.1 / Apache-2.0 (per family) | fonts.google.com via @remotion/google-fonts |

Local patches to vendored code are marked `GLITCHLAB patch` (`src/vendor/remocn/lib/remocn/canvas-presentation.tsx`).

Evaluated and not installed: `av/remotion-bits` (package.json says MIT but the repo has no LICENSE file); `shadcn-labs/snapcn` (MIT, aimed at product demos, overlaps with Remocn).

## Production: Dreamcast (src/productions/dreamcast)
- Hardware photographs in `public/productions/dreamcast/img/`: Evan-Amos, Wikimedia Commons, public domain (see `src/productions/dreamcast/README.md` for file names).
- Narration voice: generated with Kokoro-82M (Apache-2.0) via kokoro-onnx (MIT). The model is not redistributed here.
- Music and sound effects: original, synthesized for this production.
