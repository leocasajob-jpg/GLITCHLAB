"""Generate per-line narration with Kokoro-82M (Apache-2.0) via kokoro-onnx.
Usage: python gen_vo.py <kokoro_dir with model.onnx + voices.npz> <out_dir> [voice] [speed]
model.onnx = npm kokoro-q8-shards parts joined (sha256 fbae9257...); voices from npm kokoro-js.
"""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro

kdir, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'am_michael'
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 0.97
here = os.path.dirname(os.path.abspath(__file__))
k = Kokoro(f'{kdir}/model.onnx', f'{kdir}/voices.npz')
os.makedirs(out, exist_ok=True)
dur = {}
for seg in json.load(open(f'{here}/script.json')):
    for i, line in enumerate(seg['lines']):
        a, sr = k.create(line, voice=voice, speed=speed, lang='en-us')
        name = f"{seg['id']}_{i:02d}"
        sf.write(f'{out}/{name}.wav', a, sr)
        dur[name] = round(len(a) / sr, 3)
        print(name, dur[name], flush=True)
json.dump(dur, open(f'{out}/durations.json', 'w'), indent=1)
