# CHECKPOINT · hitandrun (The Simpsons: Hit & Run - The Sequel We Never Got)

## Decisions
- LongForm 60 fps: hook h01 (<10 s, DealMemo "THE OFFER" + DECLINED stamp) -> official intro -> 8 chapters -> outro (GlitchlabOutro rendered to public/hitandrun/brand/outro.mp4).
- Narration: Chatterbox channel voice, beats.json + say.json; timing from vo-timing.json (never stretched). timeline.py -> timeline.json.
- Score/SFX: scripts/hitandrun/music.py (original synth, no Simpsons theme), re-run after timeline changes.
- Footage: clipplan.py (edit.json + timeline.json) -> scripts/hitandrun/clips.json -> extract.py -> clips.gen.ts.
- Road Rage: CC BY 4.0 archive.org Xbox PAL upload (WoL node dead). H&R: PS2 WoL longplay.
- 4K master: render/master.sh with scale 2.

## Rebuild order
narrate.py -> timeline.py -> music.py -> clipplan.py -> extract.py -> lint -> preview.sh -> master.sh

## Open issues
- i03 text changed (UE5 remake: never released, not "shelved"): regenerate i03 VO.

## Sources
exports/hitandrun/SOURCES.md, FACTS_AND_RIGHTS.md, MISSING_AND_LIMITATIONS.md
