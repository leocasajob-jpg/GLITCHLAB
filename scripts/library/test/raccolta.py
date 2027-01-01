"""Prove di sicurezza della raccolta: niente si cancella fuori da candidati/, i nomi pericolosi si fermano, una raccolta fallita non perde la precedente.
    python test/raccolta.py      (libreria finta, nessuna rete)"""
import json, os, shutil, sys, tempfile

sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import comune as C, finta, raccogli

esiti = []


def prova(nome, ok, d=''): esiti.append(bool(ok)); print('ok     ' if ok else 'FALLITO', nome, d, flush=True)


def ferma(nome, f, tipo=C.Errore):
    try: f()
    except tipo as e: return prova(nome, True, f'-> {str(e)[:110]}')
    except Exception as e: return prova(nome, False, f'-> errore inatteso {type(e).__name__}: {str(e)[:110]}')
    prova(nome, False, '(non si è fermato)')


def foto(d):
    """Impronta di ogni file sotto una cartella, collegamenti esclusi."""
    return {os.path.relpath(os.path.join(b, n), d): C.impronta(os.path.join(b, n)) for b, D, F in os.walk(d) for n in F if not os.path.islink(os.path.join(b, n))}


def candidato(base, i, testo='x = 1\n', **k):
    d = os.path.join(base, 'asset', i); os.makedirs(d); open(os.path.join(d, 'a.py'), 'w').write(testo); C.scrivi(os.path.join(d, 'asset.json'), dict(dict(id=i, nome=i, categoria='hardware', tipo='codice', descrizione='prova', ingresso=dict(file='a.py')), **k))


T = os.path.realpath(tempfile.mkdtemp(prefix='raccolta-')); r = os.path.join(T, 'lib'); fuori = os.path.join(T, 'fuori')
try:
    finta.crea(r); os.makedirs(fuori); open(fuori + '/prezioso.txt', 'w').write('da non toccare'); p1, p2 = os.path.join(T, 'p1'), os.path.join(T, 'p2'); candidato(p1, 'pezzo-uno', 'uno = 1\n'); candidato(p2, 'pezzo-due', 'due = 2\n')
    print('--- nomi della produzione'); raccogli.raccogli(r, 'video', p1); prima = foto(T)
    # solo percorsi dentro la cartella temporanea: se un giorno il controllo si rompesse, la prova non deve fare danni
    for s in ('', '.', '..', '../originali', '../../fuori', 'a/../../originali', fuori, 'a/b', 'a\\b', 'Video', 'video ', '-video', 'video\n', 'con', 'x' * 61, None, 7): ferma(f'rifiutato {s!r:.40}', lambda: raccogli.raccogli(r, s, p2)); ferma(f'approvazione rifiutata {s!r:.40}', lambda: raccogli.approva(r, s, 'tutti'))
    prova('nessun file toccato', foto(T) == prima)
    print('--- collegamenti'); os.symlink(fuori, os.path.join(r, 'candidati/finto')); ferma('candidati/<nome> che porta altrove', lambda: raccogli.raccogli(r, 'finto', p2)); os.remove(os.path.join(r, 'candidati/finto'))
    for s in ('.nuova', '.precedente'): os.symlink(fuori, os.path.join(r, 'candidati/.altro' + s)); ferma('cartella di servizio che porta altrove: ' + s, lambda: raccogli.raccogli(r, 'altro', p2)); os.remove(os.path.join(r, 'candidati/.altro' + s))
    os.rename(os.path.join(r, 'candidati'), os.path.join(T, 'messi-via')); os.makedirs(fuori + '/video'); open(fuori + '/video/mio.txt', 'w').write('mio'); os.symlink(fuori, os.path.join(r, 'candidati')); ferma('l\'intera cartella candidati che porta altrove', lambda: raccogli.raccogli(r, 'video', p2)); prova('i file fuori ci sono ancora', open(fuori + '/prezioso.txt').read() == 'da non toccare' and open(fuori + '/video/mio.txt').read() == 'mio'); os.remove(os.path.join(r, 'candidati')); os.rename(os.path.join(T, 'messi-via'), os.path.join(r, 'candidati')); shutil.rmtree(fuori + '/video')
    ferma('la cancellazione accetta solo cartelle di servizio', lambda: raccogli._elimina(r, 'video', '')); prova('tutto come prima', foto(T) == prima)
    l = os.path.join(T, 'p-link'); candidato(l, 'con-collegamento'); os.symlink(fuori + '/prezioso.txt', l + '/asset/con-collegamento/dato.txt'); os.symlink(p2 + '/asset/pezzo-due', l + '/asset/tutto-collegato'); R = {e['id']: e for e in raccogli.raccogli(r, 'legami', l)}
    prova('un candidato con collegamenti viene scartato senza copiare nulla', all(e['esito'] == 'scartato' and 'collegamento' in e['motivi'][0] for e in R.values()) and len(R) == 2 and set(os.listdir(os.path.join(r, 'candidati/legami/con-collegamento'))) == {'esito.json'}); ferma('e non si può approvare', lambda: raccogli.approva(r, 'legami', ['con-collegamento']))
    print('--- identificativi dei candidati'); q = os.path.join(T, 'p-id'); candidato(q, 'furbo', 'a = 3\n', id='../../originali/tavolo'); candidato(q, 'assoluto', 'a = 4\n', id=fuori); candidato(q, 'altro-nome', 'a = 5\n', id='tavolo'); candidato(q, 'versione-finta', 'a = 6\n', versione='../../x'); candidato(q, 'versione-zero', 'a = 7\n', versione=0); prima = foto(os.path.join(r, 'originali')), foto(fuori); R = {e['id']: e for e in raccogli.raccogli(r, 'furbi', q)}
    prova('tutti scartati, ognuno nella sua cartella', set(R) == set(os.listdir(q + '/asset')) and all(e['esito'] == 'scartato' for e in R.values()), str({i: e['motivi'][0] for i, e in R.items()})); prova('originali e file esterni intatti', prima == (foto(os.path.join(r, 'originali')), foto(fuori)))
    q = os.path.join(T, 'p-cartella'); candidato(q, 'Nome Strano'); ferma('cartella con un nome non valido', lambda: raccogli.raccogli(r, 'strani', q))
    raccogli.raccogli(r, 'cambio', p2); q = os.path.join(r, 'candidati/cambio/pezzo-due/asset.json'); C.scrivi(q, dict(C.leggi(q), versione='../../../fuori')); ferma('candidato modificato dopo la raccolta', lambda: raccogli.approva(r, 'cambio', 'tutti')); prova('niente scritto fuori', foto(fuori) == prima[1])
    print('--- una raccolta fallita non perde la precedente'); d = os.path.join(r, 'candidati/video'); prima = foto(d); rotto = os.path.join(T, 'blender-finto'); open(rotto, 'w').write('#!/bin/sh\necho guasto >&2\nexit 3\n'); os.chmod(rotto, 0o755); pulito = lambda: not [n for n in os.listdir(os.path.join(r, 'candidati')) if n.endswith('.nuova')]
    ferma('scena illeggibile', lambda: raccogli.raccogli(r, 'video', p2, 'scena.blend', rotto)); prova('candidati di prima intatti, nessun avanzo', foto(d) == prima and pulito())
    ferma('cartella della produzione inesistente', lambda: raccogli.raccogli(r, 'video', os.path.join(T, 'non-esiste'))); prova('candidati di prima intatti', foto(d) == prima and pulito())
    vera = raccogli.esamina
    def guasto(*a): raise OSError('disco pieno')
    raccogli.esamina = guasto; ferma('errore durante l\'esame', lambda: raccogli.raccogli(r, 'video', p2), OSError); raccogli.esamina = vera; prova('candidati di prima intatti', foto(d) == prima and pulito())
    sposta = os.replace
    def scambio(a, b):
        if str(a).endswith('.nuova'): raise OSError('interrotto')
        return sposta(a, b)
    os.replace = scambio; ferma('errore durante lo scambio', lambda: raccogli.raccogli(r, 'video', p2), OSError); os.replace = sposta; prova('candidati di prima rimessi al loro posto', foto(d) == prima)
    os.replace(d, os.path.join(r, 'candidati/.video.precedente')); ferma('spento a metà dello scambio, poi un\'altra raccolta fallita', lambda: raccogli.raccogli(r, 'video', os.path.join(T, 'non-esiste'))); prova('i candidati tornano al loro posto', foto(d) == prima)
    R = raccogli.raccogli(r, 'video', p2); prova('quando riesce, i nuovi prendono il posto', [e['id'] for e in R] == ['pezzo-due'] and os.path.isfile(d + '/TAVOLA.html')); prova('e quelli di prima restano in .video.precedente', foto(os.path.join(r, 'candidati/.video.precedente')) == prima)
    prova('l\'approvazione normale funziona ancora', raccogli.approva(r, 'video', 'tutti') == ['pezzo-due@1'])
finally: shutil.rmtree(T, ignore_errors=True)
print(f'\n{sum(esiti)} prove riuscite su {len(esiti)}'); sys.exit(0 if all(esiti) else 1)
