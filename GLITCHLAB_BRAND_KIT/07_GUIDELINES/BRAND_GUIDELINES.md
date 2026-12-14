# GLITCHLAB · Brand guidelines v1.0

**Approvato il 13 dicembre 2026.** Questa è l'identità visiva ufficiale di GLITCHLAB: il riferimento per ogni video, Short, thumbnail, banner e progetto futuro.

**Tagline:** `GAMING. DECODED.`

---

## 1. Il simbolo

Una fiaschetta da laboratorio con dentro il liquido digitale, in cui è immerso il monogramma **GL**.

| Elemento | Significato |
|---|---|
| Fiaschetta (vetro bianco, bordo spesso) | il laboratorio: sperimentare, analizzare, smontare i giochi |
| Liquido magenta con superficie a pixel | la materia digitale dei videogiochi |
| Monogramma **GL** in ciano | l'identità: GLITCHLAB, immersa nel contenuto |
| Sdoppiamento magenta/ciano + un taglio spostato | il glitch, controllato: il segnale che viene decodificato |
| Bolle quadrate | l'esperimento in corso |

L'angolo in alto a sinistra della **G** è tagliato con la stessa inclinazione della parete della fiaschetta (27,4°): lettere e vetro sono un unico disegno.

Il simbolo **non si ridisegna, non si ricolora e non si riproporziona**. La geometria è nel codice: `src/glitchlab/branding/LogoFinal.tsx` (variante `bold`).

## 2. Versioni del logo

| Versione | File | Quando usarla |
|---|---|---|
| Simbolo | `02_LOGO_SYMBOL/` | immagine profilo, avatar, icona, sticker, angoli delle thumbnail |
| Orizzontale | `03_LOGO_LOCKUPS/glitchlab-horizontal*` | banner, intro, overlay, sovraimpressioni, documenti |
| Impilata | `03_LOGO_LOCKUPS/glitchlab-stacked*` | formati quadrati o verticali, end screen, fine dello sting |
| Mono bianco | `04_WATERMARK/`, `*-white-mono.svg` | watermark nei video, sopra immagini, stampa a un colore |

Nella versione orizzontale la base della scritta GLITCHLAB è allineata alla base del monogramma GL, e l'altezza delle lettere è la stessa.

## 3. Colori

| Nome | HEX | RGB | Uso |
|---|---|---|---|
| **Void Black** | `#060608` | 6, 6, 8 | sfondo, sempre dominante |
| **Signal Magenta** | `#FF2E7E` | 255, 46, 126 | liquido, "LAB", eco sinistra del glitch, accenti |
| **Decode Cyan** | `#00E0FF` | 0, 224, 255 | monogramma GL, "DECODED.", eco destra del glitch |
| **Glass White** | `#F4F4F2` | 244, 244, 242 | vetro, "GLITCH", testi principali |
| Static Grey | `#8A8A93` | 138, 138, 147 | solo testi secondari ed etichette |

**Proporzioni indicative:** nero 70% · bianco 15% · magenta 10% · ciano 5%.

Lo sdoppiamento è sempre **magenta a sinistra, ciano a destra**. Non si aggiungono altri colori al logo.

## 4. Tipografia

| Ruolo | Carattere | Regole |
|---|---|---|
| Logo e monogramma | **GL Block Bold** (lettering su misura) | solo per il logo; non è un font: è geometria vettoriale. Asta = 26% dell'altezza; C, G e A tagliate a 27,4° come la parete della fiaschetta |
| Tagline, etichette, dati, timecode | **JetBrains Mono** Bold 700 / Regular 400 | sempre maiuscolo, spaziatura +0,3 em per la tagline |
| Titoli e testi in video e thumbnail | **Space Grotesk** Bold 700 / Medium 500 | titoli brevi, frasi in maiuscolo/minuscolo per i sottotitoli |

JetBrains Mono e Space Grotesk sono gratuiti (SIL Open Font License 1.1) e sono già nel progetto (`src/glitchlab/theme.ts`).

## 5. Spazio di rispetto e dimensioni minime

- **X** = altezza del monogramma GL (nella versione orizzontale coincide con l'altezza della scritta).
- Spazio libero minimo intorno al logo: **½ X** su ogni lato. I file del kit includono già circa 0,8 X.

| Versione | Minimo digitale |
|---|---|
| Simbolo | 32 px (sotto i 48 px il monogramma non si legge più: riconoscono la sagoma e i colori) |
| Orizzontale | 200 px di larghezza |
| Impilata | 140 px di larghezza |
| Watermark YouTube | file 512 × 512; YouTube lo mostra a circa 150 px |

## 6. Regole d'uso

**Sì**
- Su nero o su fondi scuri e uniformi.
- Sopra un video: versione mono bianca, opacità 70–85%, in basso a destra, margine pari al 3% dell'altezza del fotogramma.
- Il glitch solo come nel logo: uno sdoppiamento e un taglio. In movimento, raffiche brevi (massimo 6 fotogrammi) solo nelle transizioni.

**No**
- Deformare, stirare, ruotare o inclinare il logo.
- Ricolorarlo, invertire magenta e ciano, applicare gradienti, ombre, contorni o bagliori aggiuntivi.
- Togliere lo sdoppiamento o il taglio dalla versione a colori.
- Usare la versione a colori su fondi chiari o immagini affollate (usare la mono o una base nera).
- Riscrivere GLITCHLAB con un font: si usa solo il file del logo.
- Separare il monogramma GL dalla fiaschetta: GL da solo non è il logo.
- Animare il logo con effetti diversi dallo sting ufficiale.

## 7. Tagline e tono

`GAMING. DECODED.` sempre in maiuscolo, in JetBrains Mono Bold, con "GAMING." in Glass White e "DECODED." in Decode Cyan. Non si traduce e non cambia punteggiatura.

**Tono:** editoriale, curioso, preciso, cinematografico. Un laboratorio che analizza e racconta, non una squadra eSport: niente fiamme, lame, scudi, scritte inclinate aggressive o neon multicolore.

## 8. Motion e suono

- **Logo sting** (`06_ANIMATION/`): 2,0 s, 30 fps. Il vetro si disegna con un lampo glitch, il liquido sale a scatti, le bolle salgono, il GL si compone a pixel, colpo glitch e comparsa di GLITCHLAB. L'ultimo fotogramma è il logo impilato ufficiale.
- **Logo sonoro:** il "ping" a due note **Mi5 → Si5** (E5 → B5). Si usa in ogni momento di brand. Tutto il suono è sintetizzato da zero, senza campioni (`scripts/brand/build_sting_audio.py`).
- Volume dello sting: circa −14 LUFS, picco −5 dBFS.

## 9. Banner YouTube

2560 × 1440 px. Testi in inglese, come il canale: tagline `GAMING. DECODED.` e argomenti `STORIES · TRIVIA · RETRO GAMING · ANALYSIS`. Logo, tagline e argomenti stanno nella **zona sicura 1546 × 423 px** al centro, visibile su ogni dispositivo. Il resto (fiaschetta fantasma, righelli, onda a pixel) è decorazione senza testo che si vede solo su desktop e TV. Controllo: `05_BANNER/glitchlab-banner-safe-zones.png`.

## 10. File del kit

```
GLITCHLAB_BRAND_KIT/
  01_PROFILE/       glitchlab-profile-1024.png            (YouTube e TikTok)
  02_LOGO_SYMBOL/   glitchlab-symbol(.svg|-black.svg) · PNG 2048 trasparente e su nero
  03_LOGO_LOCKUPS/  orizzontale e impilato: SVG, PNG trasparente, PNG su nero, SVG mono bianco
  04_WATERMARK/     watermark 512 a colori e bianco (PNG trasparente) · SVG mono
  05_BANNER/        banner 2560×1440 (PNG e JPG) · tavola zone sicure
  06_ANIMATION/     sting 1080p MP4 · ProRes 4444 con alfa · audio WAV
  07_GUIDELINES/    questo documento · PDF impaginato
```

Per rigenerare tutto: `bash scripts/brand/build_kit.sh`.
