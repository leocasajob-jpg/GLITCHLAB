# Third-party code and assets

| What | Where | License | Source |
|---|---|---|---|
| Remotion + @remotion/* packages | node_modules (npm) | Remotion License: free for individuals and companies of up to 3 people; larger companies need a company license (remotion.dev/license) | remotion-dev/remotion |
| Remotion agent skills | `.agents/skills/` (`.claude/skills` symlink) | Remotion (official), pinned in `skills-lock.json` | github.com/remotion-dev/skills |
| Remocn components (41 items + libs) | `src/vendor/remocn/` | MIT, © 2026 Remocn (`src/vendor/remocn/LICENSE`) | github.com/Remocn/remocn |
| @paper-design/shaders-react | npm (used by Remocn shader backgrounds) | Apache-2.0 | npm |
| three, @react-three/fiber, @react-three/drei | npm | MIT | npm |
| Kokoro-82M TTS weights + voices (Apocalypse narration, voice `am_michael`, generated offline; not shipped in the repo) | npm `kokoro-q8-shards`, `kokoro-js`; runtime `kokoro-onnx` (pip) | Apache-2.0 (model), MIT (kokoro-onnx) | huggingface.co/hexgrad/Kokoro-82M |
| Google Fonts (17 families) | `public/fonts/google/` | SIL Open Font License 1.1 / Apache-2.0 (per family) | fonts.google.com via @remotion/google-fonts |

Local patches to vendored code are marked `GLITCHLAB patch` (`src/vendor/remocn/lib/remocn/canvas-presentation.tsx`).

Evaluated and not installed: `av/remotion-bits` (package.json says MIT but the repo has no LICENSE file); `shadcn-labs/snapcn` (MIT, aimed at product demos, overlaps with Remocn).

## Agent tooling (not bundled, built at session start)
- RTK v1.3.0, github.com/rtk-ai/rtk: built with `--no-default-features`, which compiles only the Apache-2.0 code (no BUSL-1.1 engine). Fetched and built by `scripts/agent/install-rtk.sh` into `~/.local/bin`; nothing of it is committed here.
