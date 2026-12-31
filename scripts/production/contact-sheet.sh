#!/usr/bin/env bash
# One picture instead of many frames: every cut at -2/-1/0/+1, or chosen frames.
#   scripts/production/contact-sheet.sh cuts  <video> <timeline.json> <out.png>
#   scripts/production/contact-sheet.sh frames <video> <out.png> 30 160 420 ...
set -eu
mode="${1:-}"
case "$mode" in
	cuts)
		video="$2"; out="$4"; cols=4
		list=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print(*[f+k for f in sorted(set(d['cut'].values())) if 2<f<d['frames'] for k in (-2,-1,0,1)])" "$3") ;;
	frames) video="$2"; out="$3"; shift 3; list="$*"; cols=3 ;;
	*) sed -n 2,4p "$0"; exit 2 ;;
esac
n=$(echo $list | wc -w); [ "$n" -gt 0 ] || { echo "no frames"; exit 2; }
sel=$(for f in $list; do printf 'eq(n\\,%d)+' "$f"; done)
ffmpeg -nostdin -v error -y -i "$video" -vf "select='${sel%+}',scale=640:-2,tile=${cols}x$(( (n + cols - 1) / cols )):padding=4" -fps_mode vfr -frames:v 1 "$out"
echo "$out: $n frames, left to right: $list"
