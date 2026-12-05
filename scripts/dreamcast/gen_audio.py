"""Original score + SFX stems for "Why the Sega Dreamcast Was Ahead of Its Time".

Everything is synthesised from scratch (no samples), so the audio is fully owned.
Usage: python gen_audio.py <out_dir>   (needs numpy, scipy, soundfile)
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 60.0
N = int(SR * DUR)
BEAT = 0.5  # 120 BPM
rng = np.random.default_rng(1999)


def buf():
    return np.zeros((N, 2))


def t_(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x, axis=0)


def place(dst, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    n = min(len(sig), N - i)
    dst[i:i + n] += sig[:n] * gain


def env(n, a, d, sustain=0.0):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    if rest > 0:
        e[na:] = sustain + (1 - sustain) * np.exp(-np.arange(rest) / (d * SR))
    return e


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def saw(f, d, detune=0.0):
    t = t_(d)
    ph = (f * (1 + detune)) * t + rng.random()
    return 2 * (ph % 1) - 1


def reverb(x, secs=2.4, mix=0.3, seed=7):
    r = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / (secs * SR / 6.5))[:, None]
    ir = lp(ir, 6000)
    ir /= np.sqrt((ir ** 2).sum(0))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix * 2.2


# ---------------------------------------------------------------- instruments
def kick(gain=1.0):
    t = t_(0.5)
    f = 45 + 95 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    s[:200] += rng.standard_normal(200) * 0.4 * np.linspace(1, 0, 200)
    return np.tanh(s * 1.6) * gain


def clap():
    t = t_(0.3)
    n = bp(rng.standard_normal(len(t)), 900, 4000) * np.exp(-t * 22)
    return n * 1.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.3


def hat(open_=False):
    d = 0.18 if open_ else 0.045
    t = t_(d)
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (14 if open_ else 80))


def pad(notes, d, cutoff=1600, amp=0.12):
    out = np.zeros((int(d * SR), 2))
    for m in notes:
        for k, dt in enumerate((-0.004, 0.0, 0.0045)):
            s = saw(hz(m), d, dt)
            pan = (-0.7, 0, 0.7)[k]
            out[:, 0] += s * np.cos((pan + 1) * np.pi / 4)
            out[:, 1] += s * np.sin((pan + 1) * np.pi / 4)
    out = lp(out, cutoff)
    e = env(len(out), 0.6, 99, 1.0)
    e[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
    return out * e[:, None] * amp / len(notes)


def pluck(m, cutoff=2400, d=0.35):
    t = t_(d)
    s = saw(hz(m), d) * 0.6 + np.sign(np.sin(2 * np.pi * hz(m) * t)) * 0.4
    return lp(s * np.exp(-t * 11), cutoff)


def bass(m, d):
    t = t_(d)
    s = saw(hz(m), d) + np.sin(2 * np.pi * hz(m - 12) * t)
    return np.tanh(lp(s, 380) * 1.4) * env(len(t), 0.005, 0.25, 0.55)


def bell(m, d=1.8):
    t = t_(d)
    f = hz(m)
    mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t * 3)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 2.4)


def riser(d, f0=200, f1=4000):
    t = t_(d)
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    for i, seg in enumerate(np.array_split(np.arange(len(t)), 24)):
        fc = f0 * (f1 / f0) ** (i / 23)
        out[seg] = bp(n, fc * 0.7, min(fc * 1.4, 20000))[seg]
    sweep = np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 880, len(t))) / SR) * 0.3
    return (out + sweep) * (t / d) ** 2


def impact():
    t = t_(3.0)
    sub = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 9)) / SR) * np.exp(-t * 1.6)
    crash = lp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 2.2) * 0.45
    return np.tanh((sub + crash) * 1.3)


def whoosh(d=0.6, rev=False):
    t = t_(d)
    e = np.sin(np.pi * t / d) ** 2
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    for i, seg in enumerate(np.array_split(np.arange(len(t)), 16)):
        fc = 400 + 3000 * np.sin(np.pi * i / 15)
        out[seg] = bp(n, fc * 0.6, fc * 1.6)[seg]
    s = out * e
    return s[::-1] if rev else s


def glitch(d=0.35, seed=0):
    r = np.random.default_rng(seed)
    t = t_(d)
    out = np.zeros(len(t))
    pos = 0
    while pos < len(t):
        L = int(r.uniform(0.008, 0.04) * SR)
        kind = r.integers(3)
        seg = t[:L]
        if kind == 0:
            s = np.sign(np.sin(2 * np.pi * r.uniform(200, 3000) * seg))
        elif kind == 1:
            s = r.standard_normal(L)
        else:
            s = np.zeros(L)
        out[pos:pos + L] = s[: len(out[pos:pos + L])] * r.uniform(0.3, 1)
        pos += L
    return lp(out, 9000) * 0.5


def beep(f, d=0.09):
    t = t_(d)
    return np.sign(np.sin(2 * np.pi * f * t)) * env(len(t), 0.002, 0.05) * 0.35


def modem(d=1.6):
    """Generic dial-up handshake texture (DTMF-ish, answer tone, scrambled carrier)."""
    t = t_(d)
    out = np.zeros(len(t))
    a = int(0.35 * SR)
    for k, (f1, f2) in enumerate([(697, 1209), (770, 1336), (852, 1477)]):
        s, e = int(k * 0.11 * SR), int((k * 0.11 + 0.08) * SR)
        tt = t[: e - s]
        out[s:e] += (np.sin(2 * np.pi * f1 * tt) + np.sin(2 * np.pi * f2 * tt)) * 0.3
    b = int(0.7 * SR)
    out[a:b] += np.sin(2 * np.pi * 2100 * t[: b - a]) * 0.35
    c = len(t) - b
    car = np.sin(2 * np.pi * (1650 + 200 * np.sign(np.sin(2 * np.pi * 37 * t[:c]))) * t[:c])
    out[b:] += car * 0.25 + bp(rng.standard_normal(c), 1000, 3500) * 0.4
    return out * env(len(t), 0.01, 99, 1)


def clicks(d, rate=28):
    t = t_(d)
    out = np.zeros(len(t))
    for k in range(int(d * rate)):
        i = int(k / rate * SR + rng.uniform(0, 0.01) * SR)
        L = 300
        if i + L < len(out):
            out[i:i + L] += hp(rng.standard_normal(L), 2000) * np.exp(-np.arange(L) / 60) * (1 - k / (d * rate)) ** 0.5
    return out


def ping(f=1760):
    t = t_(0.8)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 6)


def rain(d):
    t = t_(d)
    n = bp(rng.standard_normal(len(t)), 1500, 9000) * 0.35
    drops = np.zeros(len(t))
    for i in rng.integers(0, len(t) - 400, int(d * 60)):
        drops[i:i + 400] += hp(rng.standard_normal(400), 3000) * np.exp(-np.arange(400) / 40) * rng.uniform(0.2, 0.8)
    e = np.minimum(1, np.minimum(t / 0.8, (d - t) / 0.6))
    return (n + drops) * e


def stamp():
    t = t_(0.9)
    body = np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t * 25)) / SR) * np.exp(-t * 6)
    snap = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 40) * 0.8
    return np.tanh((body + snap) * 1.5)


def crt_on():
    t = t_(1.2)
    whine = np.sin(2 * np.pi * 15700 * t) * 0.05 * np.minimum(1, t * 4)
    thump = np.sin(2 * np.pi * 60 * t) * np.exp(-t * 9) * 0.8
    stat = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 5) * 0.3
    return whine + thump + stat


def crt_off():
    t = t_(0.7)
    f = 3000 * np.exp(-t * 7) + 60
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.5 + hp(rng.standard_normal(len(t)), 4000) * np.exp(-t * 12) * 0.3


# ---------------------------------------------------------------- score
def score():
    mus = buf()
    drums = buf()
    # A: cold open drone 0-7
    dr = (saw(hz(38), 7.5) + saw(hz(45), 7.5, 0.003)) * 0.5
    dr = lp(dr, 260) * np.minimum(1, t_(7.5) / 2.0)
    place(mus, dr, 0, 0.35)
    for b in np.arange(1.0, 7.0, BEAT):
        place(drums, hat(), b, 0.18, 0.3)
    place(mus, riser(2.6), 4.4, 0.25)
    place(mus, impact(), 7.0, 0.9)

    prog_a = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]]  # Dm Bb F C
    prog_b = [[46, 50, 53], [43, 46, 50], [50, 53, 57], [45, 49, 52]]  # Bb Gm Dm A
    prog_c = [[53, 57, 60], [48, 52, 55], [50, 53, 57], [46, 50, 53]]  # F C Dm Bb

    def section(t0, t1, prog, cutoff_pad, arp_cut, drums_mode, bass_on=True, bell_line=None):
        bars = np.arange(t0, t1, 2.0)
        for i, b0 in enumerate(bars):
            ch = prog[i % len(prog)]
            d = min(2.0, t1 - b0)
            place(mus, pad([n + 12 for n in ch] + [ch[0]], d + 0.4, cutoff_pad), b0, 1.0)
            if bass_on:
                for k in range(int(d / 0.25)):
                    if k % 2 == 0 or drums_mode == 'full':
                        place(mus, bass(ch[0] - 12, 0.24), b0 + k * 0.25, 0.32)
            if arp_cut:
                arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24]
                for k in range(int(d / 0.125)):
                    tt = b0 + k * 0.125
                    c = arp_cut(tt) if callable(arp_cut) else arp_cut
                    place(mus, pluck(arp[k % 4], c), tt, 0.09, (-0.5, 0.5)[k % 2])
            for k in range(int(d / BEAT)):
                bt = b0 + k * BEAT
                if drums_mode == 'full':
                    place(drums, kick(), bt, 0.8)
                    if k % 2 == 1:
                        place(drums, clap(), bt, 0.35, 0.05)
                    for s in range(2):
                        place(drums, hat(s == 1 and k % 2 == 1), bt + s * 0.25, 0.16, 0.25)
                        place(drums, hat(), bt + s * 0.25 + 0.125, 0.07, -0.25)
                elif drums_mode == 'half':
                    if k % 2 == 0:
                        place(drums, kick(), bt, 0.75)
                    place(drums, hat(), bt + 0.25, 0.12, 0.25)
                elif drums_mode == 'heart' and k % 4 == 0:
                    place(drums, kick(0.9), bt, 0.7)
                    place(drums, kick(0.6), bt + 0.28, 0.5)
        if bell_line:
            for (bt, m) in bell_line:
                place(mus, bell(m), bt, 0.12, 0.2)

    section(7.0, 10.0, [[50, 53, 57]], 900, lambda tt: 500 + (tt - 7) * 250, 'none', bass_on=False)
    section(10.0, 15.5, prog_a, 1400, lambda tt: 900 + (tt - 10) * 180, 'half')
    melody = [(22.5, 81), (23.5, 77), (24.0, 79), (24.5, 76), (26.5, 81), (27.5, 84), (28.5, 81), (30.5, 77),
              (31.0, 79), (31.5, 81), (34.5, 81), (35.5, 77), (36.0, 79), (36.5, 76)]
    section(15.5, 38.5, prog_a[3:] + prog_a[:3], 2000, 2600, 'full', bell_line=melody)
    section(38.5, 46.0, prog_b, 700, lambda tt: 300 + (tt - 38.5) * 120, 'heart')
    place(mus, riser(2.0, 300, 6000), 44.0, 0.28)
    section(46.0, 53.0, prog_c, 2600, 3400, 'full',
            bell_line=[(46.0, 84), (47.0, 81), (48.0, 79), (49.0, 77), (50.0, 81), (51.0, 84)])
    place(drums, hat(True), 46.0, 0.5)
    place(mus, impact(), 46.0, 0.45)
    # Coda
    place(mus, pad([62, 65, 69, 50], 3.4, 1200), 53.0, 1.0)
    for bt, m in [(53.0, 74), (54.0, 77), (55.0, 81)]:
        place(mus, bell(m), bt, 0.11, -0.2)
    place(mus, impact(), 56.0, 1.0)
    fin = pad([50, 57, 62, 64, 65, 69], 4.0, 1800, 0.2)
    place(mus, fin, 56.0, 1.0)
    place(mus, bell(86, 3.5), 56.0, 0.12)

    mix = reverb(mus, 2.6, 0.32) + reverb(drums, 0.9, 0.12, 3)
    fade = np.ones(N)
    fade[int(58.2 * SR):] = np.linspace(1, 0, N - int(58.2 * SR)) ** 2
    return mix * fade[:, None]


def sfx():
    s = buf()
    place(s, crt_on(), 0.05, 0.6)
    place(s, glitch(0.3, 1), 5.3, 0.5)
    place(s, glitch(0.5, 2), 6.6, 0.55)
    place(s, whoosh(0.5, True), 6.5, 0.5)
    place(s, whoosh(0.6), 9.75, 0.5, -0.4)
    place(s, clicks(1.4), 10.35, 0.35)
    place(s, modem(1.5), 14.0, 0.16, 0.3)
    place(s, whoosh(0.5), 15.25, 0.55, 0.5)
    for tt in (15.8, 18.7, 20.7):
        place(s, beep(1320, 0.05), tt, 0.4)
        place(s, beep(1760, 0.06), tt + 0.06, 0.35)
    place(s, bp(rng.standard_normal(int(6 * SR)), 80, 400) * 0.25 * np.sin(np.pi * t_(6) / 6), 16.0, 0.4)
    place(s, whoosh(0.6), 22.15, 0.5, -0.5)
    place(s, stamp() * 0.4, 23.1, 0.4)
    for k, f in enumerate((988, 1319, 1976)):
        place(s, beep(f), 25.0 + k * 0.11, 0.35)
    place(s, glitch(0.45, 3), 27.25, 0.5)
    for k, tt in enumerate((28.6, 29.6, 30.4, 31.2)):
        place(s, ping(1568 + k * 196), tt, 0.25, (-0.6, 0.6, -0.3, 0.3)[k])
    place(s, whoosh(0.9), 32.6, 0.45)
    place(s, rain(5.3), 33.2, 0.22)
    for k in range(12):
        place(s, clicks(0.02, 50), 35.9 + k * 0.18, 0.5)
    place(s, glitch(0.5, 4), 38.3, 0.6)
    place(s, impact(), 38.5, 0.45)
    for tt in (39.95, 40.8, 41.65):
        place(s, stamp(), tt, 0.55)
    place(s, impact(), 43.55, 0.35)
    place(s, crt_off(), 45.3, 0.6)
    place(s, whoosh(0.6), 45.7, 0.45)
    for tt in (46.4, 47.45, 48.55):
        place(s, stamp(), tt, 0.45)
    place(s, whoosh(1.0), 49.6, 0.4, 0.4)
    place(s, whoosh(0.8), 52.6, 0.35)
    place(s, glitch(0.6, 5), 56.0, 0.5)
    place(s, glitch(0.25, 6), 57.4, 0.35)
    return reverb(s, 1.2, 0.15, 11)


def norm(x, peak):
    return x / np.max(np.abs(x)) * peak


if __name__ == '__main__':
    out = sys.argv[1]
    sf.write(f'{out}/music.wav', norm(np.tanh(score() * 1.1), 0.89), SR, subtype='PCM_16')
    sf.write(f'{out}/sfx.wav', norm(sfx(), 0.89), SR, subtype='PCM_16')
    print('ok')
