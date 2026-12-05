#!/usr/bin/env bash
# Chunked, resumable render of "The Darkest Secrets of The Binding of Isaac".
# Renders silent H.264 chunks (skips chunks that already exist), concatenates them losslessly,
# then muxes the mastered WAV as AAC 320k. Output: out/isaac/the-darkest-secrets-of-the-binding-of-isaac.mp4
# V2: COMP=IsaacDarkestSecretsV2 OUTDIR=out/isaac-v2 MASTER=public/productions/isaac/audio/master_v2.wav NAME=the-darkest-secrets-of-the-binding-of-isaac-v2
set -euo pipefail
cd "$(dirname "$0")/.."
COMP=${COMP:-IsaacDarkestSecrets}
OUT=${OUTDIR:-out/isaac}; mkdir -p "$OUT/chunks"
MASTER=${MASTER:-public/productions/isaac/audio/master.wav}
NAME=${NAME:-the-darkest-secrets-of-the-binding-of-isaac}
TOTAL=$(node -e "console.log(require('./src/productions/isaac/timeline.json').total)")
CH=${CHUNK:-1800}
CONC=${CONC:-4}
[ -d build ] || npx remotion bundle --out-dir=build
i=0; s=0
while [ $s -lt $TOTAL ]; do
  e=$(( s + CH - 1 )); [ $e -ge $TOTAL ] && e=$(( TOTAL - 1 ))
  f=$(printf "$OUT/chunks/c%02d.mp4" $i)
  if [ ! -s "$f" ]; then
    echo "[render] chunk $i frames $s-$e"
    npx remotion render build "$COMP" "$f.tmp.mp4" --frames=$s-$e --props='{"audio":false}' --muted \
      --concurrency=$CONC --crf=17 --x264-preset=medium --log=error
    mv "$f.tmp.mp4" "$f"
  fi
  i=$(( i + 1 )); s=$(( e + 1 ))
done
ls $OUT/chunks/c*.mp4 | grep -v tmp | sed "s#^$OUT/chunks/#file '#; s#\$#'#" > $OUT/chunks/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $OUT/chunks/list.txt -c copy $OUT/video.mp4
ffmpeg -y -loglevel error -i $OUT/video.mp4 -i "$MASTER" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT/$NAME.mp4"
echo "[done] $OUT/$NAME.mp4"
