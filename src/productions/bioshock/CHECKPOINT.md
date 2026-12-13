# BioShock Is Back: The Dark History of Rapture (bioshock)
updated: 2026-12-13  stage: build
format: 1920x1080 60fps layout, master 2560x1440 (--scale=4/3), ~9:40, comp: BioShockDoc
files: beats.json (script, single source), edit.ts (shot list), timeline.json (generated), kit.tsx, graphics.tsx, BioShockDoc.tsx
deliverables: exports/bioshock/ (SCRIPT, SOURCES, QA, MISSING_AND_LIMITATIONS, YOUTUBE_DESCRIPTION)

## Rebuild from a fresh clone
1. `python3 -I scripts/bioshock/excerpts.py` (18 longplay windows -> library/media, ~7.4 GB; needs archive.org storage-node hosts)
2. `python3 -I scripts/bioshock/footage.py` (links into public/bioshock/footage, writes clips.gen.ts)
3. `cp exports/glitchlab/*intro*.mp4 public/bioshock/brand/glitchlab-intro.mp4` and the outro likewise (gitignored copies)
4. VO: `scripts/agent/voice/narrate.py --beats src/productions/bioshock/beats.json --out public/bioshock/vo --timing src/productions/bioshock/vo-timing.json --say scripts/bioshock/say.json`
5. `python3 -I scripts/bioshock/timeline.py` then `/opt/tts2/venv/bin/python -I scripts/bioshock/music.py`
6. `python3 -I scripts/bioshock/plan_check.py` (gameplay share, reused windows, excerpt bounds)

## Locked decisions
- look: Art Deco (petrol/brass/gold/black/teal), Finish grain 0.05 vignette 0.3, Limelight / Josefin Sans
- narration: GLITCHLAB narrator (Chatterbox + fixed reference), never time-stretched; ~1,400 words
- music: original synthesized score (scripts/bioshock/music.py), ducked under VO; game audio ducked in BioShockDoc
- footage: World of Longplays (Spazbo4) PS4 BioShock: The Collection, credited on every gameplay frame
- teaser stills always labelled "cinematic, not gameplay"; remake stills "official screenshot"
- intentional footage reuse: Rapture reveal (p05) echoed in e04 as a bookend

## Open
- [ ] VO lines s01..e05 (running), then timeline + music re-run
- [ ] calibrate overlay times (d07 WYK kicker) to real VO
- [ ] preview stills QC, master render, loudness -14 LUFS / <= -1 dBTP, qc_render
- [ ] exports/bioshock docs

## Facts verified (claim: source)
- remake early 2028, PS5/XSX|S/PC, Certain Affinity + Lightkeeper: newsroom-uk.2k.com/news/a-new-era-of-bioshock-begins-now
- Memento Mori by Lightkeeper (ex Cloud Chamber, Rod Fergusson), after remake, no date/platforms: same + take2games.com IR
- Legacy Collection free update (Blind Squirrel): same
