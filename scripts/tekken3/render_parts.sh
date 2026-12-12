#!/bin/bash
# Renders the silent master in 4 chunks (skips chunks already done). Usage: [RES=1440|2160] render_parts.sh <i>...
# RES=1440 (default): 2560x1440 (--scale 4/3); RES=2160: 3840x2160 (--scale 2). Parts go to out/tekken3-ps1/parts<RES>/.
# Chunk ranges follow the current timeline length. 3D shots come from the render cache
# (scripts/tekken3/prerender.py, run here first), so the master pass only renders 2D layers.
RES=${RES:-1440}
[ "$RES" = 2160 ] && SCALE=2 || SCALE=1.3333333333333333
cd /home/user/GLITCHLAB
python3 scripts/tekken3/prerender.py || exit 1
TOTAL=$(python3 -c "import json;print(json.load(open('src/productions/tekken3-ps1/timeline.json'))['total'])")
Q=$(( (TOTAL + 3) / 4 ))
mkdir -p out/tekken3-ps1/parts$RES
for i in "$@"; do
  a=$(( i * Q )); b=$(( (i + 1) * Q - 1 )); [ $b -ge $TOTAL ] && b=$(( TOTAL - 1 ))
  f=out/tekken3-ps1/parts$RES/p$i.mp4
  [ -s "$f.done" ] && [ "$(cat "$f.done")" = "$a-$b" ] && continue
  pkill -f chrome-headless-shell
  scripts/agent/quiet.sh npx remotion render Tekken3PS1 "$f" --frames=$a-$b --muted --scale=$SCALE --concurrency=4 --crf=16 | tail -2 && echo "$a-$b" > "$f.done"
done
