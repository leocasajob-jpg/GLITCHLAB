#!/usr/bin/env bash
# Prints a compact state header for a production so a new session (or one after compaction)
# can resume from ~1 KB instead of re-reading the production's sources.
#   scripts/agent/checkpoint.sh <slug>
# The human-written part lives in src/productions/<slug>/CHECKPOINT.md (template in the skill).
set -u
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
slug="${1:?usage: checkpoint.sh <slug>}"
dir="$ROOT/src/productions/$slug"
[ -d "$dir" ] || { echo "no production at src/productions/$slug"; exit 1; }
cd "$ROOT"
echo "# $slug @ $(git rev-parse --short HEAD 2>/dev/null) ($(git branch --show-current 2>/dev/null))"
echo "files: $(find "$dir" -type f | wc -l), $(cat $(find "$dir" -name '*.ts*') 2>/dev/null | wc -l) TS lines"
echo "uncommitted: $(git status --porcelain -- "$dir" | wc -l) files"
echo "compositions: $(grep -rhoE 'id="[A-Za-z0-9-]+"' "$dir" 2>/dev/null | sort -u | tr '\n' ' ')"
ls -t "$ROOT"/out/logs/*.log 2>/dev/null | head -1 | sed "s|$ROOT/|last log: |"
if [ -f "$dir/CHECKPOINT.md" ]; then echo "---"; cat "$dir/CHECKPOINT.md"; else echo "(no CHECKPOINT.md yet: copy the template from the token-optimization skill)"; fi
