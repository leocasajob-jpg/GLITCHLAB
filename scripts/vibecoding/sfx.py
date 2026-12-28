"""Original effects of the episode (no music): dry hits, ticks, reel, whooshes, synthesised with numpy at the cues of timeline.json.
  /opt/tts2/venv/bin/python -I scripts/vibecoding/sfx.py -> public/vibecoding/audio/sfx.wav (48 kHz stereo)"""
import json, os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(R, 'src/productions/vibecoding/timeline.json')))
SR = 48000; N = int(TL['total'] * SR); bus = np.zeros((2, N), np.float32); rng = np.random.default_rng(5)
T = lambda d: np.arange(int(d * SR)) / SR
def flt(x, k, f): f = np.atleast_1d(f) / (SR / 2); return sosfilt(butter(2, f if len(f) > 1 else f[0], k, output='sos'), x)
def nz(d): return rng.standard_normal(int(d * SR))
def put(t, x, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    x = x[:N - i] * g; a = (pan + 1) * np.pi / 4
    bus[0, i:i + len(x)] += x * np.cos(a) * 1.41; bus[1, i:i + len(x)] += x * np.sin(a) * 1.41
def thud(f=70, v=1.0):
    t = T(0.32); return v * (np.sin(2 * np.pi * np.cumsum(f + 130 * np.exp(-t * 45)) / SR) * np.exp(-t * 15) * 0.8 + flt(nz(0.32), 'bandpass', [900, 5200]) * np.exp(-t * 70) * 0.5)
def blip(f, d=0.07, v=0.3):
    t = T(d); return v * np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 38) * 0.5 + v * np.sin(2 * np.pi * f * t) * np.exp(-t * 30) * 0.5
def whoosh(d=0.5, v=0.3):
    t = T(d); e = np.sin(np.pi * t / d) ** 2; x = nz(d); a, b = flt(x, 'bandpass', [300, 900]), flt(x, 'bandpass', [1500, 4500]); k = t / d; return v * e * (a * (1 - k) + b * k)
for name, t in TL['sfx']:
    if name == 'hit': put(t, thud(), 0.5)
    elif name == 'hit2': put(t, thud(105), 0.5); put(t, blip(660, 0.09), 0.5)
    elif name == 'tick': put(t, blip(1250, 0.05), 0.42)
    elif name == 'pop': put(t, blip(520, 0.06), 0.42); put(t + 0.035, blip(780, 0.06), 0.32)
    elif name == 'whoosh': put(t, whoosh(), 0.55)
    elif name == 'erase': put(t, whoosh(0.35), 0.45); put(t + 0.3, blip(240, 0.12), 0.4)
    elif name == 'swarm':
        for i in range(30): put(t + i * 0.0367, blip(200 + rng.integers(0, 160), 0.04), 0.13, rng.uniform(-0.8, 0.8))
    elif name in ('sweepA', 'sweepB'):  # the silent counts: one dry tap per mark, left = top line, right = bottom line
        for v in (0, 1, 2, 3): put(t + 0.1 + (v + 0.15) / 3.35 * 2.6, blip(900, 0.05), 0.45, -0.6)
        for v in ((0, .4, 1, 2, 3) if name == 'sweepA' else (0, .4, 2, 3)): put(t + 0.1 + (v + 0.15) / 3.35 * 2.6, blip(560, 0.06), 0.45, 0.6)
    elif name == 'spin':
        for i in range(16): put(t + i * 0.055 * (1 + i * 0.03), blip(330 + 25 * (i % 3), 0.03), 0.24)
        for i in range(3): put(t + 1.25 + i * 0.23, thud(140, 0.5), 0.3)
    elif name == 'chain':
        for i in range(8): put(t + 0.27 + i * 0.32, blip(300 + i * 45, 0.07), 0.2 + i * 0.02)
    elif name == 'shot': put(t, blip(1500, 0.05), 0.3); put(t, whoosh(0.25), 0.3)
    elif name == 'freeze': x = blip(420, 0.5); d = T(0.5); put(t, np.sin(2 * np.pi * np.cumsum(520 * np.exp(-d * 5)) / SR) * np.exp(-d * 7) * 0.5, 0.45)
    elif name == 'type':
        for i in range(14): put(t + i * 0.058, blip(1700 + rng.integers(0, 300), 0.02), 0.2)
    elif name == 'fall': d = T(0.6); put(t, np.sin(2 * np.pi * np.cumsum(600 - 700 * d) / SR) * np.exp(-d * 3) * 0.3, 0.4)
    elif name == 'page': put(t, whoosh(0.32, 0.4), 0.5)
    else: raise SystemExit(name)
# room tone so the directed silences never sound like a dropout, and a soft outdoor wind while the game is left alone on screen
tone = flt(nz(TL['total']), 'bandpass', [90, 900])[:N]; tone *= 10 ** (-62 / 20) / np.std(tone); bus += tone
ex = next(s for s in TL['shots'] if s['beat'] == 'g4'); a, b = (ex['f1'] - 6.6 * 60) / 60, ex['f1'] / 60 + 0.3
d = T(b - a); w = flt(nz(b - a), 'bandpass', [180, 760])[:len(d)]; w /= np.std(w)
w *= 10 ** (-37 / 20) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.21 * d)) * np.clip(d / 1.2, 0, 1) * np.clip((d[-1] - d) / 0.6, 0, 1); put(a, w)
t0, t1 = TL['intro'] / 60, TL['intro'] / 60 + 3  # the official intro plays exactly as delivered
bus[:, int(t0 * SR):int(t1 * SR)] = 0
bus = np.tanh(bus * 1.0)
os.makedirs(os.path.join(R, 'public/vibecoding/audio'), exist_ok=True)
sf.write(os.path.join(R, 'public/vibecoding/audio/sfx.wav'), bus.T, SR, subtype='PCM_16'); print('sfx', len(TL['sfx']), 'cues, peak', round(float(abs(bus).max()), 2))
