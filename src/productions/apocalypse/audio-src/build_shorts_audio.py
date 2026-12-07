"""Audio for the five vertical Shorts: narration (same Kokoro voice as the long film), a world music bed
(the long film's UO / WoW / EVE chord sets), SFX placed at the exact frames of shots.json, ducking, and a
master at -14 LUFS integrated with true peak under -1 dBTP.
Usage: python build_shorts_audio.py [S1 S2 ...]
Reads ../shorts/timeline.json, ../shorts/shots.json and public/productions/apocalypse/shorts/<id>/narration_raw.wav.
Writes public/productions/apocalypse/shorts/<id>/master.wav and master.m4a."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import lfilter, resample_poly
from sfxlib import (SR, CLICK, bp, env, hp, impact, lock, lp, mtof, noise, pad, paper, place, pluck, reverb, soft_hit,
                    status_thrum, heal_swell, sub, tick, tock)

FPS = 30
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '../../../..'))
TL = {s['id']: s for s in json.load(open(os.path.join(here, '../shorts/timeline.json')))['shorts']}
SHOTS = json.load(open(os.path.join(here, '../shorts/shots.json')))
END = 54

UO = [[50, 57, 62, 64, 69], [48, 55, 60, 64, 67], [46, 53, 58, 62, 65], [48, 55, 60, 62, 67]]
WOW = [[40, 47, 52, 55], [41, 48, 52, 57], [40, 47, 52, 55], [38, 45, 50, 53]]
EV = [[45, 52, 59, 64, 71], [41, 48, 55, 64, 69], [43, 50, 57, 62, 69], [45, 52, 59, 64, 71]]


def resolve(sid):
    """Same rule as Shorts.tsx: a shot starts at its sentence (+off) and runs to the next shot."""
    tl, shots = TL[sid], SHOTS[sid]['shots']
    st = [0 if i == 0 else tl['sentences'][sh['s']]['at'] + sh.get('off', 0) for i, sh in enumerate(shots)]
    rel = lambda r, s0: r if isinstance(r, (int, float)) else tl['sentences'][r['s']]['at'] + r.get('off', 0) - s0
    out = []
    for i, sh in enumerate(shots):
        end = st[i + 1] if i + 1 < len(shots) else tl['total']
        out.append({**sh, 'from': st[i], 'dur': end - st[i], 'sfx_abs': [(n, st[i] + rel(r, st[i]), g) for n, r, g in sh.get('sfx', [])]})
    return out


def sfx_sig(name, k):
    if name == 'tock': return tock(440 + (k % 5) * 50, k)
    if name == 'paper': return paper(k)
    if name == 'lock': return lock()
    if name == 'soft': return soft_hit(55 + (k % 3) * 6, 1.6)
    if name == 'thrum': return status_thrum(1.6)
    if name == 'heal': return heal_swell(2.6)
    if name == 'impact': return impact(2.4)
    if name == 'click': return CLICK
    if name == 'tick': return tick()
    raise ValueError(name)


def music_bed(buf, world, T, endt):
    t, k = 0.0, 0
    if world == 'uo':
        while t < endt - 0.5:
            e = min(t + 4.3, endt)
            n = UO[k % 4]
            place(buf, pad([x - 12 for x in n[:3]] + n[3:], e - t + 1.2, bright=1400, a=1.6, r=2.4, seed=10 + k), t, 0.8)
            s, j = t, 0
            while s < e:                                             # light plucked arpeggio, the long film's UO motif
                place(buf, pluck(mtof([n[i] + 12 for i in (0, 2, 1, 3, 4, 3)][j % 6]), 1.8, bright=0.5, seed=100 + k * 7 + j), s, 0.36, pan=0.3 if j % 2 else -0.3)
                s += 0.34; j += 1
            t += 4.08; k += 1
    elif world == 'wow':
        while t < endt - 0.5:
            place(buf, pad(WOW[k % 4], min(t + 4.6, endt) - t + 1.2, bright=1000, a=2, r=2.5, seed=200 + k), t, 0.7); t += 4.4; k += 1
        place(buf, (lp(noise(endt, 3), 700) * 0.02)[:, None] * np.ones(2), 0)       # low room air
    else:
        while t < endt - 0.5:
            place(buf, pad(EV[k % 4], min(t + 5.0, endt) - t + 1.5, bright=1700, a=2.5, r=3, seed=500 + k), t, 0.6); t += 4.8; k += 1
        place(buf, (sub(27.5, endt, a=2, r=2) * 0.25)[:, None] * np.ones(2), 0)
    # end-card resolve: one open chord, the long film's closing colour
    root_ = {'uo': [50, 57, 62, 69], 'wow': [40, 47, 52, 59], 'eve': [45, 52, 57, 64]}[world]
    place(buf, pad(root_, 3.0, bright=2400, a=0.05, r=2.5, seed=700), endt, 0.6)


def measure(path, extra=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-nostdin', '-i', path, '-af', (extra + ',' if extra else '') + 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])


def build(sid):
    tl = TL[sid]; world = SHOTS[sid]['world']
    T = tl['total'] / FPS; N = int(round(T * SR))
    od = os.path.join(root, 'public/productions/apocalypse/shorts', sid)
    music = np.zeros((N + SR * 4, 2)); sfx = np.zeros((N + SR * 4, 2))
    endt = (tl['total'] - END) / FPS
    music_bed(music, world, T, endt)
    placed = []
    for i, sh in enumerate(resolve(sid)):
        for k, (n, fr, g) in enumerate(sh['sfx_abs']):
            place(sfx, sfx_sig(n, i * 7 + k), fr / FPS, g, pan=0.0)
            placed.append((n, fr))
    place(sfx, impact(2.0, 60, 30) * 0.5, endt, 0.5)                 # end card lands
    music, sfx = music[:N], sfx[:N]
    nar, sr = sf.read(f'{od}/narration_raw.wav')
    nar = resample_poly(nar, SR, sr)[:N]; nar = np.pad(nar, (0, N - len(nar)))
    nar = hp(nar, 70) + bp(nar, 2500, 5000) * 0.18
    _k = int(0.01 * SR); _r = np.sqrt(np.convolve(nar ** 2, np.ones(_k) / _k, 'same')) + 1e-9
    _thr = np.percentile(_r[_r > 1e-3], 85)
    _g = np.where(_r > _thr, (_thr / _r) ** (1 - 1 / 3), 1.0)
    _g = np.minimum(_g, np.convolve(_g, np.ones(int(0.005 * SR)) / int(0.005 * SR), 'same'))
    nar = nar * _g
    envv = np.convolve(np.abs(nar), np.ones(int(0.03 * SR)) / int(0.03 * SR), 'same')
    rel = 1 - np.exp(-1 / (0.45 * SR))
    g = lfilter([rel], [1, -(1 - rel)], (envv > 0.01).astype(float))
    music *= (1 - 0.55 * np.clip(g, 0, 1))[:, None]
    music = reverb(music, 3.0, 0.25, seed=5)[:N]
    sfx = reverb(sfx, 1.4, 0.15, seed=6)[:N]
    nar2 = np.stack([nar, nar], 1)
    rms_db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    speech = g > 0.5
    vo_db = rms_db(nar2[speech])
    music *= 10 ** ((vo_db - 18 - rms_db(music[speech])) / 20)      # bed 18 dB under the voice while speaking
    sfx *= np.max(np.abs(nar)) * 0.95 / (np.max(np.abs(sfx)) + 1e-9)  # loudest hit just under the voice peak
    mix = nar2 + music + sfx
    sf.write(f'{od}/mix_raw.wav', mix.astype(np.float32), SR)
    m = measure(f'{od}/mix_raw.wav'); gain = -14 - float(m['input_i']); chain = ''
    for it in range(4):
        chain = f'volume={gain:.2f}dB,alimiter=limit=0.74:attack=3:release=120:level=disabled'
        m2 = measure(f'{od}/mix_raw.wav', chain); err = -14 - float(m2['input_i'])
        if abs(err) < 0.15: break
        gain += err
    subprocess.run(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', f'{od}/mix_raw.wav', '-af', chain, '-ar', '48000', '-c:a', 'pcm_s24le', f'{od}/master.wav'], check=True)
    subprocess.run(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', f'{od}/master.wav', '-c:a', 'aac', '-b:a', '256k', f'{od}/master.m4a'], check=True)
    os.remove(f'{od}/mix_raw.wav')
    print(sid, f'{T:.1f}s', f'{m2["input_i"]} LUFS {m2["input_tp"]} dBTP', 'music-vs-voice -18 dB', len(placed), 'sfx')


if __name__ == '__main__':
    for sid in (sys.argv[1:] or list(TL)):
        build(sid)
