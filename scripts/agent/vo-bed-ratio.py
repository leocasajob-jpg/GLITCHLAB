"""Voice-over intelligibility check: how far the narration sits above everything else, line by line.

Subtracts the narration stem (placed on the final timeline) from the full mix, then compares RMS of
voice vs bed (music + SFX + game sound) inside each narration span. Aim for a median >= 12 dB and
no line under ~8 dB (lower than that, words get masked, especially with a TTS voice).

Usage: /opt/tts/venv/bin/python -I scripts/agent/vo-bed-ratio.py <mix.wav> <narration.wav> <timeline.json>
timeline.json needs fps and beats[{id, voAt, voDur}] in frames.
"""
import json, sys
import numpy as np, soundfile as sf

mix, sr = sf.read(sys.argv[1]); vo, sr2 = sf.read(sys.argv[2]); tl = json.load(open(sys.argv[3]))
assert sr == sr2, 'resample one file first'
mono = lambda x: x.mean(1) if x.ndim > 1 else x
mix, vo = mono(mix), mono(vo)
n = min(len(mix), len(vo)); mix, vo = mix[:n], vo[:n]
spans = [(b['id'], int(b['voAt'] / tl['fps'] * sr), int((b['voAt'] + b['voDur']) / tl['fps'] * sr)) for b in tl['beats'] if b.get('voAt') is not None]
idx = np.concatenate([np.arange(a, e) for _, a, e in spans])
g = np.dot(mix[idx], vo[idx]) / np.dot(vo[idx], vo[idx])  # level of the voice inside the mix
bed = mix - g * vo
db = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
r = sorted((db(g * vo[a:e]) - db(bed[a:e]), i) for i, a, e in spans)
print(f'voice gain in mix {g:.2f}; VO over bed: median {np.median([d for d, _ in r]):.1f} dB')
print('lowest:', ', '.join(f'{i} {d:.1f}' for d, i in r[:6]))
