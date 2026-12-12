"""Music beds for the four Tekken 3 Shorts, built from the documentary's own synth kit
(scripts/tekken3/music.py: same drums, bass, pads, arps, key and progressions), so the score is
the channel's original music re-arranged to each Short's timeline. No samples, no third-party audio.
Usage: /opt/tts/venv/bin/python -I scripts/tekken3-shorts/music.py
Writes public/tekken3-shorts/audio/<short>-music.wav"""
import json, os
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(ROOT, 'scripts/tekken3/music.py')).read().split('# ---------------- arrangement')[0]
K = {'__file__': os.path.join(ROOT, 'scripts/tekken3/music.py'), '__name__': 'kit'}
exec(compile(src, 'music-kit', 'exec'), K)  # the kit only: oscillators, drums, harmony (no arrangement)
TL = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-shorts/timeline.json')))
OUT = os.path.join(ROOT, 'public/tekken3-shorts/audio'); os.makedirs(OUT, exist_ok=True)
SR = K['SR']; bar = 16 * K['STEP']
drums, bassline, pad, arp, drone, riser, place, verb, hp = (K[n] for n in ('drums', 'bassline', 'pad', 'arp', 'drone', 'riser', 'place', 'verb', 'hp'))
PD, PB, BD, BB = K['PROG_DARK'], K['PROG_BRIGHT'], K['BASS_DARK'], K['BASS_BRIGHT']

# per Short: where the payoff starts (beat id) and the colour of each half
PLAN = {
    's1': dict(payoff='s1-06', bright_from='s1-07', first='dark'),
    's2': dict(payoff='s2-04', bright_from='s2-06', first='dark'),
    's3': dict(payoff='s3-07', bright_from='s3-02', first='bright'),
    's4': dict(payoff='s4-03', bright_from='s4-03', first='dark'),
}

for sid, sh in TL['shorts'].items():
    fps = TL['fps']; total = sh['total'] / fps
    bt = {b['id']: b for b in sh['beats']}
    hook_end = (sh['beats'][0]['from'] + sh['beats'][0]['dur']) / fps
    pl = PLAN[sid]
    pay = bt[pl['payoff']]['from'] / fps
    bri = bt[pl['bright_from']]['from'] / fps
    N = int((total + 2.5) * SR)
    mus = np.zeros(N); drm = np.zeros(N)
    # cold open: full break + bass under the hook line
    drums(drm, 0, hook_end + bar, 'break', vel=1.0, fill_last=False)
    bassline(mus, 0, hook_end + bar, BD if pl['first'] == 'dark' else BB, gain=0.28)
    # explanation: driving but lighter, so the voice sits on top
    body0 = hook_end + bar
    prog1, bass1 = (PD, BD) if pl['first'] == 'dark' else (PB, BB)
    drums(drm, body0, pay, 'drive', vel=0.62, fill_last=False)
    bassline(mus, body0, pay, bass1, gain=0.2, rhythm='x.xx..x.x.xx..x.')
    pad(mus, hook_end, pay, prog1, gain=0.06, cutoff=1500)
    arp(mus, body0, pay, prog1, gain=0.03)
    # payoff: riser into a full break
    place(mus, riser(1.4) * 0.8, pay - 1.4)
    prog2, bass2 = (PB, BB) if bri <= pay + 0.1 or pl['first'] == 'bright' else (PD, BD)
    drums(drm, pay, total + 2.5, 'break', vel=0.8, fill_last=False)
    bassline(mus, pay, total + 2.5, bass2, gain=0.24)
    arp(mus, pay, total + 2.5, prog2, gain=0.04)
    pad(mus, pay, total + 2.5, prog2, gain=0.06, cutoff=2400)
    if bri > pay + 0.1:  # turn bright for the result
        pad(mus, bri, total + 2.5, PB, gain=0.08, cutoff=2800)
    mix = verb(mus, 0.25) + verb(drm, 0.08)
    mix = hp(mix, 30, 2)
    mix = np.tanh(mix * 1.6) / 1.6
    n_end = int(total * SR); fo = int(0.35 * SR)  # short tail: the Short loops, so no long fade
    mix[n_end - fo:n_end] *= np.linspace(1, 0.0, fo); mix[n_end:] = 0
    mix *= 0.5 / np.max(np.abs(mix))
    st = np.stack([mix, np.roll(mix, int(0.011 * SR)) * 0.96], axis=1)
    sf.write(os.path.join(OUT, f'{sid}-music.wav'), st[:n_end + SR // 10].astype(np.float32), SR, subtype='PCM_24')
    print(sid, 'music', round(total, 1), 's')
