#!/usr/bin/env bash
# Renders the Tekken 3 Shorts (1080x1920, 60 fps, H.264) and levels each to -14 LUFS / -1.5 dBTP target
# (two-pass loudnorm on the Remotion mix, video stream copied). Usage: scripts/tekken3-shorts/render.sh [1 2 3 4]
set -euo pipefail
cd "$(dirname "$0")/../.."
D=out/tekken3-shorts; mkdir -p $D
python3 scripts/tekken3-shorts/check.py
SLUG=(x impossible-ps1-port biggest-graphical-trick volleyball-mode ps1-had-more)
for n in ${@:-1 2 3 4}; do
  raw=$D/short$n-raw.mkv
  scripts/agent/quiet.sh npx remotion render T3-Short$n $raw --codec=h264 --crf=17 --audio-codec=pcm-16 --pixel-format=yuv420p --concurrency=4 --gl=angle --log=error
  ffmpeg -loglevel error -y -i $raw -vn -c:a pcm_s24le $D/short$n-mix.wav
  J=$(ffmpeg -hide_banner -i $D/short$n-mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
  out=$D/tekken3-short$n-${SLUG[$n]}-1080x1920-60fps.mp4
  ffmpeg -loglevel error -y -i $raw -i $D/short$n-mix.wav -map 0:v -map 1:a -af "$AF" -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest $out
  echo "$out"; ffmpeg -hide_banner -i $out -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:"
done
