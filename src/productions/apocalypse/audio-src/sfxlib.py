"""Shared synth kit (DSP, instruments, SFX) copied from build_audio.py so the Shorts use the same motifs:
the identical CLICK, the material tock, the status thrum. build_audio.py (long film) is left unchanged."""
import numpy as np
from scipy.signal import butter, sosfilt, lfilter, fftconvolve

SR = 48000

# ------------------------------------------------------------------ dsp
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def tt(d): return np.arange(int(d * SR)) / SR
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a, r):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    A = min(A, n); R = min(R, n)
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R)
    return e
def place(buf, sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if sig.ndim == 1:
        sig = np.stack([sig * np.sqrt(0.5 * (1 - pan)) * 1.414, sig * np.sqrt(0.5 * (1 + pan)) * 1.414], 1)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(buf.shape[0], i + len(sig))
    if j <= i: return
    buf[i:j] += sig[: j - i] * g
def reverb(x, secs=2.5, mix=0.3, seed=1, bright=5000):
    r = np.random.default_rng(seed); n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.linspace(0, 7, n)); ir = lp(ir, bright); ir /= np.sqrt(np.sum(ir ** 2))
    if x.ndim == 1:
        return x * (1 - mix) + fftconvolve(x, ir)[: len(x)] * mix
    irR = np.roll(ir, 211)
    return np.stack([x[:, 0] * (1 - mix) + fftconvolve(x[:, 0], ir)[: len(x)] * mix,
                     x[:, 1] * (1 - mix) + fftconvolve(x[:, 1], irR)[: len(x)] * mix], 1)

# ------------------------------------------------------------------ instruments
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1.0) - 1
def pad(notes, d, bright=1200, a=1.5, r=2.0, detune=0.12, seed=0):
    t = tt(d); r_ = np.random.default_rng(seed)
    L_ = np.zeros(len(t)); R_ = np.zeros(len(t))
    for m in notes:
        for k, dc in enumerate((-detune, 0, detune)):
            f = mtof(m + dc * 0.1)
            s = saw(f, t, r_.random())
            if k == 0: L_ += s
            elif k == 2: R_ += s
            else: L_ += s * 0.6; R_ += s * 0.6
    lfo = 1 + 0.25 * np.sin(2 * np.pi * 0.07 * t + seed)
    L_ = lp(L_, bright); R_ = lp(R_, bright * 1.05)
    e = env(len(t), a, r) * lfo / (len(notes) * 2.2)
    return np.stack([L_ * e, R_ * e], 1)
def pluck(f, d=1.6, damp=0.996, bright=0.5, seed=0):
    n = int(d * SR); P = max(2, int(SR / f))
    r_ = np.random.default_rng(seed)
    x = np.zeros(n); burst = lp(r_.standard_normal(P), 2000 + 6000 * bright); x[:P] = burst
    a = np.zeros(P + 2); a[0] = 1; a[P] = -damp / 2; a[P + 1] = -damp / 2
    y = lfilter([1], a, x)
    return y * env(n, 0.002, 0.3) * 0.5
def sub(f, d, a=2, r=2): t = tt(d); return np.sin(2 * np.pi * f * t) * env(len(t), a, r)
def noise(d, seed=0): return np.random.default_rng(seed).standard_normal(int(d * SR))

# ------------------------------------------------------------------ sound effects
def click():
    """The single click motif: identical every time it appears."""
    n = int(0.09 * SR); t = np.arange(n) / SR
    tr = np.random.default_rng(3).standard_normal(n) * np.exp(-t * 900)
    body = np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 160) * 0.5 + np.sin(2 * np.pi * 820 * t) * np.exp(-t * 90) * 0.4
    return hp(tr * 0.6 + body, 300) * 0.9
CLICK = click()
def impact(d=3.0, f0=70, f1=32, dry=True):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 4)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * (2.2 if dry else 1.0))
    s += lp(noise(d, 9), 400) * np.exp(-t * 14) * 0.6
    return s * 0.9
def tock(f=520, seed=0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 28) + bp(noise(0.35, seed), 900, 3000) * np.exp(-t * 60) * 0.4
    return s * 0.5
def paper(seed=0):
    d = 0.6; t = tt(d)
    s = bp(noise(d, seed), 1500, 7000) * (np.exp(-((t - 0.18) / 0.09) ** 2) + 0.5 * np.exp(-((t - 0.38) / 0.06) ** 2))
    return s * 0.25
def lock():
    n = int(0.5 * SR); t = np.arange(n) / SR
    a = np.zeros(n)
    for k, dt in enumerate((0.0, 0.07)):
        i = int(dt * SR); m = n - i
        a[i:] += (np.random.default_rng(k).standard_normal(m) * np.exp(-t[:m] * 500) + np.sin(2 * np.pi * 1500 * t[:m]) * np.exp(-t[:m] * 120)) * 0.5
    a += np.sin(2 * np.pi * 110 * t) * np.exp(-t * 18) * 0.6
    return a * 0.6
def status_thrum(d=1.6):
    t = tt(d)
    s = np.sin(2 * np.pi * 73.4 * t) * (1 + 0.6 * np.sin(2 * np.pi * 6.0 * t)) + 0.4 * np.sin(2 * np.pi * 77.8 * t)
    s += 0.25 * np.sin(2 * np.pi * 587 * t) * np.sin(2 * np.pi * 11 * t)
    return lp(s, 1600) * env(len(t), 0.03, 1.0) * 0.14
def heal_swell(d=3.0):
    return pad([60, 64, 67, 71, 76], d, bright=2600, a=0.8, r=1.6, seed=7) * 1.4
def soft_hit(f=55, d=1.6):
    t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + lp(noise(d, 4), 200) * np.exp(-t * 20) * 0.3) * 0.6
def tick():
    n = int(0.04 * SR); t = np.arange(n) / SR
    return hp(np.random.default_rng(8).standard_normal(n) * np.exp(-t * 700), 2000) * 0.25

