"""Original score + sound design for PlayStationOrigins (30 s).

Synthesised from scratch with numpy (no samples, no third-party audio), so the
soundtrack carries no licence obligations. Re-run after changing the cue list:

    python3 scripts/ps-origins-score.py public/productions/ps-origins/score.wav

Cue times are in frames at 30 fps and must match src/productions/ps-origins/timing.ts.
"""
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(1994)
t = np.arange(N) / SR


def f2s(frame: float) -> int:
    return int(frame / FPS * SR)


def spectral(sig: np.ndarray, lo: float = 0, hi: float = SR / 2, tilt: float = 0) -> np.ndarray:
    """Brick-ish band-pass with soft edges and optional spectral tilt (dB/oct)."""
    spec = np.fft.rfft(sig)
    f = np.fft.rfftfreq(len(sig), 1 / SR)
    g = np.ones_like(f)
    if lo > 0:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    g *= 1 / (1 + (f / hi) ** 4)
    if tilt:
        g *= (np.maximum(f, 20) / 1000) ** (tilt / 6.02)
    return np.fft.irfft(spec * g, len(sig))


def env(n: int, a: float, d: float) -> np.ndarray:
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) / d)


def place(buf: np.ndarray, sig: np.ndarray, at: int, gain: float = 1.0) -> None:
    end = min(len(buf), at + len(sig))
    if at < 0 or at >= len(buf):
        return
    buf[at:end] += sig[: end - at] * gain


def reverb(sig: np.ndarray, seconds: float = 3.2, mix: float = 0.35) -> np.ndarray:
    n = int(SR * seconds)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / seconds))
    ir = spectral(ir, 120, 7000)
    ir /= np.sqrt(np.sum(ir**2))
    L = len(sig) + n
    size = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(sig, size) * np.fft.rfft(ir, size), size)[: len(sig)]
    return sig * (1 - mix) + wet * mix


# ---------------------------------------------------------------- cue sheet
HITS = {  # frame: weight
    166: 0.85,  # Nintendo walks away (split)
    225: 0.5,  # Kutaragi
    345: 0.5,  # silicon
    465: 0.4,  # controller
    570: 0.35,  # into darkness
    627: 1.0,  # launch reveal (big)
    724: 1.0,  # title flare
}
RISERS = [(520, 627, 0.7), (652, 724, 0.75)]
WHOOSH = [14, 118, 223, 343, 463, 716]
BLIPS = [403, 445, 453]

music = np.zeros(N)
fx = np.zeros(N)

# ---------------------------------------------------------------- drone bed
# D minor -> Bb -> F -> C movement: slow, cinematic, detuned saw pads, low-passed.
chords = [
    (0, [36.71, 73.42, 87.31, 110.0]),  # Dm
    (225, [29.14, 58.27, 73.42, 87.31, 116.54]),  # Bb
    (465, [43.65, 87.31, 110.0, 130.81]),  # F
    (627, [32.70, 65.41, 98.0, 130.81, 164.81]),  # C (lift)
    (720, [36.71, 73.42, 110.0, 146.83, 174.61]),  # Dm (home)
]
pad = np.zeros(N)
for i, (start, freqs) in enumerate(chords):
    s = f2s(start)
    e = f2s(chords[i + 1][0]) if i + 1 < len(chords) else N
    xf = int(0.6 * SR)
    a, b = max(0, s - xf), min(N, e + xf)
    tt = t[a:b]
    seg = np.zeros(b - a)
    for fq in freqs:
        for det in (-0.12, 0.0, 0.11):
            ph = rng.uniform(0, 2 * np.pi)
            # band-limited-ish saw via a few harmonics
            for h in range(1, 9):
                seg += np.sin(2 * np.pi * fq * (1 + det / 100) * h * tt + ph * h) / h
    fade = np.ones(b - a)
    fade[:xf] = np.linspace(0, 1, xf) if a > 0 else np.linspace(0.0, 1, xf) ** 2
    fade[-xf:] = np.linspace(1, 0, xf)
    pad[a:b] += seg * fade / len(freqs)
pad = spectral(pad, 30, 900)
# breathing swell
pad *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 7.5 - 1.2) ** 2
pad *= np.clip(t / 2.5, 0, 1)
music += pad * 0.16

# ---------------------------------------------------------------- pulse (heartbeat sub, 84 BPM)
beat = 60 / 84
pulse = np.zeros(N)
k = 0
while True:
    at = int((0.35 + k * beat) * SR)
    if at >= f2s(700):
        break
    n = int(0.45 * SR)
    x = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (48 + 40 * np.exp(-x * 30)) * x) * env(n, 0.004, 0.12)
    place(pulse, thump, at, 0.9 if k % 2 == 0 else 0.55)
    k += 1
pulse *= np.clip((t - 6.5) / 4.0, 0, 1) * 0.8 + 0.2  # grows as the story builds
music += pulse * 0.32

# ---------------------------------------------------------------- arpeggio motif (glassy FM bell)
motif = [146.83, 220.0, 293.66, 349.23, 293.66, 220.0]  # D A D F D A
arp = np.zeros(N)
step = beat / 2
k = 0
while True:
    at_s = 7.5 + k * step
    if at_s > 20.6:
        break
    fq = motif[k % len(motif)] * (2 if at_s > 15.0 else 1)
    n = int(1.2 * SR)
    x = np.arange(n) / SR
    mod = np.sin(2 * np.pi * fq * 3.5 * x) * 2.2 * np.exp(-x * 6)
    note = np.sin(2 * np.pi * fq * x + mod) * env(n, 0.003, 0.35)
    place(arp, note, int(at_s * SR), 0.5 + 0.5 * (k % 2 == 0))
    k += 1
arp *= np.clip((t - 7.5) / 3.0, 0, 1)
music += reverb(arp, 2.4, 0.5) * 0.07

# ---------------------------------------------------------------- final title chord (bright, wide)
ts = f2s(720)
n = N - ts
x = np.arange(n) / SR
title = np.zeros(n)
for fq, g in [(73.42, 1), (110.0, 0.8), (146.83, 0.7), (220.0, 0.5), (293.66, 0.35), (349.23, 0.25), (440.0, 0.2)]:
    title += np.sin(2 * np.pi * fq * x + np.sin(2 * np.pi * fq * 2 * x) * 0.6 * np.exp(-x * 1.5)) * g
title *= env(n, 0.02, 2.6)
music[ts:] += title * 0.08

# ---------------------------------------------------------------- impacts
for fr, w in HITS.items():
    n = int(3.0 * SR)
    x = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (34 + 70 * np.exp(-x * 18)) * x) * env(n, 0.002, 0.55 + 0.5 * w)
    crack = spectral(rng.standard_normal(n), 300, 6000) * env(n, 0.001, 0.05)
    body = spectral(rng.standard_normal(n), 60, 400) * env(n, 0.003, 0.35)
    hit = sub * 1.0 + crack * 0.35 + body * 0.5
    place(fx, reverb(hit, 3.5, 0.4), f2s(fr), w)

# ---------------------------------------------------------------- risers
for a, b, w in RISERS:
    n = f2s(b) - f2s(a)
    x = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    # sweep: blend from dark to bright bands
    dark = spectral(noise, 200, 1200)
    bright = spectral(noise, 1500, 9000)
    sweep = dark * (1 - x) + bright * x
    tone = np.sin(2 * np.pi * np.cumsum(110 + 330 * x**2) / SR) * 0.4
    r = (sweep + tone) * x**2.2
    r[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    place(fx, r, f2s(a), w * 0.6)

# ---------------------------------------------------------------- whooshes (around transitions)
for fr in WHOOSH:
    n = int(0.9 * SR)
    x = np.linspace(0, 1, n)
    shape = np.sin(np.pi * x) ** 3
    w_ = spectral(rng.standard_normal(n), 400, 5000) * shape
    place(fx, w_, f2s(fr) - int(0.45 * SR), 0.22)

# ---------------------------------------------------------------- data blips for spec callouts
for fr in BLIPS:
    n = int(0.25 * SR)
    x = np.arange(n) / SR
    b = (np.sin(2 * np.pi * 1760 * x) + 0.5 * np.sin(2 * np.pi * 2640 * x)) * env(n, 0.001, 0.04)
    place(fx, b, f2s(fr), 0.09)

# ---------------------------------------------------------------- room tone / vinyl-ish air
air = spectral(rng.standard_normal(N), 2000, 12000) * 0.006
air *= np.clip(t / 1.5, 0, 1)

mix = music + fx + air
# gentle stereo: decorrelate pad/air slightly
left = mix + spectral(air, 2000, 12000) * 0.5
right = mix - spectral(air, 2000, 12000) * 0.5
st = np.stack([left, right], 1)

# fade in/out, soft limiter, normalise to -1 dBFS
fade_in = int(0.05 * SR)
st[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
fo = int(1.6 * SR)
st[-fo:] *= (np.linspace(1, 0, fo) ** 2)[:, None]
st = np.tanh(st * 1.6) / 1.6
st *= 10 ** (-3.8 / 20) / np.max(np.abs(st))  # ~ -16 LUFS integrated, peaks below -3 dBFS

out = sys.argv[1] if len(sys.argv) > 1 else 'score.wav'
with wave.open(out, 'wb') as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', out, f'{len(st) / SR:.2f}s')
