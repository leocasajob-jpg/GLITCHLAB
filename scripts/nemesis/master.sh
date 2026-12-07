#!/usr/bin/env bash
# Audio master for a rendered Nemesis MP4: two-pass loudnorm to -14 LUFS, -1 dBTP ceiling.
# The video stream is copied untouched. Usage: scripts/nemesis/master.sh out/nemesis/<file>.mp4
set -euo pipefail
in="$1"; tmp="${in%.mp4}.master.mp4"
stats=$(ffmpeg -hide_banner -nostats -i "$in" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | grep "\"$1\"" | sed -E 's/.*: "([^"]+)".*/\1/'; }
ffmpeg -hide_banner -nostats -loglevel error -y -i "$in" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -movflags +faststart "$tmp"
mv "$tmp" "$in"
