"""Which hardware limits to build for. python profilo.py [--frames 300 --passes 1.5 --samples 32]
Uses profili/locale.local.json (private, ignored by Git) or else profili/generico.json."""
import argparse, json, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'profili'); p = argparse.ArgumentParser(); p.add_argument('--frames', type=int); p.add_argument('--passes', type=float, default=1); p.add_argument('--samples', default='32', choices=('16', '32', '64')); a = p.parse_args()
base = json.load(open(os.path.join(D, 'generico.json'), encoding='utf-8')); f = os.path.join(D, 'locale.local.json'); local = os.path.exists(f); P = {**base, **(json.load(open(f, encoding='utf-8')) if local else {})}
print('profile:', 'local (private: do not publish)' if local else 'generic, no local profile found')
for k, v in P.items():
    if k not in ('nome', 'nota'): print(f'  {k}: {v}')
if a.frames:
    s, n = P['secondi_per_passaggio_1080p'].get(a.samples), a.frames * a.passes; print(f'{n:.0f} images, about {n * P["mb_per_passaggio_1080p"] / 1000:.1f} GB' + (f', about {n * s / 60:.0f} min of 3D (estimate from another scene)' if s else ', time unknown: no measure in the profile'))
