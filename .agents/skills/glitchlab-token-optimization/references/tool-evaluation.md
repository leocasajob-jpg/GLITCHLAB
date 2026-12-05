# Tool evaluation (2026-12-05, Claude Code cloud container: Linux x86_64, Node 22.23.5, cargo 1.97)

## RTK (github.com/rtk-ai/rtk): ADOPTED, pinned v1.3.0 @ b3693b49c56ce2bf8d6529600a8a586345a6f226

What it is: a Rust CLI plus a Claude Code `PreToolUse(Bash)` hook that rewrites shell commands to
`rtk <cmd>`, which runs the real command and compresses its output. `rtk gain` measures savings
in a local SQLite file.

Audit and choices:
- **Edition: `--no-default-features` (Apache-2.0 "oss").** The default build adds `rtk-engine`
  (BUSL-1.1) for "pipelines", which can send file contents to other models with an API key.
  Not needed, and it conflicts with keeping Opus as the only model: excluded.
- **Telemetry: compiled out.** The ping URL and token are `option_env!` at build time; a source
  build without `RTK_TELEMETRY_URL` has no endpoint. Config also sets `enabled = false`.
- **Network: none in normal use.** `ureq` is used only by the telemetry ping (absent) and the
  optional `rtk-proxy` / LLM proxy paths, which we never start.
- **Not used:** `rtk-proxy` (BUSL, rewrites API traffic), `rtk init` (writes to `~/.claude`, which
  is lost with the container; we keep the hook in the repo's `.claude/settings.json` instead),
  `RTK.md` / CLAUDE.md injection (costs tokens every session; the skill covers it).
- **Install path:** the cloud proxy returns 403 for github.com release downloads, so the
  official `install.sh` and prebuilt binaries do not work here. `git clone` and crates.io do,
  so `scripts/agent/install-rtk.sh` clones the tag, **verifies the commit SHA**, and builds:
  measured 3 min 12 s on 4 vCPU, 13 MB binary. Note: crates.io's `rtk` is an unrelated project;
  never `cargo install rtk`.

Compatibility findings in this repo (all reproduced, see measurements.md):
- `rtk tsc` runs the global TypeScript (6.0.2 in /opt/node22/bin) instead of the project's
  5.9.3 and reported 421 false `error TS` lines on a tree where the project tsc passes. Excluded.
- `npm run lint` is rewritten to `rtk lint`, which runs only eslint (drops `tsc`), failed with
  "could not determine executable" and summarised 2 warnings as "2 errors". Excluded.
- Default `ignore_dirs` lists `vendor`. In v1.3.0 the setting is parsed but no command reads it
  (checked: `rtk grep`/`find`/`ls` still show `src/vendor/remocn`). Removed from our config anyway,
  so a future version that honours it cannot hide the Remocn source.
- A partial config section makes rtk ignore the whole file ("missing field max_width"); the
  repo config therefore spells out every key.
- `rtk read` (what `cat` becomes) is byte-identical to `cat` at the default level: safe for edits.
- Built-in Read/Grep/Glob tools are not touched by the OSS edition.

Upgrade: change `RTK_TAG`/`RTK_SHA` in `scripts/agent/install-rtk.sh` after reading the diff
between tags (at least `src/core/telemetry.rs`, `src/hooks/`, `Cargo.toml` features), re-run
the measurements, and keep the exclusions unless re-tested.

## context-mode (github.com/mksglu/context-mode): REJECTED

Tested v2.2.7 from npm (installed with `--ignore-scripts` in a scratch dir, then removed).
- `engines.node >= 24.15.0`; this environment has Node 22.23.5 (npm: EBADENGINE). Remotion here
  is validated on Node 22, so swapping the runtime for a token tool is not justified.
- Licence: Elastic License 2.0 (source-available, not OSI open source).
- Footprint: PreToolUse + PostToolUse hooks on Bash, Read, Grep, WebFetch, **Write, Edit,**
  NotebookEdit and PostToolUse on every `mcp__*` call, each spawning Node (5 s timeout); plus an
  MCP server and a local SQLite index under `~/.context-mode`. It would intercept every edit to
  production code and every JsonCut/HyperFrames call.
- Overlap: its Bash compression duplicates RTK; its "session continuity" duplicates Claude
  Code's own compaction plus our CHECKPOINT.md files.
- Install path is a Claude Code plugin marketplace pulled from GitHub at session time; doctor
  reported "not set up" for claude-code without running its setup.
- Its distinct idea, keep big output on disk and return only the part asked for, is provided
  here without new hooks by `scripts/agent/quiet.sh` (logs) and RTK's sqlite retriever.

## Persistence

Everything lives in the repo: `.claude/settings.json` (hooks), `.claude/rtk/config.toml`,
`scripts/agent/*`, this skill. A fresh container rebuilds RTK on its first session start.
Optional, to have RTK ready before the first command: add this line to the cloud
environment's setup script (Settings, outside the repo; runs as root before Claude starts):
`if [ -d GLITCHLAB ]; then bash GLITCHLAB/scripts/agent/install-rtk.sh; fi`
