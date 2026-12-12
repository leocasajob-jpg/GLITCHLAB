"""Original score + sound-effects kit for "Tekken 3 on PS1 Shouldn't Have Worked".
Everything is synthesised here from oscillators and noise (no samples, no third-party audio),
so the music is fully owned by GLITCHLAB. Style: 90s arcade breakbeat / industrial / atmospheric synth.
Usage: /opt/tts/venv/bin/python -I scripts/tekken3/music.py
Writes public/tekken3/audio/score.wav and public/tekken3/audio/sfx/*.wav"""
import json, os
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-ps1/timeline.json')))
OUT = os.path.join(ROOT, 'public/tekken3/audio'); os.makedirs(OUT + '/sfx', exist_ok=True)
SR = 48000
rng = np.random.default_rng(1997)
BPM = 100.0
BEAT = 60.0 / BPM
STEP = BEAT / 4  # 16th note


def note(m):  # midi -> Hz
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, sus=None):
    """ADSR envelope of n samples (times in seconds)."""
    a_, d_, r_ = int(a * SR), int(d * SR), int(r * SR)
    e = np.zeros(n)
    sus_n = max(0, n - a_ - d_ - r_) if sus is None else int(sus * SR)
    seg = [np.linspace(0, 1, a_, endpoint=False), np.linspace(1, s, d_, endpoint=False),
           np.full(sus_n, s), np.linspace(s, 0, r_)]
    v = np.concatenate(seg)[:n]
    e[:len(v)] = v
    return e


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(0.99, fc / (SR / 2)), 'low')
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), 'high')
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band')
    return signal.lfilter(b, a, x)


def saw(f, n, phase=0.0):
    t = np.arange(n) / SR
    # band-limited-ish saw: sum of harmonics up to 8 kHz
    out = np.zeros(n)
    k = 1
    while k * f < 8000 and k < 40:
        out += np.sin(2 * np.pi * k * f * t + phase * k) / k
        k += 1
    return out * 0.6


def tri(f, n):
    t = np.arange(n) / SR
    return signal.sawtooth(2 * np.pi * f * t, 0.5)


def sq(f, n, duty=0.5):
    t = np.arange(n) / SR
    return lp(signal.square(2 * np.pi * f * t, duty), 6000, 1)


def reverb_ir(sec=2.4, damp=3.2, seed=3):
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-damp * t)
    ir = lp(ir, 6000)
    ir[:int(0.012 * SR)] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


IR = reverb_ir()


def verb(x, wet=0.25):
    return x * (1 - wet) + signal.fftconvolve(x, IR)[:len(x)] * wet


def place(buf, x, at):
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    m = min(len(x), len(buf) - i)
    buf[i:i + m] += x[:m]


# ---------------- drum voices ----------------
def kick(vel=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(n), 2000) * np.exp(-t * 300) * 0.25
    return np.tanh((x + click) * 1.8) * 0.8 * vel


def snare(vel=1.0):
    n = int(0.32 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22) * 0.6
    nz = bp(rng.standard_normal(n), 1200, 9000) * np.exp(-t * 14)
    return np.tanh((body + nz * 0.9) * 1.4) * 0.6 * vel


def hat(vel=1.0, open_=False):
    n = int((0.25 if open_ else 0.06) * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 7000, 3) * np.exp(-t * (12 if open_ else 70))
    return x * 0.28 * vel


def metal(vel=1.0):  # industrial clank: inharmonic FM
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 320 * t + 4 * np.sin(2 * np.pi * 1137 * t)) * np.exp(-t * 9)
    x += bp(rng.standard_normal(n), 2500, 6000) * np.exp(-t * 25) * 0.4
    return x * 0.25 * vel


# Breakbeat patterns (16 steps): K kick, S snare, h hat, g ghost snare
PATTERNS = {
    'break': ['K.h.S.hK.KhS.h.g', 'K.h.S.h..KhS.hgh'],
    'half': ['K...h...S...h...', 'K...h.K.S...h..h'],
    'pulse': ['K.......K.......', 'K.......K...h...'],
    'drive': ['K.hhS.hKK.hhS.hh', 'K.hhS.hKKhh.S.Sh'],
}


def drums(buf, t0, t1, style, vel=1.0, fill_last=True):
    pats = PATTERNS[style]
    bar = 16 * STEP
    nb = int((t1 - t0) / bar)
    for b in range(nb):
        p = pats[b % len(pats)]
        if fill_last and b == nb - 1 and style in ('break', 'drive'):
            p = p[:8] + 'S.SgS.SS'
        for i, c in enumerate(p):
            at = t0 + b * bar + i * STEP + (0.012 if i % 2 else 0)  # light swing
            if c == 'K': place(buf, kick(vel), at)
            elif c == 'S': place(buf, snare(vel), at)
            elif c == 'g': place(buf, snare(vel * 0.35), at)
            elif c == 'h': place(buf, hat(vel * (0.9 if i % 4 == 2 else 0.6)), at)
        if b % 4 == 3 and style != 'pulse':
            place(buf, metal(vel * 0.8), t0 + b * bar + 14 * STEP)


# ---------------- harmony ----------------
# D minor world. Chords as midi notes.
PROG_DARK = [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 57]]  # Dm9-ish, Bbmaj7, Gm7, A
PROG_BRIGHT = [[53, 57, 60, 64], [48, 52, 55, 59], [50, 53, 57, 60], [46, 50, 53, 57]]  # F, C, Dm, Bb
BASS_DARK = [38, 34, 31, 33]
BASS_BRIGHT = [41, 36, 38, 34]


def pad(buf, t0, t1, prog, gain=0.12, cutoff=1400, bars_per_chord=2):
    bar = 16 * STEP
    dur = bars_per_chord * bar
    i = 0
    t = t0
    while t < t1 - 0.05:
        ch = prog[i % len(prog)]
        n = int(min(dur, t1 - t) * SR) + int(0.8 * SR)
        x = np.zeros(n)
        for m in ch:
            for det in (-0.08, 0.08):
                x += saw(note(m + det / 1.0) * (1 + det * 0.01), n, phase=rng.random() * 6)
        x = lp(x, cutoff, 2) * env(n, a=0.6, d=0.2, s=0.85, r=0.8)
        place(buf, x * gain / len(ch), t)
        t += dur
        i += 1


def bassline(buf, t0, t1, roots, gain=0.32, rhythm='x..x..x.x..x.x..'):
    bar = 16 * STEP
    nb = int((t1 - t0) / bar)
    for b in range(nb):
        r = roots[(b // 2) % len(roots)]
        for i, c in enumerate(rhythm):
            if c != 'x':
                continue
            n = int(STEP * 1.8 * SR)
            m = r + (12 if i in (6, 14) else 0)
            x = saw(note(m), n) + 0.5 * np.sin(2 * np.pi * note(m - 12) * np.arange(n) / SR)
            x = lp(x, 700, 2) * env(n, a=0.003, d=0.12, s=0.5, r=0.05)
            place(buf, np.tanh(x * 1.5) * gain, t0 + b * bar + i * STEP)


def arp(buf, t0, t1, prog, gain=0.07, octave=24, pattern=(0, 2, 1, 3, 2, 1, 3, 2)):
    bar = 16 * STEP
    nb = int((t1 - t0) / bar)
    for b in range(nb):
        ch = prog[(b // 2) % len(prog)]
        for i in range(16):
            m = ch[pattern[i % len(pattern)]] + octave
            n = int(STEP * 1.2 * SR)
            x = sq(note(m), n, 0.3) * env(n, a=0.002, d=0.09, s=0.2, r=0.04)
            place(buf, x * gain, t0 + b * bar + i * STEP)


def drone(buf, t0, t1, m=26, gain=0.18):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * note(m) * t) + 0.4 * np.sin(2 * np.pi * note(m + 7) * t + 0.3 * np.sin(t * 0.5))
    nz = lp(rng.standard_normal(n), 300) * 0.25
    x = (x + nz) * np.minimum(1, np.minimum(t / 2.0, (t[-1] - t) / 2.0 + 1e-3))
    place(buf, x * gain, t0)


def riser(sec=2.0):
    n = int(sec * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    # sweep a band-pass upwards block-wise
    out = np.zeros(n); blk = 1024
    for i in range(0, n, blk):
        fc = 300 + (6000 - 300) * (i / n) ** 2
        out[i:i + blk] = bp(nz[i:i + blk], fc * 0.7, min(fc * 1.4, 20000))
    return out * (t / sec) ** 2 * 0.5


# ---------------- arrangement ----------------
total = TL['total'] / TL['fps']
ch = {c['ch']: c['from'] / TL['fps'] for c in TL['chapters']}
ends = {k: (ch.get(k + 1, total)) for k in ch}
N = int((total + 2) * SR)
mus = np.zeros(N); drm = np.zeros(N)
bar = 16 * STEP


def q(t):  # quantize a start time to the bar grid from 0
    return round(t / bar) * bar


# CH1 hook: tension drone + metal hits, title drop at b05
bt = {b['id']: b for b in TL['beats']}
hook_end = (bt['b00']['from'] + bt['b00']['dur']) / TL['fps'] if 'b00' in bt else 0.0
drone(mus, 0, ch[2] + 1, m=26, gain=0.16)
if hook_end:  # cold open: hard break under the montage, then drop to the tension bed when the voice comes in
    drums(drm, 0, hook_end, 'break', vel=1.0, fill_last=False)
    bassline(mus, 0, hook_end, BASS_DARK, gain=0.3)
pad(mus, hook_end + 0.2, ch[2], PROG_DARK, gain=0.08, cutoff=900)
title_at = bt['b05']['from'] / TL['fps']
place(mus, riser(2.2), title_at - 2.2)
drums(drm, hook_end + 2.4, title_at, 'pulse', vel=0.7, fill_last=False)
# CH2 arcade groove
s2 = q(ch[2]); e2 = ends[2]
drums(drm, s2, e2, 'break', vel=0.75)
bassline(mus, s2, e2, BASS_DARK, gain=0.24)
pad(mus, s2, e2, PROG_DARK, gain=0.07, cutoff=1600)
arp(mus, s2 + 8 * bar, e2, PROG_DARK, gain=0.04)
# CH3 hardware problem: sparse, dark, pulse
s3 = q(ch[3]); e3 = ends[3]
drone(mus, s3, e3, m=26, gain=0.14)
drums(drm, s3, e3, 'half', vel=0.6, fill_last=False)
pad(mus, s3, e3, PROG_DARK, gain=0.08, cutoff=800, bars_per_chord=4)
bassline(mus, s3, e3, BASS_DARK, gain=0.18, rhythm='x.......x.......')
# CH4 compromises: driving, builds
s4 = q(ch[4]); e4 = ends[4]
drums(drm, s4, e4, 'drive', vel=0.7)
bassline(mus, s4, e4, BASS_DARK, gain=0.24, rhythm='x.xx..x.x.xx..x.')
pad(mus, s4, e4, PROG_DARK, gain=0.06, cutoff=1800)
arp(mus, s4, e4, PROG_DARK, gain=0.035, pattern=(0, 1, 2, 3, 2, 1, 0, 3))
# CH5 refused to sacrifice: full breakbeat energy
s5 = q(ch[5]); e5 = ends[5]
place(mus, riser(1.6), s5 - 1.6)
drums(drm, s5, e5, 'break', vel=0.85)
bassline(mus, s5, e5, BASS_DARK, gain=0.27)
arp(mus, s5, e5, PROG_DARK, gain=0.045)
pad(mus, s5, e5, PROG_DARK, gain=0.05, cutoff=2400)
# CH6 home version got more: brighter, playful
s6 = q(ch[6]); e6 = ends[6]
drums(drm, s6, e6, 'break', vel=0.75)
bassline(mus, s6, e6, BASS_BRIGHT, gain=0.24, rhythm='x..x..x...x.x.x.')
arp(mus, s6, e6, PROG_BRIGHT, gain=0.05, pattern=(0, 2, 3, 2, 1, 2, 3, 2))
pad(mus, s6, e6, PROG_BRIGHT, gain=0.06, cutoff=2600)
# CH7 legend: emotional pads, light beat
s7 = q(ch[7]); e7 = ends[7]
pad(mus, s7, e7, PROG_BRIGHT, gain=0.09, cutoff=1900, bars_per_chord=2)
drums(drm, s7 + 4 * bar, e7, 'half', vel=0.55, fill_last=False)
bassline(mus, s7, e7, BASS_BRIGHT, gain=0.17, rhythm='x.......x...x...')
# CH8 payoff: swell then resolve
s8 = q(ch[8]); e8 = total
outro = bt['b50a']['from'] / TL['fps'] if 'b50a' in bt else e8 - 8
pad(mus, s8, outro + 1.0, PROG_DARK, gain=0.1, cutoff=2200, bars_per_chord=2)
arp(mus, s8, outro, PROG_DARK, gain=0.03, octave=36)
drone(mus, s8, e8 + 1.5, m=38, gain=0.1)
# emotional resolve: the harmony turns bright and swells under the callback, then holds over the end card
pad(mus, outro - 2.0, e8 + 1.5, PROG_BRIGHT, gain=0.17, cutoff=3200, bars_per_chord=2)
place(mus, riser(1.8) * 0.8, outro + (54 + 104) / TL['fps'] - 1.8)
bassline(mus, outro + (54 + 104) / TL['fps'], e8, BASS_BRIGHT, gain=0.16, rhythm='x...............')

mix = verb(mus, 0.28) + verb(drm, 0.08)
mix = hp(mix, 30, 2)
# gentle bus compression (static soft clip) and fade out
mix = np.tanh(mix * 1.6) / 1.6
fade = np.ones(N); fo = int(3.0 * SR); end_i = int((total + 1.5) * SR)
fade[end_i - fo:end_i] = np.linspace(1, 0, fo); fade[end_i:] = 0
mix *= fade
mix *= 0.5 / np.max(np.abs(mix))
st = np.stack([mix, np.roll(mix, int(0.011 * SR)) * 0.96], axis=1)  # subtle width
sf.write(os.path.join(OUT, 'score.wav'), st.astype(np.float32), SR, subtype='PCM_24')
print('score', round(N / SR, 1), 's')

# ---------------- SFX kit ----------------
def save(name, x, gain=0.8):
    x = np.asarray(x, dtype=np.float64)
    x = x / max(1e-9, np.max(np.abs(x))) * gain
    sf.write(os.path.join(OUT, 'sfx', name + '.wav'), x.astype(np.float32), SR, subtype='PCM_24')


n = int(0.9 * SR); t = np.arange(n) / SR
w = rng.standard_normal(n); o = np.zeros(n)
for i in range(0, n, 512):
    fc = 400 + 3500 * np.sin(np.pi * i / n) ** 2
    o[i:i + 512] = bp(w[i:i + 512], fc * 0.6, fc * 1.6)
save('whoosh', o * np.sin(np.pi * t / t[-1]) ** 1.5, 0.7)
n = int(0.45 * SR); t = np.arange(n) / SR; o = np.zeros(n); w = rng.standard_normal(n)
for i in range(0, n, 512):
    fc = 2500 - 1800 * (i / n)
    o[i:i + 512] = bp(w[i:i + 512], fc * 0.7, fc * 1.5)
save('swish', o * np.sin(np.pi * t / t[-1]) ** 2, 0.6)
n = int(1.6 * SR); t = np.arange(n) / SR
f = 38 + 70 * np.exp(-t * 9)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
crack = bp(rng.standard_normal(n), 800, 7000) * np.exp(-t * 30)
save('impact', verb(np.tanh(boom * 2 + crack * 0.8), 0.25), 0.9)
f = 30 + 25 * np.exp(-t * 2)
save('sub', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * np.minimum(1, t * 40), 0.9)
n = int(1.4 * SR); t = np.arange(n) / SR
thump = np.sin(2 * np.pi * 60 * t) * np.exp(-t * 12) * 0.8
whine = np.sin(2 * np.pi * 15734 * t) * 0.05 * np.minimum(1, t * 8)  # CRT flyback whine (NTSC line rate)
static = hp(rng.standard_normal(n), 3000) * np.exp(-t * 4) * 0.35
save('crt', thump + whine + static, 0.75)
n = int(0.12 * SR); t = np.arange(n) / SR
save('blip', np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 40) + 0.4 * np.sin(2 * np.pi * 2637 * t) * np.exp(-t * 60), 0.45)
n = int(0.05 * SR); t = np.arange(n) / SR
save('click', hp(rng.standard_normal(n), 1500) * np.exp(-t * 180) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 150), 0.5)
n = int(0.5 * SR); t = np.arange(n) / SR
coin = np.concatenate([sq(note(83), int(0.07 * SR)), sq(note(88), n - int(0.07 * SR))]) * env(n, 0.001, 0.4, 0.0, 0.05)
save('coin', coin, 0.35)
# arcade room tone: 40 s, low murmur + distant chiptune bleeps (synthetic)
n = int(40 * SR); t = np.arange(n) / SR
room = lp(rng.standard_normal(n), 500, 2) * 0.5 + lp(rng.standard_normal(n), 1800, 1) * 0.08
bleeps = np.zeros(n)
for k in range(140):
    at = rng.random() * 39
    m = 60 + int(rng.integers(0, 24))
    ln = int(rng.choice([0.05, 0.08, 0.12]) * SR)
    place(bleeps, sq(note(m), ln, 0.25) * env(ln, 0.001, 0.05, 0.3, 0.02) * (0.15 + 0.2 * rng.random()), at)
amb = verb(room + lp(bleeps, 3500), 0.45)
xf = int(1.0 * SR); amb[:xf] *= np.linspace(0, 1, xf); amb[-xf:] *= np.linspace(1, 0, xf)
save('arcade_room', amb, 0.5)
print('sfx ok')
