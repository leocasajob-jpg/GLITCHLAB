# GLITCHLAB Local Render

The cloud prepares a production (script, 3D scene, voice, effects, titles, subtitles). The user's Windows PC does the rest with one
double click: Blender on the AMD GPU (HIP RT), compositing, editing, sound, export, checks, report. It resumes after any interruption.

| Where | What |
|---|---|
| `pacchetto/` | `AVVIA.bat`, one BAT per preset, `LEGGIMI.txt` |
| `motore/avvia.ps1` | single instance, checks everything, keeps the PC awake |
| `motore/Verifica.cs` | checks Blender's files before Blender is ever run; compiled by `avvia.ps1` |
| `motore/regista.py` | director: unpacks productions, starts and watches the other steps |
| `motore/rendi.py` | GPU step, never falls back to the CPU |
| `motore/componi.py`, `grafica.py` | finished frames, in parallel with the GPU; image library (bloom, vignette, grain, lines, overlays) |
| `motore/finisci.py` | audio mix, H.264 BT.709, checks, report |
| `make_overlays.py` | Remotion transparent PNG sequence to small layers |
| `profilo.py`, `profili/` | hardware limits: `generico.json` is public, `locale.local.json` is private and ignored by Git |
| `pack_production.py`, `build_package.sh` | seal a production, build the ZIP for the PC |

Presets: preview 16, standard 32, cinematic 64 samples.

## What is checked before anything runs

1. Engine and FFmpeg: SHA-256 of every file against `impronte.json`, and no extra file. FFmpeg's origin: `fetch_ffmpeg.py`.
2. Blender, first time: size and CRC-32 of every file against the index of the official ZIP, read from download.blender.org, no extra file, valid
   digital signature of `blender.exe`. No internet or no index: it stops, nothing runs. A full download is also checked with the official SHA-256.
3. Blender, later: SHA-256 of every file against the list stored the first time, offline.

CRC-32 finds damage and mistakes, not a deliberate forgery: for that, remove the reused copy and let it download the ZIP (SHA-256).

## A production

A folder with `produzione.json` and the files it names:

- `scena`: one `.blend` with every frame animated, textures **and fonts** packed, cameras as objects (`camere` = camera per frame range);
- `passaggi`: name, frame range, hidden objects, override material, Cycles settings. Saved settings are the base of each pass;
- `composizione`: Python file with `needs(f)` and `compose(f, passes, tmp)`; only numpy and `grafica` (no scipy on the PC);
- `grafica`, `sottotitoli`: output of `make_overlays.py`;
- `audio`: WAV, 48 kHz, 16 bit, as long as the film; `stacchi`: frames where a cut is expected;
- `riferimento` (optional): `.npz` with `miniature` (n x 135 x 240 x 3, for 1080p) and `fotogrammi`, to compare the PC's result.

`python pack_production.py FOLDER OUT.zip`, then the ZIP goes in `produzioni/` on the PC. Production data never enters this repository.

## Tools

```bash
python3.13 -m venv VENV && VENV/bin/pip install -r scripts/local-render/requirements.txt
python3 scripts/local-render/fetch_ffmpeg.py FFMPEG_DIR
scripts/local-render/build_package.sh FFMPEG_DIR OUT_DIR production.zip
```

## Test before delivery

`test/verifica.sh` proves that Blender never runs unchecked (needs PowerShell for Linux, `pwsh`). Then run `regista.py` here with
`--device CPU` on a small copy (192x108, 15 frames), then the full size with a few real passes, and compare with Remotion frames.
`GL_FFMPEG` points to a Linux FFmpeg (npm `@remotion/compositor-linux-x64-gnu`). Try: damaged file, killed GPU step, no GPU, closed window,
second window. Wine runs `ffmpeg.exe` and the BAT files only with a clean environment (`env -i`).
