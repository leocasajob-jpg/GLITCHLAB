#!/usr/bin/env bash
# Measured token savings for this container (both sources are local and per-container).
#   rtk:   `rtk gain` (its own SQLite history of every rewritten command)
#   quiet: out/logs/quiet-stats.tsv (raw log bytes vs bytes printed by quiet.sh)
# Tokens are estimated at 4 bytes per token, the same estimate rtk uses.
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
BIN="$HOME/.local/bin/rtk"
echo "== rtk (Bash output compression)"
if [ -x "$BIN" ]; then "$BIN" gain 2>&1 | sed -n '1,25p'; else echo "rtk not installed in this container (see ~/.cache/glitchlab-rtk-build.log)"; fi
echo "== quiet.sh (Remotion / FFmpeg logs)"
S="$ROOT/out/logs/quiet-stats.tsv"
if [ -s "$S" ]; then
	awk -F'\t' '{n++; raw+=$3; shown+=$4} END {
		printf "runs=%d raw=%d B shown=%d B saved=%d B (~%d tokens, %.1f%%)\n", n, raw, shown, raw-shown, (raw-shown)/4, raw ? 100*(raw-shown)/raw : 0 }' "$S"
	awk -F'\t' '{printf "  %-50.50s raw=%7d shown=%6d exit=%s\n", $2, $3, $4, $5}' "$S" | tail -5
else echo "no quiet.sh runs yet"; fi
