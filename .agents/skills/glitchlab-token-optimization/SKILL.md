---
name: glitchlab-token-optimization
description: How to work in GLITCHLAB with the fewest context tokens and no loss of quality. Load at the start of any GLITCHLAB session (production, edit, review, render, research), and whenever output, logs or file reads are getting large. Covers command-output compression (RTK hook), quiet Remotion/FFmpeg logs, selective reading, progressive skill loading, the component index, production checkpoints and savings measurement.
---

# GLITCHLAB token optimization

Savings come from **transport only**: less raw log, less re-reading, fewer redundant calls.
Never from the work itself. Opus stays the production model; do not hand creative, narrative
or research work to a cheaper model to save tokens. Animation quality, visual complexity,
narration quality and factual accuracy are never traded for tokens: when a fact needs a
source, read the source; when a scene needs a check, check it.

## 1. What runs automatically (no action needed)

Configured in `.claude/settings.json`, so every cloud session from this repo gets it:

- **SessionStart** `scripts/agent/session-start.sh` installs `.claude/rtk/config.toml`, and in a
  fresh cloud container builds the pinned RTK (v1.3.0, Apache-2.0 edition, telemetry compiled
  out) in the background, ~3 min. Until it finishes, Bash output is simply uncompressed.
- **PreToolUse(Bash)** `scripts/agent/rtk-hook.sh` lets RTK rewrite `git`, `grep`, `ls`, `find`,
  `cat`/`head`/`tail` and similar to compressed `rtk ...` forms. `cat` via `rtk read` is
  byte-exact (verified), so edits based on it are safe.
- **Excluded from rewriting** (measured unsafe or useless here, see `references/measurements.md`):
  `tsc`, `eslint`, `npm run lint`, all `remotion` / `npm run render*`, `ffmpeg`, `ffprobe`.
- Escape hatches: `RTK_DISABLED=1 <cmd>` for one command, `rtk bypass <cmd>` for raw output that
  is still counted, `GLITCHLAB_RTK=0` in the environment to turn the hook off.

## 2. Rules for every session

**Read selectively.**
- Find before you read: `grep -n` / Grep for the symbol, then Read with `offset`/`limit`
  around it. Read a whole file only when you are about to rewrite most of it, or it is under ~150 lines.
- Never open `src/vendor/remocn/**`, `src/fonts/google/**`, `public/fonts/**`, `package-lock.json`,
  `node_modules/**` or `out/**` to "understand" them. Use the component index instead (section 4).
- Do not re-read a file you just wrote or edited: the tool already reported success.

**Load skills progressively.** Load a skill's `SKILL.md`, then only the one reference file the
task needs: see `references/load-map.md` (task to file, with sizes). Never read a whole skill
directory. `remotion-best-practices` is the router: load it once per session, not per task.

**Call tools sparingly.**
- Batch independent reads/searches in one turn; chain dependent shell steps with `&&`.
- No verification re-runs after a tool reports success; no `ls` after `mkdir`, no `cat` after `Write`.
- Limit output at the source: `git log --oneline -n 10`, `git diff --stat` before `git diff -- <file>`,
  `npx remotion compositions` instead of reading `Root.tsx` to list IDs.

**Render and FFmpeg through `quiet.sh`.** It keeps the full log in `out/logs/` and prints only
errors/warnings (all of them), the last progress line, an ffprobe check of the output file and
the exit code:
```bash
scripts/agent/quiet.sh npx remotion render <Id> out/<slug>.mp4
scripts/agent/quiet.sh npx remotion still <Id> out/<slug>.png --frame=120
scripts/agent/quiet.sh ffmpeg -y -i in.mov -c:v libx264 -crf 18 out/clip.mp4
```
If it reports a failure, `grep -n -i error out/logs/<log>` or read the log around the line,
not the whole file. Only render when the user asks (see `remotion-best-practices`).
Check code with `npm run lint` (eslint + tsc, ~0.7 KB when clean): never through `rtk`.

## 3. Context management

- Keep long tool output out of the main thread: summarize findings in a sentence, keep the
  raw data on disk (`out/logs/`, the scratchpad) and cite the path.
- For a broad codebase sweep, an Explore subagent returns only conclusions, but it starts
  cold: use one only when the sweep would read many files, not for a single lookup.
- Before a long production session ends or compacts, update the production's `CHECKPOINT.md`
  (section 5). Resume from `scripts/agent/checkpoint.sh <slug>` instead of re-reading scenes.

## 4. Reuse components instead of writing or reading them

`references/components.md` is a generated index of every GLITCHLAB export with its props,
types and defaults (~19 KB, about 5k tokens, versus ~990 KB of library and vendored source). Grep it
for what you need (`grep -n -i 'glitch\|wipe' .claude/skills/glitchlab-token-optimization/references/components.md`)
rather than loading it whole. Build scenes from these before writing new primitives (CLAUDE.md
rule). When you add or change an export, run `npm run agent:index` and commit the result;
`node scripts/agent/component-index.mjs --check` fails if it is stale.

## 5. Production checkpoints

Each production keeps `src/productions/<slug>/CHECKPOINT.md`, at most ~40 lines, using
`references/checkpoint-template.md`. Update it at the end of each working block:
decisions made, scene table, open issues, sources verified. `scripts/agent/checkpoint.sh <slug>`
prints it with git state, file counts, composition IDs and the latest log path.
It records state, not prose: the script, narration and research notes stay in their own files.

## 6. Measuring savings

`npm run agent:report` prints `rtk gain` (every rewritten command, raw vs. compressed) and the
`quiet.sh` totals from `out/logs/quiet-stats.tsv`. Both are per container: containers are
ephemeral, so report the numbers before a session ends if they matter.
Tokens are estimated at 4 bytes each. Baseline measurements: `references/measurements.md`.

## 7. Tool choices (audited)

RTK is used; context-mode is not (Node 24.15+ required, Elastic-2.0 licence, hooks on
Read/Edit/Write and every MCP call, overlaps RTK). Full evaluation and the upgrade procedure:
`references/tool-evaluation.md`. Do not add another output-compression hook or MCP server
without reading it first.
