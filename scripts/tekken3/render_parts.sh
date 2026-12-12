#!/bin/bash
# Renders the silent 4K video in 4 chunks (skips chunks already done). Usage: render_parts.sh <i>...
# Chunk ranges follow the current timeline length. 3D shots come from the render cache
# (scripts/tekken3/prerender.py, run here first), so the 4K pass only renders 2D layers.
cd /home/user/GLITCHLAB
python3 scripts/tekken3/prerender.py || exit 1
TOTAL=$(python3 -c "import json;print(json.load(open('src/productions/tekken3-ps1/timeline.json'))['total'])")
Q=$(( (TOTAL + 3) / 4 ))
mkdir -p out/tekken3-ps1/parts
for i in "$@"; do
  a=$(( i * Q )); b=$(( (i + 1) * Q - 1 )); [ $b -ge $TOTAL ] && b=$(( TOTAL - 1 ))
  f=out/tekken3-ps1/parts/p$i.mp4
  [ -s "$f.done" ] && [ "$(cat "$f.done")" = "$a-$b" ] && continue
  pkill -f chrome-headless-shell
  scripts/agent/quiet.sh npx remotion render Tekken3PS1 "$f" --frames=$a-$b --muted --scale=2 --concurrency=4 --crf=16 | tail -2 && echo "$a-$b" > "$f.done"
done
