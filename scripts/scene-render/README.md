# GLITCHLAB, motore a scene

Per i documentari lunghi: ogni scena si calcola da sola, poi il film si unisce senza ricodifica. È separato da `../local-render`, che resta
com'è e continua a servire i pacchetti già consegnati. Da lì prende, senza modificarli, `comune.py`, `grafica.py`, `Verifica.cs` e `avvia.ps1`
(quindi la verifica di Blender prima dell'avvio è la stessa).

| File | Cosa fa |
|---|---|
| `motore/film.py` | formato del film e delle scene, impronte, stato di ogni scena |
| `motore/regista.py` | installa i pacchetti, stima, calcola scena per scena, unisce; una scena con un problema non ferma le altre |
| `motore/rendi_scena.py`, `componi_scena.py` | 3D sulla scheda video e fotogrammi finiti, insieme |
| `motore/chiudi.py`, `spezzoni.py`, `audio.py` | spezzoni, sottotitoli, unione, traccia audio, controlli, rapporto; tutto a flusso |
| `motore/gestione.py`, `pacchi.py` | stima, recupero dei render precedenti, pulizia su conferma; ZIP e revisioni |
| `motore/sessione.py` | nel RAPPORTO, che cosa ha fatto quella esecuzione: tempo, scene rifatte e riutilizzate, immagini 3D, tempo risparmiato, spazio |
| `prepara.py`, `costruisci.py` | nel cloud: ZIP di un film (o della sola revisione) e pacchetto per il PC |
| `pacchetto/` | BAT, `LEGGIMI.txt`, `SCELTE.txt` |

## Un film

    film.json            nome, revisione, larghezza, altezza, fps (60), scene, audio, sottotitoli, esportazione, controlli
    condivisi/           file usati da più scene
    scene/<id>/scena.json
    audio/  sottotitoli/

`film.json`, `scene`: elenco ordinato di `{"id", "fotogrammi", "da"}`, in fotogrammi del film; `da` salta l'inizio della scena. Il margine che resta
prima e dopo permette di spostare lo stacco senza rifare il 3D. Una dissolvenza è `{"id", "tipo": "raccordo", "fotogrammi"}` fra due scene: usa il margine.

`scena.json`, per tipo:

- `filmato` e `remotion`: `file`; `"sigla": true` per la sigla ufficiale (intera, mai ricodificata), `"audio": true` per usarne il suono.
  Esportare con `--color-space=bt709`, stesse dimensioni, fps del film (oppure 30 in un film a 60).
- `3d`: `scena` (.blend, anche in `condivisi/`), `composizione` (`compose(f, passaggi, tmp)` come nel motore precedente), `camere`, `passaggi`, `fotogrammi`,
  `inizio`, `stacchi`, `grafica`, `riferimento`, `condivisi`, `stima` `{"campioni", "secondi"}` per immagine.
  - `campioni`: qualsiasi numero, per scena. `fps`: **30 di norma**, oppure 60.
  - Camere, passaggi, stacchi e `fotogrammi` sono in fotogrammi dell'animazione (`fps_animazione`, 30): passare a 60 fps non cambia altro, ma `compose` riceve
    anche mezzi fotogrammi (`50.5`) e i suoi dati devono averli.
  - Texture e font dentro il .blend, oppure dichiarati in `condivisi`: un file usato e non dichiarato ferma la scena.

`audio`: `voce`, `effetti`, `musica`, ognuno un elenco di `{"file", "da" (secondi), "scena", "volume", "curva"}`, WAV a 48 kHz. Con `scena` il tempo si conta
dal suo inizio, quindi il suono la segue. La musica si abbassa da sola sotto la sigla.

`sottotitoli`: `srt` e `grafica` (uscita di `../local-render/make_overlays.py`, numerata in fotogrammi del film).

## Che cosa si rifà

| Cambia | Si rifà |
|---|---|
| file Blender, campioni, fps, camere, file condiviso | 3D di quella scena |
| `composizione`, suoi dati, `grafica` | colori e spezzone; il 3D resta |
| stacco, durata | spezzone |
| sottotitoli | lo spezzone con sottotitoli delle sole scene toccate |
| voce, effetti, musica, ordine delle scene | unione e audio |

Ogni risultato sta in una cartella con la sua impronta: tornando alla versione di prima non si ricalcola nulla. **Nessun render viene cancellato
da solo.** Lo fa soltanto LIBERA SPAZIO, con elenco e conferma scritta. Se cambia il modo di calcolare un'immagine, alzare `CALCOLO`, `COMPOSIZIONE` o `SPEZZONE` in `film.py`.

## Compatibilità

Una cartella con `produzione.json` funziona da sola in `produzioni/`, o come scena dentro un film. RIPRENDI RENDER GIA FATTI copia i passaggi 3D del motore
precedente quando scena, camere, passaggi e campioni sono identici.

## Preparare e consegnare

```bash
python scripts/scene-render/prepara.py FILM FILM.zip                 # primo invio
python scripts/scene-render/prepara.py FILM REVISIONE.zip FILM.zip   # dopo aver alzato "revisione": solo i file cambiati
python scripts/scene-render/costruisci.py FFMPEG_DIR USCITA FILM.zip # pacchetto per il PC; FFMPEG_DIR da ../local-render/fetch_ffmpeg.py
```

I film non entrano mai in questo repository.

## Prove

```bash
python scripts/scene-render/test/prova.py                                     # formato, impronte, pacchetti, pulizia: nessun programma esterno
GL_FFMPEG=DIR python scripts/scene-render/test/completa.py --blender CMD --python PYTHON_CON_BPY NUOVA   # catena vera in miniatura, con chiusure forzate
GL_FFMPEG=DIR python scripts/scene-render/test/limiti.py --blender CMD NUOVA   # spazio insufficiente, chiusure durante montaggio e unione; dopo completa.py
GL_FFMPEG=DIR scripts/scene-render/test/windows.sh PWSH PYTHON_CON_BPY FFMPEG_WINDOWS FILM.zip NUOVA    # lanciatore, serve PowerShell per Linux
```

`GL_FFMPEG` è il FFmpeg di Linux (npm `@remotion/compositor-linux-x64-gnu`), lo stesso motivo per cui non c'è un filtro `overlay` né video grezzo in ingresso.
