---
name: glitchlab-library
description: Searches the private GLITCHLAB asset library (3D models, materials, lights, cameras, colour grades, sounds, technical graphics) before every production, proposes what to reuse, and collects the new assets at the end for the user's approval. Load it at the start of every documentary, pilot or Short, whenever a 3D object, material, light, camera move, grade or sound is needed, and at the end of a production.
---

# GLITCHLAB asset library

Answer the user in Italian. Tools: `scripts/library` (read its `README.md` once). Contents: private repository `glitchlab-assets`,
cloned next to this one; if it is missing, add it to the session and clone it. If it cannot be reached, say so and go on without it.

## 1. Before every production: reuse first

1. Turn the plan into `{"titolo", "scene": [{"nome", "distanza_m", "serve": [...]}]}`: one short name per need, in Italian or English.
2. `python3 scripts/library/libreria.py proposta plan.json --scrivi reuse.md`
3. Show the user the table: RIUSA (reuse), ADATTA (reuse with a limit, such as a camera too close), CREA (missing). Look at the preview
   of every asset you propose. Same asset in many videos is fine for places and props, not for the subject of the video.
4. Download only the chosen ones (`scarica`) and take them with `usa.Libreria`, always with the version (`name@1`).

Never fill the library in advance: an asset is created only because a real video needs it.

## 2. During the production

- Lights, cameras, grades and recipes are data: `regia.py` and `colore.py` apply them. Save a new one the same way.
- New external asset: free, commercial use allowed, source and author known. Poly Haven through `libreria.py polyhaven`; other sources
  need the licence page read first. Never NC, editorial, unknown, or extracted from games.
- Keep each new reusable piece in its own Blender collection with `gl_scheda` (name, category, description), or in `asset/<id>/`.
- End with `LIB.blocca('<slug>')`, so the video can be rebuilt identically.

## 3. After the production: grow, with permission

1. `libreria.py raccogli <slug> ...`, then show the user `candidati/<slug>/TAVOLA.html`, sizes and licences.
2. Wait for the user's choice. `approva` only those names; then `schede`, `controlla`, `catalogo`.
3. `controlla` must report no error. Commit in the library repository, show the file list, push only after a yes to that list.

An improved asset is a new version with `sostituisce`; a registered version never changes. Backup: `scripts/library/copia.py salva`,
after every approved growth, handed to the user because the cloud machine is temporary.
This repository is public: names of unreleased videos and library contents never go in it.
