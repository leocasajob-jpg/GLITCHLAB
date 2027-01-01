"""Is the portable Blender complete and untouched? First time: every file is compared (size and CRC-32) with the index of the official ZIP, read from
download.blender.org without downloading the whole ZIP again; then the SHA-256 of every file is stored and used offline from then on.
Exit 0 = good, 5 = damaged, 6 = could not reach the official site."""
import argparse, concurrent.futures as cf, io, json, os, sys, traceback, urllib.request, zipfile, zlib
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import comune
p = argparse.ArgumentParser(); p.add_argument('--dir', required=True); p.add_argument('--list', required=True); p.add_argument('--url', required=True); a = comune.args(p)


class Remote(io.RawIOBase):
    """Just enough of a file for zipfile to read the index at the end of a remote ZIP."""
    def __init__(self, url):
        self.url, self.pos, self.start, self.data = url, 0, 0, b''; r = urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=40); self.size = int(r.headers['Content-Length'])
        if not r.url.startswith(('https://', 'http://127.0.0.1')): raise OSError('not https')
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.pos
    def seek(self, o, w=0): self.pos = o + (0, self.pos, self.size)[w]; return self.pos
    def read(self, n=-1):
        n = self.size - self.pos if n < 0 else min(n, self.size - self.pos)
        if not (self.start <= self.pos and self.pos + n <= self.start + len(self.data)):
            b = max(0, min(self.pos, self.size - (4 << 20))); e = max(self.pos + n, min(self.size, b + (4 << 20))) - 1; r = urllib.request.urlopen(urllib.request.Request(self.url, headers={'Range': f'bytes={b}-{e}'}), timeout=120)
            if r.status != 206: raise OSError('no partial download')
            self.start, self.data = b, r.read()
        o = self.pos - self.start; self.pos += n; return self.data[o:o + n]


def crc(path):
    c = 0
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 22), b''): c = zlib.crc32(b, c)
    return c


def main():
    pool = cf.ThreadPoolExecutor(min(16, os.cpu_count() or 4)); full = lambda n: os.path.join(a.dir, *n.split('/'))
    if os.path.exists(a.list):
        L = json.load(open(a.list, encoding='utf-8')); bad = [n for n, ok in zip(L, pool.map(lambda n: os.path.exists(full(n)) and comune.digest(full(n)) == L[n], L)) if not ok]; print(f'  Blender: {len(L)} file controllati con SHA-256, {len(bad)} diversi.'); return 5 if bad else 0
    try:
        z = zipfile.ZipFile(Remote(a.url)); I = {i.filename.split('/', 1)[1]: (i.file_size, i.CRC) for i in z.infolist() if not i.is_dir() and '/' in i.filename}
    except Exception as e: print(f'  Indice ufficiale non raggiungibile: {type(e).__name__}: {e}'); return 6
    bad = [n for n, ok in zip(I, pool.map(lambda n: os.path.exists(full(n)) and os.path.getsize(full(n)) == I[n][0] and crc(full(n)) == I[n][1], I)) if not ok]; print(f'  Blender: {len(I)} file confrontati con l\'indice ufficiale, {len(bad)} diversi. {bad[:3] if bad else ""}')
    if bad or not I: return 5
    json.dump(dict(zip(I, pool.map(lambda n: comune.digest(full(n)), I))), open(a.list + '.tmp', 'w', encoding='utf-8')); os.replace(a.list + '.tmp', a.list); return 0


try: code = main()
except BaseException: traceback.print_exc(); code = 4
sys.stdout.flush(); os._exit(code)
