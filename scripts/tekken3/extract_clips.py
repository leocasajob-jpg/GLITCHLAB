"""Cut the gameplay clips listed in scripts/tekken3/clips.json out of the World of Longplays downloads.

Usage: python3 scripts/tekken3/extract_clips.py <dir with the downloaded source files> [IDs...]
       python3 scripts/tekken3/extract_clips.py --audio-only [IDs...]   (re-level existing clips, video copied)
Writes public/tekken3/footage/<ID>.mp4: native 4:3 picture (640x480), source frame rate kept
(no frame-rate conversion, no interpolation), game audio kept (AAC 48 kHz) and levelled to
GAME_LUFS: the three longplays were captured up to 18 dB apart, which made the game sound jump
between shots. The mix sets the final level (Tekken3Doc.tsx).
"""
import json
import os
import subprocess
import sys

GAME_LUFS, GAME_PEAK = -20.0, -2.5  # integrated loudness and sample-peak ceiling (dBFS) for every clip

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
spec = json.load(open(os.path.join(ROOT, 'scripts/tekken3/clips.json')))
audio_only = sys.argv[1] == '--audio-only'
src_dir = None if audio_only else sys.argv[1]
only = set(sys.argv[2:])
out_dir = os.path.join(ROOT, 'public/tekken3/footage')
os.makedirs(out_dir, exist_ok=True)



def level_audio(path):
    """Measure the clip's game audio and re-encode it at GAME_LUFS (gain + look-ahead limiter), video copied."""
    o = subprocess.run(['ffmpeg', '-nostdin', '-nostats', '-i', path, '-vn', '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    i = float(o[o.rindex('I:'):].split()[1])
    gain = GAME_LUFS - i
    tmp = path + '.tmp.mp4'
    af = f'volume={gain:.2f}dB,alimiter=limit={10 ** (GAME_PEAK / 20):.4f}:attack=5:release=80:level=false:latency=true'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', path, '-map', '0:v', '-map', '0:a', '-c:v', 'copy',
                    '-af', af, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, path)
    return i


for c in spec['clips']:
    if only and c['id'] not in only:
        continue
    out = os.path.join(out_dir, c['id'] + '.mp4')
    if audio_only:
        print(c['id'], f'{level_audio(out):.1f} LUFS ->', GAME_LUFS)
        continue
    s = spec['sources'][c['src']]
    vf = []
    if s.get('crop'):
        vf.append(f"crop={s['crop']}")
    vf += ['scale=640:480:flags=lanczos', 'setsar=1']
    cmd = ['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', str(c['start']), '-i', os.path.join(src_dir, s['file']),
           '-t', str(c['dur']), '-vf', ','.join(vf), '-c:v', 'libx264', '-crf', '14', '-preset', 'slow',
           '-pix_fmt', 'yuv420p', '-g', '30', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
           '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True)
    print(c['id'], 'ok', f'(audio {level_audio(out):.1f} LUFS -> {GAME_LUFS})')
