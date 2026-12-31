"""Effects, ambience and a discreet musical pad for one production, synthesised with numpy/scipy (no samples, no services).

  VENV/bin/python -I scripts/production/sfx.py --slug <slug> [--no-city] [--no-pad]

Reads src/productions/<slug>/edit/timeline.json (frames, fps, vo, cues) and writes public/<slug>/sfx.wav.
Cues: {"t": seconds, "type": one of CUES, "dur"?: seconds, "gain"?: 0..1, "pan"?: -1..1}. Deterministic.
The whole track is ducked under the narration: about -34 dB RMS under speech, -27 dB in the gaps."""
import os

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")  # leave the CPU to the narration
os.environ.setdefault("OMP_NUM_THREADS", "1")
import argparse
import json
import zlib
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, oaconvolve, resample_poly, sosfilt

SR = 48000
SEED = 1998
VOICE_DB, GAP_DB = -34.0, -27.0
PEAK_DB = -3.5  # ceiling, leaves margin under -3 dBTP
ROOT = Path(__file__).resolve().parents[2]


def rng(name):
    return np.random.default_rng([SEED, zlib.crc32(name.encode())])


def tt(d):
    return np.arange(max(1, int(d * SR))) / SR


def flt(x, kind, f):
    return sosfilt(butter(2, f, kind, fs=SR, output="sos"), x)


def unit(x):
    return x / (np.sqrt(np.mean(x**2)) + 1e-12)


def db(x):
    return 10 ** (np.asarray(x) / 20)


def rms_db(x):
    return 10 * np.log10(np.mean(x**2) + 1e-20) if x.size else float("nan")


def smooth(x, seconds):
    n = max(1, int(seconds * SR))
    return uniform_filter1d(uniform_filter1d(x, n, mode="nearest"), n, mode="nearest")


def fade(n, a, r):
    e = np.ones(n)
    a, r = min(n, max(1, int(a * SR))), min(n, max(1, int(r * SR)))
    e[:a] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    e[n - r :] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, r))
    return e


def put(bus, t, x, gain=1.0, pan=0.0):
    i = max(0, int(round(t * SR)))
    x = x[: max(0, bus.shape[1] - i)] * gain
    a = (pan + 1) * np.pi / 4
    bus[0, i : i + len(x)] += x * np.cos(a) * np.sqrt(2)
    bus[1, i : i + len(x)] += x * np.sin(a) * np.sqrt(2)


def tone(f, d, decay, attack=0.003):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * decay) * np.minimum(1, t / attack) * fade(len(t), 0, 0.05)


def drop(f0, f1, rate, d, decay):
    """Low thump with a falling pitch."""
    t = tt(d)
    ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * rate)) / SR
    return np.sin(ph) * np.exp(-t * decay) * fade(len(t), 0.003, 0.05)


def burst(r, d, decay, band):
    t = tt(d)
    return flt(r.standard_normal(len(t)), "bandpass", band) * np.exp(-t * decay) * fade(len(t), 0.001, 0.02)


def sweep(r, d, f0, f1, curve):
    """Noise through a gliding band (crossfade over a small filter bank)."""
    t = tt(d)
    u = t / t[-1] if len(t) > 1 else t
    pos = curve(u) * 5
    noise = r.standard_normal(len(t))
    out = np.zeros(len(t))
    for k in range(6):
        f = f0 * (f1 / f0) ** (k / 5)
        out += flt(noise, "bandpass", [f * 0.65, f * 1.5]) * np.clip(1 - np.abs(pos - k), 0, 1)
    return out


# ---------- cues: each returns a mono signal, given its rng and duration ----------
def c_rewind(r, d):
    t = tt(d)
    u = t / d
    chirp = np.sin(2 * np.pi * np.cumsum(260 * 2 ** (u * 2.6) * (1 + 0.05 * np.sin(2 * np.pi * 17 * t))) / SR)
    flutter = 0.65 + 0.35 * np.sin(2 * np.pi * np.cumsum(14 + 22 * u) / SR)
    x = (sweep(r, d, 500, 4200, lambda v: v) * 0.7 + chirp * 0.1) * flutter
    return x * u**1.4 * fade(len(t), 0.02, 0.04) * 0.75


def c_whoosh(r, d):
    x = sweep(r, d, 220, 1500, lambda v: np.sin(np.pi * v))
    return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2 * 0.6


def c_split(r, d):
    x = np.zeros(int(0.22 * SR))
    for t0, g, f in ((0, 0.8, [1500, 6500]), (0.055, 1.0, [900, 4800])):
        i = int(t0 * SR)
        y = burst(r, 0.1, 70, f) * g
        x[i : i + len(y)] += y
    y = drop(210, 120, 60, 0.15, 32) * 0.25
    x[: len(y)] += y
    return x * 0.55


def c_title(r, d):
    n = int(3.4 * SR)
    x = np.zeros(n)
    y = drop(105, 43, 18, 1.8, 2.8) * 0.55
    x[: len(y)] += y
    y = burst(r, 0.3, 26, [120, 1800]) * 0.3
    x[: len(y)] += y
    for f, g, k in ((311, 0.035, 1.5), (523, 0.028, 1.8), (842, 0.02, 2.2), (1370, 0.012, 2.8), (2115, 0.006, 3.6)):
        x += tone(f * (1 + r.uniform(-0.003, 0.003)), 3.4, k, 0.012)[:n] * g
    return x


def c_freeze(r, d):
    x = drop(150, 62, 34, 0.7, 9) * 0.4
    y = burst(r, 0.12, 45, [300, 2200]) * 0.28
    x[: len(y)] += y
    return x


def c_reveal(r, d):
    x = np.zeros(int(1.9 * SR))
    for t0, f, g in ((0, 1174.66, 0.12), (0.13, 1760.0, 0.14)):  # D6, A6
        i = int(t0 * SR)
        y = tone(f, 1.7, 3.6) + 0.22 * tone(f * 2.756, 1.7, 9)
        x[i : i + len(y)] += y[: len(x) - i] * g
    return x


def c_door(r, d):
    n = int(1.7 * SR)
    x = np.zeros(n)
    y = burst(r, 0.42, 1.5, [180, 900]) * np.linspace(0.2, 1, int(0.42 * SR)) * 0.1  # the slide
    x[: len(y)] += y
    i = int(0.38 * SR)
    for y, g in (
        (drop(95, 41, 24, 1.1, 5.5), 0.55),
        (burst(r, 0.35, 20, [90, 1100]), 0.5),
        (tone(187, 1.0, 6), 0.07),
        (tone(423, 0.8, 8), 0.04),
    ):
        x[i : i + len(y)] += y * g
    return x


def c_tick(r, d):
    x = tone(1650, 0.09, 70, 0.0015) * 0.13
    y = burst(r, 0.02, 260, [2500, 8000]) * 0.08
    x[: len(y)] += y
    return x


def c_end(r, d):
    x = np.zeros(int(4.0 * SR))
    for f, g in ((73.42, 0.22), (110.0, 0.12), (146.83, 0.08), (220.0, 0.03)):
        x += tone(f, 4.0, 1.1, 0.09)[: len(x)] * g
    return x


CUES = {
    "rewind": (c_rewind, 0.9), "whoosh": (c_whoosh, 1.2), "split": (c_split, 0.2), "title": (c_title, 3.4),
    "freeze": (c_freeze, 0.7), "reveal": (c_reveal, 1.9), "door": (c_door, 1.7), "tick": (c_tick, 0.1),
    "end": (c_end, 4.0),
}


def city(n):
    out = np.zeros((2, n))
    common = rng("city").standard_normal(n)
    for ch in (0, 1):
        x = 0.7 * common + 0.7 * rng(f"city{ch}").standard_normal(n)
        low, air = unit(flt(flt(x, "low", 190), "high", 45)), unit(flt(x, "bandpass", [400, 1700]))
        out[ch] = low + 0.22 * air
    t = np.arange(n) / SR
    return out * (1 + 0.18 * np.sin(2 * np.pi * 0.071 * t) + 0.12 * np.sin(2 * np.pi * 0.113 * t + 1))


def pad(n):
    """Three slow warm chords in D: Dsus2, Bm7, Gmaj7, resolving on D."""
    total, out = n / SR, np.zeros((2, n))
    chords = ([50, 57, 62, 64], [47, 54, 57, 62], [43, 50, 59, 66], [50, 57, 62, 66])
    step, r = total / len(chords), rng("pad")
    for k, notes in enumerate(chords):
        start = max(0.0, k * step - 1.5)
        t = tt(min(total, (k + 1) * step + 1.5) - start)
        for j, m in enumerate(notes):
            f, x = 440 * 2 ** ((m - 69) / 12), np.zeros(len(t))
            for det in (-0.0025, 0.0025):
                for h, g in ((1, 1), (2, 0.35), (3, 0.13), (4, 0.05)):
                    x += g * np.sin(2 * np.pi * f * h * (1 + det) * t + r.uniform(0, 6.28))
            x *= 1 + 0.12 * np.sin(2 * np.pi * (0.09 + 0.03 * j) * t)
            put(out, start, x * fade(len(t), 3.0, 3.0), 1 / len(notes), (-0.5, 0.5, -0.25, 0.25)[j])
    return out


def reverb(x, t60, mix):
    out = x.copy()
    t = tt(t60)
    for ch in (0, 1):
        ir = flt(rng(f"ir{ch}").standard_normal(len(t)) * np.exp(-6.9 * t / t60), "low", 3800)
        out[ch] += mix * oaconvolve(x[ch], ir / np.sqrt(np.sum(ir**2)))[: x.shape[1]]
    return out


def true_peak(x):
    return max(np.abs(resample_poly(ch, 4, 1)).max() for ch in x)


def limit(x):
    ceiling, w = db(PEAK_DB), int(0.006 * SR)
    peak = maximum_filter1d(np.abs(x).max(0), 2 * w + 1)
    return x * uniform_filter1d(np.minimum(1, ceiling / np.maximum(peak, 1e-9)), w)


def duck(x, vo):
    n = x.shape[1]
    t = np.arange(n) / SR
    voice, near = np.zeros(n, bool), np.zeros(n)
    spans = sorted((v["from"], v["from"] + v["dur"]) for v in vo)
    for i, (a, b) in enumerate(spans):
        voice |= (t >= a) & (t < b)
        # breaths under 0.6 s stay ducked, otherwise the bed pumps
        hold = spans[i + 1][0] if i + 1 < len(spans) and spans[i + 1][0] - b < 0.6 else b
        near[(t >= a - 0.15) & (t < hold + 0.1)] = 1
    near = smooth(near, 0.16)
    gv, gg = 0.0, 7.0
    for _ in range(25):
        y = x * db(gg + (gv - gg) * near)
        if voice.any():
            gv += VOICE_DB - rms_db(y[:, voice])
        if (~voice).any():
            gg += GAP_DB - rms_db(y[:, ~voice])
        if voice.any():
            gg = float(np.clip(gg, gv + 3, gv + 12))
    return x * db(gg + (gv - gg) * near), voice


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--no-city", action="store_true", help="leave out the distant city ambience")
    ap.add_argument("--no-pad", action="store_true", help="leave out the musical pad")
    a = ap.parse_args()
    a.timeline = ROOT / "src/productions" / a.slug / "edit/timeline.json"
    a.out = ROOT / "public" / a.slug / "sfx.wav"
    if not a.timeline.is_file():
        raise SystemExit(f"timeline not found: {a.timeline}")
    tl = json.loads(a.timeline.read_text())
    unknown = sorted({c["type"] for c in tl.get("cues", [])} - set(CUES))
    if unknown:
        raise SystemExit(f"unknown cue type: {', '.join(unknown)} (known: {', '.join(CUES)})")
    n = round(tl["frames"] * SR / tl["fps"])
    mix = np.zeros((2, n))
    if not a.no_city:
        mix += city(n) * 0.018
    if not a.no_pad:
        mix += pad(n) * 0.034

    fx = np.zeros((2, n))
    for i, c in enumerate(tl.get("cues", [])):
        make, dur = CUES[c["type"]]
        put(fx, c["t"], make(rng(f"cue{i}{c['type']}"), max(0.05, float(c.get("dur") or dur))), 0.8 * float(c.get("gain", 1)), c.get("pan", 0))
    mix += reverb(fx, 1.3, 0.16)

    out, voice = duck(mix, tl.get("vo", []))
    out = limit(out * fade(n, 0.05, 0.4))
    assert np.isfinite(out).all(), "NaN or inf in output"
    a.out.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.round(out.T * 32767 + rng("dither").triangular(-1, 0, 1, (n, 2))).astype(np.int16)
    sf.write(a.out, pcm, SR, subtype="PCM_16")

    done = pcm.T / 32768
    print(f"{a.out}: {n / SR:.3f} s, {n} samples, true peak {20 * np.log10(true_peak(done)):.1f} dBTP")
    print(f"RMS under voice {rms_db(done[:, voice]):.1f} dB, in gaps {rms_db(done[:, ~voice]):.1f} dB")


if __name__ == "__main__":
    main()
