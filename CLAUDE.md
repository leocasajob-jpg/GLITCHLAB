# GLITCHLAB: agent notes

- Remotion 4.0.548 workspace for gaming documentaries. Read README.md for the layout.
- Start every session by loading the `glitchlab-token-optimization` skill (compressed command output, quiet render logs, component index, checkpoints). Quality, narration and fact-checking are never traded for tokens.
- Before writing Remotion code, load the official skills in `.claude/skills/` (`remotion-best-practices` first), one reference file at a time (see the skill's load map).
- Build from `src/glitchlab` (theme, effects, typography, audio, three, transitions, remocn) before writing new primitives. Productions go in `src/productions/<slug>/` and are registered in `src/Root.tsx` inside a `<Folder>`.
- All animation must be frame-driven (`useCurrentFrame`). No CSS animations or `Math.random` (use `random(seed)` / `@remotion/noise`).
- Keep `@remotion/*` versions identical. Upgrade with `npx remotion upgrade`.
- After adding a Google Font import, run `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt npm run fonts:sync` (in cloud sessions).
- Verify with `npm run lint` and `npm run render:check` (run renders and FFmpeg through `scripts/agent/quiet.sh`). Outputs go to `out/` (gitignored).
- After adding or changing a `src/glitchlab` export, run `npm run agent:index` and commit the regenerated component index.
- To add more Remocn items, copy the registry JSON (`registry-artifacts/<name>.json` in github.com/Remocn/remocn) into `src/vendor/remocn/`, rewrite `@/` imports to relative paths, and keep the MIT header.
- No paid APIs or services.
- **Official GLITCHLAB identity (approved 2026-12-13): the reference for every production.** Symbol = `FinalMark variant="bold"` (`src/glitchlab/branding/LogoFinal.tsx`); wordmark, lockups, watermark, banner and the 2 s logo sting = `src/glitchlab/branding/Official.tsx`. Never redraw, recolour or re-proportion the symbol or the GL monogram. Palette: `#060608` black, `#FF2E7E` magenta, `#00E0FF` cyan, `#F4F4F2` white (`OFFICIAL` tokens). Type: GL Block Bold (logo only), JetBrains Mono (tagline, labels), Space Grotesk (titles, text). Tagline `GAMING. DECODED.`. Rules and files: `GLITCHLAB_BRAND_KIT/` (rebuild with `bash scripts/brand/build_kit.sh`). The older Anton wordmark in `Brand.tsx`, `Intro.tsx`, `Outro.tsx` predates the identity: update those before reusing them.
