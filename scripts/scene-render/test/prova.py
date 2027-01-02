"""Prove del motore a scene senza Blender, FFmpeg o rete: formato, impronte, stato, pacchetti, stima, pulizia.
    python test/prova.py"""
import json, os, shutil, sys, tempfile, zipfile

sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import finta, film as F, gestione as Q, pacchi
from film import comune

esiti = []


def prova(nome, ok, d=''): esiti.append(bool(ok)); print('ok     ' if ok else 'FALLITO', nome, d, flush=True)


def ferma(nome, f, testo=''):
    try: f()
    except F.Errore as e: return prova(nome, testo in str(e), f'-> {str(e)[:120]}')
    except Exception as e: return prova(nome, False, f'-> {type(e).__name__}: {e}')
    prova(nome, False, '(non si è fermato)')


def cambia(p, **k): F.scrivi(p, dict(F.leggi(p), **k))
def stati(M): return {s.id: s.stato()['stato'] for s in M.scene}


def completa(M, chi=None):
    """Finge i risultati di ogni scena, come li lascerebbe il motore."""
    for s in M.scene:
        if chi and s.id not in chi: continue
        os.makedirs(s.lavoro, exist_ok=True)
        if s.tipo == '3d':
            for k, g in s.mancano(): os.makedirs(os.path.dirname(s.exr(k, g)), exist_ok=True); open(s.exr(k, g), 'wb').write(b'x' * 3000)
            os.makedirs(s.dove('finali'), exist_ok=True); [open(s.png(g), 'wb').write(b'x' * 3000) for g in s.da_comporre()]
        for l in s.fonti():
            if l in ('spezzone', 'sottotitoli') and not s.video(l == 'sottotitoli'): open(s.dove(l, '.mp4'), 'wb').write(b'video'); F.scrivi(s.dove(l, '.json'), dict(byte=5))
            s.ricorda(l)


T = os.path.realpath(tempfile.mkdtemp(prefix='scene-')); r = os.path.join(T, 'root')
try:
    d = finta.film(r); M = lambda: F.Film(d, r); S = lambda i: next(s for s in M().scene if s.id == i)
    print('--- passo 1: si rifà solo quello che è cambiato')
    prova('all\'inizio mancano tutte', set(stati(M()).values()) == {'mancante'}); completa(M()); prova('dopo il calcolo sono tutte completate', set(stati(M()).values()) == {'completata'}); base = {s.id: {l: s.firma(l) for l in s.fonti()} for s in M().scene}

    def solo(nome, chi, modifica, lavoro=None, motivo=''):
        """Applica la modifica, guarda che cosa risulta da rifare, poi rimette tutto com'era."""
        copia = os.path.join(T, 'copia'); shutil.copytree(d, copia); modifica(); x = {s.id: s.stato() for s in M().scene}; rifare = {i for i, q in x.items() if q['stato'] != 'completata'}; l = {x[i]['lavoro'] for i in rifare}; m = ' '.join(t for i in rifare for t in x[i]['motivi']); prova(nome, rifare == set(chi) and (lavoro is None or l <= {lavoro}) and motivo in m and (not chi or all(x[i]['stato'] == 'da ricalcolare' for i in chi)), f'-> {sorted(rifare)} {sorted(l)} {m}'); shutil.rmtree(d); shutil.move(copia, d)
    J = lambda i: f'{d}/scene/{i}/scena.json'
    solo('file Blender di una scena', ['010-apre'], lambda: open(f'{d}/scene/010-apre/scena.blend', 'a').write('!'), 'calcolo 3D', 'scena.blend')
    solo('campioni di una scena', ['030-gira'], lambda: cambia(J('030-gira'), campioni=8), 'calcolo 3D', 'campioni')
    solo('fps di una scena, da 60 a 30', ['030-gira'], lambda: cambia(J('030-gira'), fps=30), 'calcolo 3D', 'fps')
    solo('file condiviso: solo chi lo usa', ['030-gira'], lambda: open(f'{d}/condivisi/comune.txt', 'a').write('!'), 'calcolo 3D', 'comune.txt')
    solo('colori di una scena: il 3D resta', ['010-apre'], lambda: open(f'{d}/scene/010-apre/colori.py', 'a').write('#\n'), 'colori e grafica', 'colori.py')
    solo('filmato sostituito', ['040-testo'], lambda: open(f'{d}/scene/040-testo/clip.mp4', 'a').write('!'), 'montaggio della scena', 'filmato')
    def taglia(): x = F.leggi(d + '/film.json'); x['scene'][0].update(da=2, fotogrammi=26); F.scrivi(d + '/film.json', x)
    solo('stacco spostato: solo il montaggio di quella scena', ['010-apre'], taglia, 'montaggio della scena', 'punto di taglio')
    solo('voce cambiata: nessuna scena', [], lambda: finta.wav(d + '/audio/voce.wav', .4, 300)); solo('musica tolta: nessuna scena', [], lambda: cambia(d + '/film.json', audio=dict(voce=[dict(file='audio/voce.wav')])))
    def gira(): x = F.leggi(d + '/film.json'); x['scene'] = [x['scene'][i] for i in (2, 1, 0, 3)]; F.scrivi(d + '/film.json', x)
    solo('ordine cambiato: nessuna scena', [], gira); solo('titolo cambiato: nessuna scena', [], lambda: cambia(d + '/film.json', titolo='Altro')); solo('controlli della scena cambiati: nessuna scena', [], lambda: cambia(J('010-apre'), controlli=dict(fermo=True)))
    f0 = M().firma(); finta.wav(d + '/audio/voce.wav', .4, 300); f1 = M().firma(); prova('la voce cambia però il film finale', f0 != f1); gira(); prova('anche l\'ordine cambia il film', M().firma() != f1); gira()
    prova('rimettendo tutto com\'era le impronte tornano uguali', {s.id: {l: s.firma(l) for l in s.fonti()} for s in M().scene} == base)
    cambia(J('010-apre'), fotogrammi=20); x = S('010-apre'); prova('scena allungata: si calcolano solo le immagini in più', [g for _, g in x.mancano()] == list(range(15, 20)) and x.stato()['stato'] == 'completata', f'-> {len(x.mancano())} su {x.passi}'); cambia(J('010-apre'), fotogrammi=15)
    cambia(J('010-apre'), passaggi=[dict(nome='A', da=0, a=99), dict(nome='B', da=5, a=9)]); x = S('010-apre'); prova('passaggio aggiunto: quello di prima resta', {k for k, _ in x.mancano()} == {'B'} and len(x.mancano()) == 5); cambia(J('010-apre'), passaggi=[dict(nome='A', da=0, a=99)])

    cambia(J('010-apre'), inizio=5, fotogrammi=10, fps=60); cambia(d + '/film.json', scene=[dict(id='010-apre', fotogrammi=20)]); x = S('010-apre'); prova('scena che comincia a metà dell\'animazione', (x.f(0), x.f(1), x.passi) == (5, 5.5, 20)); finta.tre_d(d + '/scene/010-apre'); cambia(J('010-apre'), passaggi=[dict(nome='A', da=0, a=99)], fotogrammi=15, scena='condivisi/comune.txt'); cambia(J('030-gira'), scena='condivisi/comune.txt'); cambia(d + '/film.json', scene=[dict(id='010-apre', fotogrammi=20), dict(id='030-gira', fotogrammi=20)]); prova('un solo file Blender per due scene', S('010-apre').blend == S('030-gira').blend)
    finta.tre_d(d + '/scene/010-apre'); finta.tre_d(d + '/scene/030-gira', fps=60, fotogrammi=10, condivisi=['condivisi/comune.txt']); cambia(d + '/film.json', scene=[dict(id='010-apre', fotogrammi=30), dict(id='020-sigla', fotogrammi=12), dict(id='030-gira', fotogrammi=20), dict(id='040-testo', fotogrammi=34)]); prova('rimesso tutto, le scene sono ancora complete', set(stati(M()).values()) == {'completata'})

    m = M(); t = Q.righe(m, Q.stima(m))[0]; prova('lo stato dice la revisione', f'revisione {m.d.get("revisione", 0)}' in t, t)

    print('--- resoconto dell\'esecuzione'); import sessione, time; m = M(); s = next(x for x in m.scene if x.id == '010-apre'); reg = s.lavoro + '/registri'; os.makedirs(reg, exist_ok=True); tutte = s.immagini(); ieri = time.time() - 9000
    def segna(L): open(reg + '/rendering.jsonl', 'a').write(''.join(json.dumps(dict(event='render', at=at, k=k, g=g, s=sec, campioni=s.campioni)) + '\n' for (k, g), at, sec in L))
    segna([(i, ieri, 10) for i in tutte[:-3]]); Z = sessione.Sessione(m); D0 = Z.dati(); segna([(i, time.time() + 1, 7) for i in tutte[:2]]); D1 = Z.dati(); a0, a1 = (next(r for r in D['scene'] if r['id'] == s.id) for D in (D0, D1)); n = len(tutte)
    prova('niente fatto: nessuna immagine calcolata', not D0['lavorato'] and a0['come'] == 'riutilizzata' and (a0['calcolate'], a0['riprese']) == (0, n)); prova('tempo risparmiato solo dalle misure vere', (a0['risparmio'], a0['senza_misura']) == (10 * (n - 3), 3), a0)
    prova('le immagini di questa esecuzione non contano come risparmio', (a1['calcolate'], a1['secondi'], a1['riprese'], a1['risparmio']) == (2, 14, n - 2, 10 * (n - 5)) and D1['lavorato'], a1)
    b0 = sessione.spazio(m); V = m.radice + '/VIDEO'; os.makedirs(V + '/precedenti', exist_ok=True); [open(f'{V}/{x}', 'wb').write(b'0' * 1000) for x in (m.nome + '.mp4', m.nome + '-con-sottotitoli.mp4', f'precedenti/{m.nome}-20270101-101010-2.mp4', m.nome + '-due.mp4')]; b1 = sessione.spazio(m); vero = sum(os.path.getsize(os.path.join(b, x)) for b, _, N in os.walk(m.lavoro) for x in N)
    prova('spazio: lavoro intero, solo i video di questo film', sum(b1[k] for k in ('calcolo', 'finali', 'altro')) == vero and b1['video'] - b0['video'] == 3000, b1); [os.remove(f'{V}/{x}') for x in (m.nome + '.mp4', m.nome + '-con-sottotitoli.mp4', f'precedenti/{m.nome}-20270101-101010-2.mp4', m.nome + '-due.mp4')]; os.remove(reg + '/rendering.jsonl')

    print('--- sottotitoli'); g = d + '/sottotitoli'; os.makedirs(g); open(g + '/a.png', 'w').write('a'); open(g + '/b.png', 'w').write('b'); F.scrivi(g + '/indice.json', {'5': [['a.png', 10, 90]], '50': [['b.png', 10, 90]]}); cambia(d + '/film.json', sottotitoli=dict(grafica='sottotitoli')); x = {s.id: s.stato() for s in M().scene}
    prova('aggiunti: solo le scene che li hanno, senza 3D', {i for i, q in x.items() if q['stato'] != 'completata'} == {'010-apre', '030-gira'} and {q.get('lavoro') for q in x.values()} == {None, 'sottotitoli'}); completa(M()); solo('una didascalia cambiata: una scena, senza 3D', ['010-apre'], lambda: open(g + '/a.png', 'a').write('!'), 'sottotitoli'); solo('una didascalia spostata di scena', ['030-gira'], lambda: F.scrivi(g + '/indice.json', {'5': [['a.png', 10, 90]], '51': [['b.png', 10, 90]]}), 'sottotitoli')

    print('--- tempi a 30 e 60 fps'); a, b = S('010-apre'), S('030-gira'); prova('30 fps: ogni immagine due volte', [a.di_m(m) for m in range(6)] == [0, 0, 1, 1, 2, 2] and a.passi == 15); prova('60 fps: mezzi fotogrammi dell\'animazione', [b.f(b.di_m(m)) for m in range(5)] == [0, .5, 1, 1.5, 2] and b.passi == 20)
    cambia(J('030-gira'), camere=[dict(oggetto='c1', da=0, a=3), dict(oggetto='c2', da=4, a=9)]); b = S('030-gira'); prova('la camera cambia solo allo stacco', (b.camera(3.5), b.camera(4)) == ('c1', 'c2')); cambia(J('030-gira'), camere=[dict(oggetto='cam', da=0, a=99)])

    print('--- scelte dell\'utente'); w = os.path.join(r, 'SCELTE.txt'); open(w, 'w').write('# nota\nprova / 010-apre : campioni 64, fps 60\naltro-film / x : campioni 1\n'); a = S('010-apre'); prova('campioni e fps da SCELTE.txt', (a.campioni, a.fps, a.passi) == (64, 60, 30) and a.stato()['stato'] == 'da ricalcolare'); open(w, 'w').write(''); prova('tolta la scelta, il risultato di prima vale ancora', S('010-apre').stato()['stato'] == 'completata')
    for t in ('prova / 010-apre : campioni zero', 'prova / 010-apre : campioni 0', 'prova / 010-apre : fps 50', 'prova / 999 : fps 60', 'ciao'): open(w, 'w').write(t); ferma(f'scelta sbagliata: {t}', M)
    os.remove(w)

    print('--- formati rifiutati'); copia = os.path.join(T, 'copia2'); shutil.copytree(d, copia)
    for n, k in (('nome che esce', dict(nome='../x')), ('fps strani', dict(fps=50)), ('larghezza dispari', dict(larghezza=191)), ('scene ripetute', dict(scene=[dict(id='010-apre', fotogrammi=3)] * 2)), ('scena che esce', dict(scene=[dict(id='../010-apre', fotogrammi=3)])), ('troppi fotogrammi', dict(scene=[dict(id='010-apre', fotogrammi=31)])), ('raccordo all\'inizio', dict(scene=[dict(id='x', tipo='raccordo', fotogrammi=3), dict(id='010-apre', fotogrammi=3)])), ('raccordo accanto alla sigla', dict(scene=[dict(id='010-apre', fotogrammi=3), dict(id='x', tipo='raccordo', fotogrammi=3), dict(id='020-sigla', fotogrammi=3)])), ('nessuna scena', dict(scene=[]))): cambia(d + '/film.json', **k); ferma(n, M); shutil.copyfile(copia + '/film.json', d + '/film.json')
    for n, i, k in (('file fuori dalla cartella', '040-testo', dict(file='../../../x')), ('percorso assoluto', '040-testo', dict(file='/etc/passwd')), ('campioni non interi', '010-apre', dict(campioni=3.5)), ('fotogramma senza camera', '010-apre', dict(camere=[dict(oggetto='cam', da=0, a=5)])), ('passaggio con nome pericoloso', '010-apre', dict(passaggi=[dict(nome='../A', da=0, a=99)])), ('sigla tagliata', '020-sigla', dict())): cambia(J(i), **k); n.startswith('sigla') and cambia(d + '/film.json', scene=[dict(id='020-sigla', da=3, fotogrammi=3)]); ferma(n, lambda: [s.fonti() for s in M().scene]); shutil.copyfile(f'{copia}/scene/{i}/scena.json', J(i)); shutil.copyfile(copia + '/film.json', d + '/film.json')

    print('--- stima e spazio'); E = Q.stima(M()); prova('scene finite: nessun 3D da fare', E['secondi'] == 0); cambia(J('010-apre'), campioni=32, stima=dict(campioni=16, secondi=2)); E = Q.stima(M()); prova('tempo in proporzione ai campioni', E['secondi'] == 15 * 4, f'-> {E["secondi"]}'); prova('spazio maggiore di zero', E['mb'] > 0 and E['libero'] > 0); t = '\n'.join(Q.righe(M(), E)); prova('il testo dice fatte, da rifare, tempo e spazio', all(q in t for q in ('[FATTA]', '[DA RIFARE]', 'campioni', 'Spazio che serve', '15 immagini 3D su 15'))); cambia(J('010-apre'), campioni=7); shutil.copyfile(copia + '/scene/010-apre/scena.json', J('010-apre')); cambia(J('010-apre'), campioni=5); prova('senza misure lo dice', Q.stima(M())['secondi'] is None and 'non ancora stimabile' in '\n'.join(Q.righe(M(), Q.stima(M()))))

    print('--- nessuna cancellazione senza conferma'); tutto = lambda: {os.path.join(b, n) for b, _, N in os.walk(M().lavoro) for n in N}; completa(M()); prima = tutto(); v = Q.superati(M()); prova('trova i risultati della versione di prima', len(v) >= 4 and all('010-apre' in q for q in v)); prova('risposta diversa: non tocca nulla', Q.libera(M(), lambda t: 0, lambda t: 'si') == 0 and tutto() == prima); risposte = iter(['CANCELLA', 'no']); Q.libera(M(), lambda t: 0, lambda t: next(risposte)); prova('con CANCELLA toglie solo i superati', tutto() < prima and not Q.superati(M()) and set(stati(M()).values()) == {'completata'}); Q.libera(M(), lambda t: 0, lambda t: 'CANCELLA'); prova('tolto il 3D di scene finite, il film resta pronto', set(stati(M()).values()) == {'completata'} and len(S('010-apre').mancano()) == 15); shutil.copyfile(copia + '/scene/010-apre/scena.json', J('010-apre'))

    print('--- pacchetti e revisioni'); import prepara; z1, z2 = os.path.join(T, 'uno.zip'), os.path.join(T, 'due.zip'); prepara.impacchetta(d, z1); r2 = os.path.join(T, 'pc'); os.makedirs(r2 + '/produzioni'); shutil.copy(z1, r2 + '/produzioni'); detto = []; pacchi.installa(r2, detto.append); d2 = os.path.join(r2, 'produzioni', 'prova'); prova('primo pacchetto installato e integro', not pacchi.integro(d2)); completa(F.Film(d2, r2))
    open(f'{d}/scene/040-testo/clip.mp4', 'a').write('nuovo'); cambia(d + '/film.json', revisione=2); prepara.impacchetta(d, z2, z1); nz = zipfile.ZipFile(z2).namelist(); prova('la revisione contiene solo i file cambiati', sorted(os.path.basename(n) for n in nz) == ['clip.mp4', 'film.json', 'impronte.json'], str(nz)); shutil.copy(z2, r2 + '/produzioni'); vecchia = comune.digest(d2 + '/scene/040-testo/clip.mp4'); pacchi.installa(r2, detto.append); M2 = F.Film(d2, r2); prova('installata: si rifà solo quella scena', {i for i, q in stati(M2).items() if q != 'completata'} == {'040-testo'} and not pacchi.integro(d2)); c = [os.path.join(b, n) for b, _, N in os.walk(d2 + '.precedenti') for n in N if n == 'clip.mp4']; prova('il file sostituito è conservato', len(c) == 1 and comune.digest(c[0]) == vecchia); n = len(detto); pacchi.installa(r2, detto.append); prova('riavviando non reinstalla', len(detto) == n)
    r3 = os.path.join(T, 'pc3'); os.makedirs(r3 + '/produzioni'); shutil.copy(z2, r3 + '/produzioni'); detto = []; pacchi.installa(r3, detto.append); prova('revisione parziale senza la base: lo dice', any('pacchetto completo' in t for t in detto) and not os.path.exists(r3 + '/produzioni/prova/film.json')); shutil.copy(z1, r3 + '/produzioni'); pacchi.installa(r3, detto.append); prova('aggiunta la base, arriva alla revisione 2', F.Film(r3 + '/produzioni/prova', r3).d['revisione'] == 2)
    vero = os.replace; conta = [0]
    def guasto(a, b):
        conta[0] += 1
        if conta[0] == 2: raise KeyboardInterrupt
        return vero(a, b)
    r4 = os.path.join(T, 'pc4'); os.makedirs(r4 + '/produzioni'); shutil.copy(z1, r4 + '/produzioni'); pacchi.installa(r4, detto.append); shutil.copy(z2, r4 + '/produzioni'); os.replace = guasto
    try: pacchi.installa(r4, detto.append)
    except KeyboardInterrupt: pass
    os.replace = vero; pacchi.installa(r4, detto.append); prova('interrotta a metà, riprende e finisce', not pacchi.integro(r4 + '/produzioni/prova') and F.Film(r4 + '/produzioni/prova', r4).d['revisione'] == 2)
    brutto = os.path.join(T, 'brutto.zip'); zb = zipfile.ZipFile(brutto, 'w'); zb.writestr('x/film.json', json.dumps(dict(nome='brutto', revisione=1))); zb.writestr('x/../../fuori.txt', 'no'); zb.writestr('x/impronte.json', json.dumps({'../../fuori.txt': 'a', 'film.json': 'b'})); zb.close(); shutil.copy(brutto, r4 + '/produzioni'); detto = []; pacchi.installa(r4, detto.append); prova('pacchetto che scrive fuori: rifiutato', any('non valido' in t for t in detto) and not os.path.exists(r4 + '/fuori.txt') and not os.path.exists(os.path.join(T, 'fuori.txt')))

    print('--- compatibilità con il motore precedente'); v = os.path.join(r, 'produzioni', 'vecchia'); os.makedirs(v); open(v + '/scena.blend', 'w').write('b'); open(v + '/c.py', 'w').write(finta.COMPONI); P = dict(formato=1, nome='vecchia', titolo='Vecchia', preset='standard', larghezza=192, altezza=108, fps=30, fotogrammi=10, scena='scena.blend', camere=[dict(oggetto='cam', da=0, a=9)], passaggi=[dict(nome='A', da=0, a=9)], composizione='c.py', audio=[]); F.scrivi(v + '/produzione.json', P); M3 = F.Film(v, r); s = M3.scene[0]; prova('produzione.json si apre senza modifiche', (M3.fps, s.campioni, s.passi, s.n) == (30, 32, 10, 10)); sr = comune.Production(v).signatures()[0]; lav = os.path.join(T, 'vecchio-motore', 'lavoro', 'vecchia-standard', 'passaggi-' + sr); os.makedirs(lav); [open(f'{lav}/A_{g:05d}.exr', 'wb').write(b'y' * 3000) for g in range(7)]; n = Q.recupera(M3, [os.path.join(T, 'vecchio-motore')], lambda t: 0); prova('riprende i render già fatti', n == 7 and len(s.mancano()) == 3); prova('senza toccare gli originali', len(os.listdir(lav)) == 7); F.scrivi(v + '/produzione.json', dict(P, preset='cinematic')); prova('ma non quelli con altri campioni', Q.recupera(F.Film(v, r), [os.path.join(T, 'vecchio-motore')], lambda t: 0) == 0)
finally: shutil.rmtree(T, ignore_errors=True)
print(f'\n{sum(esiti)} prove riuscite su {len(esiti)}'); sys.exit(0 if all(esiti) else 1)
