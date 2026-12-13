"""GLITCHLAB logo sting sound design (original, fully synthesised; no samples).
Usage: python scripts/brand/build_sting_audio.py -> public/glitchlab/brand/sting.wav (48 kHz stereo, 2.0 s)
Cue frames (30 fps) mirror STING_CUES in src/glitchlab/branding/Official.tsx:
  0 power blip · 2-14 glass draws (rising sweep, glitch bursts 3/5/7) · 10-30 digital liquid (bubbling, bloops)
  26-40 pixels lock (accelerating ticks) · 40 hit + GLITCHLAB sonic logo (E5 -> B5 ping) · 48-60 settle
"""
import os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
D = 2.0
rng = np.random.default_rng(2026)
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'glitchlab', 'brand')
os.makedirs(OUT, exist_ok=True)

def F(fr): return fr / 30
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, fc): return sosfilt(butter(2, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc): return sosfilt(butter(2, fc, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def place(buf, s, t, g=1.0, pan=0.0):
    i = int(t * SR); j = min(len(buf), i + len(s))
    if j <= i: return
    buf[i:j, 0] += s[: j - i] * g * np.sqrt(0.5 * (1 - pan)) * 1.414
    buf[i:j, 1] += s[: j - i] * g * np.sqrt(0.5 * (1 + pan)) * 1.414

def click(f=3000, d=0.03):
    t = tt(d); return bp(rng.standard_normal(len(t)), f * 0.6, f * 1.4) * np.exp(-t * 160)
def blip(f, d=0.07):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 45) * np.minimum(1, t * 800)
def bloop(f0, f1, d=0.11):
    # bubble: sine gliding up, soft attack
    t = tt(d); fr = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / d) ** 1.5
def crush(d=0.12, f=900):
    t = tt(d); sq = np.sign(np.sin(2 * np.pi * f * t * (1 + 8 * t)))
    gate = (np.floor(t * 90) % 2) * np.exp(-t * 18)
    return lp(sq * gate, 6000) * 0.45 + hp(rng.standard_normal(len(t)), 3500) * gate * 0.35
def sweep(d, f0, f1):
    t = tt(d); fr = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) * 0.5 + np.sign(np.sin(ph * 0.5)) * 0.12) * (t / d) ** 1.6
def boom(d=0.9, f0=70, f1=32):
    t = tt(d); fr = f1 + (f0 - f1) * np.exp(-t * 9); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4)
    return np.tanh((s + lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 25) * 0.7) * 2.0) * 0.8
def tone(f, d, shape='tri'):
    t = tt(d); ph = (f * t) % 1
    w = 2 * np.abs(2 * ph - 1) - 1 if shape == 'tri' else np.sin(2 * np.pi * f * t)
    return w * np.exp(-t * 5) * np.minimum(1, t * 400)
def ping(d=0.66):  # GLITCHLAB sonic logo: E5 -> B5, with a short digital echo
    out = np.zeros(int(d * SR))
    for f, t0 in ((659.26, 0.0), (987.77, 0.12)):
        s = tone(f, 0.6) * 0.5 + tone(f * 2, 0.6, 'sin') * 0.12
        for e in range(3):
            i = int((t0 + e * 0.16) * SR); j = min(len(out), i + len(s))
            if j > i: out[i:j] += s[: j - i] * (0.45 ** e)
    return out

buf = np.zeros((int(D * SR), 2))
# power blip
place(buf, click(2600) + 0.4 * blip(1800, 0.03)[: len(click(2600))], F(0), 0.6)
# glass draws: rising sweep + three glitch bursts in sync with the opening slices
place(buf, sweep(F(14) - F(2), 220, 1900), F(2), 0.28)
for k, fr in enumerate((3, 5, 7)):
    place(buf, crush(0.07, 600 + 400 * k), F(fr), 0.55 - 0.1 * k, (-0.4, 0.4, 0.0)[k])
# digital liquid: filtered bubbling bed + rising bloops
bed_t = tt(F(30) - F(10)); bed = bp(rng.standard_normal(len(bed_t)), 300, 1400)
bed *= (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * bed_t))) * np.sin(np.pi * bed_t / bed_t[-1]) ** 0.7
place(buf, bed, F(10), 0.18)
for k, fr in enumerate((14, 17, 20, 23, 26, 29, 32)):
    place(buf, bloop(260 + 60 * k, 520 + 90 * k), F(fr), 0.32, (k % 3 - 1) * 0.35)
# pixels lock: accelerating ticks
tk = 26.0; gap = 1.9
while tk < 40:
    place(buf, click(5200, 0.012), F(tk), 0.35, rng.uniform(-0.5, 0.5)); tk += gap; gap = max(0.55, gap * 0.82)
# hit + sonic logo
H = F(40)
place(buf, boom(), H, 0.85)
place(buf, crush(0.1, 1300), H, 0.5, -0.3); place(buf, crush(0.1, 1700), H + 0.015, 0.45, 0.3)
place(buf, ping(), H + 0.02, 0.7)
# short room + fade-out of the last 120 ms
n = int(0.6 * SR); ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n)); ir = lp(ir, 6000); ir /= np.sqrt(np.sum(ir ** 2))
for ch in range(2): buf[:, ch] = buf[:, ch] * 0.85 + fftconvolve(buf[:, ch], ir)[: len(buf)] * 0.15
fade = int(0.12 * SR); buf[-fade:] *= np.linspace(1, 0, fade)[:, None]
buf = hp(buf.T, 25).T

raw = os.path.join(OUT, 'sting_raw.wav'); sf.write(raw, buf.astype(np.float32), SR, subtype='FLOAT')
# master: compressor + limiter, then -4 dB so the sting lands near -14 LUFS (loudnorm is unreliable on 2 s)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af',
                'acompressor=threshold=-18dB:ratio=3:attack=3:release=120,alimiter=limit=0.89:level=false,dynaudnorm=f=150:g=3:p=0.89,volume=-4dB',
                '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(OUT, 'sting.wav')], check=True)
os.remove(raw)
print('wrote', os.path.normpath(os.path.join(OUT, 'sting.wav')))
