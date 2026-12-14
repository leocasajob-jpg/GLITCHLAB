"""Original score + sound design for 'The Simpsons: Hit & Run - The Sequel We Never Got'.
Synthesised from scratch with numpy: no samples, no third-party music, and no quotation of the Simpsons theme
(the motifs below are pentatonic/major and were written for this film; no Lydian #4 hook).
Cued to src/productions/hitandrun/timeline.json in GLOBAL time (hook -> 3 s official intro -> body).
  /opt/tts2/venv/bin/python -I scripts/hitandrun/music.py
Writes public/hitandrun/audio/score.wav (music, levelled under the narration) and sfx.wav (hits, whooshes, stamps), 48 kHz.
Palette: 'Springfield Signal' - bright suburban funk (drums, slap-ish bass, brass stabs, glockenspiel motif),
a swing combo for the town chapter, a dreamy music-box for the sequel that never was, a ticking pulse for the offer,
a chiptune run for the speedrunners, a big build for the reveal and a warm e-piano coda."""
import json, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/productions/hitandrun/timeline.json')))
OUT = os.path.join(ROOT, 'public/hitandrun/audio'); os.makedirs(OUT, exist_ok=True)
SR = 48000
HOOK = TL['hook_len']; BODY0 = HOOK + 3.0
T = TL['total']
N = int(T * SR) + SR
rng = np.random.default_rng(11)
mus = np.zeros((2, N), np.float32)
sfx = np.zeros((2, N), np.float32)
B = {b['id']: b for b in TL['beats']}
S = {s['id']: s for s in TL['sections']}
g = lambda t: BODY0 + t           # body time -> global time
END = g(TL['outro']['start'])     # the end screen (it carries its own sound)


def mf(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'])}
def nm(s): return 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]
def hz(s): return mf(nm(s))


def filt(x, kind, f, order=2):
    f = np.atleast_1d(f) / (SR / 2)
    return sosfilt(butter(order, f if len(f) > 1 else f[0], btype=kind, output='sos'), x).astype(np.float32)


def env(n, a, r):
    e = np.ones(n, np.float32); a, r = max(1, int(a * SR)), max(1, int(r * SR))
    e[:min(a, n)] = np.linspace(0, 1, a)[:min(a, n)]
    if n > r: e[-r:] *= np.linspace(1, 0, r)
    return e


def put(bus, t, x, pan=0.0, gain=1.0):
    i = int(t * SR)
    if i >= N or i + len(x) <= 0 or i < 0: return
    x = x[:N - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[0, i:i + len(x)] += x * l * 1.414; bus[1, i:i + len(x)] += x * r * 1.414


# ---------- instruments ----------
def kick(v=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t * 28)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.9 * v).astype(np.float32)


def snare(v=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'band', [1500, 8000]) * np.exp(-t * 18) * 0.5
    x += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.4
    return (x * v).astype(np.float32)


def clap(v=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR
    e = sum(np.exp(-np.maximum(0, t - d) * 60) * (t >= d) for d in (0, 0.011, 0.023))
    return (filt(rng.standard_normal(n), 'band', [900, 5000]) * (e + np.exp(-t * 12) * 0.5) * 0.25 * v).astype(np.float32)


def hat(v=1.0, open_=False):
    n = int((0.35 if open_ else 0.06) * SR); t = np.arange(n) / SR
    return (filt(rng.standard_normal(n), 'high', 7000) * np.exp(-t * (9 if open_ else 70)) * 0.13 * v).astype(np.float32)


def shaker(v=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    return (filt(rng.standard_normal(n), 'band', [4000, 11000]) * np.sin(np.pi * t / t[-1]) ** 2 * 0.06 * v).astype(np.float32)


def bass(f, dur=0.3, v=1.0, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum((0.85 ** k) / k * np.sin(2 * np.pi * f * k * t) for k in range(1, 8))
    x = filt(x, 'low', 400 + 1800 * bright * np.exp(-0))  # static tone
    x *= np.exp(-t * 3.5) * np.minimum(1, t / 0.004)
    return (x * env(n, 0.003, 0.04) * 0.55 * v).astype(np.float32)


def brass(freqs, dur=0.25, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in freqs:
        for d in (-0.003, 0.003):
            x += (2 * ((f * (1 + d) * t) % 1) - 1)
    co = 600 + 3500 * np.exp(-t * 9)
    # time-varying low-pass approximated by blending two fixed filters
    lo, hi = filt(x, 'low', 700), filt(x, 'low', 3800)
    w = (co - 600) / 3500
    x = lo * (1 - w) + hi * w
    return (x * env(n, 0.012, 0.06) * 0.16 * v / len(freqs)).astype(np.float32)


def glock(f, dur=1.2, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) \
        + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 16)
    return (x * np.minimum(1, t / 0.001) * 0.22 * v).astype(np.float32)


def vibes(f, dur=1.4, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 6)) * np.exp(-t * 1.8)
    x *= 1 + 0.25 * np.sin(2 * np.pi * 5.5 * t)
    return (x * np.minimum(1, t / 0.002) * 0.2 * v).astype(np.float32)


def epiano(f, dur=1.6, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    idx = 1.5 * v * np.exp(-t * 3.5)
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.3)
    return (x * env(n, 0.004, 0.25) * 0.28 * v).astype(np.float32)


def organ(freqs, dur, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in freqs:
        x += np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.25 * np.sin(2 * np.pi * 3 * f * t)
    x *= 1 + 0.08 * np.sin(2 * np.pi * 6 * t)
    return (x * env(n, 0.02, 0.08) * 0.05 * v / len(freqs)).astype(np.float32)


def square(f, dur=0.12, v=1.0, duty=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.where((f * t) % 1 < duty, 1.0, -1.0)
    return (x * env(n, 0.002, 0.02) * 0.06 * v).astype(np.float32)


def noise_hit(dur=0.08, v=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    return (rng.standard_normal(n) * np.exp(-t * 40) * 0.1 * v).astype(np.float32)


def pad(freqs, dur, cutoff=1100, att=1.5, rel=2.0, gain=0.1):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for f in freqs:
        for d in (-0.005, 0.0, 0.006):
            x += (2 * ((f * (1 + d) * t + rng.random()) % 1) - 1).astype(np.float32)
    return (filt(x, 'low', cutoff) * env(n, att, rel) * gain / len(freqs)).astype(np.float32)


def musicbox(f, dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6)
    return (x * np.minimum(1, t / 0.002) * 0.3).astype(np.float32)


def sub_hit(gain=1.0, dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 36 + 70 * np.exp(-t * 8)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4) + 0.3 * filt(rng.standard_normal(n), 'low', 3000) * np.exp(-t * 25)
    return (x * 0.8 * gain).astype(np.float32)


def riser(dur, gain=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = filt(rng.standard_normal(n), 'high', 500) * u ** 2.5 * 0.22 + np.sin(2 * np.pi * np.cumsum(90 * 2 ** (u * 3)) / SR) * u ** 2 * 0.15
    return (x * gain).astype(np.float32)


def whoosh(dur=0.6, gain=1.0):
    n = int(dur * SR); u = np.arange(n) / n
    return (filt(rng.standard_normal(n), 'band', [500, 6000]) * np.sin(np.pi * u) ** 2 * 0.22 * gain).astype(np.float32)


def stamp(gain=1.0):
    n = int(0.7 * SR); t = np.arange(n) / SR
    x = filt(rng.standard_normal(n), 'low', 1800) * np.exp(-t * 30) * 0.9 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) * 0.8
    return (x * gain).astype(np.float32)


def tick(gain=1.0):
    n = int(0.03 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) * 0.25 * gain).astype(np.float32)


def type_click(gain=1.0):
    n = int(0.04 * SR); t = np.arange(n) / SR
    return (filt(rng.standard_normal(n), 'band', [1200, 6000]) * np.exp(-t * 160) * 0.3 * gain).astype(np.float32)


def coin(gain=1.0):
    out = np.concatenate([square(hz('B5'), 0.07, 1.6, 0.5), square(hz('E6'), 0.22, 1.6, 0.5)])
    return out * gain


def shutter(gain=1.0):
    return np.concatenate([type_click(1.4), np.zeros(int(0.05 * SR), np.float32), type_click(1.0)]) * gain


# ---------- grooves ----------
CH = {'F': ['F3', 'A3', 'C4', 'E4'], 'Dm': ['D3', 'F3', 'A3', 'C4'], 'Bb': ['Bb2', 'D3', 'F3', 'A3'], 'C': ['C3', 'E3', 'G3', 'Bb3'],
      'Gm': ['G2', 'Bb2', 'D3', 'F3'], 'Am': ['A2', 'C3', 'E3', 'G3'], 'Eb': ['Eb3', 'G3', 'Bb3', 'D4']}
ROOT_OF = {'F': 'F2', 'Dm': 'D2', 'Bb': 'Bb1', 'C': 'C2', 'Gm': 'G1', 'Am': 'A1', 'Eb': 'Eb2'}
MOTIF = [('C5', 0.5), ('D5', 0.5), ('F5', 1.0), ('D5', 0.5), ('C5', 0.5), ('A4', 1.0), ('G4', 0.5), ('A4', 0.5), ('C5', 2.0),
         ('A4', 0.5), ('C5', 0.5), ('D5', 1.0), ('C5', 0.5), ('A4', 0.5), ('G4', 1.0), ('F4', 0.5), ('G4', 0.5), ('F4', 2.0)]


def funk(t0, t1, bpm=124, prog=('F', 'Dm', 'Bb', 'C'), gain=1.0, motif=True, brass_on=True, fill_end=True):
    """Driving suburban funk: four-on-floor-ish kick, backbeat clap+snare, 16th hats, syncopated bass, brass stabs."""
    b = 60 / bpm; bar = 4 * b; t = t0; i = 0
    while t < t1 - 0.05:
        ch = prog[i % len(prog)]; r = hz(ROOT_OF[ch])
        for k in range(16):
            tk = t + k * b / 4
            if tk >= t1: break
            if k in (0, 6, 8, 11): put(mus, tk, kick(0.9 if k in (0, 8) else 0.6), 0, gain)
            if k in (4, 12): put(mus, tk, snare(0.8), 0.05, gain); put(mus, tk, clap(0.7), -0.1, gain)
            put(mus, tk, hat(0.9 if k % 2 == 0 else 0.5, open_=(k == 14)), 0.35, gain)
        for k, (st, ln, oc) in enumerate([(0, 0.75, 1), (0.75, 0.25, 2), (1.5, 0.5, 1), (2.5, 0.25, 1), (3, 0.5, 2), (3.5, 0.5, 1)]):
            if t + st * b < t1: put(mus, t + st * b, bass(r * oc, ln * b * 0.95, 0.9), 0, gain)
        if brass_on and i % 2 == 1:
            fr = [hz(n) * 2 for n in CH[ch][1:]]
            for st in (1.5, 2.5):
                if t + st * b < t1: put(mus, t + st * b, brass(fr, 0.22, 1.0), -0.2, gain)
        t += bar; i += 1
    if motif:
        motif_line(t0 + 4 * bar, t1, bpm, gain * 0.8, glock)
    if fill_end and t1 - t0 > 2 * bar:
        for k in range(8): put(mus, t1 - 0.5 * bar + k * b / 4 * 0.5, snare(0.35 + k * 0.06), 0.1, gain)


def motif_line(t0, t1, bpm, gain, inst, octave=0):
    b = 60 / bpm; t = t0
    while t < t1 - 1:
        for n, ln in MOTIF:
            if t >= t1 - 0.2: return
            put(mus, t, inst(hz(n) * 2 ** octave, max(0.6, ln * b * 1.5)), 0.25, gain)
            t += ln * b
        t += 8 * b   # rest a few bars between statements so it never nags under the voice


def swing(t0, t1, bpm=112, prog=('F', 'Dm', 'Gm', 'C'), gain=1.0):
    """Suburban swing combo: walking bass, brushes/ride, vibes comping, glock answers."""
    b = 60 / bpm; t = t0; i = 0
    walk = {'F': ['F2', 'A2', 'C3', 'D3'], 'Dm': ['D2', 'F2', 'A2', 'C3'], 'Gm': ['G2', 'Bb2', 'D3', 'E3'], 'C': ['C2', 'E2', 'G2', 'A2']}
    while t < t1 - 0.05:
        ch = prog[i % len(prog)]
        for k in range(4):
            tk = t + k * b
            if tk >= t1: break
            put(mus, tk, bass(hz(walk[ch][k]), b * 0.9, 0.85, 0.4), 0, gain)
            put(mus, tk, hat(0.8, open_=True) * 0.4, 0.4, gain)
            if k in (1, 3): put(mus, tk, snare(0.25), 0.1, gain); put(mus, tk + b * 2 / 3, hat(0.5), 0.4, gain)
            if k == 0: put(mus, tk, kick(0.5), 0, gain)
        for st in (0, 1.67) if i % 2 == 0 else (0.67, 2.33):
            for n in CH[ch][1:]:
                put(mus, t + st * b, vibes(hz(n) * 2, 0.9, 0.6), -0.3, gain)
        t += 4 * b; i += 1
    motif_line(t0 + 8 * b, t1, bpm, gain * 0.7, vibes, 0)


def dream(t0, t1, gain=1.0):
    """The sequel that never was: soft pads, music-box arpeggios ('time travel'), airy pulse."""
    prog = [('Bb', 'Dm'), ('F', 'Am'), ('Gm', 'Bb'), ('C', 'Eb')]
    bar = 2.4; t = t0; i = 0
    while t < t1 - 0.2:
        a, _ = prog[i % len(prog)]
        put(mus, t, pad([hz(n) for n in CH[a]], min(bar + 1.5, t1 - t + 1.0), 1400, 0.8, 1.2, 0.11), 0, gain)
        arp = [hz(n) * 4 for n in CH[a]] + [hz(CH[a][2]) * 2]
        for k in range(8):
            if t + k * bar / 8 < t1: put(mus, t + k * bar / 8, musicbox(arp[k % len(arp)], 1.6), 0.5 if k % 2 else -0.5, gain * 0.55)
        put(mus, t, bass(hz(ROOT_OF[a]), bar * 0.8, 0.5, 0.2), 0, gain)
        put(mus, t, kick(0.35), 0, gain)
        t += bar; i += 1


def tension(t0, t1, gain=1.0, bpm=100):
    """The offer: ticking clock, low ostinato in D minor, held organ."""
    b = 60 / bpm; t = t0; k = 0
    seq = ['D2', 'D2', 'F2', 'D2', 'A1', 'D2', 'E2', 'F2']
    put(mus, t0, organ([hz('D3'), hz('A3'), hz('F4')], t1 - t0), 0, gain * 0.9)
    while t < t1:
        put(mus, t, bass(hz(seq[k % 8]), b * 0.45, 0.7, 0.3), 0, gain)
        put(sfx, t, tick(0.8 if k % 2 == 0 else 0.45), 0.4, gain * 0.7)
        if k % 8 == 0: put(mus, t, kick(0.6), 0, gain)
        t += b / 2; k += 1


def chip(t0, t1, bpm=132, gain=1.0):
    """Speedrunners and modders: chiptune arpeggios over a light kit."""
    b = 60 / bpm; t = t0; i = 0
    prog = ['F', 'Dm', 'Bb', 'C']
    while t < t1 - 0.05:
        ch = prog[i % 4]; notes = [hz(n) * 4 for n in CH[ch][:3]]
        for k in range(16):
            tk = t + k * b / 4
            if tk >= t1: break
            put(mus, tk, square(notes[k % 3] * (2 if k % 8 == 7 else 1), b / 4 * 0.9, 0.9, 0.25), 0.3 if k % 2 else -0.3, gain)
            if k % 4 == 0: put(mus, tk, kick(0.7), 0, gain)
            if k in (4, 12): put(mus, tk, noise_hit(0.12, 1.5), 0.1, gain)
            if k % 2 == 1: put(mus, tk, hat(0.4), 0.4, gain)
        put(mus, t, square(hz(ROOT_OF[ch]) * 2, 4 * b * 0.95, 1.4, 0.5), 0, gain * 0.7)
        t += 4 * b; i += 1


def coda(t0, t1, gain=1.0):
    """Warm, nostalgic close: e-piano chords and the motif, slowly."""
    prog = ['F', 'Am', 'Bb', 'C']; bar = 2.7; t = t0; i = 0
    while t < t1 - 0.2:
        ch = prog[i % 4]
        for n in CH[ch]: put(mus, t, epiano(hz(n) * 2, bar + 0.6, 0.7), -0.2, gain)
        put(mus, t, pad([hz(n) for n in CH[ch]], bar + 1.2, 900, 1.0, 1.4, 0.07), 0, gain)
        put(mus, t, bass(hz(ROOT_OF[ch]) * 2, bar * 0.9, 0.5, 0.2), 0, gain)
        t += bar; i += 1
    motif_line(t0 + 2 * bar, t1, 84, gain * 0.7, glock)


# ---------- cue sheet ----------
sec = lambda k: (g(S[k]['start']), g(S[k]['end']))
hb = TL['hook']
# HOOK: pulse + riser; stamp on 'said no'
tension(0.0, HOOK, 0.8, bpm=112)
put(sfx, 0.0, sub_hit(0.9), 0)
put(mus, HOOK - 2.6, riser(2.5, 0.9), 0)
put(sfx, hb['end'] - 0.45, stamp(1.0), 0)
# BODY opens on a hit (hard cut out of the intro)
put(sfx, BODY0, sub_hit(1.0), 0); put(sfx, BODY0, whoosh(0.5, 0.8), 0)
funk(BODY0, sec('origin')[0], 124, gain=1.0, motif=False)
put(sfx, g(B['c02']['end']) - 0.2, riser(1.2, 0.6), 0)
# 01-02 Road Rage + design: funk, brass enters for GTA
funk(*sec('origin'), 124, gain=0.9, brass_on=False)
funk(*sec('design'), 124, gain=1.0)
# 03 Springfield: swing
swing(*sec('springfield'), 112)
# 04 sequel: dream
dream(*sec('sequel'), 1.0)
# 05 offer: tension; dead air after 'said no', then a stamp + sub
o0, o1 = sec('offer'); m2 = B['m02']
tension(o0, g(m2['end']) + 0.1, 1.0)
put(sfx, g(m2['end']) - 0.35, stamp(1.1), 0); put(sfx, g(m2['end']) - 0.35, sub_hit(0.9), 0)
put(mus, g(m2['end']) + 0.9, pad([hz('D3'), hz('F3'), hz('A3')], o1 - g(m2['end']) - 0.4, 700, 2.0, 1.5, 0.1), 0)
# 06 survival: chiptune
chip(*sec('survival'), 132, 0.9)
# 07 return: build into the reveal (j02), then the full groove
r0, r1 = sec('return'); j2 = g(B['j02']['start'])
dream(r0, j2 - 0.1, 0.7)
put(mus, j2 - 3.0, riser(3.0, 1.1), 0)
put(sfx, j2, sub_hit(1.1), 0); put(sfx, j2, whoosh(0.6, 1.0), 0)
funk(j2, r1, 124, gain=1.05)
# 08 end: coda into the end screen
coda(sec('end')[0], END + 2.0, 0.9)
# chapter cards: whoosh + light hit
for s in TL['sections']:
    put(sfx, g(s['start']) - 0.25, whoosh(0.55, 0.9), 0); put(sfx, g(s['start']) + 0.05, kick(0.6), 0)
# document / quote cards: typewriter clicks
for bid in ('g02', 'g03', 'm01', 'i02', 'j01'):
    t0 = g(B[bid]['start']) + 0.2
    for k in range(10): put(sfx, t0 + k * 0.065 + rng.random() * 0.02, type_click(0.6), 0.2)
# coins on the collectibles line, shutter on the wasp camera lines
for k in range(3): put(sfx, g(B['f04']['start']) + 1.2 + k * 0.5, coin(0.5), 0.2)
for bid, off in (('f03', 0.4), ('j04', 2.6)): put(sfx, g(B[bid]['start']) + off, shutter(1.0), 0.3)


# ---------- room reverb + levelling under the voice ----------
def reverb(x, t60=1.6, mix=0.22):
    n = int(t60 * SR); t = np.arange(n) / SR
    ir = filt(rng.standard_normal(n).astype(np.float32) * np.exp(-6.9 * t / t60), 'low', 7000)
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.stack([oaconvolve(x[0], ir)[:N], oaconvolve(x[1], np.roll(ir, 113))[:N]])
    return x * (1 - mix) + wet.astype(np.float32) * mix * 1.5


mus = reverb(mus, 1.8, 0.24); sfx = reverb(sfx, 1.2, 0.18)
spans = [(hb['start'], hb['end'])] + [(g(b['start']), g(b['end'])) for b in TL['beats']]
fo = np.clip((END + 1.8 - np.arange(N) / SR) / 1.8, 0, 1).astype(np.float32)   # hand over to the end screen sound
mus *= fo; sfx *= fo


def norm(x, peak=0.7): return x * (peak / max(1e-6, float(np.max(np.abs(x)))))


def level_under_voice(x, target_db, gap_db=None):
    """Per narration line: cap the bed's RMS under the voice at target_db (VO is levelled to -20 LUFS),
    so the voice sits ~13-15 dB clear. Gaps keep their level (or gap_db). Gains are smoothed."""
    gg = np.ones(N, np.float32)
    for a_, z_ in spans:
        a, z = max(0, int((a_ - 0.15) * SR)), min(N, int((z_ + 0.25) * SR))
        r = 20 * np.log10(np.sqrt(np.mean(x[:, a:z] ** 2)) + 1e-9)
        gg[a:z] = min(1.0, 10 ** ((target_db - r) / 20))
    k = int(0.3 * SR)
    return x * np.convolve(gg, np.ones(k) / k, mode='same').astype(np.float32)


score = level_under_voice(norm(mus, 0.55), -34.0)
fx = level_under_voice(norm(sfx, 0.6), -38.0)
sf.write(os.path.join(OUT, 'score.wav'), score.T[:int(T * SR)], SR, subtype='PCM_16')
sf.write(os.path.join(OUT, 'sfx.wav'), fx.T[:int(T * SR)], SR, subtype='PCM_16')
print('score.wav + sfx.wav', round(T, 1), 's')
