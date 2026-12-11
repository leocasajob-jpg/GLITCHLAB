#!/bin/bash
# Renders the silent 4K video in chunks (skips chunks already done). Usage: render_parts.sh <i>...
cd /home/user/GLITCHLAB
R=("0-8399" "8400-16799" "16800-25199" "25200-33522")
for i in "$@"; do
  f=out/tekken3-ps1/parts/p$i.mp4
  [ -s "$f.done" ] && continue
  pkill -f chrome-headless-shell
  scripts/agent/quiet.sh npx remotion render Tekken3PS1 "$f" --frames=${R[$i]} --muted --scale=2 --gl=angle --concurrency=4 --crf=16 | tail -2 && echo ok > "$f.done"
done
