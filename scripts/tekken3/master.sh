#!/bin/bash
# Joins the silent master parts (RES=1440 default, or 2160), normalises the Remotion mix to -14 LUFS / -1 dBTP (two-pass loudnorm), muxes AAC.
set -euo pipefail
cd "$(dirname "$0")/../.."
D=out/tekken3-ps1
RES=${RES:-1440}
ls $D/parts$RES/p*.mp4 | sort | sed "s#^#file '$PWD/#;s#\$#'#" > $D/parts.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i $D/parts.txt -c copy $D/video.mp4
J=$(ffmpeg -hide_banner -i $D/mix-raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
ffmpeg -loglevel error -y -i $D/mix-raw.wav -af "$AF" -c:a pcm_s24le $D/mix-14lufs.wav
ffmpeg -loglevel error -y -i $D/video.mp4 -i $D/mix-14lufs.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest $D/tekken3-ps1-master-${RES}p.mp4
ffmpeg -hide_banner -i $D/tekken3-ps1-master-${RES}p.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:|LRA:"
