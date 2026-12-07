"""Narration for "When Players Become the Apocalypse": Kokoro-82M (Apache-2.0) via kokoro-onnx (MIT).

Same voice as the GLITCHLAB Dreamcast test (oq35ru cut) and the Isaac documentary: am_michael, speed 0.97.
Usage: python gen_vo.py <kokoro_dir with model.onnx + voices.npz> <out_dir> [voice] [speed]
model.onnx = npm kokoro-q8-shards parts 0-5 concatenated (sha256 fbae9257...a1478); voices from npm kokoro-js.

SAY only changes what the synthesiser reads (pronunciation); script.json keeps the approved wording.
"""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro

SAY = [
    ("Zul'Gurub", "Zool Goo-rub"),
    ("Titanomachy", "Titan-ommakee"),
    ("ISK", "isk"),
    ("2014", "twenty fourteen"),
    ("2005", "two thousand five"),
]

kdir, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else 'am_michael'
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 0.97
here = os.path.dirname(os.path.abspath(__file__))
k = Kokoro(f'{kdir}/model.onnx', f'{kdir}/voices.npz')
os.makedirs(out, exist_ok=True)
dur = {}
for seg in json.load(open(f'{here}/script.json')):
    for i, line in enumerate(seg['lines']):
        spoken = line
        for a, b in SAY:
            spoken = spoken.replace(a, b)
        a, sr = k.create(spoken, voice=voice, speed=speed, lang='en-us')
        name = f"{seg['id']}_{i:02d}"
        sf.write(f'{out}/{name}.wav', a, sr)
        dur[name] = round(len(a) / sr, 3)
        print(name, dur[name], flush=True)
json.dump(dur, open(f'{out}/durations.json', 'w'), indent=1)
