---
name: glitchlab-local-render
description: Prepares GLITCHLAB 3D scenes for the user's Windows PC, which renders them on its AMD graphics card, composites, edits and exports with one double click. Load it whenever a video has Blender or 3D scenes, when a PC render package (ZIP) must be made or updated, or when the user sends a RAPPORTO or DA-INVIARE.txt file.
---

# Local Render

The cloud prepares, the PC renders. In the cloud render only test frames, never a whole Blender film. Answer the user in Italian.

## 1. Start

1. Read `scripts/local-render/README.md` (production format, tools, tests).
2. Hardware limits: `python3 scripts/local-render/profilo.py`. It reads `scripts/local-render/profili/locale.local.json` if it exists, otherwise the
   cautious `generico.json`. The cloud machine is temporary, so the local file is usually missing: take the values from the user's private notes, from a
   RAPPORTO they sent, or ask once for the graphics card and its memory; write the file (format in `generico.json`) and run the command again.
3. **The local profile and any detail of the user's PC (models, memory, drivers, measured times) are private**: never in a commit, a document of this
   repository, a commit message or a public page. Git ignores `*.local.json`, and `publish-check.sh` stops on it.

## 2. Build a production

1. Storyboard and sound plan first; the user approves the pictures before the long render.
2. One folder outside the repository: scene `.blend` (textures and fonts packed), passes, composition, overlays, sound, `produzione.json`.
3. Render a few full-size frames here and look at them. Estimate with `profilo.py --frames N --passes P`: say that it is an estimate.
4. `pack_production.py`, then test the finished ZIP: a small copy (192x108, 15 frames) through `regista.py --device CPU`, `test/verifica.sh` if the
   engine changed, `gl-review` on the test frames.
5. Deliver. If the user already has Local Render, send only the production ZIP, to drop unopened into `produzioni/`. Send the whole program only when
   the engine changed or they do not have it.

## 3. After the PC run

Read the RAPPORTO first. Quote measured times only, and update the local profile with them. `DA-INVIARE.txt` has the log of a failed run.

## 4. Limits

- AMD only: HIP, HIP RT, OpenImageDenoise. Nothing that needs an NVIDIA card (OptiX, DLSS, CUDA).
- No scipy on the PC: compositions use numpy and `grafica.py`.
- Films with several scenes, or longer than about a minute: use the scene engine, `scripts/scene-render` (read its README). It renders each scene
  on its own, joins them with the official intro and never redoes what did not change. In trial until the user approves the 45 s test on the PC.
- This engine: one scene file per production; the final check keeps the whole film in memory: up to about two minutes of film.
- Presets: preview 16, standard 32 (default), cinematic 64 samples. More samples clean the picture, they do not make it richer.
- No administrator rights, no permanent change to the PC, no paid service.
