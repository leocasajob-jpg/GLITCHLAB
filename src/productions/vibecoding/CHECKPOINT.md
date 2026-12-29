# vibecoding: "If AI Writes the Code, Who Makes the Game Fun?"
- Script: `beats.json` (67 lines, text identical to the brief). Cut: `scripts/vibecoding/edit.py` (shots and cues by spoken phrase). Never hand-edit `timeline.json`.
- Rebuild after any voice or edit change: `words.py` (venv) -> `timeline.py` -> `sfx.py` (venv) -> `docs.py`; clips: `clipplan.py` -> `extract.py vibecoding`.
- Graphics: `kit.tsx` (primitives), `g1.tsx` ch1-3, `g2.tsx` ch4-6, `g3.tsx` ch7-8, `VibeCodingDoc.tsx` (assembly). QC sheets: `scripts/vibecoding/sheet.py` + `scripts/agent/stills.mjs`.
- Episode rules from the brief: intro after chapter 1 ("second run?"), no music, silences in `timeline.py` PAUSE, nothing published.
- Diagrams only for Spaceshooter 3, A Ultima Chama, BX3D (sites blocked by network policy); Slotbound = official Steam trailer/stills; ch7-8 = the creator's own game captured with an empty test save.
- 2026-12-29: 4K master done and checked (`exports/vibecoding/TECH_REPORT.md`). Inside a `<Sequence>` here `useVideoConfig()` gives the film length: use `ShotLen` for shot-long moves.
