import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
import os
S=sys.argv[1]; voice=sys.argv[2]; out=sys.argv[3]
vd={}
for v in ['am_michael','am_onyx','am_fenrir','bm_george','bm_fable','am_puck','am_adam','bm_lewis']:
    vd[v]=np.fromfile(f'{S}/kj/package/voices/{v}.bin',dtype=np.float32).reshape(-1,1,256)
np.savez(f'{S}/voices.npz',**vd)
k=Kokoro(f'{S}/model.onnx',f'{S}/voices.npz')
lines=[l.strip() for l in open(sys.argv[4]) if l.strip()]
os.makedirs(out,exist_ok=True)
for i,l in enumerate(lines):
    a,sr=k.create(l,voice=voice,speed=float(sys.argv[5]) if len(sys.argv)>5 else 1.0,lang='en-us')
    sf.write(f'{out}/vo{i:02d}.wav',a,sr); print(i,round(len(a)/sr,2),l)
