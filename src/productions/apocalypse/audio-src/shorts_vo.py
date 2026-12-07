"""Shorts narration: one WAV per sentence, same Kokoro voice as the long film (am_michael, 0.97).
Usage: python shorts_vo.py <kokoro_dir> <out_dir>"""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro

SAY = [("Zul'Gurub", "Zool Goo-rub"), ("ISK", "isk"), ("2014", "twenty fourteen"), ("2005", "two thousand five"),
       ("2007", "two thousand seven"), ("2011", "twenty eleven"), ("B-R5RB", "B R5 R B")]
kdir, out = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
k = Kokoro(f'{kdir}/model.onnx', f'{kdir}/voices.npz')
os.makedirs(out, exist_ok=True)
dur = {}
for s in json.load(open(f'{here}/../shorts/script.json')):
    for i, line in enumerate(s['sentences']):
        spoken = line
        for a, b in SAY:
            spoken = spoken.replace(a, b)
        a, sr = k.create(spoken, voice='am_michael', speed=0.97, lang='en-us')
        name = f"{s['id']}_{i:02d}"
        sf.write(f'{out}/{name}.wav', a, sr)
        dur[name] = round(len(a) / sr, 3)
json.dump(dur, open(f'{out}/durations.json', 'w'), indent=1)
for sid in sorted({n[:2] for n in dur}):
    print(sid, round(sum(v for n, v in dur.items() if n.startswith(sid)), 1), 's speech')
