"""Doppioni: identici (stessa impronta), stessa fonte, simili a vista. I simili si segnalano soltanto: decide una persona."""
import os
import comune as C


def occhio(p):
    """Impronta visiva: la parete del campione (materiali) e tutta l'immagine, in grigio normalizzato, più il colore medio."""
    import numpy as np
    from PIL import Image
    with Image.open(p) as i:
        i = i.convert('RGB').resize((1024, 768)); m = i.crop((130, 130, 600, 560)).resize((1, 1), Image.BOX).getpixel((0, 0)); out = []
        for z in (i.crop((130, 130, 600, 560)), i): a = np.asarray(z.convert('L').resize((64, 64), Image.BOX), np.float32); a = a - a.mean(); out.append(a / (np.linalg.norm(a) + 1e-6))
        return out, m


def _vista(a, b, tipo):
    """Stessa inquadratura e stessa luce per tutti: due asset uguali danno immagini quasi sovrapponibili."""
    k = 0 if tipo == 'materiale' else 1; return float((a[0][k] * b[0][k]).sum()) > (.80 if k == 0 else .97) and max(abs(x - y) for x, y in zip(a[1], b[1])) <= 12


def simili(a, b, va=None, vb=None):
    """Motivi per cui due schede sembrano la stessa cosa."""
    if a['tipo'] != b['tipo'] or a['categoria'] != b['categoria']: return None
    ma, mb = a['misure'], b['misure']; vista = va and vb and _vista(va, vb, a['tipo'])
    if ma.get('dimensioni_m') and mb.get('dimensioni_m'):
        d = all(abs(x - y) <= .03 * max(x, y, .1) for x, y in zip(sorted(ma['dimensioni_m']), sorted(mb['dimensioni_m']))); t = abs(ma['triangoli'] - mb['triangoli']) <= .05 * max(ma['triangoli'], mb['triangoli'], 1)
        if d and t: return 'stesse misure e stessi triangoli'
        return 'stesse misure e aspetto quasi uguale' if d and vista else None
    return 'aspetto quasi uguale' if vista and a['tipo'] in ('materiale', 'cielo') else None


def confronta(S, x, r=None, anteprima=None):
    """Blocchi e avvisi per una scheda nuova contro la libreria."""
    k0 = f"{x['id']}@{x['versione']}"; blocchi, avvisi = [], []; H = {f['sha256'] for f in x['file'] if f['byte'] > 2000}
    o = occhio(anteprima) if anteprima and os.path.isfile(anteprima) else None
    for k, s in S.items():
        if k == k0: blocchi.append(f'{k} esiste già: serve una nuova versione'); continue
        if x.get('impronta') and x['impronta'] == s['impronta']: blocchi.append(f'identico a {k}'); continue
        if x.get('codice_fonte') and x['codice_fonte'] == s.get('codice_fonte'): blocchi.append(f'stessa fonte di {k}'); continue
        c = H & {f['sha256'] for f in s['file'] if f['byte'] > 2000}
        if c and x.get('sostituisce') != k: avvisi.append(f'{len(c)} file in comune con {k}')
        m = simili(x, s, o, occhio(os.path.join(r, s['anteprima'])) if o and r and s.get('anteprima') else None) if x.get('misure') is not None else None
        if m and x.get('sostituisce') != k: avvisi.append(f'simile a {k}: {m}')
    return blocchi, avvisi


def dentro_libreria(r):
    """Coppie sospette già presenti (le versioni dello stesso asset non contano)."""
    S = C.schede(r); K = sorted(S); O = {k: occhio(os.path.join(r, S[k]['anteprima'])) for k in K if S[k].get('anteprima')}; out = []
    for i, a in enumerate(K):
        for b in K[i + 1:]:
            if S[a]['id'] == S[b]['id']: continue
            if S[a]['impronta'] == S[b]['impronta']: out.append((a, b, 'identici'))
            elif S[a].get('codice_fonte') and S[a]['codice_fonte'] == S[b].get('codice_fonte'): out.append((a, b, 'stessa fonte'))
            else: m = simili(S[a], S[b], O.get(a), O.get(b)); m and out.append((a, b, m))
    return out
