"""Original score + sound design for 'BioShock Is Back' (synthesised from scratch: no samples, no third-party music).
Cued to src/productions/bioshock/timeline.json, ducked under the narration (sidechain from the VO spans).
  /opt/tts2/venv/bin/python -I scripts/bioshock/music.py
Writes public/bioshock/audio/score.wav (music, ducked) and sfx.wav (impacts, whooshes, underwater beds), 48 kHz stereo.
Palette: dark ambient drones, underwater rumble and bubbles, metallic groans in long metallic reverbs, a music-box
lullaby (motif written for this film), a 1950s jazz-noir combo (walking bass, brushes, e-piano) for Rapture's golden age,
pulses and swells for the news section."""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/productions/bioshock/timeline.json')))
OUT = os.path.join(ROOT, 'public/bioshock/audio'); os.makedirs(OUT, exist_ok=True)
SR = 48000
T = TL['outro']['start'] + 1.0
N = int(T * SR)
rng = np.random.default_rng(7)
mus = np.zeros((2, N), np.float32)   # music bus
amb = np.zeros((2, N), np.float32)   # ambience / sound design under the music (not ducked as hard)
sfx = np.zeros((2, N), np.float32)   # hits and whooshes (lightly ducked)
B = {b['id']: b for b in TL['beats']}
S = {s['id']: s for s in TL['sections']}


def mf(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])}


def nm(s):  # 'D5' -> midi
    return 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]


def filt(x, kind, f, order=2):
    f = np.atleast_1d(f) / (SR / 2)
    sos = butter(order, f if len(f) > 1 else f[0], btype=kind, output='sos')
    return sosfilt(sos, x).astype(np.float32)


def adsr(n, a, d, s, r):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    e = np.full(n, s, np.float32)
    e[:min(a, n)] = np.linspace(0, 1, a)[:min(a, n)]
    if a < n:
        dd = min(d, n - a); e[a:a + dd] = np.linspace(1, s, d)[:dd]
    if r and n > r:
        e[-r:] *= np.linspace(1, 0, r)
    return e


def put(bus, t, x, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0:
        return
    x = x[:N - i] * g
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[0, i:i + len(x)] += x * l * 1.414
    bus[1, i:i + len(x)] += x * r * 1.414


# ---------- instruments ----------
def musicbox(f, dur=2.2, detune=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f * (1 + detune)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6)
         + 0.25 * np.sin(2 * np.pi * f * 5.43 * t) * np.exp(-t * 11) + 0.12 * np.sin(2 * np.pi * f * 8.1 * t) * np.exp(-t * 18))
    x *= np.minimum(1, t / 0.002)
    return (x * 0.5).astype(np.float32)


def epiano(f, dur=1.6, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    idx = 1.6 * vel * np.exp(-t * 3.5)
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.4)
    x += 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    return (x * adsr(n, 0.004, 0.1, 1, 0.25) * 0.35 * vel).astype(np.float32)


def bass(f, dur=0.6, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum((0.9 ** k) / k * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.5 + 1.6 * k)) for k in range(1, 7))
    x *= np.minimum(1, t / 0.006)
    return (filt(x, 'low', 900) * adsr(n, 0.005, 0.1, 1, 0.08) * 0.55 * vel).astype(np.float32)


def brush(dur=0.22, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'band', [1800, 7000]) * np.exp(-t * 14) * np.minimum(1, t / 0.03)
    return (x * 0.12 * vel).astype(np.float32)


def ride(vel=1.0):
    n = int(0.9 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) for f in (3150, 4270, 5480, 6930)) / 4 * np.exp(-t * 4.5)
    x += 0.4 * filt(rng.standard_normal(n), 'high', 6000) * np.exp(-t * 9)
    return (x * 0.035 * vel).astype(np.float32)


def pad(freqs, dur, cutoff=900, att=2.5, rel=3.0, g=0.12, bright=None):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in freqs:
        for d in (-0.004, 0.0, 0.0047):
            ph = rng.random()
            x += (2 * ((f * (1 + d) * t + ph) % 1) - 1).astype(np.float32)
    x = filt(x, 'low', cutoff, 2)
    if bright:
        x = x * (1 - bright) + filt(x, 'high', 300) * bright
    return (x * adsr(n, att, 0.1, 1, rel) * g / max(1, len(freqs))).astype(np.float32)


def drone(f, dur, g=0.2):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3 * np.sin(2 * np.pi * 0.07 * t))
         + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t))
    return (x * adsr(n, 3, 0.1, 1, 3) * g).astype(np.float32)


def sub_hit(g=1.0, dur=2.2):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    x += 0.25 * filt(rng.standard_normal(n), 'low', 2500) * np.exp(-t * 30)
    return (x * 0.8 * g).astype(np.float32)


def metal_hit(g=1.0, dur=3.0, base=None):
    n = int(dur * SR); t = np.arange(n) / SR
    base = base or 110 + 80 * rng.random()
    x = sum(np.sin(2 * np.pi * base * r * t + rng.random() * 6) * np.exp(-t * (0.9 + 0.5 * r))
            for r in (1, 2.31, 3.17, 4.53, 5.99, 7.12))
    x += 0.5 * filt(rng.standard_normal(n), 'band', [400, 3000]) * np.exp(-t * 25)
    return (x * 0.12 * g).astype(np.float32)


def groan(dur=4.0, g=1.0, f0=None):
    """Metal under pressure: slow pitch-bending saw through a resonant band."""
    n = int(dur * SR); t = np.arange(n) / SR
    f0 = f0 or 48 + 30 * rng.random()
    f = f0 * (1 + 0.06 * np.sin(2 * np.pi * (0.3 + 0.3 * rng.random()) * t) + 0.04 * t / dur)
    ph = np.cumsum(f) / SR
    x = (2 * (ph % 1) - 1)
    x = filt(x, 'band', [120, 900]) * (0.6 + 0.4 * np.sin(2 * np.pi * 7.3 * t) ** 2)
    return (x * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5 * 0.22 * g).astype(np.float32)


def bubbles(dur, density=3.0, g=1.0):
    n = int(dur * SR); x = np.zeros(n, np.float32)
    for _ in range(int(dur * density)):
        i = int(rng.random() * (n - SR // 10)); L = int((0.02 + 0.05 * rng.random()) * SR); t = np.arange(L) / SR
        f = (300 + 900 * rng.random()) * (1 + 4 * t / t[-1])
        x[i:i + L] += (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) * (0.2 + 0.8 * rng.random())).astype(np.float32)
    return x * 0.05 * g


def underwater(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    br = np.cumsum(rng.standard_normal(n)).astype(np.float32); br -= filt(br, 'low', 3)
    x = filt(br, 'low', 260) / 60
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.09 * t + 1)
    return (x * adsr(n, 2, 0.1, 1, 2) * 0.5 * g).astype(np.float32)


def wind(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n).astype(np.float32)
    lo = filt(x, 'band', [500, 1400]); hi = filt(x, 'band', [1800, 4200])
    m = 0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.051 * t + 2)
    return ((lo * m + hi * (1 - m) * 0.5) * adsr(n, 2.5, 0.1, 1, 2.5) * 0.09 * g).astype(np.float32)


def riser(dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = filt(rng.standard_normal(n), 'high', 400) * u ** 2.5 * 0.25
    f = 80 * 2 ** (u * 3)
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * u ** 2 * 0.18
    return (x * g).astype(np.float32)


def whoosh(dur=0.7, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = rng.standard_normal(n).astype(np.float32)
    x = filt(x, 'band', [600, 5000]) * np.sin(np.pi * u) ** 2
    return (x * 0.2 * g).astype(np.float32)


def scream(dur=2.6, g=1.0):
    """Distant, reverberant inhuman wail (sound design, not a voice)."""
    n = int(dur * SR); t = np.arange(n) / SR
    f = 520 + 260 * np.sin(np.pi * t / dur) + 18 * np.sin(2 * np.pi * 6.5 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.51) / SR)
    x = filt(x * (1 + 0.3 * rng.standard_normal(n)), 'band', [350, 2200])
    return (x * np.sin(np.pi * t / dur) ** 2 * 0.1 * g).astype(np.float32)


def heartbeat(t0, t1, bpm=58, g=1.0):
    p = 60 / bpm; t = t0
    while t < t1:
        put(mus, t, sub_hit(0.35 * g, 0.5)); put(mus, t + 0.24, sub_hit(0.22 * g, 0.5)); t += p


# ---------- themes ----------
LULLABY = [('A4', 1), ('D5', 1), ('F5', 1), ('E5', 2), ('D5', 1), ('C#5', 1), ('D5', 1), ('E5', 1), ('A4', 3),
           ('Bb4', 1), ('D5', 1), ('G5', 1), ('F5', 2), ('E5', 1), ('D5', 1), ('C#5', 1), ('E5', 1), ('D5', 3)]


def lullaby(t0, t1, beat=0.62, g=1.0, detune=0.0, octave=0):
    t = t0
    while t < t1:
        for n_, d in LULLABY:
            if t >= t1:
                return
            dt = detune * (rng.random() - 0.5) * 2
            put(mus, t, musicbox(mf(nm(n_) + 12 * octave), 2.6, dt), pan=0.15 * np.sin(t), g=g)
            t += d * beat


JAZZ = [('D3', ['F4', 'A4', 'C5', 'E5']), ('G2', ['F4', 'B4', 'E5', 'A5']), ('C3', ['E4', 'G4', 'B4', 'D5']),
        ('A2', ['G4', 'C#5', 'F5', 'Bb5'])]


def jazz(t0, t1, bpm=104, g=1.0):
    """Late-night combo: walking bass, brushes + ride, e-piano comping. Swing eighths."""
    q = 60 / bpm; t = t0; bar = 0
    while t < t1 - 0.05:
        root, chord = JAZZ[bar % 4]
        r = nm(root)
        walk = [r, r + 7, r + 12 if bar % 2 else r + 3, r + 10 if bar % 2 else r + 11]
        for k in range(4):
            tt = t + k * q
            if tt >= t1:
                break
            put(mus, tt, bass(mf(walk[k]), q * 1.1, 0.9 + 0.1 * (k == 0)), pan=-0.1, g=g)
            put(mus, tt, ride(0.8 + 0.2 * (k % 2)), pan=0.35, g=g)
            put(mus, tt + q * 0.66, ride(0.5), pan=0.35, g=g) if k % 2 else None
            put(mus, tt, brush(0.25, 0.9 if k % 2 else 0.6), pan=0.2, g=g)
        for c, (off, vel) in enumerate([(0.0, 0.8), (1.66, 0.6), (2.66, 0.7)]):
            tt = t + off * q
            if tt < t1:
                for i, nn in enumerate(chord):
                    put(mus, tt + 0.008 * i, epiano(mf(nm(nn)), 1.2 if c else 1.9, vel), pan=0.25 - 0.15 * i, g=g * 0.9)
        t += 4 * q; bar += 1


def pulse(t0, t1, notes, bpm=100, g=1.0):
    q = 60 / bpm / 2; t = t0; i = 0
    while t < t1:
        put(mus, t, epiano(mf(nm(notes[i % len(notes)])), 0.5, 0.7 + 0.3 * (i % 4 == 0)), pan=-0.2, g=g)
        t += q; i += 1


def chords(t0, t1, prog, each, cutoff=800, g=0.12, bright=None):
    t = t0; i = 0
    while t < t1:
        d = min(each, t1 - t) + 2.5
        put(mus, t, pad([mf(nm(n)) for n in prog[i % len(prog)]], d, cutoff, att=1.8, rel=2.4, g=g, bright=bright), g=1)
        t += each; i += 1


# ---------- the cue sheet ----------
b, s = B, S
intro = TL['intro']; end_t = TL['outro']['start']
# COLD OPEN: underwater pressure, hits on the montage cuts, lullaby enters with "humanity's greatest achievement"
put(amb, 0, underwater(intro['start'] + 1, 1.2)); put(amb, 0, bubbles(intro['start'], 2.5))
put(mus, 0, drone(mf(nm('D2')), intro['start'] + 1.5, 0.16))
for k, tt in enumerate([0, 0.6, 1.2, 1.8]):
    put(sfx, tt, sub_hit(0.5 + 0.12 * k, 1.4)); put(sfx, tt, metal_hit(0.7, 2.0, 90 + 25 * k), pan=0.3 * (-1) ** k)
put(sfx, b['c01']['start'] - 0.05, sub_hit(0.8)); put(amb, 0.4, groan(4.5, 1.0, 52))
lullaby(b['c02']['start'], b['c04']['start'] + 2, 0.6, 0.55)
put(mus, b['c03']['start'] - 0.3, pad([mf(nm(n)) for n in ['D3', 'Eb3', 'A3']], 6, 700, 0.5, 2.5, 0.16))
put(amb, b['c03']['start'] + 1.0, scream(2.4, 0.7), pan=-0.5)
chords(b['c04']['start'], intro['start'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], 2.6, 900, 0.13)
put(sfx, intro['start'] - 1.6, riser(1.6, 0.8))

# I PARADISE: the descent, then the golden age in jazz; the lights go out
p = s['paradise']
put(amb, p['start'], underwater(b['p04']['start'] - p['start'], 0.8)); put(amb, p['start'], bubbles(b['p03']['end'] - p['start'], 4))
put(sfx, p['start'], whoosh(1.0, 0.8)); put(sfx, p['start'] + 0.1, metal_hit(0.6, 3.5, 70))
put(mus, p['start'], drone(mf(nm('A1')), b['p03']['start'] - p['start'] + 2, 0.14))
lullaby(b['p01']['start'] + 1.0, b['p03']['start'], 0.66, 0.4)
put(amb, b['p02']['start'], groan(5, 0.8))
chords(b['p03']['start'], b['p05']['start'], [['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4'], ['E3', 'G3', 'C4', 'E4']], 3.2, 1500, 0.1)
put(sfx, b['p05']['start'] - 1.2, riser(1.2, 0.7))
put(sfx, b['p05']['start'], metal_hit(0.8, 4, 130)); put(sfx, b['p05']['start'], sub_hit(0.5))
jazz(b['p05']['start'], b['p07']['start'], 104, 0.85)
lullaby(b['p05']['start'] + 2.4, b['p07']['start'], 0.58, 0.3, octave=1)
put(sfx, b['p07']['start'] + 0.15, sub_hit(0.7, 2.5)); put(sfx, b['p07']['start'] + 0.15, metal_hit(1.0, 4.0, 60))
put(mus, b['p07']['start'] + 0.2, drone(mf(nm('C#2')), b['p07']['vis_end'] - b['p07']['start'], 0.18))
put(amb, b['p07']['end'] - 0.6, scream(2.8, 1.0), pan=0.4)
put(amb, b['p07']['end'] - 0.2, groan(3, 1.2, 40))

# II FALL: a slow tragedy; heartbeat; civil war boom; detuned lullaby for the Little Sisters
f = s['fall']
put(sfx, f['start'], sub_hit(0.6)); put(sfx, f['start'], whoosh(0.9))
put(amb, f['start'], underwater(f['end'] - f['start'], 0.6))
chords(f['start'], b['f05']['start'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3', 'F4'], ['A2', 'E3', 'C#4']], 4.4, 700, 0.14)
put(mus, b['f03']['start'], pad([mf(nm('D5')), mf(nm('A5'))], b['f03']['dur'] + 1, 3000, 0.4, 1.2, 0.05, bright=0.5))
heartbeat(b['f05']['start'], b['f09']['start'], 56, 0.8)
chords(b['f05']['start'], b['f09']['start'], [['D3', 'F3', 'A3'], ['Eb3', 'G3', 'Bb3'], ['C#3', 'E3', 'G3', 'Bb3']], 4.0, 600, 0.15)
lullaby(b['f06']['start'], b['f07']['start'] + 1, 0.7, 0.42, detune=0.012)
put(amb, b['f07']['start'] + 0.5, groan(5, 1.2, 38))
put(sfx, b['f09']['start'], sub_hit(1.0, 3)); put(sfx, b['f09']['start'], metal_hit(1.1, 4.5, 75))
put(sfx, b['f09']['end'] + 0.2, sub_hit(0.8, 3)); put(sfx, b['f09']['end'] + 0.25, metal_hit(0.9, 4, 55))
put(mus, b['f09']['start'], pad([mf(nm(n)) for n in ['D2', 'D3', 'Eb3', 'A3', 'C4']], b['f10']['start'] - b['f09']['start'] + 1, 1100, 0.3, 1.5, 0.2))
chords(b['f10']['start'], f['end'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['Gm2' if False else 'G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], 4.2, 650, 0.12)
lullaby(b['f11']['start'], f['end'], 0.72, 0.3, detune=0.008)

# III DESIGN: curious, rhythmic; the sound section breathes; 'would you kindly' turns the screw
d = s['design']
put(sfx, d['start'], whoosh(0.8)); put(sfx, d['start'] + 0.05, metal_hit(0.7, 3, 140))
pulse(b['d01']['start'], b['d06']['start'], ['D3', 'A3', 'F3', 'A3', 'D3', 'A3', 'G3', 'A3', 'Bb2', 'F3', 'D3', 'F3', 'A2', 'E3', 'C#3', 'E3'], 100, 0.55)
chords(b['d01']['start'], b['d06']['start'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['A2', 'E3', 'C#4']], 4.8, 900, 0.09)
put(sfx, b['d05']['start'], sub_hit(0.5)); put(amb, b['d05']['start'] + 0.3, groan(4, 1.0, 44))
put(amb, b['d06']['start'], underwater(b['d07']['start'] - b['d06']['start'], 0.9))
put(amb, b['d06']['start'] + 1.0, groan(4, 1.1)); put(sfx, b['d06']['start'] + 2.0, metal_hit(0.6, 4, 95), pan=-0.6)
put(amb, b['d06']['start'], bubbles(b['d06']['dur'] + 1, 4))
put(mus, b['d07']['start'], pad([mf(nm('A5')), mf(nm('Bb5'))], b['d08']['start'] - b['d07']['start'] + 1, 4000, 2, 1.0, 0.035))
put(mus, b['d07']['start'], drone(mf(nm('D2')), b['d08']['end'] - b['d07']['start'] + 1, 0.17))
lullaby(b['d07']['start'] + 1.5, b['d08']['start'], 0.8, 0.22, detune=0.02)
put(sfx, b['d07']['end'] - 0.1, sub_hit(0.9, 3)); put(sfx, b['d07']['end'] - 0.1, metal_hit(0.9, 5, 58))
put(sfx, b['d08']['end'], sub_hit(1.0, 3.5)); put(sfx, b['d08']['end'], riser(0.01, 0))
put(mus, b['d09']['start'], pad([mf(nm(n)) for n in ['F3', 'A3', 'C4', 'E4']], b['d09']['dur'] + 2.5, 1200, 1.0, 2.0, 0.12))

# IV FRANCHISE: reflective; Infinite brightens; then silence
fr = s['franchise']
put(sfx, fr['start'], whoosh(0.8)); put(sfx, fr['start'], sub_hit(0.35))
chords(fr['start'], b['s03']['start'], [['D3', 'A3', 'E4', 'F4'], ['Bb2', 'F3', 'C4', 'D4'], ['F2', 'C3', 'A3', 'E4'], ['C3', 'G3', 'E4']], 3.6, 1100, 0.11)
pulse(b['s02']['start'], b['s03']['start'], ['D4', 'A4', 'F4', 'E4', 'D4', 'A4', 'C5', 'A4'], 84, 0.35)
put(sfx, b['s03']['start'], metal_hit(0.5, 4, 220)); put(sfx, b['s03']['start'] - 0.6, riser(0.6, 0.4))
chords(b['s03']['start'], b['s05']['start'], [['F3', 'A3', 'C4', 'G4'], ['C3', 'G3', 'E4', 'D5'], ['Bb2', 'F3', 'D4', 'A4'], ['F3', 'C4', 'A4', 'E5']], 3.2, 2600, 0.1, bright=0.3)
pulse(b['s03']['start'], b['s05']['start'], ['F4', 'C5', 'A4', 'G4', 'F4', 'C5', 'E5', 'C5'], 92, 0.3)
put(amb, b['s03']['start'], wind(b['s05']['start'] - b['s03']['start'], 0.5))
put(mus, b['s05']['start'] + 0.4, pad([mf(nm('D4'))], b['s06']['vis_end'] - b['s05']['start'], 900, 3, 2.5, 0.08))
lullaby(b['s06']['start'], fr['end'], 0.7, 0.32)

# V NEWS: the announcement; pulse and swells; the cold of the teaser
nw = s['news']
put(sfx, nw['start'], sub_hit(0.9, 3)); put(sfx, nw['start'], metal_hit(0.8, 4, 82)); put(sfx, nw['start'], whoosh(1.0))
put(mus, nw['start'], drone(mf(nm('D2')), b['n02']['start'] - nw['start'] + 1, 0.15))
put(sfx, b['n01']['end'] - 0.1, sub_hit(0.8, 2.5))
pulse(b['n02']['start'], b['n06']['start'], ['D3', 'D3', 'A3', 'D3', 'F3', 'D3', 'A3', 'C4'], 112, 0.5)
chords(b['n02']['start'], b['n06']['start'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3'], ['C3', 'G3', 'E4']], 3.4, 1400, 0.12, bright=0.2)
put(sfx, b['n04']['start'], sub_hit(0.7)); put(sfx, b['n04']['start'], metal_hit(0.7, 4, 98))
put(amb, b['n06']['start'], wind(b['n07']['start'] - b['n06']['start'] + 2, 1.4))
put(mus, b['n06']['start'], pad([mf(nm(n)) for n in ['E5', 'A5', 'B5']], b['n07']['start'] - b['n06']['start'] + 1.5, 5000, 2, 2, 0.045, bright=0.6))
put(mus, b['n06']['start'], drone(mf(nm('E2')), b['n07']['start'] - b['n06']['start'] + 1, 0.12))
pulse(b['n07']['start'], b['n08']['start'], ['D3', 'A3', 'D4', 'A3', 'E3', 'A3', 'E4', 'A3'], 120, 0.5)
put(sfx, b['n08']['start'] - 1.0, riser(1.0, 0.5)); put(sfx, b['n08']['start'], sub_hit(0.6))
chords(b['n07']['start'], nw['end'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']], 2.8, 1600, 0.12)

# VI END: reflective; the lullaby as a final theme; swell; warm close
e = s['end']
put(sfx, e['start'], whoosh(0.8)); put(sfx, e['start'], metal_hit(0.6, 4, 110))
put(amb, e['start'], underwater(end_t - e['start'], 0.5))
chords(e['start'], b['e04']['start'], [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F2', 'C3', 'A3'], ['A2', 'E3', 'C#4']], 4.0, 900, 0.11)
pulse(b['e02']['start'], b['e04']['start'], ['D4', 'F4', 'A4', 'F4'], 76, 0.3)
put(sfx, b['e04']['start'] - 1.2, riser(1.2, 0.4))
chords(b['e04']['start'], end_t, [['D3', 'A3', 'F4', 'C5'], ['Bb2', 'F3', 'D4', 'A4'], ['G2', 'D3', 'Bb3', 'F4'], ['A2', 'E3', 'C#4', 'G4']], 3.6, 1800, 0.16)
lullaby(b['e04']['start'], end_t - 0.5, 0.6, 0.5)
put(sfx, end_t - 0.4, sub_hit(0.5))

# ---------- metallic hall reverb + ducking + master ----------
def reverb(x, t60=3.2, metallic=0.35, mix=0.32):
    n = int(t60 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n).astype(np.float32) * np.exp(-6.9 * t / t60)
    ir = filt(ir, 'low', 6000)
    ir += metallic * sum(np.sin(2 * np.pi * fr_ * t) for fr_ in (233, 377, 611, 987, 1597)) / 5 * np.exp(-6.9 * t / (t60 * 0.6))
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.stack([oaconvolve(x[0], ir)[:N], oaconvolve(x[1], ir[::-1] * 0 + np.roll(ir, 97))[:N]])
    return x * (1 - mix) + wet.astype(np.float32) * mix * 1.6


mus = reverb(mus, 3.4, 0.25, 0.34)
amb = reverb(amb, 4.5, 0.6, 0.45)
sfx = reverb(sfx, 3.0, 0.5, 0.3)

# sidechain: duck under the voice (VO spans), quick attack, slow release
duck = np.ones(N, np.float32)
for bb in TL['beats']:
    a, z = int((bb['start'] - 0.15) * SR), int((bb['end'] + 0.25) * SR)
    duck[max(0, a):min(N, z)] = 0
k = int(0.35 * SR)
sm = np.convolve(duck, np.ones(k) / k, mode='same').astype(np.float32)
mus_g = 10 ** (-10.5 / 20) + (1 - 10 ** (-10.5 / 20)) * sm   # music ~10.5 dB under the voice
amb_g = 10 ** (-7 / 20) + (1 - 10 ** (-7 / 20)) * sm
sfx_g = 10 ** (-4 / 20) + (1 - 10 ** (-4 / 20)) * sm
score = mus * mus_g + amb * amb_g
fx = sfx * sfx_g
# fade out into the end screen
fo = np.clip((end_t + 0.6 - np.arange(N) / SR) / 1.2, 0, 1).astype(np.float32)
score *= fo; fx *= fo


def norm(x, peak=0.7):
    return x * (peak / max(1e-6, float(np.max(np.abs(x)))))


def level_under_voice(x, target_db):
    """Per narration line: cap the bed's RMS under the voice at target_db (dBFS; the VO is levelled to about -20),
    so the voice always sits about 15 dB clear. Gaps between lines keep their level. Gain changes are smoothed."""
    g = np.ones(N, np.float32)
    for bb in TL['beats']:
        a, z = max(0, int((bb['start'] - 0.15) * SR)), min(N, int((bb['end'] + 0.25) * SR))
        r = 20 * np.log10(np.sqrt(np.mean(x[:, a:z] ** 2)) + 1e-9)
        g[a:z] = min(1.0, 10 ** ((target_db - r) / 20))
    k = int(0.3 * SR)
    g = np.convolve(g, np.ones(k) / k, mode='same').astype(np.float32)
    return x * g


score_out = level_under_voice(norm(score, 0.6), -35.0)
fx_out = level_under_voice(norm(fx, 0.6), -40.0)
sf.write(os.path.join(OUT, 'score.wav'), score_out.T, SR, subtype='PCM_16')
sf.write(os.path.join(OUT, 'sfx.wav'), fx_out.T, SR, subtype='PCM_16')
print('score.wav + sfx.wav', round(T, 1), 's')
