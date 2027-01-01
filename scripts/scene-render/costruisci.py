"""Crea la cartella (e lo ZIP) da estrarre sul PC.
    python costruisci.py CARTELLA_FFMPEG USCITA [film.zip ...]      CARTELLA_FFMPEG = uscita di ../local-render/fetch_ffmpeg.py
Le parti comuni vengono copiate da ../local-render/motore, che non viene modificato. avvia.ps1 cambia in tre punti soltanto."""
import glob, hashlib, json, os, shutil, sys, zipfile

QUI = os.path.dirname(os.path.abspath(__file__)); VECCHIO = os.path.join(QUI, '..', 'local-render', 'motore'); NOME = 'GLITCHLAB-Motore-a-Scene'
TAGLI = [("Dire '  GLITCHLAB LOCAL RENDER' 'Cyan'", "Dire '  GLITCHLAB, MOTORE A SCENE' 'Cyan'"),
         ("Dire '2/2  Produzioni' 'Cyan'", "Dire '2/2  Film' 'Cyan'"),
         ("Dire '  TUTTO PRONTO. I video sono nella cartella VIDEO.' 'Green' }", "Dire '  TUTTO PRONTO. I video sono nella cartella VIDEO.' 'Green' }\n    elseif ($Codice -eq 5) { Dire '  Fatto.' 'Green' }")]


def main(ff, uscita, *film):
    d = os.path.join(uscita, NOME); m = os.path.join(d, 'motore'); assert not os.path.exists(d), f'{d} esiste già'; assert os.path.isfile(os.path.join(ff, 'PROVENIENZA.txt')), 'prima usa fetch_ffmpeg.py'
    shutil.copytree(os.path.join(QUI, 'pacchetto'), d); os.makedirs(m); [os.makedirs(os.path.join(d, x)) for x in ('produzioni', 'VIDEO')]
    for p in [*glob.glob(os.path.join(QUI, 'motore', '*.py')), *(os.path.join(VECCHIO, n) for n in ('comune.py', 'grafica.py', 'Verifica.cs'))]: shutil.copyfile(p, os.path.join(m, os.path.basename(p)))
    t = open(os.path.join(VECCHIO, 'avvia.ps1'), 'rb').read(); fine = b'\r\n' if b'\r\n' in t else b'\n'
    for a, b in TAGLI: a, b = a.encode(), b.encode().replace(b'\n', fine); assert t.count(a) == 1, a; t = t.replace(a, b)
    open(os.path.join(m, 'avvia.ps1'), 'wb').write(t); shutil.copytree(ff, os.path.join(m, 'ffmpeg')); [shutil.copy(p, os.path.join(d, 'produzioni')) for p in film]; open(os.path.join(d, 'VIDEO', 'qui arrivano i video.txt'), 'w').write('I film finiti arrivano qui.\n')
    f = {os.path.relpath(os.path.join(b, n), m).replace(os.sep, '/'): hashlib.sha256(open(os.path.join(b, n), 'rb').read()).hexdigest() for b, _, N in os.walk(m) for n in N}; json.dump(f, open(os.path.join(m, 'impronte.json'), 'w'), indent=0)
    with zipfile.ZipFile(d + '.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for b, D, N in os.walk(d):
            for n in sorted(N): p = os.path.join(b, n); z.write(p, os.path.relpath(p, uscita), zipfile.ZIP_STORED if n.endswith('.zip') else None)
    print(d + '.zip', os.path.getsize(d + '.zip') // 10 ** 6, 'MB')


if __name__ == '__main__': main(*sys.argv[1:])
