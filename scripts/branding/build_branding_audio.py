"""GLITCHLAB branding sound design (original, fully synthesised; no samples).
Usage: python scripts/branding/build_branding_audio.py  -> public/glitchlab/branding/{intro,outro}.wav (48 kHz stereo)
Cue frames (30 fps) mirror src/glitchlab/branding/Intro.tsx and Outro.tsx.
The two-note "signal" ping (E5 -> B5) is the GLITCHLAB sonic logo: keep it on every brand moment.
"""
import os, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'glitchlab', 'branding')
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
def click(f=3000, d=0.03): t = tt(d); return bp(rng.standard_normal(len(t)), f * 0.6, f * 1.4) * np.exp(-t * 160)
def sweep(d, f0, f1):
    t = tt(d); fr = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(fr) / SR
    n = rng.standard_normal(len(t)); nb = np.concatenate([bp(n[i:i + 2400], 300 + 6000 * (i / len(t)) ** 2, 600 + 9000 * (i / len(t)) ** 2) for i in range(0, len(t), 2400)])[: len(t)]
    return (np.sin(ph) * 0.35 + nb * 0.6) * (t / d) ** 2
def boom(d=2.5, f0=58, f1=28):
    t = tt(d); fr = f1 + (f0 - f1) * np.exp(-t * 5); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 1.8)
    return np.tanh((s + lp(rng.standard_normal(len(t)), 500) * np.exp(-t * 12) * 0.8) * 1.8) * 0.9
def crush(d=0.28):
    t = tt(d); sq = np.sign(np.sin(2 * np.pi * (220 + 1400 * rng.random()) * t * (1 + 6 * t)))
    gate = (np.floor(t * 70) % 2) * np.exp(-t * 9)
    return lp(sq * gate, 7000) * 0.4 + hp(rng.standard_normal(len(t)), 3000) * gate * 0.3
def tone(f, d, shape='tri'):
    t = tt(d); ph = (f * t) % 1
    w = 2 * np.abs(2 * ph - 1) - 1 if shape == 'tri' else np.sin(2 * np.pi * f * t)
    return w * np.exp(-t * 5) * np.minimum(1, t * 400)
def ping():  # sonic logo
    d = 1.8; out = np.zeros(int(d * SR))
    for k, (f, t0) in enumerate([(659.26, 0.0), (987.77, 0.12)]):
        s = tone(f, 1.2) * 0.5 + tone(f * 2, 1.2, 'sin') * 0.12
        for e in range(4): place2(out, s * (0.5 ** e), t0 + e * 0.18)
    return out
def place2(buf, s, t):
    i = int(t * SR); j = min(len(buf), i + len(s)); buf[i:j] += s[: j - i]
def saw(f, t): return 2 * ((f * t) % 1) - 1
def pad(notes, d, cut=900, att=1.5, rel=1.5, g=0.12):
    t = tt(d); s = sum(saw(f * (1 + dt), t) for f in notes for dt in (-0.004, 0.0, 0.005))
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel)
    return lp(s, cut) * e * g / len(notes)
def stutter(src, n=6, grain=0.06):
    g = src[: int(grain * SR)]; return np.concatenate([g * (0.85 ** k) for k in range(n)])
def zap_down(d=0.16):
    t = tt(d); fr = 1500 * (60 / 1500) ** (t / d); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 8) * 0.5
def master(buf, name, lufs):
    raw = os.path.join(OUT, name + '_raw.wav'); sf.write(raw, buf.astype(np.float32), SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af',
                    f'acompressor=threshold=-16dB:ratio=3:attack=5:release=150,loudnorm=I={lufs}:TP=-1.0:LRA=9', '-ar', '48000',
                    '-c:a', 'pcm_s16le', os.path.join(OUT, name + '.wav')], check=True)
    os.remove(raw)

def reverb(x, secs=2.2, mix=0.3):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 6, n)); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    from scipy.signal import fftconvolve
    return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix

# ------------------------------------------------------------------ intro (3.5 s)
D = 3.5; buf = np.zeros((int(D * SR), 2))
place(buf, click(2500) + 0.3 * tone(2000, 0.08, 'sin')[: len(click(2500))], F(4), 0.7)
place(buf, sweep(F(30) - F(8), 180, 2400), F(8), 0.6)
H = F(34)
hit = boom(); place(buf, hit, H, 1.0)
place(buf, crush(), H, 0.7, -0.3); place(buf, crush(), H + 0.02, 0.6, 0.3)
place(buf, ping(), H + 0.05, 0.75)
place(buf, pad([146.83, 174.61, 220.0, 293.66], D - H, cut=1400, att=0.05, rel=1.2, g=0.5) * np.exp(-tt(D - H) * 0.9), H, 0.6)
for fr in (52, 66): place(buf, crush(0.08), F(fr), 0.35, (-1) ** fr * 0.4)
place(buf, stutter(crush(0.3) + boom(0.3) * 0.5), F(78), 0.5)
place(buf, zap_down(), F(99), 0.7)
buf[:, 0] = reverb(buf[:, 0]); buf[:, 1] = reverb(buf[:, 1])
master(buf, 'intro', -15)

# ------------------------------------------------------------------ outro (18 s)
D = 18.0; buf = np.zeros((int(D * SR), 2))
chords = [[146.83, 174.61, 220.0], [116.54, 146.83, 174.61], [174.61, 220.0, 261.63], [130.81, 164.81, 196.0]]
for i, c in enumerate(chords): place(buf, pad(c, 5.2, cut=700 + i * 120, att=1.8, rel=1.8, g=0.5), i * 4.4, 0.55, (-1) ** i * 0.2)
t = tt(D); drone = np.sin(2 * np.pi * 36.7 * t) * 0.18 * np.minimum(1, t / 2) * np.minimum(1, (D - t) / 2)
place(buf, drone, 0, 1.0)
place(buf, sweep(F(16) - F(2), 200, 2000), F(2), 0.5)
place(buf, boom(1.8, 60, 30), F(18), 0.7); place(buf, crush(0.2), F(18), 0.5); place(buf, ping(), F(22), 0.65)
for k in range(50): place(buf, click(4000, 0.02), F(70) + k * (F(120) - F(70)) / 50, 0.18, 0.3)
fr = 80
while fr < 540 - 20:
    place(buf, boom(0.5, 70, 40) * 0.6, F(fr), 0.45); fr += 60
for fr in (100, 250, 400): place(buf, crush(0.08), F(fr), 0.3, 0.3)
place(buf, zap_down(), D - 0.4, 0.5)
buf[:, 0] = reverb(buf[:, 0], 3.0, 0.35); buf[:, 1] = reverb(buf[:, 1], 3.0, 0.35)
master(buf, 'outro', -16)
print('branding audio done')
