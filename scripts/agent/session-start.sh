#!/usr/bin/env bash
# SessionStart hook (.claude/settings.json). Prints at most one line: it enters the context.
# 1. installs the repo's RTK config; 2. starts a background RTK build if RTK is missing
# (cloud sessions only; elsewhere opt in with GLITCHLAB_RTK_AUTOBUILD=1 or run install-rtk.sh).
set -u
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
BIN="$HOME/.local/bin/rtk"
cat >/dev/null 2>&1 || true   # drain hook input
mkdir -p "$HOME/.config/rtk" && cp "$ROOT/.claude/rtk/config.toml" "$HOME/.config/rtk/config.toml"

if [ "${GLITCHLAB_RTK:-1}" = 0 ]; then exit 0; fi
if [ -x "$BIN" ]; then echo "token-opt: rtk on ($("$BIN" --version 2>/dev/null))"; exit 0; fi
if [ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || [ "${GLITCHLAB_RTK_AUTOBUILD:-}" = 1 ]; then
	mkdir -p "$HOME/.cache"
	nohup setsid "$ROOT/scripts/agent/install-rtk.sh" >"$HOME/.cache/glitchlab-rtk-build.log" 2>&1 </dev/null &
	echo "token-opt: rtk building in background (~3 min, log ~/.cache/glitchlab-rtk-build.log); Bash output uncompressed until then"
fi
exit 0
