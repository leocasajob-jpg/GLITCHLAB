# GLITCHLAB: agent notes

- Remotion 4.0.548 workspace for gaming documentaries. Read README.md for the layout.
- Start every session by loading the `glitchlab-token-optimization` skill (compressed command output, quiet render logs, component index, checkpoints). Quality, narration and fact-checking are never traded for tokens.
- Before writing Remotion code, load the official skills in `.claude/skills/` (`remotion-best-practices` first), one reference file at a time (see the skill's load map).
- Every new production (documentary, pilot, Short) uses the studio agents automatically: load the `glitchlab-studio` skill, then run the `gl-*` agents in `.claude/agents/` that fit the job (`gl-sources`, `gl-script`, `gl-art`, `gl-sound`, `gl-scene`, `gl-motion`, `gl-edit`; `gl-review` always, before delivery). This is the user's standing request to use them: do not ask again. At most two at once. They work with the existing skills and tools, never in place of them. Report which agents really ran.
- Build from `src/glitchlab` (theme, effects, typography, audio, three, transitions, remocn) before writing new primitives. Productions go in `src/productions/<slug>/` and are registered in `src/Root.tsx` inside a `<Folder>`.
- All animation must be frame-driven (`useCurrentFrame`). No CSS animations or `Math.random` (use `random(seed)` / `@remotion/noise`).
- Keep `@remotion/*` versions identical. Upgrade with `npx remotion upgrade`.
- After adding a Google Font import, run `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run fonts:sync` (in cloud sessions).
- Every long-form video uses the official intro (`public/glitchlab/branding/glitchlab-intro-official.mp4`, 3 s, 60 fps) right after the 5–10 s hook, via `<LongForm>` from `src/glitchlab/branding`: compositions at 60 fps, intro unchanged (length, audio, aspect, fps), narration paused and music ducked under it, hard cuts with no black or pause. Never in Shorts. See `src/glitchlab/branding/README.md`.
- Verify with `npm run lint` and `npm run render:check` (run renders and FFmpeg through `scripts/agent/quiet.sh`). Outputs go to `out/` (gitignored).
- After adding or changing a `src/glitchlab` export, run `npm run agent:index` and commit the regenerated component index.
- Reuse `scripts/production/` (timeline and subtitles from the voice, sound effects, delivery checks) instead of writing them again per video.
- This repository is public: never push scripts, voice takes, videos, subtitles or unreleased topics. Before every push run `scripts/production/publish-check.sh`, show the user the file list and wait for their yes.
- To add more Remocn items, copy the registry JSON (`registry-artifacts/<name>.json` in github.com/Remocn/remocn) into `src/vendor/remocn/`, rewrite `@/` imports to relative paths, and keep the MIT header.
- Blender and 3D scenes are rendered by the user's PC, not in the cloud: load the `glitchlab-local-render` skill before building a 3D scene or a render package. Details of the user's PC are private: never commit them.
- No paid APIs or services.
- For channel data (stats, retention, comments, ideas, SEO) load the `yt-windsor` skill before any other `yt-*` skill: Windsor.ai is the main source; do not use vidIQ or anything that spends credits. Never change or publish anything on the YouTube channel without the user's explicit approval of that exact change.
- For anything about the GLITCHLAB YouTube channel, and before preparing any video, load the `glitchlab-channel` skill first: it opens the private channel archive. This repository is public: never commit channel statistics, retention or strategy.
