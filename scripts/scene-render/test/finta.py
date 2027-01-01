"""Film di prova piccolissimo, tutto inventato: nessun file di una produzione vera."""
import json, math, os, struct, sys, wave
Q = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path[:0] = [os.path.join(Q, 'motore'), Q]
import film as F
from film import comune

COMPONI = '''import numpy as np
GUADAGNO = 1.0
def compose(f, passaggi, tmp): return np.clip(passaggi('A')['Combined'] * GUADAGNO, 0, 1) ** (1 / 2.2)
'''


def wav(p, s, hz=220, v=.2, ch=1):
    n = int(s * 48000)
    with wave.open(p, 'wb') as w: w.setnchannels(ch); w.setsampwidth(2); w.setframerate(48000); w.writeframes(b''.join(struct.pack('<h', int(v * 32767 * math.sin(2 * math.pi * hz * i / 48000 + 3 * math.sin(i / 9000)))) * ch for i in range(n)))


def impronte(d): F.scrivi(os.path.join(d, 'impronte.json'), {os.path.relpath(os.path.join(b, n), d).replace(os.sep, '/'): comune.digest(os.path.join(b, n)) for b, _, N in os.walk(d) for n in N if n != 'impronte.json' and '__pycache__' not in b})


def tre_d(d, **k):
    os.makedirs(d, exist_ok=True); x = dict(tipo='3d', fps=30, campioni=4, fotogrammi=15, scena='scena.blend', composizione='colori.py', camere=[dict(oggetto='cam', da=0, a=99)], passaggi=[dict(nome='A', da=0, a=99)]); x.update(k); F.scrivi(d + '/scena.json', x); open(d + '/colori.py', 'w').write(COMPONI)
    if not os.path.exists(d + '/scena.blend'): open(d + '/scena.blend', 'w').write('finta ' + os.path.basename(d))


def film(radice, nome='prova', scene=None, **k):
    """Due scene 3D (30 e 60 fps), una sigla, uno spezzone. Senza Blender i file .blend sono segnaposto."""
    d = os.path.join(radice, 'produzioni', nome); os.makedirs(d + '/audio', exist_ok=True); tre_d(d + '/scene/010-apre'); tre_d(d + '/scene/030-gira', fps=60, fotogrammi=10, condivisi=['condivisi/comune.txt']); os.makedirs(d + '/condivisi', exist_ok=True); open(d + '/condivisi/comune.txt', 'w').write('uno')
    for i, s in (('020-sigla', True), ('040-testo', False)): os.makedirs(f'{d}/scene/{i}', exist_ok=True); F.scrivi(f'{d}/scene/{i}/scena.json', dict(tipo='filmato' if s else 'remotion', file='clip.mp4', sigla=s)); os.path.exists(f'{d}/scene/{i}/clip.mp4') or open(f'{d}/scene/{i}/clip.mp4', 'w').write('finto ' + i)
    wav(d + '/audio/voce.wav', .45); wav(d + '/audio/musica.wav', 1.6, 90, .1, 2); F.scrivi(d + '/film.json', dict(dict(formato=1, nome=nome, titolo='Prova', revisione=1, larghezza=192, altezza=108, fps=60, scene=scene or [dict(id='010-apre', fotogrammi=30), dict(id='020-sigla', fotogrammi=12), dict(id='030-gira', fotogrammi=20), dict(id='040-testo', fotogrammi=34)], audio=dict(voce=[dict(file='audio/voce.wav')], musica=[dict(file='audio/musica.wav')]), controlli=dict(lufs=[-60, -5])), **k)); impronte(d); return d
