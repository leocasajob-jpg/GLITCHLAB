# GLITCHLAB · Brand kit ufficiale v1.0

Identità visiva approvata il **13 dicembre 2026**. Tagline: **GAMING. DECODED.**
Regole complete: [`07_GUIDELINES/BRAND_GUIDELINES.md`](07_GUIDELINES/BRAND_GUIDELINES.md) e il PDF impaginato nella stessa cartella.

| Cartella | Contenuto | Uso |
|---|---|---|
| `01_PROFILE/` | `glitchlab-profile-1024.png` | immagine profilo YouTube e TikTok (1024 × 1024) |
| `02_LOGO_SYMBOL/` | `glitchlab-symbol.svg` (trasparente), `glitchlab-symbol-black.svg`, PNG 2048 trasparente e su nero | il simbolo da solo |
| `03_LOGO_LOCKUPS/` | orizzontale e impilato: SVG, PNG trasparente, PNG su nero; `glitchlab-horizontal-white-mono.svg` | banner, intro, overlay, end screen, documenti |
| `04_WATERMARK/` | `glitchlab-watermark-white-512.png` (consigliato), `glitchlab-watermark-color-512.png`, `glitchlab-symbol-white-mono.svg` | filigrana di YouTube e watermark nei video (trasparenti) |
| `05_BANNER/` | `glitchlab-banner-2560x1440.png` (~5 MB) e `.jpg`; `glitchlab-banner-safe-zones.png` | banner del canale; la tavola mostra le zone TV, desktop, tablet e la zona sicura 1546 × 423 |
| `06_ANIMATION/` | `glitchlab-logo-sting-1080p.mp4` (con audio), `glitchlab-logo-sting-alpha-prores4444.mov` (canale alfa, da sovrapporre), `glitchlab-logo-sting.wav` | logo animato di 2,0 s con sound design originale |
| `07_GUIDELINES/` | `GLITCHLAB_Brand_Guidelines.pdf`, `BRAND_GUIDELINES.md` | colori HEX, tipografia, regole d'uso |

## Colori

`#060608` Void Black · `#FF2E7E` Signal Magenta · `#00E0FF` Decode Cyan · `#F4F4F2` Glass White · `#8A8A93` Static Grey (solo testi secondari)

## Caricamento rapido

- **YouTube:** YouTube Studio → Personalizzazione → Branding. Immagine = `01_PROFILE`, banner = `05_BANNER/glitchlab-banner-2560x1440.png`, filigrana video = `04_WATERMARK/glitchlab-watermark-white-512.png`.
- **TikTok:** Profilo → Modifica profilo → Cambia foto = `01_PROFILE/glitchlab-profile-1024.png`.

## Sorgente e rigenerazione

Tutto è generato dal codice, non a mano: `src/glitchlab/branding/LogoFinal.tsx` (simbolo, variante `bold`) e `src/glitchlab/branding/Official.tsx` (wordmark, lockup, watermark, banner, sting).
Per rigenerare il kit: `bash scripts/brand/build_kit.sh`. Audio: `scripts/brand/build_sting_audio.py` (sintesi originale, senza campioni).
