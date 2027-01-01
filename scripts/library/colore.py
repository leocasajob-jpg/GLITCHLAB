"""Sviluppo del colore da dati salvati: luce nell'obiettivo e foschia (lineare), pellicola AgX, correzione, grana.
    sviluppa(LIB, LIB.dati('nome-colore@1'), passate, fotogramma, tmp, camera=None) -> immagine 0..1"""
import numpy as np


def _largo(G, x, sigma):
    """Sfocatura ampia a un quarto di grandezza: stesso aspetto, una frazione del tempo."""
    h, w = x.shape[:2]; k = 4; s = x[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, 3).mean((1, 3)); s = G.gauss_edge(s, sigma / k)
    y, q = (np.arange(h) + .5) / k - .5, (np.arange(w) + .5) / k - .5; a, b = np.clip(np.floor(y).astype(int), 0, h // k - 2), np.clip(np.floor(q).astype(int), 0, w // k - 2); u, v = np.clip(y - a, 0, 1)[:, None, None].astype(np.float32), np.clip(q - b, 0, 1)[None, :, None].astype(np.float32)
    su = s[a][:, b] * (1 - v) + s[a][:, b + 1] * v; giu = s[a + 1][:, b] * (1 - v) + s[a + 1][:, b + 1] * v; return su * (1 - u) + giu * u


def bagliore(G, x, o, **_):
    p = x.shape[1] / 1920; caldo = np.clip(x, 0, o['limite']); v, m, l = (np.array(o[k]['peso'], np.float32) for k in ('vicino', 'medio', 'lontano'))
    return x * o['conserva'] + G.gauss_edge(caldo, o['vicino']['raggio'] * p) * v + _largo(G, caldo, o['medio']['raggio'] * p) * m + _largo(G, caldo, o['lontano']['raggio'] * p) * l


def _raggi(G, cam, h, w):
    p, f, r, u, k = G.basis(cam); y, x = np.mgrid[0:h, 0:w]; x = (x + .5 - w / 2) / w / k; y = -(y + .5 - h / 2) / w / k; d = f + x[..., None] * r + y[..., None] * u; return p, d / np.linalg.norm(d, axis=-1, keepdims=True)


def foschia(G, x, o, passate, camera, **_):
    """Foschia dalla profondità: serve la passata Mist e la camera del fotogramma."""
    h, w = x.shape[:2]; P, d = _raggi(G, camera, h, w); z = G.median3(passate['Mist'])
    if 'suolo_m' in o: z = np.minimum(z, np.where(d[..., 2] < -.01, (o['suolo_m'] - P[2]) / np.minimum(d[..., 2], -.01), 1e9) / o['profondita_m'])
    su = np.clip(d[..., 2], 0, 1); s = np.array(o['sole']) / np.linalg.norm(o['sole']); g = np.clip(d @ s, 0, 1) ** 3; k = 1 - np.exp(-o['densita'] * np.maximum(z * o['profondita_m'] - o['inizio_m'], 0) * np.exp(-su * 3.2)); k = np.where(z > .985, np.exp(-su * 6.5) * o['cielo'], k)
    c = np.array(o['colore']) + g[..., None] * np.array(o['colore_sole']); return x * (1 - k[..., None]) + c * k[..., None]


# ---------- dopo la pellicola: ogni passo riceve l'immagine, quella d'ingresso e la sua luminosità
def _saturazione(G, c, o, c0, l): return l + (c - l) * o['valore']


def _contrasto(G, c, o, c0, l): return c + o['forza'] * (G.smooth(*o['tra'], c) - c)


def _ombre_luci(G, c, o, c0, l):
    for k, (a, b) in (('ombre', o.get('soglia_ombre', (0, 1))), ('luci', o.get('soglia_luci', (0, 1)))):
        if k in o: p = G.smooth(a, b, l); c = c + (1 - p if k == 'ombre' else p) * np.array(o[k])
    return c


def _tinta_protetta(G, c, o, c0, l):
    """AgX porta l'arancio verso il rosa: la tinta scelta torna quella del materiale. `da` = ingresso o passo precedente."""
    x = c0 if o['da'] == 'ingresso' else c; mx, mn = x.max(-1), x.min(-1); D = np.maximum(mx - mn, 1e-6 if o['da'] == 'ingresso' else 1e-5); sat = D / np.maximum(mx, 1e-6 if o['da'] == 'ingresso' else 1e-5); k = o['tinta_gradi'] / 60; b = o['banda']
    if o['da'] == 'ingresso':
        t = np.where(mx == x[..., 0], ((x[..., 1] - x[..., 2]) / D) % 6, np.where(mx == x[..., 1], (x[..., 2] - x[..., 0]) / D + 2, (x[..., 0] - x[..., 1]) / D + 4)) * 60; t = (t + 180) % 360 - 180
        m = G.smooth(b[0], b[1], t) * (1 - G.smooth(b[2], b[3], t)) * G.smooth(*o['da_saturazione'], sat); u = G.smooth(*o['luce'], mx); s = np.clip(sat * (1 + o['spinta'] * u) + .10 * u * G.smooth(.30, .55, sat), 0, .66 + .24 * u); V = np.clip(mx, 0, 1)
        y = np.stack([V, V * (1 - s * (1 - k)), V * (1 - s)], -1); return c * (1 - m[..., None]) + y * m[..., None]
    t = np.where(mx == x[..., 0], 60 * (x[..., 1] - x[..., 2]) / D, 180); m = G.smooth(b[0], b[1], t) * (1 - G.smooth(b[2], b[3], t)) * G.smooth(*o['da_saturazione'], sat) * G.smooth(*o['luce'], mx)
    y = np.stack([mx, mx * (1 - sat * (1 - k)), mx * (1 - sat)], -1); c = c + (y - c) * m[..., None]; return c + (c - mx[..., None]) * (o['spinta'] * m * (1 - sat))[..., None]


PASSI = dict(saturazione=_saturazione, contrasto=_contrasto, ombre_luci=_ombre_luci, tinta_protetta=_tinta_protetta); LINEARI = dict(bagliore=bagliore, foschia=foschia)


def correggi(G, c, passi):
    c = c0 = c[..., :3]; l = (c @ G.LUM)[..., None]
    for o in passi: c = PASSI[o['passo']](G, c, o, c0, l)
    return np.clip(c, 0, 1).astype(np.float32)


def sviluppa(LIB, cfg, passate, f, tmp, camera=None):
    G = LIB.grafica; x = passate['Combined']
    for a in cfg.get('prima', []):
        for o in LIB.dati(a)['passi']: x = LINEARI[o['passo']](G, x, o, passate=passate, camera=camera)
    p = cfg['pellicola']; x = correggi(G, G.view_transform(x, tmp, p['vista'], p['aspetto'], p['esposizione']), cfg['dopo']); z = cfg['finitura']
    if z.get('alone'): x = G.bloom(x, z['alone'] * x.shape[1] / 1920)
    return G.grain(G.vignette(x, **z['vignetta']), f, z['grana'])
