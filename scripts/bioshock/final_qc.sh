#!/usr/bin/env bash
# Final QC of the delivered master: format, loudness / true peak, black and frozen spans, sampled-frame contact sheets.
# Usage: scripts/bioshock/final_qc.sh <master.mp4>   -> out/bioshock/qc/ (report.txt, sheet-*.jpg)
set -euo pipefail
F=$1; D=out/bioshock/qc; mkdir -p "$D"; R=$D/report.txt; : > "$R"
ffprobe -v error -show_entries stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels,bit_rate:format=duration,size,bit_rate -of default=nw=1 "$F" >> "$R"
echo "--- loudness (EBU R128, true peak)" >> "$R"
ffmpeg -nostdin -hide_banner -i "$F" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|LRA:|Peak:" >> "$R"
echo "--- black spans >= 0.25 s (pix_th 0.08)" >> "$R"
ffmpeg -nostdin -hide_banner -i "$F" -an -vf "scale=320:-2,blackdetect=d=0.25:pix_th=0.08" -f null - 2>&1 | grep -o "black_start.*" >> "$R" || echo "none" >> "$R"
echo "--- frozen spans >= 2 s" >> "$R"
ffmpeg -nostdin -hide_banner -i "$F" -an -vf "scale=320:-2,freezedetect=n=0.003:d=2" -f null - 2>&1 | grep -o "freeze_start.*\|freeze_duration.*" >> "$R" || echo "none" >> "$R"
echo "--- audio clipping (samples at full scale)" >> "$R"
ffmpeg -nostdin -hide_banner -i "$F" -vn -af astats=measure_overall=Peak_level+Number_of_Overruns:measure_perchannel=none -f null - 2>&1 | grep -E "Peak level|Number of" >> "$R" || true
for i in 0 1 2 3; do
  ffmpeg -nostdin -loglevel error -y -ss $((i * 150)) -t 150 -i "$F" -vf "fps=1/5,scale=384:-2,tile=6x5" -frames:v 1 "$D/sheet-$i.jpg"
done
cat "$R"
