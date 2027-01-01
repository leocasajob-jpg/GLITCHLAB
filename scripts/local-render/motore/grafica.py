"""Image library of GLITCHLAB Local Render. Only numpy, OpenImageIO and Blender itself: everything is already inside portable Blender.
Pictures are float32 arrays height x width x 3, display values 0..1 unless a function says "linear"."""
import json, os
import numpy as np
import OpenImageIO as oiio

LUM = np.array([.2126, .7152, .0722], np.float32)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- files
def read_exr(path):
    """Multilayer EXR of Blender -> {'Combined': h w 3, 'Mist': h w, ...}. Raises if the file is damaged."""
    i = oiio.ImageInput.open(path)
    if not i: raise IOError('unreadable ' + path)
    channels, k = {}, 0
    while i.seek_subimage(k, 0):
        s = i.spec(); a = i.read_image(k, 0, 0, s.nchannels, 'float')
        if a is None: raise IOError('damaged ' + path)
        a = np.asarray(a, np.float32).reshape(s.height, s.width, -1)
        for j, n in enumerate(s.channelnames): channels[n if '.' in n else s.getattribute('name', '') + '.' + n] = a[..., j]
        k += 1
    i.close(); out = {}
    for n in channels:
        layer, c = n.split('.')[-2:]
        if c == 'R': out[layer] = np.stack([next(v for q, v in channels.items() if q.endswith(f'{layer}.{x}')) for x in 'RGB'], -1)
        elif c not in 'GBA': out[layer] = channels[n]
    if not np.isfinite(out['Combined']).all(): raise IOError('invalid numbers in ' + path)
    return out


def read_png(path):
    b = oiio.ImageBuf(path)
    if b.has_error: raise IOError('unreadable ' + path)
    x = b.get_pixels(oiio.FLOAT)
    return x if x.ndim == 3 else x[..., None]


def write_png(x, path, seed=None, level=4):
    """8 bits, written beside and then renamed: a half-written file never has the final name. `seed` = dithering."""
    n = np.random.default_rng(seed).random(x.shape[:2] + (1,), np.float32) if seed is not None else .5
    a = np.ascontiguousarray(np.floor(x * 255 + n).clip(0, 255).astype(np.uint8)); spec = oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], 'uint8'); spec.attribute('png:compressionLevel', level); tmp = path + '.tmp.png'
    o = oiio.ImageOutput.create(tmp)
    if not o or not o.open(tmp, spec) or not o.write_image(a): raise IOError('cannot write ' + tmp)
    o.close(); os.replace(tmp, path)


def view_transform(x, tmp, view='AgX', look='AgX - Medium High Contrast', exposure=0.0):
    """Linear -> display with Blender's own colour management (16 bits on the way)."""
    import bpy
    h, w = x.shape[:2]; sc = bpy.context.scene; v = sc.view_settings; v.view_transform = view; v.look = look; v.exposure = exposure; v.gamma = 1; sc.display_settings.display_device = 'sRGB'
    i = sc.render.image_settings; i.media_type = 'IMAGE'; i.file_format = 'PNG'; i.color_mode = 'RGB'; i.color_depth = '16'; i.compression = 0
    im = bpy.data.images.new('x', w, h, float_buffer=True); im.pixels.foreach_set(np.concatenate([x, np.ones((h, w, 1), np.float32)], -1)[::-1].astype(np.float32).ravel()); im.save_render(tmp, scene=sc); bpy.data.images.remove(im)
    y = read_png(tmp); os.remove(tmp); return y


# ---------- filters
def gauss(x, sigma):
    """Gaussian blur; outside the picture there is nothing (values fade to 0 at the border, like a transparent canvas)."""
    x = np.asarray(x, np.float32); r = int(np.ceil(sigma * 4)); t = np.arange(-r, r + 1); k = np.exp(-t * t / (2 * sigma * sigma)); k = (k / k.sum()).astype(np.float32)
    for ax in (0, 1):
        n = x.shape[ax]; m = n + 2 * r; m += m % 2; K = np.fft.rfft(k, m).astype(np.complex64); shape = [1] * x.ndim; shape[ax] = -1
        y = np.fft.irfft(np.fft.rfft(x, m, axis=ax) * K.reshape(shape), m, axis=ax); x = np.take(y, np.arange(r, r + n), axis=ax).astype(np.float32)
    return x


def gauss_edge(x, sigma):
    """Same, but the border keeps its level."""
    w = gauss(np.ones(x.shape[:2], np.float32), sigma); return gauss(x, sigma) / (w[..., None] if x.ndim == 3 else w)


def median3(m):
    p = np.pad(m, 1, mode='symmetric'); return np.partition(np.stack([p[i:i + m.shape[0], j:j + m.shape[1]] for i in range(3) for j in range(3)]), 4, axis=0)[4]


def closing(m, size):
    """Closes gaps smaller than `size` pixels (odd)."""
    def run(a, f):
        r = size // 2
        for ax in (0, 1):
            p = np.pad(a, [(r, r) if q == ax else (0, 0) for q in (0, 1)], mode='symmetric'); n = a.shape[ax]; a = f.reduce([np.take(p, np.arange(i, i + n), axis=ax) for i in range(size)])
        return a
    return run(run(m, np.maximum), np.minimum)


# ---------- finish
def bloom(x, sigma, brightness=.62, contrast=3.2, amount=.3):
    """Glow taken from the picture itself, added as "screen"."""
    k = gauss(np.clip((x * brightness - .5) * contrast + .5, 0, 1), sigma) * amount; return x + k * (1 - x)


def vignette(x, rgb=(7, 7, 10), rx=.78, ry=.82, cx=.5, cy=.47, start=.55, strength=.42):
    h, w = x.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); t = np.hypot((xx + .5 - cx * w) / (rx * w), (yy + .5 - cy * h) / (ry * h)); a = (strength * np.clip((t - start) / (1 - start), 0, 1))[..., None]
    return x * (1 - a) + np.array(rgb, np.float32) / 255 * a


def turbulence(h, w, seed, freq=.72, octaves=2):
    """Fractal noise of the SVG standard (the grain used in Remotion): mean of red, green and blue in linear light, three channels."""
    a, m, q, r = 16807, 2147483647, 127773, 2836; s = seed if seed > 0 else -(seed % (m - 1)) + 1; s = min(s, m - 1); B = 256
    def rnd():
        nonlocal s
        s = a * (s % q) - r * (s // q); s = s + m if s <= 0 else s; return s
    G = np.zeros((4, B, 2), np.float32); L = np.arange(B)
    for k in range(4):
        for i in range(B):
            v = np.array([((rnd() % (B + B)) - B) / B for _ in (0, 1)]); G[k, i] = v / max(np.hypot(*v), 1e-9)
    for i in range(B - 1, 0, -1):
        j = rnd() % B; L[i], L[j] = L[j], L[i]
    L = np.concatenate([L, L]); out = np.zeros((h, w, 3), np.float32); g = np.concatenate([G, G], 1)
    for o in range(octaves):
        f = freq * 2 ** o; tx, ty = (np.arange(w) + 1) * f + 4096, (np.arange(h) + 1) * f + 4096; ix, iy = tx.astype(int), ty.astype(int); rx, ry = (tx - ix).astype(np.float32), (ty - iy).astype(np.float32)[:, None]; bx0, bx1, by0, by1 = ix & 255, (ix + 1) & 255, (iy & 255)[:, None], ((iy + 1) & 255)[:, None]
        sx, sy = rx * rx * (3 - 2 * rx), ry * ry * (3 - 2 * ry); I, J = L[bx0], L[bx1]; b = [L[I + by0], L[J + by0], L[I + by1], L[J + by1]]
        for k in range(3):
            d = lambda n, x, y: x * g[k, n, 0] + y * g[k, n, 1]
            u = d(b[0], rx, ry); v = d(b[1], rx - 1, ry); p = d(b[2], rx, ry - 1); z = d(b[3], rx - 1, ry - 1); top = u + sx * (v - u); bot = p + sx * (z - p); out[..., k] += (top + sy * (bot - top)) / 2 ** o
    return np.clip((out + 1) / 2, 0, 1)


def grain(x, seed, amount=.075):
    """Film grain, mixed as "overlay"."""
    n = np.clip(turbulence(x.shape[0], x.shape[1], seed).sum(-1) * .6 - .4, 0, 1); n = np.where(n <= .0031308, n * 12.92, 1.055 * np.maximum(n, 1e-6) ** (1 / 2.4) - .055)[..., None].astype(np.float32)
    return x + (np.where(x <= .5, 2 * x * n, 1 - 2 * (1 - x) * (1 - n)) - x) * amount


# ---------- camera and lines
def basis(cam):
    """Same pinhole camera as Blender, 36 mm sensor, no roll."""
    p, t = np.array(cam['pos'], float), np.array(cam['target'], float); f = t - p; f /= np.linalg.norm(f); r = np.cross(f, (0, 0, 1)); r /= np.linalg.norm(r); return p, f, r, np.cross(r, f), cam['lens'] / 36


def project(cam, q, w, h):
    p, f, r, u, k = basis(cam); d = np.array(q, float) - p; z = d @ f; return w / 2 + d @ r / z * k * w, h / 2 - d @ u / z * k * w


def line(layer, points, alpha, width, close=False):
    """Antialiased polyline drawn over `layer` (coverage 0..1, changed in place). Points in pixels."""
    if close: points = list(points) + [points[0]]
    h, w = layer.shape; cover = None; box = None; m = width / 2 + 1.5; xs, ys = [p[0] for p in points], [p[1] for p in points]
    x0, x1, y0, y1 = max(0, int(min(xs) - m)), min(w, int(max(xs) + m) + 1), max(0, int(min(ys) - m)), min(h, int(max(ys) + m) + 1)
    if x0 >= x1 or y0 >= y1: return
    cover = np.zeros((y1 - y0, x1 - x0), np.float32)
    for (ax, ay), (bx, by) in zip(points[:-1], points[1:]):
        u0, u1, v0, v1 = max(x0, int(min(ax, bx) - m)), min(x1, int(max(ax, bx) + m) + 1), max(y0, int(min(ay, by) - m)), min(y1, int(max(ay, by) + m) + 1)
        if u0 >= u1 or v0 >= v1: continue
        yy, xx = np.mgrid[v0:v1, u0:u1].astype(np.float32); xx += .5; yy += .5; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy + 1e-9; t = np.clip(((xx - ax) * dx + (yy - ay) * dy) / L2, 0, 1); c = np.clip(width / 2 + .5 - np.hypot(xx - ax - t * dx, yy - ay - t * dy), 0, min(1, width)); s = cover[v0 - y0:v1 - y0, u0 - x0:u1 - x0]; np.maximum(s, c, out=s)
    a = layer[y0:y1, x0:x1]; a += (1 - a) * cover * alpha


# ---------- prepared transparent layers (titles, logo, tags, subtitles)
class Overlays:
    """Folder with indice.json {"frame": [file, x, y]} written by make_overlays.py."""
    def __init__(self, folder):
        self.dir = folder; self.index = json.load(open(os.path.join(folder, 'indice.json'), encoding='utf-8')); self.cache = (None, None)

    def has(self, f): return str(f) in self.index

    def over(self, x, f):
        e = self.index.get(str(f))
        if not e: return x
        for name, px, py in e:
            if self.cache[0] != name: self.cache = (name, read_png(os.path.join(self.dir, name)))
            o = self.cache[1]; h, w = o.shape[:2]; a = o[..., 3:4]; x = x.copy(); s = x[py:py + h, px:px + w]
            x[py:py + h, px:px + w] = s * (1 - a) + o[..., :3]  # OpenImageIO gives colour already multiplied by alpha
        return x
