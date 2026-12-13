#!/bin/bash
set -e
cd /home/user/GLITCHLAB
mkdir -p exports/bioshock/shorts
N=(x GLITCHLAB_BioShock_Short_1_Rapture_1080x1920 GLITCHLAB_BioShock_Short_2_Why_BioShock_Felt_Different_1080x1920 GLITCHLAB_BioShock_Short_3_BioShock_Is_Back_1080x1920)
for n in 1 2 3; do
  raw=out/shorts/raw$n.mov
  scripts/agent/quiet.sh npx remotion render BioShockShort$n $raw --concurrency=4 --crf=16 --codec=h264 --audio-codec=pcm-16 --audio-bitrate=320k 2>&1 | tail -3 || true
  [ -f $raw ] || { echo "render $n failed"; exit 1; }
  m=$(ffmpeg -nostdin -i $raw -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
  get(){ echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  ffmpeg -nostdin -y -loglevel error -i $raw -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" -c:a aac -b:a 320k -movflags +faststart exports/bioshock/shorts/${N[$n]}.mp4
  echo "done $n"
done
