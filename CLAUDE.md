# GLITCHLAB: agent notes

- Remotion 4.0.548 workspace for gaming documentaries. Read README.md for the layout.
- Start every session by loading the `glitchlab-token-optimization` skill (compressed command output, quiet render logs, component index, checkpoints). Quality, narration and fact-checking are never traded for tokens.
- Before writing Remotion code, load the official skills in `.claude/skills/` (`remotion-best-practices` first), one reference file at a time (see the skill's load map).
- Build from `src/glitchlab` (theme, effects, typography, audio, three, transitions, remocn) before writing new primitives. Productions go in `src/productions/<slug>/` and are registered in `src/Root.tsx` inside a `<Folder>`.
- All animation must be frame-driven (`useCurrentFrame`). No CSS animations or `Math.random` (use `random(seed)` / `@remotion/noise`).
- Keep `@remotion/*` versions identical. Upgrade with `npx remotion upgrade`.
- After adding a Google Font import, run `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run fonts:sync` (in cloud sessions).
- MANDATORY at the start of every new GLITCHLAB production (and before any edit, narration or QA): load `glitchlab-production-standards`, then run `python3 -I scripts/production/pipeline.py new <slug> "<Title>"` and follow its 8 stages in order (sources, gameplay, script, narration, clips, edit, qa, render); `pipeline.py status <slug>` is the checklist.
- Gameplay is acquired by Claude, never requested from the user unless no authentic reusable source exists: `scripts/production/acquire.py` (World of Longplays via archive.org first, shared library + cached probes), `scenes.py` (one contact sheet), `extract.py` (cuts, checks, `clips.gen.ts`), `check_shots.py`, `credits.py`. Use `GameplayClip` / `GameplayMontage` from `src/glitchlab/gameplay` in the edit.
- Narration always uses the official channel voice (Chatterbox + `scripts/agent/voice/glitchlab-narrator-ref.wav`, never time-stretched). Shorts get `ShortsCaptions` from `scripts/production/captions.py`.
- Before any render, or when a production has three.js/WebGL scenes or mixes voice, score and game audio, load `glitchlab-render-pipeline`. Renders only through `scripts/render/preview.sh` (720p, when a review is needed) and `scripts/render/master.sh` (2560x1440 60 fps, -14 LUFS, true peak <= -1 dBTP); both refuse to start unless `scripts/production/preflight.py` passes (no missing material, no placeholders).
- Token budget: deterministic work goes through those scripts; look only at the contact sheets they write; never repeat a cached analysis; do not rewrite working files; no repetitive interim reports.
- Do not modify or re-render finished productions (Tekken 3: `src/productions/tekken3-ps1`, `scripts/tekken3`) unless asked.
- Verify with `npm run lint` and `npm run render:check` (run renders and FFmpeg through `scripts/agent/quiet.sh`). Outputs go to `out/` (gitignored).
- After adding or changing a `src/glitchlab` export, run `npm run agent:index` and commit the regenerated component index.
- To add more Remocn items, copy the registry JSON (`registry-artifacts/<name>.json` in github.com/Remocn/remocn) into `src/vendor/remocn/`, rewrite `@/` imports to relative paths, and keep the MIT header.
- No paid APIs or services.
