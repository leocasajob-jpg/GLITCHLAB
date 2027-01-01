"""Anteprime di ciò che non è un oggetto 3D: suoni (python anteprime.py suoni RADICE id...), colori, effetti, tavole, caratteri, grafica (python anteprime.py immagini RADICE id...).
I suoni vogliono scipy e ffmpeg; le immagini il Python di Blender."""
import json, os, subprocess, sys, tempfile, time

QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI)
import numpy as np
import comune as C, schede
from usa import Libreria, estensione

W, H = 1024, 768
FONDO, SEGNO, CIANO = (7, 7, 10), (255, 42, 90), (0, 224, 255)


def _fine(r, k, im, **m): im.convert('RGB').save(os.path.join(r, 'anteprime', k + '.jpg'), quality=84); C.scrivi(os.path.join(r, 'cache', 'misure', k + '.json'), dict(m, anteprima=f'anteprime/{k}.jpg')); print('ANTEPRIMA', k, flush=True)


def suono(LIB, k):
    """Forma d'onda sopra, spettro sotto, e 5 secondi da ascoltare."""
    from PIL import Image, ImageDraw
    from scipy.signal import spectrogram
    m = LIB.modulo(k); X = estensione(LIB); x, SR = X.suono(LIB, m) if hasattr(X, 'suono') else (m.genera(5), getattr(m, 'SR', 48000)); N = SR * 5
    assert np.isfinite(x).all() and len(x.T) == N; y = np.atleast_2d(x); y = y / np.abs(y).max() * .7; im = Image.new('RGB', (W, H), FONDO); d = ImageDraw.Draw(im); q = y.mean(0)[:N // W * W].reshape(W, -1)
    for i, (a, b) in enumerate(zip(q.min(1), q.max(1))): d.line([(i, 190 - b * 190), (i, 190 - a * 190 + 1)], fill=CIANO)
    f, _, z = spectrogram(y.mean(0), SR, nperseg=2048, noverlap=1536); z = 10 * np.log10(z + 1e-14); z = np.clip((z - z.max() + 75) / 75, 0, 1); g = np.geomspace(40, 16000, 360); z = np.stack([np.interp(g, f, z[:, i]) for i in range(z.shape[1])], 1)[::-1]; col = np.stack([np.interp(z, (0, .35, .7, 1), c) for c in ((7, 60, 255, 255), (7, 20, 90, 235), (10, 90, 90, 200))], -1); im.paste(Image.fromarray(col.astype(np.uint8)).resize((W, 360), Image.BICUBIC), (0, 400))
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, 'a.f32'); np.repeat(y, 3 - len(y), 0).T.astype(np.float32).tofile(p) if len(y) == 1 else y.T.astype(np.float32).tofile(p)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', p, '-c:a', 'libvorbis', '-q:a', '3', '-map_metadata', '-1', os.path.join(LIB.r, 'anteprime', k + '.ogg')], check=True)
    _fine(LIB.r, k, im)


def _img(x): from PIL import Image; return Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))


def _meta(LIB, a, b, testi=('prima', 'dopo')):
    from PIL import Image, ImageDraw, ImageFont
    w, h = a.size; im = a.copy(); im.paste(b.crop((w // 2, 0, w, h)), (w // 2, 0)); d = ImageDraw.Draw(im); d.line([(w // 2, 0), (w // 2, h)], fill=(242, 242, 240), width=2); X = estensione(LIB); f = ImageFont.truetype(X.carattere(LIB), 24) if hasattr(X, 'carattere') else ImageFont.load_default(24)
    for x, t, an in ((w // 2 - 16, testi[0], 'rs'), (w // 2 + 16, testi[1], 'ls')): d.text((x, h - 24), t, font=f, fill=(242, 242, 240), anchor=an, stroke_width=2, stroke_fill=(0, 0, 0))
    return im


def passate(LIB, luce, cam=None, senza=None, spostamento=None):
    """Passata EXR del set di prova con una luce della libreria (None = sole semplice), tenuta in cache. `senza` = collezione da nascondere."""
    import bpy, misura, regia
    p = os.path.join(LIB.r, 'cache', f"prova_{(luce or 'sole').split('@')[0]}{'_B' if senza else ''}{'' if spostamento is None else '_s'}.exr"); n = os.path.splitext(p)[0]
    if not os.path.isfile(p):
        X = estensione(LIB); s = misura.scena(sole=not luce)
        if X: X.set_colore(LIB, s, luce, **({} if spostamento is None else dict(spostamento=spostamento)))
        else: misura.banco(s)
        luce and regia.applica_luce(LIB, LIB.dati(luce), s); w = s.world.mist_settings; w.start, w.depth, w.falloff = 0, 200, 'LINEAR'; s.view_layers[0].use_pass_mist = True
        o = misura.camera(s, (0, 0, 0), (0, 1, 0)); o.data.sensor_width = 36; o.data.dof.use_dof = spostamento is None; regia.punta(o, cam); i = s.render.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'
        if senza: bpy.data.collections[senza].hide_render = True
        s.render.filepath = n; bpy.ops.render.render(write_still=True)
    return LIB.grafica.read_exr(p)


def immagine(LIB, k, x):
    import bpy, colore, regia
    from PIL import Image, ImageDraw, ImageFont
    G = LIB.grafica; pr = x['prova']; tmp = os.path.join(LIB.r, 'cache', f'tmp{os.getpid()}.png')
    if 'tavola' in pr:
        d = LIB.generati(k); im = Image.new('RGB', (W, H), FONDO); T = []
        for i, f in enumerate(pr['tavola']):
            a = G.read_png(os.path.join(d, f))[..., :3]; a = np.repeat(a, 3, -1) if a.shape[-1] == 1 else a; a = np.clip(a / (1 + a) if f.endswith('.exr') else a, 0, 1) ** (1 / 2.2 if f.endswith('.exr') else 1); im.paste(_img(a).resize((256, 384), Image.LANCZOS) if f.endswith(('sky.exr', 'rooms.png')) is False else _img(a).resize((256, 384)), (i % 4 * 256, i // 4 * 384))
        n = sum(1 for f in os.listdir(d)); px = 0
        for f in os.listdir(d): import OpenImageIO as O; b = O.ImageBuf(os.path.join(d, f)).spec(); px += b.width * b.height * (16 if f.endswith('.exr') else 4); T.append(dict(nome=f, lato=[b.width, b.height], mb=round(b.width * b.height * (16 if f.endswith('.exr') else 4) / 1e6, 1)))
        return _fine(LIB.r, k, im, texture=sorted(T, key=lambda t: -t['mb']), memoria_texture_mb=round(px / 1e6, 1))
    if 'carattere' in pr:
        im = Image.new('RGB', (W, H), FONDO); d = ImageDraw.Draw(im); f = lambda n: ImageFont.truetype(LIB.file(k, x['ingresso']['file']), n); d.text((60, 90), 'GLITCHLAB', font=f(150), fill=(242, 242, 240)); d.text((64, 320), '0123456789', font=f(110), fill=SEGNO); [d.text((64, 500 + 62 * i), t, font=f(44), fill=(163, 163, 171)) for i, t in enumerate(('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz àèéìòù', '0123456789 & / . ,'))]; return _fine(LIB.r, k, im)
    import misura
    X = estensione(LIB); q = X and X.immagine(sys.modules[__name__], LIB, k, x, tmp)
    if q: return _fine(LIB.r, k, _meta(LIB, _img(q[0]), _img(q[1]), q[2]))
    luce = pr.get('colore') or (X.luce_per(x) if X else None); luce = luce if isinstance(luce, str) else None; cam = regia.camera(X.camera_base(LIB), 75) if X else regia.camera(misura.CAMERA_BANCO, 60); P = passate(LIB, luce, cam); esp = X.esposizione(luce) if X else 0
    if 'colore' in pr: a = G.view_transform(P['Combined'], tmp, 'Standard', 'None', esp)[..., :3]; b = colore.sviluppa(LIB, LIB.dati(k), P, 75, tmp, cam)
    else:
        y = P['Combined']
        for o in LIB.dati(k)['passi']: y = colore.LINEARI[o['passo']](G, y, o, passate=P, camera=cam)
        a, b = (G.view_transform(np.float32(q), tmp, exposure=esp)[..., :3] for q in (P['Combined'], y))
    _fine(LIB.r, k, _meta(LIB, _img(a), _img(b)))


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]; schede.tutte(a[1]); LIB = Libreria(a[1], silenzioso=True)
    for k in a[2:]: suono(LIB, k) if a[0] == 'suoni' else immagine(LIB, k, LIB.scheda(k))
