# Libreria di asset

Strumenti generici per conservare, ritrovare e riusare gli asset 3D, i materiali, le luci, le camere, i colori, i suoni e la grafica dei video.
I contenuti stanno in un repository privato separato (`glitchlab-assets`, accanto a questo, oppure dove dice `GLITCHLAB_ASSETS`). Qui non ci sono nomi di video né asset.
Nessun comando carica file in rete. Gli unici download sono quelli richiesti da `polyhaven` e `scarica`.

## Ogni giorno

```bash
L="python3 scripts/library/libreria.py"
$L proposta video.json --scrivi riuso.md   # PRIMA di ogni produzione: che cosa si riusa, che cosa si adatta, che cosa manca
$L cerca "muro bagnato" --distanza 5
$L scarica tavolo@1 sedia@1                 # solo gli asset scelti, con controllo delle impronte
$L raccogli slug --cartella DIR --blend scena.blend --blender BLENDER   # a fine produzione: i candidati nuovi
$L approva slug tutti --tranne x           # solo dopo il sì dell'utente; resta sul disco locale
$L controlla                               # prima di ogni commit della libreria
python3 scripts/library/copia.py salva LIBRERIA CARTELLA    # backup completo
```

`video.json`: `{"titolo": "...", "scene": [{"nome": "Cucina", "distanza_m": 4, "serve": ["tavolo", "sedia di legno"]}]}`

Il fascicolo di una produzione nuova mette i pezzi riusabili in `asset/<id>/` con un `asset.json`, oppure lascia in Blender una collezione per pezzo,
con nome, categoria e descrizione nella proprietà `gl_scheda`. `raccogli` trova entrambi e salta ciò che viene già dalla libreria.

## Nelle scene

```python
from usa import Libreria; import regia, colore
LIB = Libreria(); R = LIB.dati('nome-ricetta@1')
LIB.modulo('tavolo@1').costruisci(coll)              # codice nostro
LIB.metti(coll, 'sedia@1'    , (2, 0, 0), 35)        # modello esterno, origine a terra, gradi
regia.applica_luce(LIB, LIB.dati(R['luce']), scena)
regia.applica_camera(LIB.dati(R['camera']), scena, origine=(0, 0, 0), ruota=0, fotogrammi=240)
LIB.blocca('slug')                                   # asset, versioni, impronte e programmi: il video si rifà identico
```

Un nome senza versione prende la più recente. Nelle produzioni si scrive sempre la versione.

## Schede

`asset.json` si scrive a mano: nome, categoria, tipo, descrizione, parole, ingresso, dipendenze. Il resto è calcolato da `misura.py`, `anteprime.py` e `schede.py`.

| Campo | Come nasce |
|---|---|
| `impronta` | SHA-256 di tutti i file. Una versione registrata in Git non cambia più: si crea la successiva, con `sostituisce` |
| `qualita.distanza_min_m` | Distanza a cui un pixel del video 1920 (obiettivo 35 mm) vede un punto di texture. Per gli asset senza texture è un giudizio a vista, e lo dice |
| `memoria_mb` | Picco dichiarato da Cycles durante la prova, meno il set vuoto |
| `costo` | Tempo di un fotogramma pieno dell'asset diviso il tempo di una sfera grigia; per luci e ricette, diviso lo stesso set con luce uniforme. Stessa macchina, stessi campioni: confronta asset, non prevede i secondi |
| `dipendenze` | Altri asset con versione esatta e programmi con cui è collaudato (`5.3` accetta `5.3.x`; un'altra serie dà un avviso) |

Licenze ammesse: nostra, CC0, CC BY 4.0 (il credito esce da solo nella proposta), OFL per i caratteri, QAL. Non commerciali, editoriali, assenti o estratte da giochi: respinte.

## Limiti

- Massimo 10 MB per file in Git. I file esterni stanno solo nella cache e nel backup; quelli senza indirizzo di download anche in `esterni/file/`, se la licenza permette la copia.
- Le texture generate dal codice sono identiche solo con le stesse versioni dei programmi: l'impronta segnala ogni differenza.
- I suoni vogliono scipy: si generano nel cloud, non nel Blender portatile del PC.
- Poly Haven è l'unica fonte con download automatico. Le altre passano da `esterni.aggiungi`, dichiarando licenza, autore, pagina e data.

## Che cosa sta nella libreria e non qui

- `set_prova.py` (facoltativo): il set in cui si fotografano luci, camere, ricette ed effetti. Senza, si usa un banco generico di blocchi e sfere.
- `sinonimi.json` (facoltativo): gruppi di parole con lo stesso significato, da aggiungere a quelli comuni della ricerca.

## Collaudo

Le prove si costruiscono da sole una libreria finta (`test/finta.py`): non serve accesso al repository privato né alla rete.

```bash
python3 scripts/library/test/prova.py [--blender PYTHON-CON-BPY]      # vogliono numpy e Pillow; con --blender anche misure e anteprime 3D
python3 scripts/library/test/raccolta.py      # la raccolta non cancella nulla fuori da candidati/
python3 scripts/library/test/finta.py CARTELLA && NODE_PATH=$(npm root -g) node scripts/library/test/catalogo.cjs CARTELLA/CATALOGO.html CARTELLA
```
