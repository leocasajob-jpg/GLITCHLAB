#!/usr/bin/env bash
# Delivery checks for a master: streams, frame count, full decode, black frames, loudness, faststart, subtitles.
#   scripts/production/verify-master.sh out/<slug>/master.mp4 [subtitles.srt]
set -eu
[ $# -ge 1 ] || { echo "usage: $0 <master.mp4> [subtitles.srt]"; exit 2; }
f="$1"; srt="${2:-}"
ffprobe -v error -show_entries format=duration,size:stream=codec_type,codec_name,profile,level,width,height,pix_fmt,r_frame_rate,sample_rate,channels,duration -of compact "$f"
echo "frames decoded: $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$f")"
err=$(ffmpeg -nostdin -v error -xerror -i "$f" -f null - 2>&1) && [ -z "$err" ] && echo "full decode: no errors" || { echo "DECODE ERRORS: $err"; exit 1; }
echo "black segments: $(ffmpeg -nostdin -hide_banner -i "$f" -vf blackdetect=d=0.03:pix_th=0.06 -an -f null - 2>&1 | grep -c black_start || true)"
ffmpeg -nostdin -hide_banner -nostats -i "$f" -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|LRA|Peak):"
head -c 40 "$f" | grep -aq ftyp && python3 -I - "$f" <<'P'
import sys
d=open(sys.argv[1],'rb').read(); print('faststart:', 0<d.find(b'moov')<d.find(b'mdat'))
P
[ -n "$srt" ] || exit 0
python3 -I - "$srt" <<'P'
import re,sys
c=[b.split('\n') for b in open(sys.argv[1],encoding='utf-8').read().strip().split('\n\n')]
s=lambda t:sum(float(x)*k for x,k in zip(t.replace(',','.').split(':'),(3600,60,1)))
q=[(*map(s,b[1].split(' --> ')),b[2:]) for b in c]
print('subtitles:',len(q),'| overlaps:',sum(a[1]>b[0] for a,b in zip(q,q[1:])),'| max line:',max(len(l) for x in q for l in x[2]),'| max lines:',max(len(x[2]) for x in q),'| last ends',q[-1][1])
print('fastest: %.1f characters/s'%max(sum(map(len,l))/(z-a) for a,z,l in q))
P
