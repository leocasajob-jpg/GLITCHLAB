# Measurements (2026-12-05, this repo, cloud container 4 vCPU)

Bytes of output that would enter the context; tokens ≈ bytes / 4. No video was rendered.

## RTK, live through the PreToolUse hook (`rtk gain`)

A representative 12-command exploration (git status/log/show/diff, 2 greps, ls, find, 3 file
reads): **10,522 → 7,323 tokens, 3,199 saved (30.4%)**, 3 ms average overhead per command.

| Command class | Saved |
|---|---|
| `grep -rn` across `src` | 28.8% (largest absolute: 2.1K tokens for 2 greps) |
| `ls -la` | 63.7% |
| `git status` | 65.9% |
| `find -name` | 39.8% |
| `git log` | 38.0% |
| `git diff` (small) | 12.3% |
| `cat` → `rtk read` | 0% by design: byte-exact file content |

Savings scale with output size: this repo has 3 commits and a clean tree, so git numbers here
are a floor. Raw vs rtk, run side by side before the hook was enabled:

| Command | raw B | rtk B | saved |
|---|---|---|---|
| `git log -20` | 1,383 | 643 | 54% |
| `ls -la src/glitchlab src/vendor/remocn` | 831 | 262 | 69% |
| `grep -rn interpolate src` | 27,455 | 18,976 | 31% |
| `npx eslint src` | 694 | 187 | 74%, but **misreported 2 warnings as 2 errors** |
| `npx tsc` | 219 | 62,478 | **-28,000%: wrong compiler, 421 false errors** |
| `npm run lint` → `rtk lint` | 739 | 711 | **broken: exit 1, tsc dropped** |
| `npx remotion compositions` | 1,835 | 1,658 | 10% |
| `ffprobe` | 2,102 | 2,102 | 0% (no filter) |

The last four are why tsc/eslint/lint/remotion/ffmpeg are in `exclude_commands`.

## quiet.sh (Remotion / FFmpeg), from `out/logs/quiet-stats.tsv`

| Run | raw B | shown B | saved |
|---|---|---|---|
| `npx remotion compositions` | 1,649 | 609 | 63% |
| `npx remotion render DoesNotExist` (fails before rendering) | 1,425 | 783 | 45%, error + code frame kept |
| `ffmpeg -i wav -af loudnorm -f null -` (with banner) | 3,069 | 1,210 | 61% |
| `ffmpeg -hide_banner ... -f null -` | 854 | 821 | 4% |

Not measured: a real `remotion render` (no renders allowed during setup). Its log is mostly
`Rendering frames`/`Encoding` progress redraws plus the repeated cgroup memory warning, all of
which quiet.sh drops, so expect the summary to stay near 0.3–1 KB however long the render.
Compare with `npm run agent:report` after the first real render.

## Reading and loading (static)

| Instead of | Use | Size |
|---|---|---|
| `src/glitchlab` + `src/vendor/remocn` source (~990 KB) | `references/components.md` | 19.6 KB (2%); grep it: a lookup is ~1 KB |
| Remotion skill trees (~900 KB, ~715 KB Markdown) | `references/load-map.md` + one topic file | 2.6 KB + 1–14 KB |
| Re-reading a production's scenes to resume | `scripts/agent/checkpoint.sh <slug>` | ~1–2 KB |

## Cost of the setup itself

- SessionStart hook: 9 ms, prints one line (~25 tokens).
- First cloud session in a fresh container: RTK builds in the background in 191 s (measured;
  3m12s in a foreground build). Bash output is uncompressed until it finishes. If that matters,
  the same build can go in the environment's setup script (see tool-evaluation.md).
- This skill: SKILL.md ~6.2 KB (~1.6K tokens), loaded once per session.
