# Tekken 3 on PS1 Shouldn't Have Worked (tekken3-ps1)
updated: 2026-12-11  stage: delivered (pending authentic gameplay)
format: 1920x1080 layout @60fps rendered --scale=2 -> 3840x2160, 9:18.7 (33523 f). comps: Tekken3PS1, T3-* scene previews
files: beats.json (script + shot list, single source of truth), timeline.json (generated), footage.ts (clip/archive manifest)
deliverables: exports/tekken3-ps1/ (SCRIPT, SRT, manifest, sources, limitations, shorts, description); out/tekken3-ps1/ (MP4, narration.wav)

## Locked decisions
- look: black/graphite, red #D8261C, orange #FF7A1A, blue #2F8CFF; grain 0.05 + vignette on non-gameplay shots
- narration: Kokoro-82M am_michael, speed 1.0 (quote 0.94), public/tekken3/vo/<beat>.wav, 1310 words
- music: synthesised score (scripts/tekken3/music.py) 100 BPM D minor; SFX synthesised; ducking in Tekken3Doc.tsx
- gameplay: never faked; missing clips render a labelled slate (Gameplay.tsx Slate)
- 3D: ThreeCanvas dpr=1 (3D at 1080p inside the 4K master, ~3x faster render)

## Pipeline
tts.py [ids] (or vo_measure.py after a human read) -> timeline.py -> music.py -> render (scripts/tekken3/render_parts.sh 0 1 2 3)
-> mux + loudnorm -14 LUFS/-1 dBTP -> deliverables.py

## Open
- [ ] user supplies G01-G29, G32 in public/tekken3/footage/ then full re-render
- [ ] gameplay share 59% with clips (target 65%): re-lead b13, b20, b45, b46 with gameplay
- [ ] verify [check] items in exports/tekken3-ps1/SOURCES.md on the live pages

## Facts verified: see exports/tekken3-ps1/SOURCES.md
