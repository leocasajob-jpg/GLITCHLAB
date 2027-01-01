"""Shared by all the steps: production file, folders, which passes each frame needs, event log."""
import hashlib, json, os, re, sys, time

PRESETS = {'preview': 16, 'standard': 32, 'cinematic': 64}


def args(p):
    return p.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])


class Production:
    def __init__(self, folder, preset=None):
        self.dir = os.path.abspath(folder); self.d = d = json.load(open(os.path.join(folder, 'produzione.json'), encoding='utf-8')); self.name = d['nome']
        if d.get('formato') != 1 or not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}', self.name): raise ValueError('produzione.json non valido')
        self.preset = preset or d.get('preset', 'standard'); self.samples = PRESETS[self.preset]; self.frames = d['fotogrammi']; self.fps = d['fps']; self.size = (d['larghezza'], d['altezza'])

    def path(self, *p): return os.path.join(self.dir, *p)

    def jobs(self):
        """(pass, frame) in the order that keeps the scene in memory: one pass at a time."""
        return [(k['nome'], f) for k in self.d['passaggi'] for f in range(k['da'], k['a'] + 1)]

    def needs(self, f): return [k['nome'] for k in self.d['passaggi'] if k['da'] <= f <= k['a']]

    def sign(self, files, extra=''):
        h = hashlib.sha256(extra.encode())
        for p in files: h.update(digest(p).encode())
        return h.hexdigest()[:10]

    def signatures(self):
        """Work done with another scene, preset or composition is never mixed with the new one."""
        keys = {k: self.d[k] for k in ('passaggi', 'camere', 'larghezza', 'altezza')}; here = os.path.dirname(os.path.abspath(__file__)); files = []
        r = self.sign([self.path(self.d['scena'])], json.dumps([keys, self.samples], sort_keys=True))
        for base, _, names in os.walk(self.dir): files += [os.path.join(base, n) for n in names if '__pycache__' not in base and n not in ('impronte.json', self.d['scena'], 'produzione.json') and not n.endswith(('.wav', '.srt', '.npz'))]
        return r, self.sign(sorted(files) + [os.path.join(here, n) for n in ('grafica.py', 'componi.py')], r)


def digest(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 22), b''): h.update(b)
    return h.hexdigest()


def alive(beat, limit=60):
    """The director touches this file every second. If it stops (window closed, task ended) its helpers stop too, so two runs never mix."""
    if beat and time.time() - os.path.getmtime(beat) > limit: raise RuntimeError('il programma principale non risponde più: mi fermo')


class Log:
    def __init__(self, path): self.f = open(path, 'a', encoding='utf-8')

    def __call__(self, event, **k): self.f.write(json.dumps(dict(event=event, at=round(time.time(), 2), **k), ensure_ascii=False) + '\n'); self.f.flush()


def events(path):
    out = []
    if os.path.exists(path):
        for l in open(path, encoding='utf-8'):
            try: out.append(json.loads(l))
            except ValueError: pass  # last line cut by an interruption
    return out


def image_ok(path, least=2000): return os.path.exists(path) and os.path.getsize(path) > least
