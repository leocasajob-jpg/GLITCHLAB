# CHECKPOINT · hitandrun (The Simpsons: Hit & Run - The Sequel We Never Got)

## Decisions
- LongForm 60 fps: hook h01 (<10 s, DealMemo "THE OFFER" + DECLINED stamp) -> official intro -> 8 chapters -> outro (GlitchlabOutro rendered to public/hitandrun/brand/outro.mp4).
- Narration: Chatterbox channel voice, beats.json + say.json; timing from vo-timing.json (never stretched). timeline.py -> timeline.json.
- Score/SFX: scripts/hitandrun/music.py (original synth, no Simpsons theme), re-run after timeline changes.
- Footage: clipplan.py (edit.json + timeline.json) -> scripts/hitandrun/clips.json -> extract.py -> clips.gen.ts.
- Road Rage: CC BY 4.0 archive.org Xbox PAL upload (WoL node dead). H&R: PS2 WoL longplay.
- 4K master: render/master.sh with scale 2.

## Rebuild order
narrate.py -> timeline.py -> music.py (tts venv) -> clipplan.py (writes shots + total_frames) -> extract.py -> check_shots/credits -> stills.mjs -> master.sh

## State (2026-12-14)
- Narration 30/30 (i03 regenerated with corrected wording). Total 7:59.7 (hook 9.67 s).
- QC done: stills sheets (97 shots), cut frames, check_shots OK, credits, preflight OK,
  VO over bed 11-15 dB on every line (outro ducked under k03).
- Master: PARTS=12 RES=2160 CONC=4 scripts/render/master.sh hitandrun HitAndRunDoc (30-45 min per chunk at 4 cores, resumable; container restarts when idle kill the running chunk only).
- Rendered 2026-12-15: out/hitandrun/hitandrun-master-2160p60.mp4, 3840x2160@60, 479.73 s, -14.1 LUFS, TP -1.3 dBTP, LRA 2.7.

## Status: COMPLETE (2026-12-15)
- Master approved by the user (visuals, pacing, the 4 static graphic holds accepted; no re-render).
- Final checks: 2027 facts re-verified against the Activision blog, Steam page and trailer; all 30 VO lines at their timeline positions (+-0.1 ms, corr >= 0.94); no clipping, NaN or dropouts; transients are speech onsets in the VO; phone-size sheets of 63 graphics read.
- Publishing: exports/hitandrun/YOUTUBE_PACKAGE.md (title, description, chapters, credits, tags), TRANSCRIPT.txt, CREDITS.txt.
- Minor fixes (2026-12-15, user request): memo label spacing (five-games memo), UE5 card kicker + stamp size, Groening source backing. Patched via scripts/render/patch.py (3 ranges rendered, chunks p5 p6 p8 p9 re-encoded, same audio); previous master kept as hitandrun-master-2160p60-v1.mp4. QC: 28784 frames, pts regular, -14.1 LUFS, TP -1.3; only the 4 approved static holds flagged.
