"""GLITCHLAB · Isaac: original score + sound design + mix. Everything is synthesized here (no samples).
Usage: python build_audio.py <public_audio_dir>
Reads ../timeline.json and <dir>/narration_raw.wav (from build_timeline.py).
Writes music.flac, sfx.flac, narration.flac, master.wav (48 kHz stereo, -14 LUFS target via ffmpeg loudnorm).
SFX cue times mirror the frame maths in the scene files (at(seg, i, off) etc.).
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve

SR = 48000
FPS = 30
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
TL = json.load(open(os.path.join(here, '..', 'timeline.json')))
SEG = {s['id']: s for s in TL['segs']}
T = TL['total'] / FPS + 2.0
N = int(T * SR)
rng = np.random.default_rng(109)

def sec(f): return f / FPS
def S(seg, f=0): return sec(SEG[seg]['from'] + f)
def at(seg, i, off=0): return S(seg, SEG[seg]['lines'][i]['at'] + off)
def ldur(seg, i): return SEG[seg]['lines'][i]['dur']
def lat(seg, i): return SEG[seg]['lines'][i]['at']  # frames, seg-relative
def lend(seg, i): l = SEG[seg]['lines'][i]; return l['at'] + l['dur']

def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def tt(d): return np.arange(int(d * SR)) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, t, ph=0.0): return 2 * ((f * t + ph) % 1.0) - 1
def env(n, a, r, hold=None):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R)
    return e

def place(buf, sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(buf.shape[0], i + len(sig))
    if j <= i: return
    s = sig[: j - i] * g
    if buf.ndim == 2:
        buf[i:j, 0] += s * np.sqrt(0.5 * (1 - pan)) * 1.414
        buf[i:j, 1] += s * np.sqrt(0.5 * (1 + pan)) * 1.414
    else:
        buf[i:j] += s

def reverb(x, secs=3.0, mix=0.35, seed=1, bright=4000):
    r = np.random.default_rng(seed); n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.linspace(0, 6.5, n))
    ir = lp(ir, bright); ir /= np.sqrt(np.sum(ir ** 2))
    wet = fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix

# ------------------------------------------------------------------ one-shots
def boom(d=3.5, f0=60, f1=28):
    t = tt(d); f = f1 + (f0 - f1) * np.exp(-t * 3)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.3)
    n = lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 6) * 0.6
    return np.tanh((s + n) * 1.6) * 0.9
def riser(d=2.5):
    t = tt(d); n = rng.standard_normal(len(t))
    sw = np.concatenate([bp(n[i:i + 4800], 200 + 5000 * (i / len(t)) ** 2, 400 + 9000 * (i / len(t)) ** 2) for i in range(0, len(t), 4800)])[: len(t)]
    return sw * (t / d) ** 2.2 * 0.8
def whoosh(d=1.0):
    t = tt(d); n = rng.standard_normal(len(t))
    e = np.sin(np.pi * t / d) ** 2
    return bp(n, 300, 3000) * e * 0.5
def thud(d=0.5, f=70):
    t = tt(d); return (np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 30))) * np.exp(-t * 9) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.5)
def dig():
    t = tt(0.7)
    grit = bp(rng.standard_normal(len(t)), 500, 4000) * np.exp(-t * 9) * (0.6 + 0.4 * (rng.random(len(t)) > 0.97))
    return thud(0.7, 55) * 0.8 + grit * 0.6 + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 60) * 0.3
def click(f=2500, d=0.05):
    t = tt(d); return bp(rng.standard_normal(len(t)), f * 0.6, f * 1.4) * np.exp(-t * 120)
def paper(d=0.35):
    t = tt(d); n = rng.standard_normal(len(t)) * (rng.random(len(t)) > 0.6)
    return bp(n, 1500, 7000) * np.sin(np.pi * t / d) * 0.5
def bell(f=880, d=4.0, g=1.0):
    t = tt(d); s = np.zeros(len(t))
    for k, (m, a, dk) in enumerate([(1, 1, 1.2), (2.76, 0.5, 2), (5.4, 0.25, 3.5), (8.9, 0.12, 5)]):
        s += a * np.sin(2 * np.pi * f * m * t + k) * np.exp(-t * dk)
    return s * g * 0.35
def coin():
    t = tt(0.9); return (np.sin(2 * np.pi * 2600 * t) + 0.6 * np.sin(2 * np.pi * 3900 * t) + 0.3 * np.sin(2 * np.pi * 5200 * t)) * np.exp(-t * 7) * 0.25
def clunk():
    t = tt(0.8); m = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(180, 12), (410, 18), (950, 30), (1630, 40)])
    return np.tanh(m * 1.5) * 0.6 + thud(0.8, 60) * 0.6
def zap(d=0.6):
    t = tt(d); sq = np.sign(np.sin(2 * np.pi * (800 + 3000 * rng.random()) * t * (1 + 3 * t)))
    gate = (np.floor(t * 40) % 2) * np.exp(-t * 4)
    return lp(sq * gate, 6000) * 0.35 + hp(rng.standard_normal(len(t)), 2000) * gate * 0.25
def static(d):
    t = tt(d); return bp(rng.standard_normal(len(t)), 1000, 9000) * 0.35
def creak(d=1.4, f0=180):
    t = tt(d); f = f0 * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * t) + 0.1 * rng.standard_normal(len(t)).cumsum() / SR * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    pulses = (np.sin(ph) > 0.97).astype(float)
    return bp(pulses, 300, 3000) * np.sin(np.pi * t / d) * 1.5
def heartbeat():
    return np.concatenate([thud(0.25, 48) * 0.9, np.zeros(int(0.06 * SR)), thud(0.4, 42) * 0.7])
def tick():
    t = tt(0.06); return bp(rng.standard_normal(len(t)), 3000, 6000) * np.exp(-t * 150) * 0.5 + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 200) * 0.2
def crackle(d):
    t = tt(d); n = (rng.random(len(t)) > 0.9985).astype(float) * rng.standard_normal(len(t))
    return bp(n, 800, 7000) * 1.5
def taiko():
    t = tt(1.6); f = 52 + 40 * np.exp(-t * 18)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 14)) * 2) * 0.9

# ------------------------------------------------------------------ score
mus = np.zeros((N, 2), np.float32)

def ch_bounds(c):
    segs = [s for s in TL['segs'] if s['ch'] == c]
    return sec(segs[0]['from']), sec(segs[-1]['from'] + segs[-1]['dur'])

def pad(chords, t0, t1, cut=900, gain=0.05, attack=2.5, voices=3, seed=0, oct_=0):
    """chords: list of (midi list); each held for (t1-t0)/len(chords)."""
    L = (t1 - t0) / len(chords)
    for k, ch in enumerate(chords):
        d = L + attack; t = tt(d); sig = np.zeros(len(t))
        for m in ch:
            for v in range(voices):
                det = (v - (voices - 1) / 2) * 0.12
                sig += saw(note(m + oct_) * (1 + det / 100 * 5), t, rng.random())
        sig = lp(sig, cut, 2) * env(len(t), attack, attack) * gain / max(1, len(ch))
        place(mus, sig, t0 + k * L, 1.0, pan=0.25 * np.sin(k))

def drone(t0, t1, root=26, gain=0.12, cut=220):
    d = t1 - t0; t = tt(d)
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * t / 11)
    s = (np.sin(2 * np.pi * note(root) * t) + 0.5 * saw(note(root + 7), t) * 0.4 + 0.35 * saw(note(root + 12) * 1.003, t))
    s = lp(s, cut) * lfo * env(len(t), 3, 3) * gain
    place(mus, s, t0, 1.0, -0.1); place(mus, lp(s, cut * 0.7) * 0.6, t0 + 0.02, 1.0, 0.2)

MOTIF = [(74, 1), (77, 1), (81, 1), (79, 0.5), (77, 0.5), (76, 1), (74, 2), (69, 1), (70, 1), (74, 1), (72, 2)]
def musicbox(t0, reps=1, gain=0.22, tempo=0.62, trans=0, warm=False):
    seq = []
    t = t0
    for _ in range(reps):
        for m, b in MOTIF:
            seq.append((t, m + trans)); t += b * tempo
        t += tempo * 2
    buf = np.zeros(int((t - t0 + 5) * SR))
    for ts, m in seq:
        b = bell(note(m + (4 if warm and m in (77, 70, 72) else 0) - (0 if not warm else 0)), 3.0, 1.0)
        i = int((ts - t0) * SR); buf[i:i + len(b)] += b[: len(buf) - i]
    buf = reverb(buf, 3.5, 0.45, seed=3, bright=6000)
    place(mus, buf, t0, gain, 0.15)
    return t

def pulse(t0, t1, bpm=72, gain=0.25, beat=heartbeat):
    p = 60 / bpm; t = t0
    while t < t1:
        place(mus, beat(), t, gain); t += p

def choir(chords, t0, t1, gain=0.045):
    L = (t1 - t0) / len(chords)
    for k, ch in enumerate(chords):
        d = L + 3; t = tt(d); src = np.zeros(len(t))
        for m in ch:
            vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t + m)
            src += saw(note(m), t * vib)
        v = bp(src, 600, 820) * 1.0 + bp(src, 1050, 1350) * 0.6 + bp(src, 2400, 2800) * 0.25
        v = v * env(len(t), 2.5, 2.5) * gain
        place(mus, v, t0 + k * L, 1.0, 0.3 * np.cos(k))

def brass(t0, m, d=2.0, gain=0.07):
    t = tt(d); s = sum(saw(note(x) * (1 + dd), t) for x in (m, m + 7, m + 12) for dd in (-0.002, 0.002))
    cut = 300 + 2200 * np.exp(-t * 2.5) * (1 - np.exp(-t * 30))
    s = np.concatenate([lp(s[i:i + 2400], max(200, cut[i])) for i in range(0, len(s), 2400)])
    place(mus, s * env(len(t), 0.03, 0.6) * gain, t0, 1.0)

Dm, Bb, Gm, A, F, C, Eb = [38, 50, 53, 57], [34, 50, 53, 58], [31, 50, 55, 58], [33, 49, 52, 57], [29, 48, 53, 57], [36, 48, 52, 55], [39, 51, 55, 58]
Dmaj = [38, 50, 54, 57]

# chapter 0: cold open: drone + heartbeat; music box enters at the ghost; title hit
a, b = S('c0a'), S('t0')
drone(a, S('h1') + 1, 26, 0.10)
pulse(S('c0a', 60), S('c0c'), 56, 0.18)
musicbox(S('c0c', 20), 1, 0.16)
pad([Dm, Bb], S('c0b'), S('t0') + 6, cut=500, gain=0.035)
# chapter 1: eerie box + pads; data section pulses
a, b = ch_bounds(1)
drone(a, b, 26, 0.08)
pad([Dm, Bb, Gm, A, Dm, Bb, Gm, A], S('c1a'), S('c1e'), cut=800, gain=0.04)
musicbox(S('c1a', 40), 2, 0.12)
pulse(at('c1e', 1), S('c1f'), 120, 0.12, beat=lambda: thud(0.2, 60))
pad([Gm, Eb, A, A], S('c1f'), b, cut=650, gain=0.04)
# chapter 2: the hunt: ticking pulse, rising pads, crescendo at the dig, release after
a, b = ch_bounds(2)
drone(a, b, 26, 0.09, 260)
pad([Dm, Dm, Bb, Bb, Gm, Gm, A, A, Dm, Bb, Gm, A, Dm, Bb], S('c2a'), S('c2g'), cut=1000, gain=0.04)
pulse(S('c2a'), S('c2g'), 84, 0.10, beat=lambda: thud(0.18, 70))
t = S('c2d')
while t < S('c2g'):
    place(mus, tick(), t, 0.5, 0.4); t += 60 / 168
pad([Dm, Bb, Gm, A], S('c2g'), at('c2g', 2), cut=1600, gain=0.06)
choir([Dmaj], at('c2g', 2) - 1, at('c2g', 3) + 2, 0.05)
pad([F, C, Dm, Bb], S('c2h'), b, cut=900, gain=0.04)
# chapter 3: sub, metallic, glitch; ticking clock
a, b = ch_bounds(3)
drone(a, b, 25, 0.11, 180)
pad([Eb, Dm, Eb, Dm], a, b, cut=600, gain=0.035)
t = S('c3c')
while t < S('c3d'):
    place(mus, tick(), t, 0.6, -0.3); t += 1.0
# chapter 4: home: heartbeat, low choir, closet hit
a, b = ch_bounds(4)
drone(a, b, 26, 0.10)
pulse(S('c4a'), b - 2, 58, 0.2)
choir([Dm, Bb, Gm, A], S('c4a'), b, 0.03)
# chapter 5: sacred: organ-like choir, quiet music box
a, b = ch_bounds(5)
drone(a, b, 26, 0.06)
choir([Dm, Gm, Bb, A, Dm, Gm, A, Dm], a, b, 0.045)
musicbox(S('c5d', 120), 1, 0.10, tempo=0.75)
# chapter 6: dogma static, beast drums + brass, bedside warmth
a, b = ch_bounds(6)
drone(S('c6a'), S('c6d'), 25, 0.12, 300)
pad([Eb, Dm, Eb, A], S('c6a'), S('c6c'), cut=700, gain=0.04)
bt = S('c6c')
k = 0
while bt < S('c6d') - 0.5:
    place(mus, taiko(), bt, 0.5 if k % 4 == 0 else 0.3, -0.2 + 0.4 * (k % 2)); bt += 60 / 76 * (1 if k % 4 != 3 else 0.5); k += 1
for i, m in enumerate([38, 37, 38, 34]):
    brass(S('c6c') + i * 3.2, m, 2.6, 0.06)
musicbox(at('c6d', 4) - 0.5, 1, 0.16, tempo=0.7, warm=True)
pad([Dmaj, [43, 55, 59, 62], Dmaj, [45, 57, 61, 64]], at('c6d', 4), S('h7'), cut=1200, gain=0.04)
# chapter 7: recap theme, subscribe lift, final descent
a, b = ch_bounds(7)
pad([Dm, Bb, F, C, Dm, Bb, Gm, A, Dm], S('c7a'), S('c7e'), cut=1100, gain=0.045)
pulse(S('c7a'), S('c7c'), 72, 0.08, beat=lambda: thud(0.2, 55))
musicbox(S('c7c'), 1, 0.13)
drone(S('c7e'), b, 26, 0.12, 200)
musicbox(S('end', 20), 1, 0.12, tempo=0.8)
pad([Dm, Dm], S('end'), b, cut=600, gain=0.04)

# ------------------------------------------------------------------ sound design
fx = np.zeros((N, 2), np.float32)
def P(sig, t, g=1.0, pan=0.0): place(fx, sig, t, g, pan)

# chapter cards / title: riser into boom + whoosh
for sid in ['t0'] + [f'h{i}' for i in range(1, 8)]:
    r = riser(2.2); P(r, S(sid) - 2.2, 0.45)
    P(boom(), S(sid, 6), 0.9); P(whoosh(1.2), S(sid), 0.3)
    P(bell(note(50), 6, 1), S(sid, 6), 0.35)
# c0a shovels
h1 = lend('c0a', 1) - 14
for h in (h1, h1 + 40, h1 + 78): P(dig(), S('c0a', h), 0.9, 0.2)
P(lp(rng.standard_normal(int(11 * SR)), 300) * 0.25, S('c0a'), 0.5)  # night wind
P(lp(rng.standard_normal(int(16 * SR)), 120) * env(int(16 * SR), 2, 3) * 0.6, S('c0b'), 0.6)  # descent rumble
P(whoosh(2.5), S('c0c', 10), 0.3)
# c1a slot ticks + reveal shimmer
for i in range(11): P(click(1800), S('c1a', 10 + i * 4), 0.25, -0.5 + i * 0.1)
P(bell(note(81), 5), at('c1a', 2), 0.35); P(bell(note(86), 5), at('c1a', 2, 3), 0.25)
# c1b heart break
hit = lat('c1b', 0) + round(ldur('c1b', 0) * 0.62)
P(thud(0.6, 50), S('c1b', hit), 1.0); P(hp(rng.standard_normal(int(0.4 * SR)), 2500) * np.exp(-tt(0.4) * 12), S('c1b', hit), 0.5)
P(bp(rng.standard_normal(int(8 * SR)), 2000, 6000) * 0.08 * env(int(8 * SR), 2, 2), at('c1b', 1), 0.6)  # whisper air
# c1c card deals + flips + thread
for i in range(4):
    P(paper(), at('c1c', i, -4), 0.7, -0.6 + i * 0.4); P(click(1200, 0.08), at('c1c', i, 12), 0.5, -0.6 + i * 0.4)
for i in range(3): P(whoosh(0.5), at('c1c', 4, i * 6), 0.2)
# c1d pieces snap + zoom
for k in range(5): P(click(900, 0.08), S('c1d', 20 + k * 10 + 22), 0.6)
P(whoosh(2.2), at('c1d', 1), 0.35)
# c1e datamine
dm = lat('c1e', 1); found = dm + round(ldur('c1e', 1) * 0.6)
for k in range(int((found - dm) / 2)): P(click(4000 + 2000 * rng.random(), 0.02), S('c1e', dm + k * 2), 0.18, rng.random() - 0.5)
P(zap(), S('c1e', found), 0.7); P(boom(2.5, 70, 35), S('c1e', found), 0.5)
# c1f lock
l2 = lat('c1f', 2); P(clunk(), S('c1f', l2 + 40), 0.6); P(lp(rng.standard_normal(int(4 * SR)), 150) * env(int(4 * SR), 1, 1), S('c1f', lend('c1f', 3) - 30), 0.7)
# c2a typing + error + fall
for i in range(13): P(click(3000, 0.03), S('c2a', 24 + i * 4), 0.25)
P(zap(0.4), at('c2a', 1, 20), 0.4)
P(whoosh(1.5), at('c2a', 2, 10), 0.3)
# c2b coins + jam
jam = lat('c2b', 0) + round(ldur('c2b', 0) * 0.55)
for i in range(14):
    s = lat('c2b', 0) + i * ((jam - lat('c2b', 0)) / 14)
    P(coin(), S('c2b', s + 8), 0.45, rng.random() * 0.6 - 0.3)
P(clunk(), S('c2b', jam), 0.9); P(clunk(), S('c2b', jam + 9), 0.6)
P(paper(0.6), at('c2b', 2), 0.4)
# c2c stamp
P(thud(0.6, 80), S('c2c', lat('c2c', 0) + round(ldur('c2c', 0) * 0.8)), 1.0)
P(whoosh(3), at('c2c', 2, 40), 0.25)
# c2d letters
for i in range(6): P(bell(note(74 + [0, 3, 7, 10, 12, 15][i]), 2.5), at('c2d', 2, i * 6), 0.3, -0.5 + i * 0.2)
P(bell(note(62), 6), at('c2d', 3), 0.4)
# c2e vinyl + pin
P(crackle(at('c2e', 1) - S('c2e')), S('c2e'), 0.5)
P(bell(note(88), 3), at('c2e', 1, 40), 0.3)
# c2f rain + pen
P(hp(lp(rng.standard_normal(int(sec(SEG['c2f']['dur']) * SR)), 6000), 800) * 0.12, S('c2f'), 0.8)
d3 = ldur('c2f', 3)
for k, frac in enumerate([0.45, 0.65, 0.86]): P(paper(0.25), at('c2f', 3, round(d3 * frac)), 0.6)
# c2g strikes + reveal
for k in range(4): P(dig(), at('c2g', 1, 20 + k * 32), 0.9, 0.15)
P(bell(note(62), 7), at('c2g', 2, -8), 0.45); P(bell(note(69), 7), at('c2g', 2, -4), 0.3)
# c2h typing + split
for i in range(28): P(click(3000, 0.03), at('c2h', 0, 10 + i * 1.4), 0.2)
P(whoosh(1.0), at('c2h', 1, -6), 0.4)
# c3a descent
P(whoosh(3.0), S('c3a'), 0.35)
# c3b bomb, error
bomb = lat('c3b', 0) + round(ldur('c3b', 0) * 0.3)
P(boom(2.0, 90, 40), S('c3b', bomb), 0.9); P(hp(rng.standard_normal(int(1.2 * SR)), 1000) * np.exp(-tt(1.2) * 4) * 0.4, S('c3b', bomb), 0.6)
P(creak(0.8, 260), S('c3b', lat('c3b', 0) + round(ldur('c3b', 0) * 0.72)), 0.5)
P(static(1.2) * env(int(1.2 * SR), 0.05, 0.3), at('c3b', 2), 0.5)
for k in range(4): P(zap(0.3), at('c3b', 3, k * 5), 0.4, rng.random() - 0.5)
# c3c late bell
P(bell(note(45), 6), at('c3c', 2, 30), 0.4)
# c3d key + red spill
P(bell(note(86), 4), at('c3d', 1), 0.3); P(lp(rng.standard_normal(int(6 * SR)), 200) * env(int(6 * SR), 1.5, 2), at('c3d', 1, 30), 0.6)
# c4a home hit
P(boom(4, 50, 26), at('c4a', 2), 0.7)
P(lp(rng.standard_normal(int(sec(SEG['c4a']['dur']) * SR)), 90) * 0.4, S('c4a'), 0.5)  # house hum
# c4b chest, key, crack
op = lat('c4b', 0) + round(ldur('c4b', 0) * 0.55)
P(creak(1.0, 150), S('c4b', op), 0.7); P(bell(note(81), 4), S('c4b', op + 10), 0.35)
P(crackle(1.6), at('c4b', 1, 24), 1.2); P(thud(0.6, 45), at('c4b', 1, 24), 0.5)
# c4c door, taint
P(creak(1.6, 120), S('c4c', 4), 0.9); P(boom(3, 45, 25), S('c4c', 30), 0.5)
P(lp(rng.standard_normal(int(3 * SR)), 500) * env(int(3 * SR), 1, 1) * 0.5, at('c4c', 1, 0), 0.5)
for i in range(17): P(click(700, 0.06), at('c4c', 3, -6 + i * 3), 0.25, -0.8 + i * 0.1)
# c5b tv on
tvon = lat('c5b', 1) - 2
P(click(1200, 0.06), S('c5b', tvon), 0.6); P(static(sec(SEG['c5b']['dur'] - tvon)) * 0.25, S('c5b', tvon), 0.5)
P(bp(rng.standard_normal(int(5 * SR)), 300, 900) * env(int(5 * SR), 1, 2) * 0.4, at('c5b', 1, 20), 0.5)
# c5e stamp
P(thud(0.6, 80), S('c5e', lat('c5e', 0) + round(ldur('c5e', 0) * 0.55)), 1.0)
# c6a tv, dogma
on = lat('c6a', 1) + 18
P(zap(0.5), S('c6a', on), 0.6); P(static(sec(SEG['c6a']['dur'] - on)) * 0.6, S('c6a', on), 0.5)
P(riser(3.0), at('c6a', 2) - 0.5, 0.5); P(boom(4, 70, 30), at('c6a', 2, 70), 0.6)
P(static(sec(SEG['c6b']['dur'])) * 0.25, S('c6b'), 0.5)
# c6c pillars
for i in range(4): P(boom(2.5, 80, 40), at('c6c', 0, round(ldur('c6c', 0) * 0.55) + i * 12), 0.55, -0.6 + i * 0.4)
P(lp(rng.standard_normal(int(10 * SR)), 80) * env(int(10 * SR), 2, 3), S('c6c'), 1.0)
# c6d warmth
P(whoosh(2.0), at('c6d', 0, round(ldur('c6d', 0) * 0.6)), 0.3)
P(bell(note(74), 6), at('c6d', 3), 0.3)
# c6e pages
P(paper(0.8), at('c6e', 0, 30), 0.5)
for i in range(6): P(paper(0.2), at('c6e', 1, i * 4), 0.3)
# c7a pins
for i in range(4): P(paper(), at('c7a', i + 1, -4), 0.6, -0.4 + i * 0.25); P(click(1400, 0.05), at('c7a', i + 1, 10), 0.3)
# c7b blast
blow = lat('c7b', 2) + round(ldur('c7b', 2) * 0.75)
P(crackle(2.0), at('c7b', 1), 1.2); P(boom(4, 90, 30), S('c7b', blow), 1.0); P(bell(note(74), 6), S('c7b', blow + 6), 0.35)
# c7d click
P(click(1500, 0.08), S('c7d', lat('c7d', 0) + round(ldur('c7d', 0) * 0.75)), 0.7)
# c7e / end
P(riser(3.0)[::-1] * 0.6, S('c7e'), 0.5)
P(boom(6, 45, 22), S('end', 4), 0.6)

# ------------------------------------------------------------------ narration + mix
nar24, sr = sf.read(f'{out}/narration_raw.wav')
nar = resample_poly(nar24, 2, 1).astype(np.float32)
nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
nar = hp(nar, 70).astype(np.float32)
nar = nar / (np.max(np.abs(nar)) + 1e-9) * 0.8
# gentle room so the voice sits in the film (very low mix)
nar = reverb(nar, 1.2, 0.08, seed=9, bright=5000).astype(np.float32)

# duck music/fx under the voice
envv = np.abs(nar)
envv = lp(envv, 4).astype(np.float32)
envv = envv / (envv.max() + 1e-9)
duck = 1 - 0.55 * np.clip(envv * 6, 0, 1)
duck = lp(duck, 2).astype(np.float32)
music = np.empty_like(mus)
music[:, 0] = reverb(mus[:, 0], 2.8, 0.3, seed=5); music[:, 1] = reverb(mus[:, 1], 2.8, 0.3, seed=6)
music *= duck[:, None]
fxm = fx * (0.55 + 0.45 * duck[:, None])

def norm(x, peak=0.9): return x / (np.max(np.abs(x)) + 1e-9) * peak
music = norm(music, 0.9).astype(np.float32); fxm = norm(fxm, 0.9).astype(np.float32)
sf.write(f'{out}/narration.flac', nar, SR)
sf.write(f'{out}/music.flac', music, SR)
sf.write(f'{out}/sfx.flac', fxm, SR)
mix = np.stack([nar, nar], 1) * 1.0 + music * 0.42 + fxm * 0.36
sf.write(f'{out}/premix.wav', mix.astype(np.float32), SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/premix.wav', '-af',
                'acompressor=threshold=-18dB:ratio=2.5:attack=8:release=200,loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ar', '48000', '-c:a', 'pcm_s16le', f'{out}/master.wav'], check=True)
os.remove(f'{out}/premix.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/master.wav', '-c:a', 'aac', '-b:a', '192k', f'{out}/master.m4a'], check=True)
print('done', T)
