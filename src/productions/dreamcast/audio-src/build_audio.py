"""GLITCHLAB · Dreamcast — procedural score, SFX and narration bed.
Everything here is synthesized from scratch (no samples), so the audio is fully owned.
Usage: python build_audio.py <narration_wav_dir> <out_dir>
Narration clips were generated locally with Kokoro-82M (Apache-2.0), voice bm_george, speed 1.1.
"""
import json, sys, numpy as np, soundfile as sf

SR = 48000
DUR = 60.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

# ---------------------------------------------------------------- narration timeline (seconds)
CUES = [("hook1", 0.5), ("hook2", 6.05), ("hook3", 10.05), ("net1", 13.5), ("net2", 16.7),
        ("vmu1", 23.2), ("vmu2", 25.85), ("pow1", 31.7), ("pow2", 35.6), ("fall1", 40.4),
        ("fall2", 44.85), ("out1", 50.7), ("out2", 52.95)]

def lp(x, cutoff):
    """one-pole low-pass, cutoff may be array"""
    c = np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y

def lp_fast(x, cutoff):
    # static one-pole via scipy-free IIR using cumulative trick (block loop for speed)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(0, len(x)):
        s += a * (x[i] - s); y[i] = s
    return y

def hp(x, cutoff):
    return x - lp_fast(x, cutoff)

def saw(f, t, ph=0.0):
    return 2 * ((f * t + ph) % 1.0) - 1

def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = max(A, 1)
    e[:A] = np.linspace(0, 1, A)
    e[A:A + D] = np.linspace(1, s, len(e[A:A + D]))
    if R > 0: e[-R:] *= np.linspace(1, 0, R)
    return e

def place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain

def reverb(x, seconds=2.4, mix=0.3, seed=3):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    ir = r.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
    ir = lp_fast(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x * (1 - mix) + wet * mix

def note(m):  # midi -> Hz
    return 440 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- music
BPM = 100; BEAT = 60 / BPM; BAR = BEAT * 4
music = np.zeros(N); drums = np.zeros(N)

# chord plan per bar (root midi, quality)
A, F, C, G, D, E = 57, 53, 48, 55, 50, 52
minor = [0, 3, 7, 10]; major = [0, 4, 7, 11]; sus = [0, 5, 7, 10]
plan = []
for b in range(25):
    tb = b * BAR
    if tb < 16.8:   plan.append([(A, minor), (F, major), (C, major), (G, major)][b % 4])
    elif tb < 40:   plan.append([(A, minor), (F, major), (C, major), (G, sus)][b % 4])
    elif tb < 50:   plan.append([(A, minor), (D, minor), (F, major), (E, major)][b % 4])
    else:           plan.append([(F, major), (G, major), (C, major), (C, major)][(b - 21) % 4])

def section_gain(tb):
    return 1.0

# pads
for b, (root, q) in enumerate(plan):
    tb = b * BAR; n = int(BAR * SR * 1.15); t = np.arange(n) / SR
    pad = np.zeros(n)
    for iv in q:
        f = note(root + iv)
        for det in (-0.08, 0.0, 0.08):
            pad += saw(f * (1 + det / 100 * 6), t, rng.random())
    cutoff = 900 if tb < 40 or tb >= 50 else 550
    if tb < 6: cutoff = 500
    pad = lp_fast(pad, cutoff) * env_adsr(n, 0.6, 0.4, 0.85, 0.6) * 0.05
    place(music, pad, tb)

# sub bass: 8ths on root
for b, (root, q) in enumerate(plan):
    tb = b * BAR
    if tb < 6: continue
    falling = 40 <= tb < 50
    steps = 4 if falling else 8
    for s in range(steps):
        at = tb + s * BAR / steps; n = int(BAR / steps * SR * 0.9); t = np.arange(n) / SR
        f = note(root - 24)
        sig = (np.sin(2 * np.pi * f * t) + 0.35 * lp_fast(saw(f, t), 700)) * env_adsr(n, 0.005, 0.12, 0.6, 0.05)
        place(music, sig, at, 0.22)

# arpeggio 16ths (chapters 1-3 and outro)
for b, (root, q) in enumerate(plan):
    tb = b * BAR
    if not (13.4 <= tb < 40 or tb >= 52.8): continue
    seq = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 3, 1, 2, 3, 2, 1]
    for s in range(16):
        at = tb + s * BEAT / 4; n = int(BEAT / 4 * SR); t = np.arange(n) / SR
        f = note(root + 12 + q[seq[s]])
        sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
        sig = lp_fast(sq, 2600) * np.exp(-t * 22)
        place(music, sig, at, 0.06 if s % 4 else 0.08)

# drums
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + 0.3 * np.exp(-t * 300) * rng.standard_normal(n) * 0.2
def snare():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 1500) * np.exp(-t * 16) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5
def hat(open_=False):
    n = int((0.2 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (18 if open_ else 80))
K, S, H, HO = kick(), snare(), hat(), hat(True)
for b in range(25):
    tb = b * BAR
    for beat in range(4):
        at = tb + beat * BEAT
        if 13.4 <= at < 40.0 or 52.8 <= at < 57.6:
            place(drums, K, at, 0.55 if beat % 2 == 0 else 0.0)
            if beat in (1, 3): place(drums, S, at, 0.32)
            for h in range(2): place(drums, H if h == 0 else HO, at + h * BEAT / 2, 0.07 if h == 0 else 0.05)
            if beat == 3 and b % 2: place(drums, K, at + BEAT / 2, 0.4)
        elif 40.0 <= at < 50.4 and beat in (0,):  # sparse heartbeat in the fall
            place(drums, K, at, 0.45); place(drums, K, at + 0.22, 0.3)
        elif 6.0 <= at < 13.4 and beat == 0:
            place(drums, K, at, 0.35)

music = reverb(music, 2.8, 0.35) + reverb(drums, 1.0, 0.12)

# riser into title and outro
def riser(dur, f0=200, f1=4000):
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    sweep = lp(noise, np.geomspace(f0, f1, n)) * np.linspace(0, 1, n) ** 2
    return sweep * 0.5
place(music, riser(2.0), 8.0, 0.5)
place(music, riser(2.2, 150, 3000), 55.6, 0.5)

# ---------------------------------------------------------------- narration track + ducking
narr = np.zeros(N)
nd = sys.argv[1]
for key, at in CUES:
    x, sr = sf.read(f"{nd}/{key}.wav")
    if x.ndim > 1: x = x.mean(1)
    if sr != SR:
        x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    x = hp(x, 80)
    place(narr, x / (np.max(np.abs(x)) + 1e-9) * 0.8, at)
env = np.abs(narr); env = lp_fast(env, 6)
env = env / (env.max() + 1e-9)
duck = 1 - 0.55 * np.clip(env * 4, 0, 1)
music *= duck

# ---------------------------------------------------------------- SFX
sfx = np.zeros(N)
def whoosh(dur=0.7, up=True):
    n = int(dur * SR); t = np.arange(n) / SR
    c = np.geomspace(300, 6000, n) if up else np.geomspace(6000, 300, n)
    w = np.sin(np.linspace(0, np.pi, n)) ** 2
    return lp(rng.standard_normal(n), c) * w
def impact(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-t * 12)) / SR) * np.exp(-t * 3.2)
    crack = lp_fast(rng.standard_normal(n), 3000) * np.exp(-t * 18)
    return reverb(boom + 0.5 * crack, 2.0, 0.3)
def blip(f=1800, dur=0.08):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t * 40) * 0.4
def glitch(dur=0.35, seed=1):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n); i = 0
    while i < n:
        L = int(r.uniform(0.01, 0.05) * SR); f = r.uniform(200, 3000)
        t = np.arange(L) / SR
        seg = np.sign(np.sin(2 * np.pi * f * t)) if r.random() < 0.5 else r.standard_normal(L)
        out[i:i + L] = seg[: n - i] * r.uniform(0.2, 0.6); i += L
    return lp_fast(out, 6000)
def crt_on():
    n = int(0.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 15734 / 4 * t) * 0.1 + lp_fast(rng.standard_normal(n), 4000) * np.exp(-t * 30)) * np.exp(-t * 4)
def modem(dur=2.2):
    """Dial-up style handshake: DTMF burst, answer tone, scrambled carrier."""
    out = []
    for d1, d2 in [(697, 1209), (770, 1336), (852, 1477), (941, 1336), (697, 1477)]:
        t = np.arange(int(0.07 * SR)) / SR
        out += [0.5 * (np.sin(2 * np.pi * d1 * t) + np.sin(2 * np.pi * d2 * t)), np.zeros(int(0.03 * SR))]
    t = np.arange(int(0.45 * SR)) / SR
    out.append(np.sin(2 * np.pi * 2100 * t) * 0.5)
    rem = int(dur * SR) - sum(map(len, out)); t = np.arange(rem) / SR
    carrier = np.sin(2 * np.pi * (1650 + 400 * np.sign(np.sin(2 * np.pi * 37 * t))) * t) * 0.3 + hp(rng.standard_normal(rem), 1200) * 0.25
    out.append(carrier * np.linspace(1, 0, rem) ** 0.5)
    return lp_fast(np.concatenate(out), 3400)
def power_down(dur=1.4):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t * 3) + 30
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.2) * 0.6
def chirps(count=6, seed=4):
    r = np.random.default_rng(seed); out = np.zeros(int(1.2 * SR))
    for k in range(count):
        b = blip(r.uniform(1200, 3200), 0.05); i = int(k * 0.18 * SR)
        out[i:i + len(b)] += b * 0.6
    return out
def scan(dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.geomspace(400, 2400, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.linspace(0, np.pi, n)) * 0.25
def hit_soft():
    return impact(1.0) * 0.6

SFX = [
    (crt_on(), 0.0, 0.5), (modem(), 0.15, 0.22), (whoosh(0.9), 5.6, 0.45),
    (blip(1400), 6.6, 0.5), (blip(1800), 7.7, 0.5), (blip(2200), 8.8, 0.5),
    (impact(), 10.0, 0.9), (glitch(0.35, 2), 10.0, 0.4),
    (glitch(0.3, 3), 13.3, 0.45), (whoosh(0.6), 13.2, 0.35),
    (chirps(6, 5), 17.0, 0.35), (chirps(5, 6), 20.0, 0.3),
    (whoosh(0.8), 22.8, 0.45), (blip(2000, 0.12), 23.6, 0.4), (blip(2000, 0.12), 23.8, 0.4),
    (whoosh(0.8), 31.2, 0.45), (scan(1.2), 31.8, 0.5),
    (blip(2400), 32.4, 0.4), (blip(2400), 33.1, 0.4), (blip(2400), 33.8, 0.4), (blip(2400), 34.5, 0.4),
    (hit_soft(), 35.55, 0.7), (glitch(0.25, 8), 37.9, 0.35),
    (impact(2.2), 40.2, 0.8), (glitch(0.2, 9), 41.3, 0.4), (glitch(0.2, 10), 42.4, 0.4), (glitch(0.2, 11), 43.5, 0.4),
    (power_down(), 44.7, 0.6), (whoosh(1.2, False), 50.2, 0.35),
    (glitch(0.4, 12), 57.75, 0.5), (impact(2.2), 57.8, 1.0),
]
for sig, at, g in SFX:
    place(sfx, sig, at, g)
sfx = reverb(sfx, 1.2, 0.15)

def fade_tail(x, start=59.2):
    i = int(start * SR); x[i:] *= np.linspace(1, 0, len(x) - i); return x

out = sys.argv[2]
for name, x, peak in (("music", music, 0.7), ("sfx", sfx, 0.7), ("narration", narr, 0.9)):
    x = fade_tail(x.copy()) if name != "narration" else x
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    sf.write(f"{out}/{name}.flac", x.astype(np.float32), SR)
json.dump({k: v for k, v in CUES}, open(f"{out}/cues.json", "w"), indent=1)
print("ok")
