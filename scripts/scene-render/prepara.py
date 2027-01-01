"""Nel cloud: controlla un film, ne scrive le impronte e crea lo ZIP per produzioni/.
    python prepara.py CARTELLA_FILM USCITA.zip [PACCHETTO_PRECEDENTE.zip]      con il terzo argomento esce solo ciò che è cambiato"""
import json, os, sys, zipfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'motore')); sys.dont_write_bytecode = True
import film as F, pacchi
from film import comune


def impacchetta(d, uscita, prima=None):
    M = F.Film(d, d); [s.fonti() for s in M.scene]; M.firma(); imp = {}; rev = M.d.get('revisione', 0)
    for b, _, N in os.walk(d):
        for n in N:
            r = os.path.relpath(os.path.join(b, n), d).replace(os.sep, '/')
            if '__pycache__' in r or r == 'impronte.json' or n.endswith(('.tmp', '.blend1')): continue
            F.dentro(d, r); imp[r] = comune.digest(os.path.join(b, n))
    vecchie = {}
    if prima:
        with zipfile.ZipFile(prima) as z: _, x, vecchie = pacchi.dentro_zip(z)
        if rev <= x.get('revisione', 0): raise F.Errore(f'alza "revisione" in film.json: il pacchetto precedente è già la {x.get("revisione", 0)}')
    F.scrivi(os.path.join(d, 'impronte.json'), imp); L = [r for r, h in sorted(imp.items()) if vecchie.get(r) != h or r == 'film.json']
    with zipfile.ZipFile(uscita, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for r in [*L, 'impronte.json']: z.write(os.path.join(d, r), f'{M.nome}/{r}', zipfile.ZIP_STORED if r.endswith(('.blend', '.png', '.npz', '.mp4')) else None)
    return L


if __name__ == '__main__': L = impacchetta(*sys.argv[1:4]); print(len(L), 'file,', os.path.getsize(sys.argv[2]) // 10 ** 6, 'MB')
