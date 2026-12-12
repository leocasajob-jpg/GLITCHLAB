"""Cut the gameplay clips listed in scripts/tekken3/clips.json out of the World of Longplays downloads.

Usage: python3 scripts/tekken3/extract_clips.py <dir with the downloaded source files> [IDs...]
Writes public/tekken3/footage/<ID>.mp4: native 4:3 picture (640x480), source frame rate kept
(no frame-rate conversion, no interpolation), game audio kept (AAC 48 kHz).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
spec = json.load(open(os.path.join(ROOT, 'scripts/tekken3/clips.json')))
src_dir = sys.argv[1]
only = set(sys.argv[2:])
out_dir = os.path.join(ROOT, 'public/tekken3/footage')
os.makedirs(out_dir, exist_ok=True)

for c in spec['clips']:
    if only and c['id'] not in only:
        continue
    s = spec['sources'][c['src']]
    vf = []
    if s.get('crop'):
        vf.append(f"crop={s['crop']}")
    vf += ['scale=640:480:flags=lanczos', 'setsar=1']
    out = os.path.join(out_dir, c['id'] + '.mp4')
    cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(c['start']), '-i', os.path.join(src_dir, s['file']),
           '-t', str(c['dur']), '-vf', ','.join(vf), '-c:v', 'libx264', '-crf', '14', '-preset', 'slow',
           '-pix_fmt', 'yuv420p', '-g', '30', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
           '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True)
    print(c['id'], 'ok')
