#!/usr/bin/env bash
# Render the five vertical Shorts (H.264 + AAC) to out/apocalypse/shorts/.
# Needs: audio masters (audio-src/build_shorts_audio.py). Usage: scripts/apocalypse-shorts-render.sh [S1 S2 ...]
set -euo pipefail
cd "$(dirname "$0")/.."
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/apocalypse/shorts
IDS=("$@"); [ ${#IDS[@]} -eq 0 ] && IDS=(S1 S2 S3 S4 S5)
for id in "${IDS[@]}"; do
  comp=$(node -e "const t=require('./src/productions/apocalypse/shorts/timeline.json').shorts.find(s=>s.id==='$id');console.log('ApocalypseShort-'+t.id+'-'+t.slug)")
  slug=${comp#ApocalypseShort-}
  scripts/agent/quiet.sh npx remotion render build "$comp" "out/apocalypse/shorts/$slug.mp4" \
    --props="{\"id\":\"$id\",\"audio\":true}" --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=256k \
    --browser-executable="$BROWSER" --gl=angle --concurrency=4
done
