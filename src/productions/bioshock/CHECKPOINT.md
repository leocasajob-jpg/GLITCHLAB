# BioShock Is Back: The Dark History of Rapture (bioshock)
updated: 2026-12-13  stage: delivered
format: 1920x1080 60fps layout, master 2560x1440 (--scale=4/3), 10:00 (9:59.9), comp: BioShockDoc
files: beats.json (script, single source), edit.ts (shot list), timeline.json (generated), kit.tsx, graphics.tsx, BioShockDoc.tsx
deliverables: exports/bioshock/ (SCRIPT, FACTS_AND_RIGHTS, SOURCES, CLIPS, QA, MISSING_AND_LIMITATIONS, YOUTUBE_DESCRIPTION)

## Rebuild from a fresh clone
1. `python3 -I scripts/bioshock/excerpts.py` (18 longplay windows -> library/media, ~7.4 GB; needs archive.org storage-node hosts)
2. `python3 -I scripts/bioshock/footage.py` (links into public/bioshock/footage, writes clips.gen.ts)
3. `cp exports/glitchlab/*intro*.mp4 public/bioshock/brand/glitchlab-intro.mp4` and the outro likewise (gitignored copies)
4. VO: `scripts/agent/voice/narrate.py --beats src/productions/bioshock/beats.json --out public/bioshock/vo --timing src/productions/bioshock/vo-timing.json --say scripts/bioshock/say.json`
5. `python3 -I scripts/bioshock/timeline.py` then `/opt/tts2/venv/bin/python -I scripts/bioshock/music.py`
6. `python3 -I scripts/bioshock/plan_check.py --dump`, `clipqc.py`, `motion.py`, `docs.py` (QC + generated docs)

## Locked decisions
- look: Art Deco (petrol/brass/gold/black/teal), Finish vignette 0.3 (no grade/grain), Limelight / Josefin Sans
- narration: GLITCHLAB narrator (Chatterbox + fixed reference), never time-stretched; ~1,400 words
- music: original synthesized score (scripts/bioshock/music.py), ducked under VO; game audio ducked in BioShockDoc
- footage: World of Longplays (Spazbo4) PS4 BioShock: The Collection, credited on every gameplay frame
- teaser stills always labelled "cinematic, not gameplay"; remake stills "official screenshot"
- intentional footage reuse: Rapture reveal (p05) echoed in e04 as a bookend

## Status
- VO 51/51 (Whisper QC; d06 'Schyman' transcribed as 'Scheinman' on two seeds, kept), timeline 9:59.9 locked
- overlays pinned to word timestamps (scripts/bioshock/words.py)
- mix: VO 15.0 dB over bed (score levelled per line in music.py)
- look: CSS grade + grain removed from Finish (cost 2.2x render time); vignette kept
- 7. after master: scripts/bioshock/final_qc.sh <master>, then exports/bioshock/QA.md
## Open
- [x] master delivered: exports/bioshock/GLITCHLAB_BioShock_The_Dark_History_of_Rapture_1440p60.mp4 (gitignored, 2.04 GB); QA.md
- render: ~4.7 fps at 1440p (4 chunks, ~2 h); rebuild with scripts/render/master.sh bioshock BioShockDoc

## Facts verified (claim: source)
- remake early 2028, PS5/XSX|S/PC, Certain Affinity + Lightkeeper: newsroom-uk.2k.com/news/a-new-era-of-bioshock-begins-now
- Memento Mori by Lightkeeper (ex Cloud Chamber, Rod Fergusson), after remake, no date/platforms: same + take2games.com IR
- Legacy Collection free update (Blind Squirrel): same
