"""Fetch only the needed windows of the remote longplays (stream copy: original 1080p60 picture and audio, no
re-encode), into the shared library, so no 10-16 GB file is downloaded whole.
  python3 -I scripts/bioshock/excerpts.py            fetch every missing excerpt listed in EXCERPTS
Each excerpt becomes a clips.json source (file = <key>.mp4, credited to the original longplay)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MEDIA = os.path.join(ROOT, 'library/media')
N = 'https://dn{node}.us.archive.org/0/items/{item}/{file}'
LP = {
    'B1R1': ('800209', 'PS4_Longplay_037_Bioshock_The_Collection_Bioshock_Remastered', 'PS4_Longplay_037_Bioshock_The_Collection_Bioshock_Remastered_Part_1.mp4', 'BioShock Remastered (PS4, BioShock: The Collection) longplay, part 1'),
    'B1R2': ('800209', 'PS4_Longplay_037_Bioshock_The_Collection_Bioshock_Remastered', 'PS4_Longplay_037_Bioshock_The_Collection_Bioshock_Remastered_Part_2.mp4', 'BioShock Remastered (PS4, BioShock: The Collection) longplay, part 2'),
    'B2R1': ('801209', 'PS4_Longplay_038_Bioshock_The_Collection_Bioshock_2_Remastered', 'PS4_Longplay_038_Bioshock_The_Collection_Bioshock_2_Remastered_Part_1.mp4', 'BioShock 2 Remastered (PS4, BioShock: The Collection) longplay, part 1'),
    'BIR1': ('801203', 'PS4_Longplay_039_Bioshock_The_Collection_Bioshock_Infnite', 'PS4_Longplay_039_Bioshock_The_Collection_Bioshock_Infinite_Part_1.mp4', 'BioShock Infinite (PS4, BioShock: The Collection) longplay, part 1'),
}
# key: (longplay, start s, end s)
EXCERPTS = {
    'b1-open': ('B1R1', 85, 610), 'b1-medical': ('B1R1', 1060, 1720), 'b1-neptune': ('B1R1', 3780, 4120),
    'b1-sister': ('B1R1', 4200, 4700), 'b1-stout': ('B1R1', 6150, 6650), 'b1-arcadia': ('B1R1', 8150, 8760),
    'b1-late': ('B1R1', 11300, 11720),
    'b1-frolic': ('B1R2', 470, 900), 'b1-daddy': ('B1R2', 4600, 5000), 'b1-hephaestus': ('B1R2', 5300, 6220),
    'b1-apollo': ('B1R2', 8290, 8700),
    'b2-open': ('B2R1', 150, 1250), 'b2-fight': ('B2R1', 6100, 6320),
    'bi-open': ('BIR1', 170, 1130), 'bi-sky': ('BIR1', 3590, 3720), 'bi-fire': ('BIR1', 7480, 7600),
    'bi-eliz': ('BIR1', 6880, 7020), 'bi-street': ('BIR1', 10180, 10320),
}
env = dict(os.environ, http_proxy=os.environ.get('HTTPS_PROXY', ''))
def get(k):
    lp, a, b = EXCERPTS[k]; node, item, f, _ = LP[lp]
    out = os.path.join(MEDIA, k + '.mp4')
    if os.path.exists(out) and os.path.getsize(out) > 1e6:
        return k, 'cached'
    tmp = out + '.part.mp4'
    r = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', str(a), '-i', N.format(node=node, item=item, file=f),
                        '-t', str(b - a), '-c', 'copy', '-avoid_negative_ts', 'make_zero', '-movflags', '+faststart', tmp], env=env)
    if r.returncode: return k, 'FAILED'
    os.replace(tmp, out); return k, f'{os.path.getsize(out) / 1e6:.0f} MB'
if __name__ == '__main__':
    os.makedirs(MEDIA, exist_ok=True)
    keys = sys.argv[1:] or list(EXCERPTS)
    with ThreadPoolExecutor(4) as ex:
        for k, s in ex.map(get, keys): print(k, s, flush=True)
