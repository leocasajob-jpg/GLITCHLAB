"""Resoconto di una singola esecuzione: tempo, scene rifatte e riutilizzate, immagini 3D calcolate, tempo risparmiato, spazio.
Usa i tempi registrati durante il lavoro. Dove manca una misura lo dice, e conta solo quello che è stato misurato."""
import os, re, time, zipfile
import film as F, gestione as Q, pacchi
from film import comune


def _data(p):
    try: return os.stat(p).st_mtime_ns
    except OSError: return None


class Sessione:
    def __init__(self, M): self.M, self.t0 = M, time.time(); self.prima = self._segni(M)

    def _segni(self, M): return {p: _data(p) for p in [os.path.join(M.lavoro, 'film', 'stato.json'), *(s.dove(l, '.json') for s in M.scene for l in s.fonti() if l in ('spezzone', 'sottotitoli'))]}

    def dati(self):
        """Da chiamare alla fine. Una scena è riutilizzata se in questa esecuzione non è stato prodotto nulla per lei."""
        M = F.Film(self.M.cartella, self.M.radice); ora = self._segni(M); nuovo = lambda p: ora.get(p) is not None and ora[p] != self.prima.get(p); R = []
        for s in M.scene:
            ev = [e for e in comune.events(os.path.join(s.lavoro, 'registri', 'rendering.jsonl')) if e['event'] == 'render'] if s.tipo == '3d' else []; qui = [e for e in ev if e['at'] >= self.t0]
            r = dict(id=s.id, tipo=s.tipo, calcolate=len(qui), secondi=sum(e['s'] for e in qui), riprese=0, risparmio=0, senza_misura=0, montaggio=0, finita=s.finita()); R.append(r)
            if s.tipo == '3d':
                fatte = {(e['k'], e['g']) for e in qui}; tempi = {(e['k'], e['g']): e['s'] for e in ev if e.get('campioni') == s.campioni}; manca = set(s.mancano())
                for i in s.immagini():
                    if i in fatte or i in manca and not s.video(): continue
                    r['riprese'] += 1; r['risparmio'] += tempi.get(i, 0); r['senza_misura'] += i not in tempi
            clip, scritte = s.dove('spezzone', '.json'), 'sottotitoli' in s.fonti() and s.dove('sottotitoli', '.json')
            r['come'] = ('3D ricalcolato' if qui else 'rimontata, 3D riutilizzato' if s.tipo == '3d' else 'rimontata') if qui or nuovo(clip) else 'solo sottotitoli' if scritte and nuovo(scritte) else 'riutilizzata' if r['finita'] else 'non completata'
            for l, p in (('spezzone', clip), ('sottotitoli', scritte)):
                if p and ora.get(p) is not None and not nuovo(p): r['montaggio'] += (s.sigillo(l) or {}).get('secondi', 0)
        return dict(film=M, scene=R, secondi=max(0, time.time() - self.t0), lavorato=any(nuovo(p) for p in ora) or any(r['calcolate'] for r in R), spazio=spazio(M))

    def righe(self, d):
        R = d['scene']; tot = lambda k, L=R: sum(r[k] for r in L); usate = [r for r in R if r['come'] == 'riutilizzata']; rifatte = [r for r in R if r['come'] not in ('riutilizzata', 'non completata')]; male = [r for r in R if r['come'] == 'non completata']
        L = ['QUESTA ESECUZIONE', f'  Tempo totale: {Q.orologio(d["secondi"])}, dall\'avvio del motore (esclusa la verifica iniziale di Blender)']
        L += [f'  Scene riutilizzate: {len(usate)} su {len(R)}' + (f' ({", ".join(r["id"] for r in usate)})' if usate else ''), f'  Scene rifatte: {len(rifatte)} su {len(R)}'] + [f'    {r["id"]}: {r["come"]}' + (f', {r["calcolate"]} immagini' + (f', {r["riprese"]} già pronte' if r['riprese'] else '') if r['calcolate'] else '') for r in rifatte]
        if male: L.append(f'  Scene non completate: {len(male)} ({", ".join(r["id"] for r in male)})')
        L.append(f'  Immagini 3D calcolate: {tot("calcolate")}' + (f', in {Q.orologio(tot("secondi"))} di scheda video' if tot('calcolate') else '') + f'. Riutilizzate: {tot("riprese")}')
        ris, mon, senza = tot('risparmio'), tot('montaggio'), tot('senza_misura'); misurate = tot('riprese') - senza
        L.append(f'  Tempo risparmiato: {Q.orologio(ris + mon)}' + (f' (3D {Q.orologio(ris)}, montaggio {Q.orologio(mon)})' if ris and mon else ''))
        if senza: L.append(f'    Non conta {senza} immagini 3D riprese da un altro calcolo: il loro tempo non è registrato' + ('' if misurate else ' qui') + '.')
        S = d['spazio']; g = lambda b: f'{b / 1e9:.2f} GB' if b >= 1e9 else f'{b / 1e6:.0f} MB'
        L += [f'  Spazio occupato dalla produzione: {g(sum(v for k, v in S.items() if k != "superati"))}'] + [f'    {n}: {g(S[k])}' for k, n in (('calcolo', 'immagini 3D'), ('finali', 'fotogrammi finiti'), ('altro', 'spezzoni, audio e registri'), ('pacchetti', 'pacchetti e file sorgente'), ('video', 'video consegnati, compresi i precedenti'))]
        return L + ([f'    Di questi, {g(S["superati"])} sono di versioni superate: LIBERA SPAZIO può toglierli, se lo confermi.'] if S['superati'] else [])

    def chiudi(self, dire, rapporto=True):
        """Mostra il resoconto e lo mette nel RAPPORTO, sotto l'esito. Un problema qui non deve far fallire un film riuscito."""
        try:
            d = self.dati()
            if not d['lavorato']: return
            L = self.righe(d); dire(''); [dire('  ' + r) for r in L]; p = os.path.join(d['film'].radice, 'VIDEO', d['film'].nome + '-RAPPORTO.txt')
            if not rapporto: return
            with open(p, encoding='utf-8-sig') as f: t = f.read()
            if t.count('\nSCENE\n') != 1: return
            with open(p + '.tmp', 'w', encoding='utf-8-sig', newline='\r\n') as f: f.write(t.replace('\nSCENE\n', '\n' + '\n'.join(L) + '\n\nSCENE\n'))
            os.replace(p + '.tmp', p)
        except (OSError, F.Errore, KeyError, ValueError) as e: dire(f'  Il resoconto dell\'esecuzione non è nel RAPPORTO: {e}')


def spazio(M):
    """Byte della sola produzione M, per tipo. Le altre produzioni nella stessa cartella non contano."""
    S = dict(calcolo=0, finali=0, altro=0, pacchetti=0, video=0); base = os.path.join(M.radice, 'produzioni')
    for b, _, N in os.walk(M.lavoro):
        c = next((x for x in os.path.relpath(b, M.lavoro).split(os.sep) if x.startswith(('calcolo-', 'finali-'))), ''); k = c.split('-')[0] or 'altro'
        for n in N: S[k] += os.path.getsize(os.path.join(b, n))
    S['pacchetti'] = Q.grandezza(M.cartella) + Q.grandezza(M.cartella + '.precedenti')
    for n in os.listdir(base) if os.path.isdir(base) else []:
        if not n.lower().endswith('.zip'): continue
        try:
            with zipfile.ZipFile(os.path.join(base, n)) as z: x = pacchi.dentro_zip(z); suo = bool(x) and x[1].get('nome') == M.nome
        except (OSError, zipfile.BadZipFile, ValueError, KeyError): continue
        S['pacchetti'] += os.path.getsize(os.path.join(base, n)) if suo else 0
    V = os.path.join(M.radice, 'VIDEO'); mio = re.compile(re.escape(M.nome) + r'(-con-sottotitoli)?(-\d{8}-\d{6}(-\d+)?)?\.mp4|' + re.escape(M.nome) + r'(\.srt|-provino\.png|-RAPPORTO\.txt)')
    for d in (V, os.path.join(V, 'precedenti')): S['video'] += sum(os.path.getsize(os.path.join(d, n)) for n in os.listdir(d) if mio.fullmatch(n)) if os.path.isdir(d) else 0
    return dict(S, superati=sum(map(Q.grandezza, Q.superati(M))))
