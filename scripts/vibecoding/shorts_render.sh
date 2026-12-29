#!/usr/bin/env bash
# Renders the vertical Shorts and levels them to -14 LUFS (true peak <= -1 dBTP). Usage: shorts_render.sh [1 2 3]
set -euo pipefail
cd "$(dirname "$0")/../.."; O=out/vibecoding/shorts; mkdir -p "$O"
for n in ${@:-1 2 3}; do
  scripts/agent/quiet.sh npx remotion render "VibeCodingShort$n" "$O/raw-$n.mp4" --concurrency=4 --crf=16 --audio-codec=aac --audio-bitrate=320k
  AF="alimiter=limit=0.8:level=false"; G=0
  for _ in 1 2 3; do  # gain, limit, measure again: the limiter takes a little loudness away
    I=$(ffmpeg -nostdin -hide_banner -i "$O/raw-$n.mp4" -vn -af "volume=${G}dB,aresample=192000,$AF,ebur128" -f null - 2>&1 | grep -a "I:" | tail -1 | awk '{print $2}')
    G=$(python3 -I -c "print(round($G + (-14 - ($I)), 2))")
  done
  ffmpeg -nostdin -v error -y -i "$O/raw-$n.mp4" -c:v copy -af "volume=${G}dB,aresample=192000,$AF,aresample=48000" -c:a aac -b:a 320k -movflags +faststart "$O/vibecoding-short-$n.mp4"
  echo "short $n gain $G dB"
done
echo ALLDONE
