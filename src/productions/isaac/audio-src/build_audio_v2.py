"""GLITCHLAB · Isaac V2 mix: the V1 score and sound design, rebuilt exactly (build_audio.py is executed
unchanged in a scratch directory), plus a V2 sound-design layer for the new scenes in ../v2/.
Usage: python build_audio_v2.py <public_audio_dir> <scratch_dir>
Writes <public_audio_dir>/master_v2.wav and master_v2.m4a. V1 outputs are not touched.
Cue times mirror the frame maths in ../v2/scenes.tsx and ../v2/projector.tsx.
"""
import os, shutil, subprocess, sys
import numpy as np, soundfile as sf

pub, scratch = sys.argv[1], sys.argv[2]
os.makedirs(scratch, exist_ok=True)
shutil.copy(os.path.join(pub, 'narration_raw.wav'), os.path.join(scratch, 'narration_raw.wav'))
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'build_audio.py')).read()
ns = {'__file__': os.path.join(here, 'build_audio.py'), '__name__': 'v1'}
sys.argv = [sys.argv[0], scratch]
exec(compile(src, 'build_audio.py', 'exec'), ns)  # V1, unchanged: fills ns with fx, music, nar, duck, helpers
g = ns
SR, SEG, N, rng = g['SR'], g['SEG'], g['N'], np.random.default_rng(2109)
S, at, lat, ldur, lend, sec, tt = g['S'], g['at'], g['lat'], g['ldur'], g['lend'], g['sec'], g['tt']
boom, riser, whoosh, thud, click, paper, bell, coin, clunk, zap, static, creak, crackle, note = (
    g[k] for k in 'boom riser whoosh thud click paper bell coin clunk zap static creak crackle note'.split())
lp, hp, bp, env, place = g['lp'], g['hp'], g['bp'], g['env'], g['place']

k1 = 0.9 / (np.max(np.abs(g['fx'] * (0.55 + 0.45 * g['duck'][:, None]))) + 1e-9)  # V1's sfx normalisation
fx2 = np.zeros((N, 2), np.float32)
def P(sig, t, gain=1.0, pan=0.0): place(fx2, sig, t, gain, pan)
def noise(d): return rng.standard_normal(int(d * SR))
def cloth(d):  # soft fabric movement
    n = noise(d); return bp(n, 300, 2500) * env(len(n), d * 0.4, d * 0.5) * (0.6 + 0.4 * np.abs(lp(noise(d), 6)) * 8).clip(0, 1.5) * 0.35
def hum(d):  # slide-projector fan + transformer
    t = tt(d); return (np.sin(2 * np.pi * 100 * t) * 0.05 + np.sin(2 * np.pi * 200 * t) * 0.02 + bp(noise(d), 400, 1800) * 0.05) * env(len(t), 0.3, 0.4)
def proj_click():
    c = click(1800, 0.06) * 1.2; t = thud(0.15, 120) * 0.4
    return np.pad(c, (0, len(t) - len(c))) + t
def wind(d, fc=200): n = noise(d); return lp(n, fc) * env(len(n), d * 0.3, d * 0.4) * 0.8
def chalk(d=0.5): n = noise(d); return bp(n * (rng.random(len(n)) > 0.5), 2500, 7000) * env(len(n), 0.02, 0.2) * 0.3

# chapter cards: trapdoor creak and slam, then the fall
for i in range(1, 8):
    sid = f'h{i}'
    P(creak(0.9, 140), S(sid, 8), 0.7, -0.2)
    P(thud(0.5, 60), S(sid, 32), 0.6)
    P(whoosh(1.8), S(sid, 56), 0.7)
    P(wind(2.6, 260), S(sid, 50), 0.5)

# c0c the sheet rises
P(cloth(4.0), S('c0c', 24), 1.0)
P(crackle(8.0) * 0.4, S('c0c'), 0.4, 0.4)
# c1b collapse + chalk rumours
seg = SEG['c1b']; hit = lat('c1b', 0) + round(ldur('c1b', 0) * 0.62); r1 = lat('c1b', 1)
P(cloth(1.0) * 1.5, S('c1b', hit + 2), 1.0)
for i in range(8): P(chalk(0.5), S('c1b', r1 + 8 + i * 12), 0.8, -0.6 + i * 0.17)

# projector scenes
def projector(sid, t0, t1, clicks):
    P(hum(sec(t1 - t0)), S(sid, t0), 0.9, -0.3)
    for c in clicks: P(proj_click(), S(sid, c), 0.8, -0.3)
l1, l2 = lat('c1f', 1), lat('c1f', 2); off = l2 + 10
projector('c1f', 0, off, [8, l1, off])
P(creak(1.2, 110), S('c1f', off + 12), 0.6)
l2c = lat('c2c', 2); projector('c2c', 0, SEG['c2c']['dur'], [6, l2c])
P(boom(2.5, 70, 30), S('c2c', l2c), 0.35)
l1, q = lat('c5c', 1), lat('c5c', 2); projector('c5c', 0, SEG['c5c']['dur'], [6, l1, q])
burn = lat('c5e', 1) - 14
projector('c5e', 0, SEG['c5e']['dur'], [6])
P(crackle(1.6) * 1.5, S('c5e', burn), 1.0); P(whoosh(1.4), S('c5e', burn + 4), 0.5)
P(g['crackle'](1.2), S('c5e', lat('c5e', 1) + 40), 0.6)
l1, q, die = lat('c6e', 1), lat('c6e', 2), lat('c6e', 3) - 6
projector('c6e', 0, die + 14, [6, l1, q])
P(zap(0.35), S('c6e', die), 0.6); P(click(900, 0.08), S('c6e', die + 9), 0.8)

# c3a floors open beneath
P(wind(5.0, 120), S('c3a', 90), 0.9)
P(boom(4, 40, 22), S('c3a', 150), 0.5)
# c3d key glint, red rooms, ultra secret room
k1f, l2f = lat('c3d', 1), lat('c3d', 2)
for i in range(7):
    a = k1f + 70 + i * 16 if i < 3 else l2f + 10 + (i - 3) * 16
    P(thud(0.6, 48), S('c3d', a), 0.8, -0.5 + i * 0.15); P(crackle(0.5), S('c3d', a), 0.8)
usr = l2f + 118
P(boom(5, 45, 20), S('c3d', usr), 0.9); P(bell(note(50), 7), S('c3d', usr + 4), 0.4); P(riser(2.5), S('c3d', usr) - 2.5, 0.35)

# c4c touch + cut to the corridor; red hum along the doors
touch = lat('c4c', 2) + 26
P(zap(0.5), S('c4c', touch), 0.6); P(boom(2.5, 70, 30), S('c4c', touch), 0.5)
P(whoosh(0.8), S('c4c', 322), 0.8)
P(lp(noise(sec(SEG['c4c']['dur'] - 330)), 90) * 0.6, S('c4c', 330), 0.6)
# c4d two doors, ghost shimmer, coins
oL = lat('c4d', 0); kA = lat('c4d', 0) + round(ldur('c4d', 0) * 0.62)
P(creak(1.2, 130), S('c4d', oL), 0.7, -0.4); P(bell(note(88), 5) * 0.6, S('c4d', oL + 20), 0.4, -0.4)
P(creak(1.0, 160), S('c4d', kA - 14), 0.7, 0.4)
for i in range(46):
    P(coin() * (0.5 + rng.random() * 0.5), S('c4d', kA + i * 1.4) + 0.35 + rng.random() * 0.3, 0.35, 0.2 + rng.random() * 0.4)
P(creak(1.4, 100), S('c4d', SEG['c4d']['dur'] - 80), 0.4)
# c7e the fall through every floor
for i in range(5): P(whoosh(0.9), S('c7e', 24 + i * 22), 0.6, (-1) ** i * 0.3)
P(wind(5.0, 300), S('c7e', 10), 0.8)

# ------------------------------------------------------------------ mix
duck = g['duck']
fx_all = (g['fx'] + fx2) * (0.55 + 0.45 * duck[:, None]) * k1
music, nar = g['music'], g['nar']
mix = np.stack([nar, nar], 1) * 1.0 + music * 0.42 + fx_all * 0.36
pre = os.path.join(scratch, 'premix_v2.wav')
sf.write(pre, mix.astype(np.float32), SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', pre, '-af',
                'acompressor=threshold=-18dB:ratio=2.5:attack=8:release=200,loudnorm=I=-14:TP=-1.5:LRA=11',
                '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(pub, 'master_v2.wav')], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(pub, 'master_v2.wav'), '-c:a', 'aac', '-b:a', '192k',
                os.path.join(pub, 'master_v2.m4a')], check=True)
print('v2 done', round(k1, 3))
