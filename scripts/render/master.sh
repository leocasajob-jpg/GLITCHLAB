#!/usr/bin/env bash
# Final master: 2560x1440 60 fps (layout 1920x1080, --scale 4/3), rendered in chunks that resume,
# audio rendered once as WAV, two-pass loudnorm to -14 LUFS / -1.5 dBTP, mux, automatic QC.
# RES=2160 renders a 3840x2160 master (--scale 2) instead; CONC sets the render concurrency (default 4).
# Usage: [PARTS=4] [RES=1440|2160] [CONC=4] scripts/render/master.sh <slug> <CompositionId> [part indexes...]
#   With part indexes, only those chunks are rendered (each job stays under the 2 h background limit);
#   without, all missing chunks, then the audio and the mux. A chunk's .done marker stores its frame range,
#   so a changed edit re-renders the affected chunks. Refuses to start when preflight finds blockers.
set -euo pipefail
SLUG=$1; COMP=$2; shift 2
PARTS=${PARTS:-4}
RES=${RES:-1440}; CONC=${CONC:-4}
case $RES in 1440) SCALE=1.3333333333333333;; 2160) SCALE=2;; *) echo "RES must be 1440 or 2160"; exit 1;; esac
cd "$(dirname "$0")/../.."
python3 -I scripts/production/preflight.py "$SLUG"
[ -f "scripts/$SLUG/prerender.py" ] && python3 "scripts/$SLUG/prerender.py"
D=out/$SLUG; mkdir -p "$D/parts$RES"
TOTAL=$(python3 -c "import json;t=json.load(open('src/productions/$SLUG/timeline.json'));print(t.get('total_frames',t['total']))")
Q=$(( (TOTAL + PARTS - 1) / PARTS ))
IDX=${*:-$(seq 0 $((PARTS - 1)))}
for i in $IDX; do
  a=$(( i * Q )); b=$(( (i + 1) * Q - 1 )); [ $b -ge "$TOTAL" ] && b=$(( TOTAL - 1 ))
  f=$D/parts$RES/p$i.mp4
  [ -s "$f.done" ] && [ "$(cat "$f.done")" = "$a-$b" ] && continue
  pkill -f chrome-headless-shell || true
  scripts/agent/quiet.sh npx remotion render "$COMP" "$f" --frames=$a-$b --muted --scale=$SCALE --concurrency=$CONC --crf=16 && echo "$a-$b" > "$f.done"
done
[ $# -gt 0 ] && exit 0
for i in $(seq 0 $((PARTS - 1))); do [ -s "$D/parts$RES/p$i.mp4.done" ] || { echo "chunk $i missing"; exit 1; }; done
[ -s "$D/mix-raw.wav" ] || scripts/agent/quiet.sh npx remotion render "$COMP" "$D/mix-raw.wav" --codec=wav --concurrency=$CONC
ls "$D"/parts$RES/p*.mp4 | sort -V | sed "s#^#file '$PWD/#;s#\$#'#" > "$D/parts.txt"
ffmpeg -nostdin -loglevel error -y -f concat -safe 0 -i "$D/parts.txt" -c copy "$D/video.mp4"
J=$(ffmpeg -nostdin -hide_banner -i "$D/mix-raw.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
ffmpeg -nostdin -loglevel error -y -i "$D/mix-raw.wav" -af "$AF" -c:a pcm_s24le "$D/mix-14lufs.wav"
ffmpeg -nostdin -loglevel error -y -i "$D/video.mp4" -i "$D/mix-14lufs.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$D/$SLUG-master-${RES}p60.mp4"
python3 -I scripts/production/qc_render.py "$D/$SLUG-master-${RES}p60.mp4" --master
