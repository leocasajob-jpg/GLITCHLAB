#!/usr/bin/env python3
"""Patch frame ranges of a finished chunked master without re-rendering whole chunks.

Usage: python3 scripts/render/patch.py <slug> <CompositionId> <RES> <PARTS> A-B [A-B ...]
Renders each range at master settings, splices it into the affected chunks (re-encoding only those
chunks, CRF 16), writes them to out/<slug>/parts<RES>-patched/, leaves the original chunks untouched,
then concatenates and muxes with the existing out/<slug>/mix-14lufs.wav into <slug>-master-<RES>p60.mp4
(the previous master is kept as <slug>-master-<RES>p60-v1.mp4) and runs qc_render.
"""
import json, os, shutil, subprocess, sys

slug, comp, res, parts = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
ranges = [tuple(map(int, r.split('-'))) for r in sys.argv[5:]]
scale = {'1440': '1.3333333333333333', '2160': '2'}[res]
D = f'out/{slug}'; src = f'{D}/parts{res}'; dst = f'{D}/parts{res}-patched'; fixd = f'{D}/patch-segs'
os.makedirs(dst, exist_ok=True); os.makedirs(fixd, exist_ok=True)
t = json.load(open(f'src/productions/{slug}/timeline.json'))
total = t.get('total_frames', t['total']); q = (total + parts - 1) // parts
run = lambda c: subprocess.run(c, check=True)

segs = {}
for s, e in ranges:
    f = f'{fixd}/{s}-{e}.mp4'
    if not os.path.exists(f + '.done'):
        run(['scripts/agent/quiet.sh', 'npx', 'remotion', 'render', comp, f, f'--frames={s}-{e}', '--muted', f'--scale={scale}', '--concurrency=4', '--crf=16'])
        open(f + '.done', 'w').write('ok')
    segs[(s, e)] = f

enc = ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuvj420p', '-color_range', 'pc', '-colorspace', 'bt470bg', '-profile:v', 'high', '-video_track_timescale', '90000',  # same as Remotion's chunks
        '-r', '60', '-an']
listing = []
for i in range(parts):
    a, b = i * q, min((i + 1) * q - 1, total - 1)
    hit = [(s, e) for s, e in ranges if s <= b and e >= a]
    if not hit:
        listing.append(os.path.abspath(f'{src}/p{i}.mp4')); continue
    out = f'{dst}/p{i}.mp4'
    if not os.path.exists(out + '.done'):
        inputs, chain, labels, cur, k = ['-i', f'{src}/p{i}.mp4'], [], [], a, 0
        for s, e in sorted(hit):
            s2, e2 = max(s, a), min(e, b)
            if s2 > cur:
                chain.append(f'[0:v]trim=start_frame={cur - a}:end_frame={s2 - a},setpts=PTS-STARTPTS[v{k}]'); labels.append(f'[v{k}]'); k += 1
            inputs += ['-i', segs[(s, e)]]; n = len(inputs) // 2 - 1
            chain.append(f'[{n}:v]trim=start_frame={s2 - s}:end_frame={e2 - s + 1},setpts=PTS-STARTPTS[v{k}]'); labels.append(f'[v{k}]'); k += 1
            cur = e2 + 1
        if cur <= b:
            chain.append(f'[0:v]trim=start_frame={cur - a}:end_frame={b - a + 1},setpts=PTS-STARTPTS[v{k}]'); labels.append(f'[v{k}]'); k += 1
        chain.append(''.join(labels) + f'concat=n={len(labels)}:v=1:a=0[out]')
        uses = sum(c.startswith('[0:v]') for c in chain)  # an input pad can feed only one filter: split it
        if uses > 1:
            j = 0
            for x, c in enumerate(chain):
                if c.startswith('[0:v]'):
                    chain[x] = f'[o{j}]' + c[5:]; j += 1
            chain.insert(0, f'[0:v]split={uses}' + ''.join(f'[o{j}]' for j in range(uses)))
        run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(chain), '-map', '[out]', *enc, out])
        n_in = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{src}/p{i}.mp4'], capture_output=True, text=True).stdout.strip().strip(','))
        n_out = int(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip().strip(','))
        assert n_in == n_out, f'p{i}: {n_out} frames != {n_in}'
        open(out + '.done', 'w').write(f'{a}-{b}')
    listing.append(os.path.abspath(out))

open(f'{D}/parts-patched.txt', 'w').write(''.join(f"file '{p}'\n" for p in listing))
master = f'{D}/{slug}-master-{res}p60.mp4'; v1 = f'{D}/{slug}-master-{res}p60-v1.mp4'
if os.path.exists(master) and not os.path.exists(v1):
    shutil.move(master, v1)
run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{D}/parts-patched.txt', '-c', 'copy', f'{D}/video-patched.mp4'])
run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', f'{D}/video-patched.mp4', '-i', f'{D}/mix-14lufs.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
     '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', '-shortest', master])
subprocess.run(['python3', '-I', 'scripts/production/qc_render.py', master, '--master', '--allow-black', f'{total / 60 - 0.45}-{total / 60 + 0.1}'])
