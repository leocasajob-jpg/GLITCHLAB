#!/usr/bin/env bash
# Audio master for a rendered Nemesis MP4: static gain to -14 LUFS, then a peak limiter
# run at 4x sample rate (approximates true peak) with a -1.5 dB ceiling.
# The video stream is copied untouched. Usage: scripts/nemesis/master.sh out/nemesis/<file>.mp4
set -euo pipefail
in="$1"; tmp="${in%.mp4}.master.mp4"
I=$(ffmpeg -hide_banner -nostats -i "$in" -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}')
gain=$(awk -v i="$I" 'BEGIN{printf "%.2f", -14 - i}')
ffmpeg -hide_banner -nostats -loglevel error -y -i "$in" -c:v copy \
  -af "volume=${gain}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=false,aresample=48000" \
  -c:a aac -b:a 192k -movflags +faststart "$tmp"
mv "$tmp" "$in"
echo "master: measured ${I} LUFS, gain ${gain} dB"
