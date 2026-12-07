"""GLITCHLAB / Nemesis: voice lines for "I Killed the Hero by Accident" and its Short.

Free, local TTS: Kokoro-82M (Apache-2.0) via kokoro-onnx. No paid API.
Model files are not committed (325 MB). Download once:
  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
Usage: KOKORO_DIR=/path/to/models python scripts/nemesis/build_vo.py
Writes public/nemesis/vo/<id>.wav (48 kHz mono) and src/productions/nemesis/data/vo.json
(duration in frames + per-frame mouth openness/width for lip sync, 30 fps).
"""
import json, os, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
OUT = os.path.join(ROOT, 'public', 'nemesis', 'vo')
DATA = os.path.join(ROOT, 'src', 'productions', 'nemesis', 'data', 'vo.json')
KD = os.environ.get('KOKORO_DIR', '.')
FPS = 30

# Cast. pitch in semitones (rubberband, formant-preserving off for the orcs = gruffer), speed for Kokoro.
CAST = {
    'orc': dict(voice='am_puck', speed=1.08, pitch=-3.0, grit=0.18, formant=False),
    'ranger': dict(voice='bm_george', speed=0.88, pitch=-1.0, grit=0.0, formant=True),
    'sergeant': dict(voice='am_fenrir', speed=0.92, pitch=-4.5, grit=0.3, formant=False),
    'narrator': dict(voice='am_michael', speed=0.98, pitch=0.0, grit=0.0, formant=True),
}

# id, who, text (punctuation shapes the read), optional speed override
LINES = [
    ('ranger_my_boots', 'ranger', 'Those are my boots.', None),
    ('orc_prove_it', 'orc', 'Prove it.', 1.12),
    ('ranger_take_step', 'ranger', 'Take a step.', 0.84),
    ('orc_one_bowl', 'orc', "One bowl each! The helmet isn't a bowl.", 1.12),
    ('sarge_who_killed', 'sergeant', 'Who killed the ranger?', None),
    ('orc_trouble', 'orc', 'Am I in trouble?', 1.18),
    ('sarge_not_anymore', 'sergeant', 'Not anymore... Captain.', None),
    ('narr_captain', 'narrator', 'In Shadow of Mordor, an ordinary Uruk who kills you becomes a captain. And the next time he sees you, he remembers.', None),
    ('orc_seconds_bad', 'orc', 'Back... for seconds?', 0.9),
    ('orc_serving_lunch', 'orc', "Still sounds like I'm serving lunch.", 1.1),
    ('ranger_take_step_2', 'ranger', 'Take a step.', 0.8),
    ('orc_seconds_fun', 'orc', 'Back for seconds?', 1.05),
    ('ranger_just_boots', 'ranger', 'Just the boots.', 0.86),
    ('narr_scarred', 'narrator', "Some captains even come back scarred, after you think you've finished them.", None),
    ('orc_thirds', 'orc', 'Back for thirds?', 0.98),
    # Short only
    ('orc_robbed', 'orc', 'I robbed a dead guy. He wants his boots back.', 1.12),
    ('orc_soup', 'orc', 'I was just making soup!', 1.15),
    ('narr_grunt', 'narrator', 'In Shadow of Mordor, the orc who kills you can go from grunt to captain.', None),
    ('narr_remembers', 'narrator', 'And he remembers you.', None),
]


def ff(args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args], check=True)


def trim(x, sr, thr=0.012, pad=0.04):
    a = np.abs(x)
    idx = np.where(a > thr * a.max())[0]
    if len(idx) == 0:
        return x
    s = max(0, idx[0] - int(pad * sr)); e = min(len(x), idx[-1] + int(pad * 2 * sr))
    return x[s:e]


def mouth_track(x, sr):
    """Per-frame open (0..1) from RMS, and width (0..1) from spectral centroid (wide = ee/eh, narrow = oo)."""
    hop = sr // FPS
    n = int(np.ceil(len(x) / hop))
    rms, cen = [], []
    for i in range(n):
        seg = x[i * hop:(i + 1) * hop + hop // 2]
        if len(seg) < 64:
            rms.append(0.0); cen.append(0.0); continue
        rms.append(float(np.sqrt(np.mean(seg ** 2))))
        sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg))))
        fr = np.fft.rfftfreq(len(seg), 1 / sr)
        cen.append(float((sp * fr).sum() / (sp.sum() + 1e-9)))
    rms = np.array(rms); cen = np.array(cen)
    ref = np.percentile(rms[rms > 0], 95) if (rms > 0).any() else 1
    op = np.clip(rms / ref, 0, 1) ** 0.7
    op[op < 0.12] = 0
    wd = np.clip((cen - 900) / 2200, 0, 1)
    return [round(float(v), 2) for v in op], [round(float(v), 2) for v in wd]


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.dirname(DATA), exist_ok=True)
    k = Kokoro(os.path.join(KD, 'kokoro-v1.0.onnx'), os.path.join(KD, 'voices-v1.0.bin'))
    meta = {}
    for lid, who, text, sp in LINES:
        c = CAST[who]
        samples, sr = k.create(text, voice=c['voice'], speed=sp or c['speed'], lang='en-us' if c['voice'][0] == 'a' else 'en-gb')
        with tempfile.TemporaryDirectory() as td:
            raw = os.path.join(td, 'raw.wav'); sf.write(raw, samples, sr)
            flt = [f"rubberband=pitch={2 ** (c['pitch'] / 12):.4f}:formant={'preserved' if c['formant'] else 'shifted'}"] if c['pitch'] else []
            if c['grit']:
                flt.append(f"acrusher=bits=10:mix={c['grit']}:mode=log")
            flt += ['highpass=f=70', 'acompressor=threshold=-18dB:ratio=3:attack=5:release=80', 'aresample=48000']
            dst = os.path.join(td, 'p.wav')
            ff(['-i', raw, '-af', ','.join(flt), '-ac', '1', dst])
            y, sr2 = sf.read(dst)
        y = trim(y, sr2)
        y = y / (np.abs(y).max() + 1e-9) * 0.89  # peak -1 dBFS; loudness balanced in the mix
        sf.write(os.path.join(OUT, f'{lid}.wav'), y.astype(np.float32), sr2, subtype='PCM_16')
        op, wd = mouth_track(y, sr2)
        meta[lid] = {'who': who, 'text': text, 'frames': len(op), 'open': op, 'width': wd}
        print(f'{lid:22s} {len(y) / sr2:5.2f}s  {text}')
    with open(DATA, 'w') as f:
        json.dump(meta, f, separators=(',', ':'))


if __name__ == '__main__':
    main()
