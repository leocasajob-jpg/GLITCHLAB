#!/usr/bin/env bash
# Light QA preview: whole film at 1280x720 60 fps with the final mix, reusing the 3D render cache.
# Usage: scripts/render/preview.sh <slug> <CompositionId>
# Refuses to start when preflight --preview finds blockers (missing footage, placeholders, black shots...).
set -euo pipefail
SLUG=$1; COMP=$2
cd "$(dirname "$0")/../.."
python3 -I scripts/production/preflight.py "$SLUG" --preview
[ -f "scripts/$SLUG/prerender.py" ] && python3 "scripts/$SLUG/prerender.py"
mkdir -p "out/$SLUG"
pkill -f chrome-headless-shell || true
scripts/agent/quiet.sh npx remotion render "$COMP" "out/$SLUG/preview-720.mp4" \
  --scale=0.6666666666666666 --concurrency=4 --crf=25 --audio-codec=aac --audio-bitrate=192k
python3 -I scripts/production/qc_render.py "out/$SLUG/preview-720.mp4" --preview
