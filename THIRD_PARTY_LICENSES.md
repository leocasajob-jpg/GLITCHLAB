# Third-party code and assets

| What | Where | License | Source |
|---|---|---|---|
| Remotion + @remotion/* packages | node_modules (npm) | Remotion License: free for individuals and companies of up to 3 people; larger companies need a company license (remotion.dev/license) | remotion-dev/remotion |
| Remotion agent skills | `.agents/skills/` (`.claude/skills` symlink) | Remotion (official), pinned in `skills-lock.json` | github.com/remotion-dev/skills |
| Remocn components (41 items + libs) | `src/vendor/remocn/` | MIT, © 2026 Remocn (`src/vendor/remocn/LICENSE`) | github.com/Remocn/remocn |
| @paper-design/shaders-react | npm (used by Remocn shader backgrounds) | Apache-2.0 | npm |
| three, @react-three/fiber, @react-three/drei | npm | MIT | npm |
| Google Fonts (17 families) | `public/fonts/google/` | SIL Open Font License 1.1 / Apache-2.0 (per family) | fonts.google.com via @remotion/google-fonts |

Local patches to vendored code are marked `GLITCHLAB patch` (`src/vendor/remocn/lib/remocn/canvas-presentation.tsx`).

Evaluated and not installed: `av/remotion-bits` (package.json says MIT but the repo has no LICENSE file); `shadcn-labs/snapcn` (MIT, aimed at product demos, overlaps with Remocn).

## Production assets: `public/productions/ps-origins/`

| File | Subject | Author | License | Source |
|---|---|---|---|---|
| `scph1000.png` (cut out from `PlayStation-SCPH-1000-with-Controller.jpg`) | PlayStation SCPH-1000 + controller | Evan-Amos | Public domain | commons.wikimedia.org/wiki/File:PlayStation-SCPH-1000-with-Controller.jpg |
| `controller.png` (cut out) | Original PlayStation controller | Evan-Amos | Public domain | commons.wikimedia.org/wiki/File:PSX-Original-Controller.jpg |
| `memcard.png` (cut out) | PlayStation Memory Card | Evan-Amos | Public domain | commons.wikimedia.org/wiki/File:PSX-Memory-Card.jpg |
| `motherboard.jpg` | SCPH-1000 PU-7 mainboard | Evan-Amos | Public domain | commons.wikimedia.org/wiki/File:Sony-PlayStation-SCPH-1000-Motherboard-Top.jpg |
| `proto-hero.jpg`, `proto-tray.jpg` | Nintendo PlayStation (SNES-CD) prototype | Mats Lindh | CC BY 2.0 | commons.wikimedia.org/wiki/File:Nintendo_Playstation_Prototype_(26398121058).jpg and (26398122268).jpg |
| `kutaragi.jpg` | Ken Kutaragi, Game Developers Choice Awards 2014 | Official GDC | CC BY 2.0 | commons.wikimedia.org/wiki/File:Ken_Kutaragi_-_Game_Developers_Choice_Awards_2014_(cropped).jpg |
| `score.wav` | Original score and sound design | GLITCHLAB, synthesised by `scripts/ps-origins-score.py` (no samples) | Project-owned | this repo |

CC BY 2.0 images are credited on screen while they appear and above. They were graded, cropped and composited (changes made). "PlayStation", "Sony" and "Nintendo" are trademarks of their owners. They appear on the hardware photographed and are used descriptively in a documentary context. No logos were recreated.
