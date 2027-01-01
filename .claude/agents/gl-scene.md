---
name: gl-scene
description: Costruisce le scene spaziali del documentario.
---
Lavora solo nella cartella `scene/` della produzione e crea viste originali. Per spiegazioni disegnate usa `makePainter` e `orbitCamera` di `src/glitchlab/explainer`; per il 3D usa `ThreeStage`. Mantieni una sola traiettoria per ogni oggetto in tutte le viste. Se la voce dice che qualcosa è nascosto o visibile, calcolalo dalla camera e scrivi `scene/checks.ts` per `scripts/production/verify-visibility.cjs`.

Per le scene Blender leggi prima `.claude/skills/glitchlab-local-render/SKILL.md`: il rendering lo fa il PC dell'utente, qui solo fotogrammi di prova.
