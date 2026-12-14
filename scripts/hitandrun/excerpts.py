"""Fetch only the needed windows of the remote longplays (stream copy, no re-encode) into the shared library,
so no multi-GB longplay is downloaded whole. Each excerpt becomes a clips.json source credited to its longplay.
  python3 -I scripts/hitandrun/excerpts.py [keys...]"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MEDIA = os.path.join(ROOT, 'library/media')
LP = {
    'HR': ('https://dn800203.us.archive.org/0/items/PS2_Longplay_The_Simpsons_Hit_and_Run/PS2_Longplay_The_Simpsons_Hit_and_Run.mp4',
           'PS2_Longplay_The_Simpsons_Hit_and_Run', 'The Simpsons: Hit & Run (PS2) longplay', 'Spazbo4'),
    # The WoL item's server (dn600200) stopped answering; this archive.org re-upload (CC BY 4.0) carries the same
    # World of Longplays recording ("Played By RickyC · www.longplays.org" card at 0:00).
    'RR': ('https://dn800308.us.archive.org/0/items/the-simpsons-road-rage-xbox-pal-gameplay-full-game-longplay-recorded-by-archive/'
           'The%20Simpsons%20Road%20Rage%20Xbox%20PAL%20Gameplay%20%28Full%20Game%20Longplay%20Recorded%20By%20Archive%29.mp4',
           'the-simpsons-road-rage-xbox-pal-gameplay-full-game-longplay-recorded-by-archive', 'The Simpsons: Road Rage (Xbox) longplay', 'RickyC'),
    'G3': ('https://ia601603.us.archive.org/30/items/ps2-longplay-grand-theft-auto-iii/PS2_Longplay_Grand_Theft_Auto_III.mp4',
           'ps2-longplay-grand-theft-auto-iii', 'Grand Theft Auto III (PS2) longplay', 'Spazbo4'),
}
EXCERPTS = {  # key: (longplay, start s, end s)
    'hr-a': ('HR', 30, 330), 'hr-b': ('HR', 1500, 1800), 'hr-c': ('HR', 2000, 2300), 'hr-d': ('HR', 2500, 2800),
    'hr-e': ('HR', 3020, 3160), 'hr-f': ('HR', 4000, 4300), 'hr-g': ('HR', 6550, 6800), 'hr-h': ('HR', 7550, 7800),
    'hr-i': ('HR', 8050, 8300), 'hr-j': ('HR', 9100, 9250), 'hr-k': ('HR', 10100, 10300), 'hr-l': ('HR', 10620, 10740),
    'hr-m': ('HR', 12100, 12800), 'hr-n': ('HR', 15150, 15400), 'hr-o': ('HR', 16180, 16300), 'hr-p': ('HR', 17200, 17450),
    'hr-q': ('HR', 17700, 17850), 'hr-r': ('HR', 18200, 18300), 'hr-s': ('HR', 20200, 20400), 'hr-t': ('HR', 21700, 21900),
    'hr-u': ('HR', 22250, 22400), 'hr-v': ('HR', 22750, 22900), 'hr-w': ('HR', 23400, 23820),
    'g3-a': ('G3', 1530, 1640), 'g3-b': ('G3', 2960, 3080), 'g3-c': ('G3', 10640, 10760), 'g3-d': ('G3', 12080, 12200),
    'rr-a': ('RR', 0, 140), 'rr-b': ('RR', 480, 660), 'rr-c': ('RR', 1150, 1750), 'rr-d': ('RR', 2600, 2860), 'rr-e': ('RR', 4100, 4260),
}
env = dict(os.environ, http_proxy=os.environ.get('HTTPS_PROXY', ''))
def get(k):
    lp, a, b = EXCERPTS[k]
    out = os.path.join(MEDIA, k + '.mp4')
    if os.path.exists(out) and os.path.getsize(out) > 1e6:
        return k, 'cached'
    tmp = out + '.part.mp4'
    for _ in range(3):
        r = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', str(a), '-i', LP[lp][0], '-t', str(b - a),
                            '-c', 'copy', '-avoid_negative_ts', 'make_zero', '-movflags', '+faststart', tmp], env=env)
        if r.returncode == 0:
            os.replace(tmp, out); return k, f'{os.path.getsize(out) / 1e6:.0f} MB'
    return k, 'FAILED'
if __name__ == '__main__':
    os.makedirs(MEDIA, exist_ok=True)
    keys = sys.argv[1:] or list(EXCERPTS)
    with ThreadPoolExecutor(4) as ex:
        for k, s in ex.map(get, keys): print(k, s, flush=True)
