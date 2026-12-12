"""Match the loudness of a folder of voice-over clips (one WAV per beat), in place.

TTS engines and per-line recordings usually come out peak-normalised, so their perceived loudness
jumps from line to line. This measures each file (EBU R128 via loudnorm), then applies a plain gain to the target
loudness followed by a look-ahead peak limiter (latency-compensated) just under the ceiling, keeping
sample rate, format and exact length. (FFmpeg 6.1's loudnorm apply pass can stall when linear gain is
impossible, so it is only used to measure.)

Usage: python3 -I scripts/agent/loudness-match.py <dir> [--target -20] [--tp -2] [--dry]
"""
import argparse, json, re, subprocess, sys, tempfile, os
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('--target', type=float, default=-20.0)
ap.add_argument('--tp', type=float, default=-2.0); ap.add_argument('--dry', action='store_true')
a = ap.parse_args()

def measure(f):
    o = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', str(f), '-af',
                        f'loudnorm=I={a.target}:TP={a.tp}:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    return json.loads(o[o.rindex('{'):o.rindex('}') + 1])

for f in sorted(Path(a.dir).glob('*.wav')):
    m = measure(f)
    info = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                           'stream=sample_rate,sample_fmt,duration_ts', '-of', 'json', str(f)], capture_output=True, text=True).stdout
    st = json.loads(info)['streams'][0]
    print(f'{f.name}: {float(m["input_i"]):6.1f} LUFS -> {a.target}', flush=True)
    if a.dry:
        continue
    gain = a.target - float(m['input_i'])
    lim = 10 ** ((a.tp - 0.5) / 20)  # sample-peak limit 0.5 dB under the true-peak ceiling
    flt = f'volume={gain:.2f}dB,alimiter=limit={lim:.4f}:attack=5:release=60:level=false:latency=true'
    tmp = Path(tempfile.mkstemp(suffix='.wav', dir=f.parent)[1])
    codec = {'s16': 'pcm_s16le', 's32': 'pcm_s32le', 'flt': 'pcm_f32le'}.get(st['sample_fmt'], 'pcm_s24le')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(f), '-af', flt, '-c:a', codec, str(tmp)], check=True)
    # loudnorm can pad a few samples: trim back to the original length so edit timings stay exact
    n = int(st['duration_ts'])
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', str(tmp), '-af', f'atrim=end_sample={n}', '-c:a', codec, str(f)], check=True)
    os.remove(tmp)
