"""GLITCHLAB / Nemesis: sound effects and music, fully synthesised (original, no samples).
Usage: python scripts/nemesis/build_sfx.py -> public/nemesis/sfx/*.wav, public/nemesis/music/*.wav (48 kHz)
Each prop has its own voice: lid = wide brass plate, ladle = small bright knock, helmet = hollow low bonk.
The boot creak is ONE sound reused every time the wearer puts weight on that boot.
"""
import os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(11)
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'nemesis')


def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def env(t, a, r): return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * r)


def norm(x, peak=0.89):
    return x / (np.abs(x).max() + 1e-9) * peak


def save(sub, name, x, stereo=False):
    os.makedirs(os.path.join(ROOT, sub), exist_ok=True)
    x = norm(x) if not stereo else x / (np.abs(x).max() + 1e-9) * 0.89
    sf.write(os.path.join(ROOT, sub, name + '.wav'), x.astype(np.float32), SR, subtype='PCM_16')


def modal(freqs, decays, amps, d, strike=0.004):
    t = tt(d)
    y = sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t * k) for f, k, a in zip(freqs, decays, amps))
    y = y * np.minimum(1, t / strike)
    return y


# ---- SFX -------------------------------------------------------------------------------------------
def creak():
    """High, thin leather-boot squeak: stick-slip friction on a rising-falling pitch."""
    d = 0.42; t = tt(d)
    f = 1650 + 750 * np.sin(np.pi * t / d) ** 1.5 + 120 * np.sin(2 * np.pi * 9 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    stick = (np.sin(2 * np.pi * 38 * t) > -0.2).astype(float)  # 38 Hz stick-slip gating
    stick = lp(stick, 900)
    tone = np.sin(ph) + 0.45 * np.sin(2 * ph + 0.3) + 0.2 * np.sin(3 * ph)
    y = tone * stick * np.sin(np.pi * t / d) ** 0.6
    y += bp(noise(d), 1800, 4200) * 0.15 * stick
    return hp(y, 600)


def lid_clang():
    y = modal([392, 1013, 1647, 2390, 3172, 4410], [5, 7, 9, 12, 15, 22], [1, .8, .6, .45, .3, .2], 2.4)
    y += bp(noise(2.4), 2000, 8000) * np.exp(-tt(2.4) * 60) * 1.4
    return y


def lid_spin():
    """Lid spinning on stone, settling faster and faster then still (Euler disk)."""
    d = 2.6; t = tt(d)
    rate = 7 + 38 * (t / d) ** 2.2
    ph = np.cumsum(rate) / SR
    hits = np.maximum(0, np.sin(2 * np.pi * ph)) ** 12
    amp = np.clip(1 - (t / d) ** 6, 0, 1)
    ring = modal([392, 1013, 1647], [3, 4, 6], [.5, .4, .3], d)
    y = (bp(noise(d), 1200, 5000) * 0.6 + ring) * hits * amp
    y[-int(0.08 * SR):] *= np.linspace(1, 0, int(0.08 * SR))
    return y


def ladle_tap():
    return modal([1880, 4210, 6900], [28, 40, 60], [1, .5, .25], 0.5) + bp(noise(.5), 3000, 9000) * np.exp(-tt(.5) * 200)


def ladle_double():
    y = np.zeros(int(1.0 * SR)); a = ladle_tap()
    y[:len(a)] += a; i = int(0.24 * SR); y[i:i + len(a)] += a[: len(y) - i] * 0.85
    return y


def helmet_bonk():
    d = 1.3; t = tt(d)
    f0 = 210 * (1 + 0.25 * np.exp(-t * 30))
    y = np.sin(2 * np.pi * np.cumsum(f0) / SR) * np.exp(-t * 6)
    y += modal([520, 1110, 1790], [9, 14, 20], [.5, .35, .2], d)
    y += lp(noise(d), 1500) * np.exp(-t * 80) * 0.8
    return y


def helmet_bounce():
    y = np.zeros(int(2.0 * SR)); b = helmet_bonk()
    for k, (at, g) in enumerate([(0, 1), (.42, .55), (.7, .3), (.86, .15)]):
        i = int(at * SR); seg = b[: len(y) - i] * g; y[i:i + len(seg)] += seg
    return y


def helmet_drop():  # big captain helmet lowered onto the head: soft hollow clunk
    d = 0.9; t = tt(d)
    y = modal([140, 330, 610], [10, 14, 22], [1, .5, .3], d) + lp(noise(d), 900) * np.exp(-t * 40)
    return y


def whoosh(d=0.45, f0=300, f1=2500):
    t = tt(d); n = noise(d); out = np.zeros_like(n); blk = 1200
    for i in range(0, len(n), blk):
        u = i / len(n); fc = f0 + (f1 - f0) * u
        out[i:i + blk] = bp(n[i:i + blk + 400], fc * .6, min(fc * 1.6, 20000))[:len(out[i:i + blk])]
    return out * np.sin(np.pi * t / d) ** 2


def thud():
    d = 0.6; t = tt(d)
    y = np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 25)) * t) * np.exp(-t * 9) + lp(noise(d), 600) * np.exp(-t * 30) * 0.7
    return np.tanh(y * 1.6)


def fall_away():
    """Comic fall: descending whistle that fades into the distance, far-off thump."""
    d = 2.2; t = tt(d)
    f = 1500 * (0.35 ** (t / 1.6))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(1 - t / 1.7, 0, 1) * 0.35
    y += whoosh(d, 2200, 300) * 0.5
    th = thud() * 0.25; i = int(1.85 * SR); y[i:i + len(th)] += th[: len(y) - i]
    return lp(y, 6000)


def step(soft=True):
    d = 0.18; t = tt(d)
    return lp(noise(d), 900 if soft else 1800) * np.exp(-t * 45) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40) * 0.6


def run_steps():
    y = np.zeros(int(2.0 * SR))
    for k in range(9):
        s = step(False) * (0.7 + 0.3 * rng.random()); i = int(k * 0.2 * SR); y[i:i + len(s)] += s[: len(y) - i]
    return y


def strap_snap():
    d = 0.35; t = tt(d)
    y = bp(noise(d), 2500, 9000) * np.exp(-t * 90) + np.sin(2 * np.pi * 240 * t * (1 - t)) * np.exp(-t * 25) * 0.5
    return y


def stomp_salute():
    y = np.zeros(int(0.6 * SR)); a = thud() * 0.7
    y[:len(a[: len(y)])] += a[: len(y)]
    c = modal([900, 2300, 3700], [25, 35, 50], [.4, .3, .2], .4); i = int(0.05 * SR); y[i:i + len(c)] += c[: len(y) - i]
    return y


def bowl_slide():
    d = 1.15; t = tt(d)
    y = bp(noise(d), 300, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * np.clip(1 - t / 1.0, 0, 1) ** 0.5
    stop = modal([700, 1650], [30, 45], [.5, .3], .3); i = int(1.0 * SR); y[i:i + len(stop)] += stop[: len(y) - i]
    return y


def bowl_set():
    return modal([620, 1500, 2700], [30, 45, 60], [1, .5, .3], 0.4) + lp(noise(.4), 2000) * np.exp(-tt(.4) * 70)


def shove():
    return thud() * 0.8 + np.concatenate([whoosh(0.3, 400, 1600), np.zeros(int(0.3 * SR))])[: int(0.6 * SR)] * 0.6


def boot_on():  # pulling a boot back on: leather stretch + heel thunk
    d = 0.7; t = tt(d)
    y = bp(noise(d), 500, 2500) * np.sin(np.pi * np.clip(t / 0.5, 0, 1)) * 0.5
    th = thud() * 0.4; i = int(0.5 * SR); y[i:i + len(th[: len(y) - i])] += th[: len(y) - i]
    return y


def stinger():  # flashback swoosh + reverse cymbal
    d = 1.2; t = tt(d)
    y = hp(noise(d), 4000) * (t / d) ** 3
    y += whoosh(d, 200, 6000) * 0.6
    return y


def crowd_loop():
    """Mess-hall murmur: bandpassed noise with syllabic modulation, several voices, loopable 12 s."""
    d = 12.0; t = tt(d); y = np.zeros(len(t))
    for v in range(9):
        f = 180 + 260 * rng.random(); rate = 3 + 2.5 * rng.random()
        m = np.clip(np.sin(2 * np.pi * rate * t + rng.random() * 6) + 0.2 * np.sin(2 * np.pi * 0.31 * t + v), 0, 1)
        y += bp(noise(d), f, f * 3.2) * m * (0.5 + 0.5 * rng.random())
    for k in range(40):  # cutlery clinks
        c = modal([2400 + 2000 * rng.random(), 5200 + 1000 * rng.random()], [60, 80], [.3, .15], .2)
        i = int(rng.random() * (d - .3) * SR); y[i:i + len(c)] += c * (0.3 + 0.7 * rng.random())
    fade = int(0.5 * SR); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    return lp(y, 5000)


def wind_loop():
    d = 12.0; t = tt(d)
    y = lp(noise(d), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t)) + bp(noise(d), 900, 1600) * 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
    fade = int(0.5 * SR); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
    return y


def cloth_flap():
    d = 0.5; t = tt(d)
    return bp(noise(d), 400, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / d)


def lid_ping():  # quick light tap of the lid (mirror flash)
    return modal([1013, 2390, 4410], [25, 30, 40], [.6, .4, .2], .5)


def gasp_hit():  # soft orchestral "bwomp" for reaction beats
    d = 0.9; t = tt(d)
    y = sum(np.sin(2 * np.pi * f * t) for f in (98, 147, 196)) * np.exp(-t * 4) * np.minimum(1, t / .01)
    return lp(y, 1200)


# ---- Music -----------------------------------------------------------------------------------------
BPM = 112
BEAT = 60 / BPM


def note_hz(n): return 440 * 2 ** ((n - 69) / 12)


def pluck(f, d):
    t = tt(d)
    y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
    return y * np.minimum(1, t / .003)


def bassoon(f, d):
    t = tt(d)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 8))
    y = lp(y, 1400) * np.minimum(1, t / .025) * np.minimum(1, (d - t) / .04)
    return y


def tuba(f, d):
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 6))
    return lp(y, 600) * np.minimum(1, t / .02) * np.exp(-t * 3)


def drum(kind):
    if kind == 'k':
        d = .3; t = tt(d); return np.sin(2 * np.pi * (55 + 70 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
    d = .2; t = tt(d); return (bp(noise(d), 1500, 6000) * np.exp(-t * 30) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * .4)


def mix_into(buf, s, at, g=1.0, pan=0.0):
    i = int(at * SR); j = min(len(buf), i + len(s))
    if j <= i: return
    buf[i:j, 0] += s[: j - i] * g * np.sqrt(0.5 * (1 - pan)) * 1.414
    buf[i:j, 1] += s[: j - i] * g * np.sqrt(0.5 * (1 + pan)) * 1.414


# Sneaky kitchen-march theme (D minor, oompah), 8 bars. Melody as (beat, midi, length beats).
MEL = [(0, 62, .5), (.5, 65, .5), (1, 69, 1), (2, 67, .5), (2.5, 65, .5), (3, 64, 1),
       (4, 62, .5), (4.5, 64, .5), (5, 65, .5), (5.5, 67, .5), (6, 69, 1.5), (7.5, 68, .5),
       (8, 69, .5), (8.5, 70, .5), (9, 69, .5), (9.5, 67, .5), (10, 65, 1), (11, 64, 1),
       (12, 62, .5), (12.5, 61, .5), (13, 62, .5), (13.5, 64, .5), (14, 62, 1.5), (15.5, 57, .5)]
BASS = [50, 45, 50, 45, 46, 41, 45, 50]  # one root per bar (D A D A Bb F A D)


def theme(bars=16, march=False, quiet=False):
    d = bars * 4 * BEAT + 2
    buf = np.zeros((int(d * SR), 2))
    for b in range(bars):
        root = BASS[b % 8]; t0 = b * 4 * BEAT
        for beat in range(4):
            if beat % 2 == 0:
                mix_into(buf, tuba(note_hz(root - 12 if beat == 0 else root - 5), BEAT * .9), t0 + beat * BEAT, .55)
            else:
                for n in (root + 12, root + 15 if root in (50, 45) else root + 16, root + 19):
                    mix_into(buf, pluck(note_hz(n), BEAT * .6), t0 + beat * BEAT, .12, pan=.3)
            if march:
                mix_into(buf, drum('k' if beat % 2 == 0 else 's'), t0 + beat * BEAT, .35 if beat % 2 == 0 else .22)
        if not quiet or b >= 2:
            for (bt, n, ln) in MEL:  # melody is 4 bars long; bar b plays its slice
                if int(bt // 4) == b % 4:
                    mix_into(buf, bassoon(note_hz(n - (12 if quiet else 0)), ln * BEAT * .95), t0 + (bt % 4) * BEAT, .32 if not quiet else .22, pan=-.2)
    return buf


def save_st(sub, name, buf):
    os.makedirs(os.path.join(ROOT, sub), exist_ok=True)
    buf = buf / (np.abs(buf).max() + 1e-9) * 0.8
    sf.write(os.path.join(ROOT, sub, name + '.wav'), buf.astype(np.float32), SR, subtype='PCM_16')


def main():
    fx = dict(creak=creak(), lid_clang=lid_clang(), lid_spin=lid_spin(), ladle_tap=ladle_tap(), ladle_double=ladle_double(),
              helmet_bonk=helmet_bonk(), helmet_bounce=helmet_bounce(), helmet_drop=helmet_drop(), whoosh=whoosh(),
              thud=thud(), fall_away=fall_away(), step=step(), run_steps=run_steps(), strap_snap=strap_snap(),
              stomp_salute=stomp_salute(), bowl_slide=bowl_slide(), bowl_set=bowl_set(), shove=shove(), boot_on=boot_on(),
              stinger=stinger(), crowd_loop=crowd_loop(), wind_loop=wind_loop(), cloth_flap=cloth_flap(), lid_ping=lid_ping(),
              gasp_hit=gasp_hit())
    for k, v in fx.items():
        save('sfx', k, v)
    save_st('music', 'kitchen_theme', theme(16))
    save_st('music', 'captain_march', theme(8, march=True))
    save_st('music', 'sneaky', theme(8, quiet=True))
    print('sfx:', len(fx), 'music: 3')


if __name__ == '__main__':
    main()
