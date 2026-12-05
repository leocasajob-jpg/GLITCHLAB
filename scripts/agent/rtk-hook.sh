#!/usr/bin/env bash
# PreToolUse(Bash) hook. Hands the call to `rtk hook claude`, which may rewrite the command
# to its compressed `rtk ...` form. Without rtk (still building, no cargo, or
# GLITCHLAB_RTK=0) it passes every command through unchanged.
BIN="$HOME/.local/bin/rtk"
if [ "${GLITCHLAB_RTK:-1}" = 0 ] || [ ! -x "$BIN" ]; then cat >/dev/null; exit 0; fi
exec "$BIN" hook claude
