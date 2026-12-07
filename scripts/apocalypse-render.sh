#!/usr/bin/env bash
# Chunked, resumable render of "When Players Become the Apocalypse".
# Renders silent H.264 chunks (skips chunks that already exist), concatenates them losslessly,
# then muxes the mastered WAV (audio-src/build_audio.py) as AAC 320k.
# Output: out/apocalypse/when-players-become-the-apocalypse.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
COMP=WhenPlayersBecomeTheApocalypse
OUT=${OUTDIR:-out/apocalypse}; mkdir -p "$OUT/chunks"
MASTER=public/productions/apocalypse/audio/master.wav
NAME=when-players-become-the-apocalypse
TOTAL=$(node -e "console.log(require('./src/productions/apocalypse/timeline.json').total)")
CH=${CHUNK:-1800}
CONC=${CONC:-4}
BROWSER=${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
[ -d build ] || npx remotion bundle --out-dir=build
i=0; s=0
while [ $s -lt $TOTAL ]; do
  e=$(( s + CH - 1 )); [ $e -ge $TOTAL ] && e=$(( TOTAL - 1 ))
  f=$(printf "$OUT/chunks/c%02d.mp4" $i)
  if [ ! -s "$f" ]; then
    echo "[render] chunk $i frames $s-$e"
    npx remotion render build "$COMP" "$f.tmp.mp4" --frames=$s-$e --props='{"audio":false}' --muted \
      --concurrency=$CONC --crf=17 --x264-preset=medium --log=error --browser-executable="$BROWSER" --gl=angle
    mv "$f.tmp.mp4" "$f"
  fi
  i=$(( i + 1 )); s=$(( e + 1 ))
done
ls $OUT/chunks/c*.mp4 | grep -v tmp | sed "s#^$OUT/chunks/#file '#; s#\$#'#" > $OUT/chunks/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/chunks/list.txt -c copy $OUT/video.mp4
ffmpeg -y -loglevel error -i $OUT/video.mp4 -i "$MASTER" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT/$NAME.mp4"
echo "[done] $OUT/$NAME.mp4"
