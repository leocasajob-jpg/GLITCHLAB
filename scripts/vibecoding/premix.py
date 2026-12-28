"""Final level of the mix: raw Remotion mix -> fixed gain + true-peak limiter (4x oversampled), so -14 LUFS is reached without loudnorm's
dynamic mode riding the directed silences.  venv python -I scripts/vibecoding/premix.py <raw.wav> <out.wav>"""
import re, subprocess, sys
raw, out = sys.argv[1:3]
def meas(f):
    e = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = e[e.rindex('Summary'):]; return float(re.search(r'I:\s+(-?[\d.]+)', s)[1]), float(re.search(r'Peak:\s+(-?[\d.]+)', s)[1])
g = -14 - meas(raw)[0]
for _ in range(4):
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', raw, '-af', f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.813:attack=4:release=60:level=false:latency=true,aresample=48000', '-c:a', 'pcm_s24le', out], check=True)
    i, p = meas(out); print(f'gain {g:.2f} dB -> {i} LUFS, {p} dBTP')
    if abs(i + 14) < 0.15: break
    g += -14 - i
