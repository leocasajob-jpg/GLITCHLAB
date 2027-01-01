# GLITCHLAB Local Render

The cloud prepares a production (script, 3D scene, voice, effects, titles, subtitles). The user's Windows PC does the rest with one
double click: Blender on the AMD GPU (HIP RT), compositing, editing, sound, export, checks, report. It resumes after any interruption.

| Where | What |
|---|---|
| `pacchetto/` | `AVVIA.bat`, one BAT per preset, `LEGGIMI.txt` |
| `motore/avvia.ps1` | single instance, portable Blender (reused or official download, SHA-256 / CRC-32 / signature), keeps the PC awake |
| `motore/regista.py` | director: unpacks productions, starts and watches the other steps |
| `motore/rendi.py` | GPU step, never falls back to the CPU |
| `motore/componi.py`, `grafica.py` | finished frames, in parallel with the GPU; image library (bloom, vignette, grain, lines, overlays) |
| `motore/finisci.py` | audio mix, H.264 BT.709, checks, report |
| `make_overlays.py` | Remotion transparent PNG sequence to small layers |
| `pack_production.py`, `build_package.sh` | seal a production, build the ZIP for the PC |

Presets: preview 16, standard 32, cinematic 64 samples.

## A production

A folder with `produzione.json` and the files it names:

- `scena`: one `.blend` with every frame animated, textures **and fonts** packed, cameras as objects (`camere` = camera per frame range);
- `passaggi`: name, frame range, hidden objects, override material, Cycles settings. Saved settings are the base of each pass;
- `composizione`: Python file with `needs(f)` and `compose(f, passes, tmp)`; only numpy and `grafica` (no scipy on the PC);
- `grafica`, `sottotitoli`: output of `make_overlays.py`;
- `audio`: WAV, 48 kHz, 16 bit, as long as the film; `stacchi`: frames where a cut is expected;
- `riferimento` (optional): `.npz` with `miniature` (n x 135 x 240 x 3, for 1080p) and `fotogrammi`, to compare the PC's result.

`python pack_production.py FOLDER OUT.zip`, then the ZIP goes in `produzioni/` on the PC. Production data never enters this repository.

## Test before delivery

Run `regista.py` here with `--device CPU` on a small copy (192x108, 15 frames), then the full size with a few real passes, and compare with
Remotion frames. `GL_FFMPEG` points to a Linux FFmpeg. Try: damaged file, killed GPU step, no GPU, closed window, second window.
