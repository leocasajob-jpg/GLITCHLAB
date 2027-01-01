"""Libreria finta per le prove: oggetti inventati, file fatti sul momento, nessun legame con una libreria vera. Solo Python standard.
    python test/finta.py CARTELLA     la crea, con il catalogo"""
import io, json, math, os, struct, sys, wave, zlib

sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import comune as C, schede


def figura(w, h, f):
    """PNG a colori da una funzione (x, y) -> (r, g, b)."""
    righe = b''.join(b'\0' + bytes(v for x in range(w) for v in f(x, y)) for y in range(h)); z = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    return b'\x89PNG\r\n\x1a\n' + z(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + z(b'IDAT', zlib.compress(righe)) + z(b'IEND', b'')


def motivo(n):
    """Disegno diverso per ogni asset, così nessuno sembra un doppione."""
    return lambda x, y: tuple(int(128 + 110 * math.sin((x * (1 + n % 5) + y * (1 + n * 7 % 4)) / (9 + n) + c * n)) for c in range(3))


def nota():
    """Cinque secondi di la a 440 Hz."""
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setparams((1, 2, 8000, 0, 'NONE', '')); w.writeframes(b''.join(struct.pack('<h', int(9000 * math.sin(2 * math.pi * 440 * i / 8000))) for i in range(40000)))
    return b.getvalue()


def cubo():
    """Cubo di 1 m in glTF: (testo, dati)."""
    V, U, I = [], [], []
    for a in range(3):
        for v in (0, 1):
            k = len(V); q = [(0, 0), (1, 0), (1, 1), (0, 1)]
            for s, t in q if v else q[::-1]: p = [0, 0, 0]; p[a], p[(a + 1) % 3], p[(a + 2) % 3] = v, s, t; V.append((p[0] - .5, p[1], p[2] - .5)); U.append((s, t))
            I += [k, k + 1, k + 2, k, k + 2, k + 3]
    b = b''.join(struct.pack('<3f', *v) for v in V) + b''.join(struct.pack('<2f', *u) for u in U) + struct.pack('<36H', *I)
    return json.dumps(dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name='Sedia')], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, TEXCOORD_0=1), indices=2, material=0)])], materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0)))], textures=[dict(source=0)], images=[dict(uri='textures/legno.png')], buffers=[dict(uri='sedia.bin', byteLength=len(b))],
        bufferViews=[dict(buffer=0, byteOffset=0, byteLength=288), dict(buffer=0, byteOffset=288, byteLength=192), dict(buffer=0, byteOffset=480, byteLength=72)],
        accessors=[dict(bufferView=0, componentType=5126, count=24, type='VEC3', min=[-.5, 0, -.5], max=[.5, 1, .5]), dict(bufferView=1, componentType=5126, count=24, type='VEC2'), dict(bufferView=2, componentType=5123, count=36, type='SCALAR')])).encode(), b


BASE = '''"""Blocchi di partenza."""
def blocco(coll, nome, x, y, z, l, p, h):
    import bpy
    V = [(x + i * l, y + j * p, z + k * h) for k in (0, 1) for j in (0, 1) for i in (0, 1)]; d = bpy.data.meshes.new(nome)
    d.from_pydata(V, [], [(0, 1, 5, 4), (3, 2, 6, 7), (2, 0, 4, 6), (1, 3, 7, 5), (4, 5, 7, 6), (2, 3, 1, 0)]); o = bpy.data.objects.new(nome, d); coll.objects.link(o); return o
'''
TAVOLO = '''"""Tavolo con quattro gambe."""
B = LIB.modulo('base-blocchi@1')
def costruisci(coll):
    B.blocco(coll, 'piano', -.8, -.45, .72, 1.6, .9, .05)
    for x in (-.75, .68):
        for y in (-.4, .33): B.blocco(coll, 'gamba', x, y, 0, .07, .07, .72)
'''
TINTE = '''"""Scacchiera generata: python tinte.py CARTELLA"""
import os, sys
if __name__ == '__main__': open(os.path.join(sys.argv[1], 'scacchi.pgm'), 'wb').write(b'P5 64 64 255 ' + bytes(255 * ((x // 8 + y // 8) % 2) for y in range(64) for x in range(64)))
'''
SUONO = '''"""Nota fissa."""
SR = 48000
def genera(secondi):
    import numpy as np
    return .3 * np.sin(2 * np.pi * 440 * np.arange(SR * secondi) / SR)[None]
'''
CAMERA = dict(fps=30, fotogrammi=60, obiettivo_mm=35, diaframma=4, lame=7, andamento=dict(tipo='lineare'), da=dict(posizione=[6, -12, 2.5], mira=[0, 0, 1.5], fuoco=13), a=dict(posizione=[3, -10, 2], mira=[0, 0, 1.5], fuoco=10))
LUCE = dict(cielo=dict(asset='cielo-sereno@1', rotazione=0, forza=.8), sole=dict(azimut=-120, elevazione=40, energia=3, colore=[1, .95, .9], angolo=1))
COLORE = dict(prima=['alone-obiettivo@1'], pellicola=dict(vista='AgX', aspetto='AgX - Medium High Contrast', esposizione=0), dopo=[dict(passo='saturazione', valore=.5)], finitura=dict(vignetta=dict(rgb=[6, 7, 10], strength=.3, cy=.5), grana=.03))
ALONE = dict(passi=[dict(passo='bagliore', conserva=.9, limite=20, vicino=dict(raggio=4, peso=[.06] * 3), medio=dict(raggio=30, peso=[.03] * 3), lontano=dict(raggio=120, peso=[.01] * 3))])

# id, nome, categoria, tipo, descrizione, parole, dipendenze, file {nome: contenuto}, altro
NOSTRI = [
    ('base-blocchi', 'Blocchi di base', 'grafica tecnica', 'codice', 'Funzioni comuni per gli altri oggetti.', ['base'], [], {'base.py': BASE}, {}),
    ('tinte-generate', 'Tinte generate', 'materiali', 'codice', 'Scacchiera creata dal codice.', ['scacchi'], [], {'tinte.py': TINTE}, {}),
    ('tavolo', 'Tavolo di prova', 'ambienti', 'modello', 'Piano e quattro gambe.', ['cucina', 'mobile'], ['base-blocchi@1', 'tinte-generate@1'], {'tavolo.py': TAVOLO}, dict(prova=dict(codice='m.costruisci(coll)'), qualita=dict(distanza_min_m=1, metodo='a vista'))),
    ('luce-mezzogiorno', 'Luce: mezzogiorno', 'illuminazione', 'configurazione', 'Sole alto e cielo sereno.', ['giorno', 'sole'], ['cielo-sereno@1'], {'configurazione.json': LUCE}, dict(prova=dict(luce=True))),
    ('camera-giro', 'Camera: mezzo giro', 'movimenti di camera', 'configurazione', 'Si avvicina di lato.', ['carrello'], [], {'configurazione.json': CAMERA}, dict(prova=dict(camera=True))),
    ('alone-obiettivo', 'Alone dell\'obiettivo', 'effetti visivi', 'configurazione', 'Chiarore attorno alle luci forti.', ['effetto'], [], {'configurazione.json': ALONE}, dict(prova=dict(effetto=True))),
    ('colore-spento', 'Colore spento', 'illuminazione', 'configurazione', 'Poca saturazione.', ['neutro'], ['alone-obiettivo@1'], {'configurazione.json': COLORE}, dict(prova=dict(colore=True))),
    ('ricetta-cucina', 'Ricetta: cucina', 'illuminazione', 'configurazione', 'Luce, camera e colore insieme.', ['completa'], ['luce-mezzogiorno@1', 'camera-giro@1', 'colore-spento@1'], {'configurazione.json': dict(luce='luce-mezzogiorno@1', camera='camera-giro@1', colore='colore-spento@1')}, dict(prova=dict(ricetta=True))),
    ('suono-nota', 'Nota di prova', 'audio', 'audio', 'Un la a 440 Hz.', ['nota'], [], {'nota.py': SUONO}, {}),
]


def esterni():
    g, b = cubo(); img = lambda n: figura(64, 64, motivo(n))
    return [('sedia', 'Sedia di prova', 'asset gaming', 'modello', 'Un cubo al posto di una sedia.', ['legno'], 'CC0-1.0', {'sedia.gltf': ('scena', g), 'sedia.bin': ('geometria', b), 'textures/legno.png': ('texture', img(3))}, dict(qualita=dict(distanza_min_m=2, metodo='a vista'))),
            ('piastrella', 'Piastrella di prova', 'materiali', 'materiale', 'Motivo a onde.', ['pavimento'], 'CC-BY-4.0', {'c.png': ('c', img(4)), 'r.png': ('r', img(5)), 'h.png': ('h', img(6))}, dict(dimensioni_fonte_mm=[1000, 1000])),
            ('cielo-sereno', 'Cielo di prova', 'illuminazione', 'cielo', 'Sfumatura azzurra.', ['giorno'], 'CC0-1.0', {'cielo.png': ('cielo', figura(64, 32, lambda x, y: (90 + y, 130 + y, 230 if y < 16 else 90)))}, {}),
            ('processore', 'Processore di prova', 'hardware', 'modello', 'Lo stesso cubo, più piccolo.', ['chip'], 'CC0-1.0', {'chip.gltf': ('scena', g.replace(b'"Sedia"', b'"Chip"').replace(b'sedia.bin', b'chip.bin').replace(b'legno', b'chip')), 'chip.bin': ('geometria', b), 'textures/chip.png': ('texture', img(8))}, dict(qualita=dict(distanza_min_m=.5, metodo='a vista')))]


def crea(r):
    def scrivi(p, d):
        p = os.path.join(r, p); os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'wb') as f: f.write(d if isinstance(d, bytes) else (d if isinstance(d, str) else json.dumps(d, ensure_ascii=False, indent=1)).encode())
    scrivi('libreria.json', dict(nome='Libreria di prova', formato=1, programmi=dict(blender='5.3.1', python='3.13', numpy='2'))); scrivi('.gitignore', 'cache/\ncandidati/\n'); scrivi('licenze/prova.txt', 'Testo di prova: nessuna licenza vera.\n'); n = 0
    def prova(k, tipo):
        nonlocal n
        n += 1; scrivi(f'anteprime/{k}.jpg', figura(256, 192, motivo(n))); scrivi(f'cache/misure/{k}.json', dict(dict(anteprima=f'anteprime/{k}.jpg'), **dict(costo=dict(indice=1 + n / 10), memoria_texture_mb=n, memoria_geometria_mb=1, dimensioni_m=[n, 1, 1], triangoli=12 * n, oggetti=1) if tipo == 'modello' else {}))
    for i, nome, cat, tipo, des, par, dip, F, altro in NOSTRI:
        for f, d in F.items(): scrivi(f'originali/{i}/1/{f}', d)
        scrivi(f'originali/{i}/1/asset.json', dict(dict(id=i, versione=1, nome=nome, categoria=cat, tipo=tipo, descrizione=des, parole=par, ingresso=dict(file=next(iter(F))), dipendenze=dict(asset=dip, programmi={})), **altro)); prova(i + '@1', tipo)
    for i, nome, cat, tipo, des, par, lic, F, altro in esterni():
        k = i + '@1'; [scrivi(f'cache/esterni/{k}/{f}', d) for f, (_, d) in F.items()]; p = lambda f: os.path.join(r, 'cache/esterni', k, f)
        scrivi(f'esterni/{k}.json', dict(dict(id=i, versione=1, nome=nome, categoria=cat, tipo=tipo, origine='esterno', codice_fonte='prova:' + i, descrizione=des, parole=par, licenza=dict(codice=lic, autore='Autore di prova', fonte='https://example.invalid/' + i, data_download='2000-01-01', testo='licenze/prova.txt'), ingresso=dict(file=next(iter(F))), dipendenze=dict(asset=[], programmi={}), file=[dict(percorso=f, ruolo=q, byte=len(d), sha256=C.impronta(p(f))) for f, (q, d) in F.items()]), **altro)); prova(k, tipo)
    scrivi('anteprime/suono-nota@1.ogg', nota()); male = schede.tutte(r); assert not male, male; return r


if __name__ == '__main__':
    import catalogo
    d = os.path.abspath(sys.argv[1])
    if os.path.exists(d) and os.listdir(d): sys.exit(f'{d} non è vuota')
    print('%s: %d asset' % catalogo.genera(crea(d)))
