#!/usr/bin/env bash
# Isaac V3 (publication cut) = V2 render, graded per segment (v3/grade.json) + GLITCHLAB intro after the
# opening hook + GLITCHLAB outro / end screen. Assembled with FFmpeg from existing renders (no full re-render).
# Needs: out/isaac-v2/the-darkest-secrets-of-the-binding-of-isaac-v2.mp4 (scripts/isaac-render.sh, V2 vars)
#        out/glitchlab/glitchlab-intro.mp4, out/glitchlab/glitchlab-outro.mp4 (npx remotion render GlitchlabIntro|GlitchlabOutro)
#        public/productions/isaac/audio/master_v2.wav (audio-src/build_audio_v2.py)
set -euo pipefail
cd "$(dirname "$0")/.."
V2=out/isaac-v2/the-darkest-secrets-of-the-binding-of-isaac-v2.mp4
IN=out/glitchlab/glitchlab-intro.mp4; OUTRO=out/glitchlab/glitchlab-outro.mp4
WAV=public/productions/isaac/audio/master_v2.wav
OUT=out/isaac-v3; mkdir -p $OUT
CUT_F=$(node -e "const t=require('./src/productions/isaac/timeline.json');const s=t.segs.find(x=>x.id==='t0');console.log(s.from-10)")  # before the title crossfade
CUT=$(node -e "console.log(($CUT_F/30).toFixed(6))")
END=$(node -e "console.log((require('./src/productions/isaac/timeline.json').total/30).toFixed(6))")  # master_v2.wav has a 2 s tail pad
# piecewise gamma(t) over V2 time, ramped 0.4 s into each segment
GEXPR=$(node -e "
const t=require('./src/productions/isaac/timeline.json'),g=require('./src/productions/isaac/v3/grade.json').segs;
let e='1.06';for(let i=t.segs.length-1;i>=0;i--){const s=t.segs[i],a=(s.from-10)/30,b=i<t.segs.length-1?(t.segs[i+1].from-10)/30:1e6;
const p=i?g[t.segs[i-1].id].gamma:g[s.id].gamma,c=g[s.id].gamma;
e='if(lt(t,'+b.toFixed(3)+'),'+p+'+('+(c-p).toFixed(3)+')*min(1,(t-'+a.toFixed(3)+')/0.4),'+e+')';}
console.log(e)")
ffmpeg -nostdin -y -loglevel error -i "$V2" -i "$IN" -i "$OUTRO" -i "$WAV" -filter_complex "
[0:v]eq=gamma='$GEXPR':eval=frame,split[va][vb];
[va]trim=end=$CUT,setpts=PTS-STARTPTS[v0];
[vb]trim=start=$CUT:end=$END,setpts=PTS-STARTPTS[v2];
[1:v]setpts=PTS-STARTPTS,format=yuv420p[v1];[2:v]setpts=PTS-STARTPTS,format=yuv420p[v3];
[v0][v1][v2][v3]concat=n=4:v=1:a=0,format=yuv420p[v];
[3:a]asplit[aa][ab];
[aa]atrim=end=$CUT,asetpts=PTS-STARTPTS,afade=t=out:st=$(node -e "console.log($CUT-0.45)"):d=0.45[a0];
[ab]atrim=start=$CUT:end=$END,asetpts=PTS-STARTPTS,afade=t=in:d=0.08[a2];
[1:a]aresample=48000,asetpts=PTS-STARTPTS,volume=0.9[a1];[2:a]aresample=48000,asetpts=PTS-STARTPTS[a3];
[a0][a1][a2][a3]concat=n=4:v=0:a=1[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf ${CRF:-19} -pix_fmt yuv420p -r 30 -c:a aac -b:a 320k -ar 48000 -movflags +faststart \
 "$OUT/the-darkest-secrets-of-the-binding-of-isaac-final.mp4"
echo "[done] $OUT/the-darkest-secrets-of-the-binding-of-isaac-final.mp4 (intro inserted at V2 frame $CUT_F)"
