"""GLITCHLAB · When Players Become the Apocalypse: original score, sound design and mix.
Everything is synthesized here with NumPy/SciPy (no samples, no third-party music).
Usage: python build_audio.py <public_audio_dir>
Reads ../timeline.json and <dir>/narration_raw.wav (from build_timeline.py).
Writes narration.flac, music.flac, sfx.flac, master.wav (48 kHz stereo) and master.m4a.

Sound grammar (blueprint): one CLICK (hook / E01 / F02, identical), a MATERIAL tock (Ultima),
a STATUS thrum (Warcraft). Cue times mirror the scene files (line starts, word positions).
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter, resample_poly, fftconvolve

SR = 48000
FPS = 30
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
TL = json.load(open(os.path.join(here, '..', 'timeline.json')))
SEG = {s['id']: s for s in TL['segs']}
T = TL['total'] / FPS + 1.0
N = int(T * SR)
rng = np.random.default_rng(75)

# ------------------------------------------------------------------ timeline helpers (seconds)
def S(seg, f=0): return (SEG[seg]['from'] + f) / FPS
def L(seg, i, off=0):
    s = SEG[seg]
    if i >= len(s['lines']): return S(seg, s['dur'] + off)
    return S(seg, s['lines'][i]['at'] + off)
def Wd(seg, i, w, off=0):
    l = SEG[seg]['lines'][i]
    n = len(l['text'].split())
    return S(seg, round(l['at'] + l['dur'] * w / n) + off)
def E(seg): return S(seg, SEG[seg]['dur'])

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

# ------------------------------------------------------------------ buses
music = np.zeros((N, 2)); sfx = np.zeros((N, 2)); amb = np.zeros((N, 2))

def bed(buf, notes, t0, t1, g=1.0, bright=1200, seed=0, a=2.0, r=2.5):
    if t1 <= t0: return
    place(buf, pad(notes, t1 - t0 + r * 0.5, bright=bright, a=a, r=r, seed=seed), t0, g)

def arp(buf, notes, t0, t1, step=0.36, g=0.5, bright=0.5, seed=0, skip=None, pan=0.3):
    t = t0; k = 0
    while t < t1:
        if skip is None or not skip(k):
            m = notes[k % len(notes)]
            place(buf, pluck(mtof(m), 1.8, bright=bright, seed=seed + k), t, g, pan=pan * (1 if k % 2 else -1))
        t += step; k += 1

# ---- HOOK ---------------------------------------------------------------
place(sfx, sub(32, E('H01') - 0.5, a=1.2, r=1.5) * 0.07, 0)                 # low rumble
place(sfx, lp(noise(E('H01') - 0.5, 1), 120) * env(int((E('H01') - 0.5) * SR), 1.5, 1.5) * 0.04, 0)
place(sfx, impact(), L('H01', 0, -2), 0.8)                                  # two dry impacts...
place(sfx, impact(f0=64), L('H01', 1, -2), 0.8)
place(sfx, CLICK, L('H01', 3, 14), 1.0)                                     # ...the third is a click
place(sfx, tock(380, 1), Wd('H01', 4, 6), 0.7)                              # "a sheep": the tile lands
# H02: game ambience is light; the click repeats until it is a rhythm, then a pause
place(amb, reverb(bp(noise(E('H02') - S('H02'), 2), 2000, 6000) * 0.012, 1.0, 0.3), S('H02'))
for k, w in enumerate((1, 4, 8)):
    place(sfx, tock(520 + k * 60, k), Wd('H02', 1, w), 0.6)
t0, t1 = L('H02', 3), L('H02', 4) - 0.25
t = t0; step = 0.5
while t < t1:
    place(sfx, CLICK, t, 0.35); t += step; step = max(0.16, step * 0.86)
# H03: main theme under the voice (no logo sound)
HOOK_TH = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64]]
t = L('H03', 0) - 0.5; k = 0
while t < E('H03') - 1:
    bed(music, HOOK_TH[k % 4], t, min(t + 4.2, E('H03')), g=0.9, bright=1500, seed=k); t += 4.0; k += 1
place(music, sub(36.7, E('H03') - L('H03', 0)) * 0.25, L('H03', 0))

# ---- ULTIMA: warm, curious, artisanal -------------------------------------
UO = [[50, 57, 62, 64, 69], [48, 55, 60, 64, 67], [46, 53, 58, 62, 65], [48, 55, 60, 62, 67]]
def uo_bed(t0, t1, g=0.8, arpg=0.42, skip=None, step=0.34):
    t = t0; k = 0
    while t < t1 - 0.5:
        e = min(t + 4.3, t1)
        bed(music, [n - 12 for n in UO[k % 4][:3]] + UO[k % 4][3:], t, e, g=g, bright=1400, seed=10 + k)
        if arpg > 0:
            arp(music, [UO[k % 4][i] + 12 for i in (0, 2, 1, 3, 4, 3)], t, e, step=step, g=arpg, seed=100 + k * 7, skip=skip)
        t += 4.08; k += 1
uo_bed(S('U01'), S('U04'))
place(amb, lp(noise(S('U04') - S('U01'), 11), 900) * 0.01, S('U01'))       # gentle outdoor air
place(sfx, tock(300, 2), S('U01', 30), 0.4)
for w in (4, 5, 6, 7): place(sfx, tock(420 + w * 40, w), Wd('U01', 1, w), 0.55)   # wood / metal / cloth / food
place(sfx, tock(260, 5), L('U02', 2, 4), 0.5)                               # grass removed
# U03: rhythm accelerates, then stops dry (no meme sting)
uo_bed(S('U03'), L('U03', 3), g=0.8, arpg=0.5, step=0.26)
# U04: no percussion, no arpeggio; a paper sound on the source change
bed(music, [38, 45, 50, 53], L('U03', 3, 4), E('U04'), g=0.55, bright=900, seed=31, a=3)
place(sfx, paper(1), S('U04', 2), 1.0)
place(sfx, paper(2), S('U03', 2), 0.8)
# U05 material motif: a tock per station; the loop loses its return when it locks
uo_bed(S('U05'), E('U05'), g=0.7, arpg=0.34)
for i, w in ((0, 3), (0, 4), (1, 4)): place(sfx, tock(480 + w * 30, w), Wd('U05', i, w), 0.7)
place(sfx, lock(), Wd('U05', 1, 10) + 24 / FPS, 0.8)                         # chest shuts
place(sfx, lock(), L('U05', 2, 55), 0.9)                                     # resource locked
# U06: 1.6 s of space for the choice; no ticking
bed(music, [43, 50, 55, 59], S('U06'), E('U06'), g=0.6, bright=1000, seed=41, a=2.5)
# U07: the ambience loses elements; no fake hardware failure
uo_bed(S('U07'), L('U07', 2), g=0.6, arpg=0.3, skip=lambda k: (k % 3 == 2))
bed(music, [38, 45, 50], L('U07', 2), E('U07'), g=0.45, bright=700, seed=51)
# U08 verdict, then J-cut: the city of Warcraft is heard ~0.5 s before it is seen
bed(music, [41, 48, 53, 57], S('U08'), E('U08') - 0.5, g=0.6, bright=1100, seed=61)
for k in range(3): place(sfx, tock(340 + k * 80, 20 + k), L('U08', 1 if k == 0 else 2, 0 if k < 2 else 8), 0.5)

# ---- WARCRAFT: city life, then uncertainty --------------------------------
def city(t0, t1, g=1.0, seed=0, bells=True):
    d = t1 - t0
    if d <= 0: return
    m = bp(noise(d, seed), 250, 1800) * (1 + 0.5 * np.sin(2 * np.pi * 0.31 * tt(d)) * np.sin(2 * np.pi * 0.07 * tt(d)))
    m = m * 0.012 * env(len(m), 0.6, 0.8)
    place(amb, reverb(m, 1.2, 0.4, seed=seed), t0, g)
    if bells:
        for k in range(int(d / 3.1)):
            place(amb, pluck(mtof(76 + (k * 5) % 12), 1.2, bright=0.8, seed=k) * 0.05, t0 + 1 + k * 3.1 + (k % 2) * 0.7, g, pan=0.5 if k % 2 else -0.5)
city(E('U08') - 0.5, E('W08') - 3, seed=3)
WOW = [[40, 47, 52, 55], [41, 48, 52, 57], [40, 47, 52, 55], [38, 45, 50, 53]]
def wow_bed(t0, t1, g=0.7, seed=0, bright=1000):
    t = t0; k = 0
    while t < t1 - 0.5:
        bed(music, WOW[k % 4], t, min(t + 4.6, t1), g=g, bright=bright, seed=seed + k); t += 4.4; k += 1
wow_bed(S('W01'), E('W01'), seed=200)
place(sfx, status_thrum(2.0), Wd('W01', 1, 8), 0.9)                          # Corrupted Blood
place(sfx, status_thrum(1.4), Wd('W01', 2, 14, -6), 0.8)                     # DISMISS
place(sfx, status_thrum(1.6), Wd('W01', 3, 0), 0.9)                          # SUMMON
place(sfx, impact(1.2, 90, 50) * 0.3, Wd('W01', 3, 6), 0.6)
# W02: the music bed is removed for 0.25 s before the contagion
wow_bed(S('W02'), Wd('W02', 5, 6) - 0.25, seed=210)
for k in range(8): place(sfx, tick(), L('W02', 1) + 0.6 + k * 0.55, 0.5, pan=0.3 if k % 2 else -0.3)  # footsteps
place(sfx, status_thrum(2.4), L('W02', 3, 4), 0.8)                            # slow summon
place(sfx, status_thrum(1.2), Wd('W02', 5, 6), 0.9)
wow_bed(Wd('W02', 5, 6), E('W02'), seed=220, g=0.6)
# W03: a few game sounds instead of a horror crescendo
wow_bed(S('W03'), L('W03', 4), seed=230, g=0.55, bright=800)
for k in range(6): place(sfx, soft_hit(55 + k * 4, 1.0) * 0.4, S('W03', 20 + k * 16), 0.6, pan=(k - 2.5) / 3)
place(sfx, paper(3), L('W03', 4), 0.9)
bed(music, [40, 47, 52, 59], L('W03', 4), E('W03'), g=0.6, bright=1200, seed=240)
# W04 / W05: a warmer chord under the heal, ambiguity kept
place(music, heal_swell(6.0), S('W04', 6), 0.55)
place(sfx, paper(4), L('W04', 1), 0.8)
wow_bed(L('W04', 2), E('W04'), seed=250, g=0.55)
bed(music, [40, 47, 52, 55], S('W05'), L('W05', 1), g=0.45, bright=800, seed=260)
place(music, heal_swell(4.0), L('W05', 1), 0.45)
wow_bed(L('W05', 2), E('W05'), seed=270, g=0.55)
# W06: the city motif returns, one element missing
wow_bed(S('W06'), E('W06'), seed=280, g=0.55)
place(sfx, status_thrum(1.6), S('W06', 30), 0.6)
place(sfx, status_thrum(1.2), L('W06', 1, 72), 0.7)
# W07: the rhythm restarts, nothing celebratory
wow_bed(S('W07'), E('W07'), seed=290, g=0.6, bright=1300)
place(sfx, lock(), S('W07', 16), 0.6)
# W08: a space drone enters under the last sentence and replaces the city
wow_bed(S('W08'), L('W08', 4), seed=300, g=0.5)
place(music, (sub(55, E('W08') - L('W08', 4) + 3, a=2.5, r=1) * 0.3)[:, None] * np.ones(2), L('W08', 4))

# ---- EVE: cold, wide, growing by density ----------------------------------
def space(t0, t1, g=1.0, seed=0):
    d = t1 - t0
    if d <= 0: return
    n = lp(noise(d, seed), 300) * 0.05 + lp(noise(d, seed + 1), 90) * 0.06
    s = np.stack([n, np.roll(n, 333)], 1) * env(len(n), 2, 2)[:, None]
    place(amb, s, t0, g)
space(E('W08') - 2, E('E08') + 1, seed=400)
EV = [[45, 52, 59, 64, 71], [41, 48, 55, 64, 69], [43, 50, 57, 62, 69], [45, 52, 59, 64, 71]]
def eve_bed(t0, t1, g=0.6, seed=0, bright=1700):
    t = t0; k = 0
    while t < t1 - 0.5:
        bed(music, EV[k % 4], t, min(t + 5.0, t1), g=g, bright=bright, seed=seed + k, a=2.5, r=3); t += 4.8; k += 1
    place(music, (sub(27.5, t1 - t0, a=2, r=2) * 0.25)[:, None] * np.ones(2), t0)
eve_bed(S('E01'), L('E01', 5) - 0.3, seed=500)
# the hook's click returns, exactly; the sub drops out before OFF is shown
place(sfx, CLICK, L('E01', 5, 4), 1.0)
bed(music, [69, 76], L('E01', 5, 10), E('E01'), g=0.35, bright=2500, seed=510)
place(sfx, tock(700, 30) * 0.8, Wd('E01', 5, 12), 0.6)
# E02: a short mechanical tone on the drop; rhythm only after the decision
place(sfx, np.sin(2 * np.pi * 220 * tt(0.4)) * np.exp(-tt(0.4) * 9) * 0.3, S('E02', 10), 1)
eve_bed(S('E02'), E('E02'), seed=520, g=0.5)
# E03: pause on the question; the pulse grows through arrivals, not music volume
eve_bed(S('E03'), E('E03'), seed=530, g=0.45)
def arrivals(t0, t1, n0, n1, g=0.6, seed=0):
    d = t1 - t0
    if d <= 0: return
    k = 0; t = t0
    while t < t1:
        p = (t - t0) / d
        place(sfx, soft_hit(45 + (k % 3) * 5, 1.2) * 0.5, t, g * (0.6 + 0.4 * p), pan=-0.6 if k % 2 else 0.6)
        t += 1.0 / (n0 + (n1 - n0) * p); k += 1
arrivals(L('E03', 4), E('E03'), 0.6, 1.4, seed=1)
# E04: density, with small silences for the decisive words
eve_bed(S('E04'), E('E04'), seed=540, g=0.5)
arrivals(S('E04'), L('E04', 1) - 0.2, 1.4, 2.0)
arrivals(L('E04', 1) + 0.9, L('E04', 2) - 0.3, 2.0, 3.0)
arrivals(L('E04', 3), E('E04') - 1.5, 1.2, 2.2, g=0.45)
# E05: no 75 hits; one final impact, then breath
bed(music, [45, 52, 57], S('E05'), E('E05'), g=0.4, bright=900, seed=550)
place(sfx, impact(3.5, 60, 28), L('E05', 1, 74), 0.9)
# E06: an ambient tail stretched; the voice stays at normal speed
bed(music, [45, 52, 59, 64], S('E06'), E('E06'), g=0.4, bright=1100, seed=560, a=3, r=4)
for k in range(int((L('E06', 2) - S('E06')) / 3.0)): place(sfx, tick(), S('E06') + k * 3.0, 0.6)   # real-time second hand (one tick per revolution)
# E07: a more open theme; low space noise, no whoosh
OPEN = [[45, 52, 57, 61, 64], [40, 47, 56, 59, 64], [42, 49, 54, 57, 61], [38, 45, 54, 57, 62]]
t = S('E07'); k = 0
while t < E('E07') - 0.5:
    bed(music, OPEN[k % 4], t, min(t + 5.6, E('E07') + 1.5), g=0.7, bright=2200, seed=570 + k, a=2.5, r=3.5); t += 5.4; k += 1
arp(music, [69, 73, 76, 81, 76, 73], L('E07', 2), E('E07'), step=0.48, g=0.22, bright=0.9, seed=580)
# E08: part of the tension resolves; the click motif is left unresolved
bed(music, [45, 52, 57, 61, 64], S('E08'), E('E08'), g=0.55, bright=1500, seed=590)

# ---- FINALE ----------------------------------------------------------------
place(sfx, tock(500, 40), L('F01', 0), 0.6)            # material
place(sfx, status_thrum(1.2), L('F01', 1), 0.6)          # status
place(sfx, CLICK, L('F01', 2), 0.6)                      # click
bed(music, [50, 57, 62, 65], S('F01'), L('F01', 3), g=0.4, bright=1000, seed=600)
t = L('F01', 3); k = 0
while t < L('F02', 3) - 0.6:
    bed(music, HOOK_TH[k % 4], t, min(t + 4.2, L('F02', 3) - 0.3), g=0.6, bright=1300, seed=610 + k, r=1.2); t += 4.0; k += 1
place(sfx, CLICK, L('F02', 3, 2), 1.0)                   # the last click; music closed
end_mark = E('F02') - 80 / FPS
place(music, pad([50, 57, 62, 69], 3.0, bright=2400, a=0.05, r=2.5, seed=700) * 0.5, end_mark)

# ------------------------------------------------------------------ narration + ducking
nar, sr = sf.read(f'{out}/narration_raw.wav')
nar = resample_poly(nar, SR, sr)[:N]
nar = np.pad(nar, (0, N - len(nar)))
# light voice chain: high-pass, gentle presence lift
nar = hp(nar, 70) + bp(nar, 2500, 5000) * 0.18
# gentle 3:1 voice compressor (10 ms RMS detector) so the final limiter only catches transients
_k = int(0.01 * SR); _r = np.sqrt(np.convolve(nar ** 2, np.ones(_k) / _k, 'same')) + 1e-9
_thr = np.percentile(_r[_r > 1e-3], 85)
_g = np.where(_r > _thr, (_thr / _r) ** (1 - 1 / 3), 1.0)
_g = np.minimum(_g, np.convolve(_g, np.ones(int(0.005 * SR)) / int(0.005 * SR), 'same'))
nar = nar * _g
envv = np.abs(nar)
k = int(0.03 * SR); envv = np.convolve(envv, np.ones(k) / k, 'same')
att = 1 - np.exp(-1 / (0.05 * SR)); rel = 1 - np.exp(-1 / (0.45 * SR))
g = lfilter([rel], [1, -(1 - rel)], (envv > 0.01).astype(float))           # smooth gate (release-shaped)
duck = 1 - 0.55 * np.clip(g, 0, 1)

music *= duck[:, None]; amb *= (1 - 0.35 * np.clip(g, 0, 1))[:, None]
music = reverb(music, 3.0, 0.25, seed=5)
sfx = reverb(sfx, 1.6, 0.18, seed=6)
nar2 = np.stack([nar, nar], 1)

# levels: voice reference; music ~18-24 dB under while speaking (set by ear-free metering below)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
speech = g > 0.5
vo_db = rms_db(nar2[speech])
mu_db = rms_db(music[speech]) if speech.any() else -99
music *= 10 ** ((vo_db - 18 - mu_db) / 20)                                    # music bed 18 dB under the voice while speaking
am_db = rms_db(amb[speech]); amb *= 10 ** ((vo_db - 24 - am_db) / 20)
sfx_peak = np.max(np.abs(sfx)); sfx *= np.max(np.abs(nar)) * 1.1 / sfx_peak   # loudest hit just above the voice peak

os.makedirs(out, exist_ok=True)
sf.write(f'{out}/narration.flac', nar2.astype(np.float32), SR)
sf.write(f'{out}/music.flac', (music + amb).astype(np.float32), SR)
sf.write(f'{out}/sfx.flac', sfx.astype(np.float32), SR)
mix = nar2 + music + amb + sfx
sf.write(f'{out}/mix_raw.wav', mix.astype(np.float32), SR)
print('levels dB  voice', round(vo_db, 1), 'music(speech)', round(rms_db(music[speech]), 1), 'amb', round(rms_db(amb[speech]), 1))
# loudness: measure, apply static gain to -14 LUFS, then a brick-wall limiter (true peak kept under -1 dBTP)
def measure(path, extra=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', (extra + ',' if extra else '') + 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
m = measure(f'{out}/mix_raw.wav')
gain = -14 - float(m['input_i'])
chain = ''
for it in range(4):
    chain = f'volume={gain:.2f}dB,alimiter=limit=0.74:attack=3:release=120:level=disabled'
    m2 = measure(f'{out}/mix_raw.wav', chain)
    err = -14 - float(m2['input_i'])
    print(f'pass {it}: gain {gain:.2f} dB -> {m2["input_i"]} LUFS, {m2["input_tp"]} dBTP')
    if abs(err) < 0.15: break
    gain += err
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/mix_raw.wav', '-af', chain, '-ar', '48000', '-c:a', 'pcm_s24le', f'{out}/master.wav'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/master.wav', '-c:a', 'aac', '-b:a', '256k', f'{out}/master.m4a'], check=True)
os.remove(f'{out}/mix_raw.wav')
print('done', round(T, 1), 's')
