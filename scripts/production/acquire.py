"""Gameplay acquisition: find authentic longplays, download them once into the shared library, probe them once.

  search "<game>" [--platform PSX] [--rows 25]   World of Longplays uploads on archive.org (their official mirror)
  files <archive.org identifier>                  video files of an item, best first (size, format)
  fetch <slug> [SRC...]                           download the sources of scripts/<slug>/clips.json (resumable),
                                                  reuse the library copy when it is already there, probe + scan once
  add <file> [--url U]                            register a local file in the library (e.g. a user-supplied capture)
  lib [query]                                     list the library (what is already acquired and analysed)

Downloads go to library/media/ (gitignored; GLITCHLAB_LIBRARY overrides). Results of every check go to
assets/library/index.json (committed), keyed by file name + size, so no later session repeats them.
Needs network access to archive.org (and the download host). Non-archive URLs are fetched with yt-dlp
if it is installed; check the host's terms before using such footage.
"""
import json
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request

sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))  # works under python3 -I
from common import LIB_INDEX, LIB_MEDIA, ROOT, detect, die, fkey, load, paths, probe, save

UA = {'User-Agent': 'glitchlab-production-scripts'}
VIDEO_EXT = ('.mp4', '.mkv', '.webm', '.avi', '.mov', '.m4v')


def get_json(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return json.load(r)


def index():
    return load(LIB_INDEX, {'_doc': 'Shared gameplay library. Written by scripts/production/*.py; do not edit by hand except notes.', 'files': {}})


def analyse(path, url=None, meta=None):
    """Probe + one-pass black/freeze/silence/loudness scan, cached in the library index."""
    idx = index()
    k = fkey(path)
    e = idx['files'].get(k)
    if e and e.get('probe') and e.get('scan'):
        print(f'[lib] {path.name}: cached analysis')
        return e
    e = {**idx['files'].pop('known:' + path.name, {}), **(e or {})}
    e.update({'file': path.name, 'url': url or e.get('url'), **(meta or {})})
    e['probe'] = probe(path)
    p = e['probe']
    if p['field_order'] not in (None, 'progressive', 'unknown'):
        e['warn_interlaced'] = True
    print(f"[lib] {path.name}: {p['w']}x{p['h']} {p['fps']} fps {p['dur'] / 60:.1f} min, scanning...")
    e['scan'] = detect(path)
    idx['files'][k] = e
    save(LIB_INDEX, idx)
    s = e['scan']
    print(f"[lib] {path.name}: {len(s['black'])} black, {len(s['freeze'])} frozen, {len(s['silence'])} silent spans, {s['lufs']} LUFS")
    return e


def download(url, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    host = urllib.parse.urlparse(url).netloc
    direct = url.lower().split('?')[0].endswith(VIDEO_EXT) or 'archive.org/download/' in url
    if direct:
        cmd = ['curl', '-fL', '--retry', '4', '--retry-delay', '5', '-C', '-', '-sS', '-o', str(dest), url]
    elif shutil.which('yt-dlp'):
        cmd = ['yt-dlp', '-q', '--no-playlist', '-f', 'bv*[height<=1080]+ba/b', '--merge-output-format', 'mp4', '-o', str(dest), url]
    else:
        die(f'{url}: not a direct file and yt-dlp is not installed (pip install yt-dlp)')
    print(f'[get] {host} -> {dest.name}')
    if subprocess.run(cmd).returncode:
        die(f'download failed: {url} (is {host} allowed by the network policy?)')


def main(a):
    if not a:
        die(__doc__)
    cmd = a[0]
    if cmd == 'search':
        q = a[1]
        plat = a[a.index('--platform') + 1] if '--platform' in a else ''
        rows = a[a.index('--rows') + 1] if '--rows' in a else '25'
        query = f'title:({q}) AND (title:longplay OR identifier:*Longplay* OR subject:longplay)' + (f' AND (identifier:*{plat}* OR title:{plat})' if plat else '')
        u = 'https://archive.org/advancedsearch.php?' + urllib.parse.urlencode(
            {'q': query, 'fl[]': ['identifier', 'title', 'creator', 'date'], 'rows': rows, 'output': 'json'}, doseq=True)
        for d in get_json(u)['response']['docs']:
            print(f"{d['identifier']}\t{d.get('title', '')}\t{d.get('creator', '')}\t{str(d.get('date', ''))[:10]}")
    elif cmd == 'files':
        ident = a[1]
        m = get_json(f'https://archive.org/metadata/{ident}')
        fs = [f for f in m.get('files', []) if f['name'].lower().endswith(VIDEO_EXT)]
        fs.sort(key=lambda f: (f.get('source') != 'original', 'deinterlaced' not in f['name'].lower(), -int(f.get('size', 0))))
        md = m.get('metadata', {})
        print(f"# {md.get('title')} | creator: {md.get('creator')} | licence: {md.get('licenseurl', 'not stated')}")
        for f in fs:
            print(f"https://archive.org/download/{ident}/{urllib.parse.quote(f['name'])}\t{int(f.get('size', 0)) / 1e6:.0f} MB\t{f.get('format', '')}\t{f.get('source', '')}")
    elif cmd == 'fetch':
        slug = a[1]
        spec = load(paths(slug)['clips'])
        keys = a[2:] or list(spec['sources'])
        for k in keys:
            s = spec['sources'][k]
            dest = LIB_MEDIA / s['file']
            if not dest.exists():
                if not s.get('download'):
                    die(f'source {k}: no download URL in clips.json')
                download(s['download'], dest)
            analyse(dest, s.get('download'), {'title': s.get('title'), 'longplayer': s.get('longplayer'), 'page': s.get('page'), 'platform': s.get('platform')})
    elif cmd == 'add':
        p = (ROOT / a[1]) if not a[1].startswith('/') else __import__('pathlib').Path(a[1])
        dest = LIB_MEDIA / p.name
        if not dest.exists():
            LIB_MEDIA.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dest)
        analyse(dest, a[a.index('--url') + 1] if '--url' in a else None)
    elif cmd == 'lib':
        q = (a[1] if len(a) > 1 else '').lower()
        for k, e in index()['files'].items():
            if q in json.dumps(e).lower():
                p = e.get('probe', {})
                here = 'local' if (LIB_MEDIA / e['file']).exists() else 'not downloaded'
                tech = f"{p['w']}x{p['h']}@{p['fps']}\t{p['dur'] / 60:.0f} min" if p else 'not probed\t'
                print(f"{e['file']}\t{tech}\t{e.get('platform', '')}\t{e.get('longplayer', '')}\t{here}\t{e.get('url') or ''}")
    else:
        die(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
