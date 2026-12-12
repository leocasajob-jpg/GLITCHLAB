# GLITCHLAB: agent notes

- Remotion 4.0.548 workspace for gaming documentaries. Read README.md for the layout.
- Start every session by loading the `glitchlab-token-optimization` skill (compressed command output, quiet render logs, component index, checkpoints). Quality, narration and fact-checking are never traded for tokens.
- Before writing Remotion code, load the official skills in `.claude/skills/` (`remotion-best-practices` first), one reference file at a time (see the skill's load map).
- Build from `src/glitchlab` (theme, effects, typography, audio, three, transitions, remocn) before writing new primitives. Productions go in `src/productions/<slug>/` and are registered in `src/Root.tsx` inside a `<Folder>`.
- All animation must be frame-driven (`useCurrentFrame`). No CSS animations or `Math.random` (use `random(seed)` / `@remotion/noise`).
- Keep `@remotion/*` versions identical. Upgrade with `npx remotion upgrade`.
- After adding a Google Font import, run `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run fonts:sync` (in cloud sessions).
- MANDATORY at the start of every production and before any edit, narration or QA: load the `glitchlab-production-standards` skill. Gameplay must be acquired, verified and credited before the edit starts; narration always uses the official channel voice (Chatterbox + `scripts/agent/voice/glitchlab-narrator-ref.wav`, never time-stretched); follow the house aesthetic rules.
- Before any long render, or when a production has three.js/WebGL scenes or mixes voice, score and game audio, load the `glitchlab-render-pipeline` skill (render cost profiling, 3D render cache, 720p previews, loudness levelling).
- Verify with `npm run lint` and `npm run render:check` (run renders and FFmpeg through `scripts/agent/quiet.sh`). Outputs go to `out/` (gitignored).
- After adding or changing a `src/glitchlab` export, run `npm run agent:index` and commit the regenerated component index.
- To add more Remocn items, copy the registry JSON (`registry-artifacts/<name>.json` in github.com/Remocn/remocn) into `src/vendor/remocn/`, rewrite `@/` imports to relative paths, and keep the MIT header.
- No paid APIs or services.
