# Tekken 3 on PS1 Shouldn't Have Worked (tekken3-ps1)
updated: 2026-12-12  stage: final 1440p60 master delivered (9:17); 4K optional with RES=2160
format: 1920x1080 layout @60fps rendered --scale=4/3 -> 2560x1440, 9:17.0 (33422 f). comps: Tekken3PS1, T3-Shot (cache source), T3-* scene previews
files: beats.json (script + shot list, single source of truth), timeline.json (generated), footage.ts, prerender.json (generated)
footage: 30 clips from 3 World of Longplays longplays, scripts/tekken3/clips.json (provenance, timestamps); files gitignored
deliverables: exports/tekken3-ps1/ (SCRIPT, SRT, manifest, sources, limitations, shorts plan, description, QA); out/tekken3-ps1/

## Locked decisions
- look: black/graphite, red #D8261C, orange #FF7A1A, blue #2F8CFF; grain 0.05 + vignette on non-gameplay shots
- narration: GLITCHLAB channel voice (Chatterbox MIT + scripts/agent/voice/glitchlab-narrator-ref.wav), moods per beat, -20 LUFS per line, never time-stretched
- music: synthesised score; ducking in Tekken3Doc.tsx (score ~10.5 dB under voice, ~13 dB with game sound)
- gameplay: authentic only (World of Longplays), credited on screen + end card + description; game audio -20 LUFS per clip
- 3D: ThreeCanvas dpr=1; every 3D shot cached once in public/tekken3/prerender (scripts/tekken3/prerender.py)
- Gon reduced to ~18 s (third-party rights doubt), see MISSING_AND_LIMITATIONS.md

## Pipeline
scripts/agent/voice/narrate.py -> timeline.py -> check_black.py -> music.py -> prerender.py -> preview.sh (720p QA) -> render_parts.sh 0 1 2 3 (RES=1440 default) ->
render --codec=wav mix-raw.wav -> master.sh -> deliverables.py

## Open
- [x] 1440p master: -14.1 LUFS, -1.2 dBTP, 33422 frames (QA.md)
- [ ] Shorts and thumbnail: not in scope (cover already done)
- [ ] remaining [check] items in exports/tekken3-ps1/SOURCES.md (dev time, timeline dates)

## Facts verified: see exports/tekken3-ps1/SOURCES.md
