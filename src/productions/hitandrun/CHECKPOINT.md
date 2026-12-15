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

## Open issues
- qc_render flags 4 static graphic holds >4 s (master s 261.2 deal memo 5.9 s, 270.0 McGinn quote 8.6 s, 362.6 tl2026 7.8 s, 448.4 callback 6.1 s). Fix = slow push-in on those cards, then re-render chunks p6, p9, p11 only (delete their .done) and re-mux; awaiting user decision. Last 0.3 s black = end of official outro.
- None blocking otherwise. Outro opens on the official end screen's dark starfield (brand asset, unchanged).

## Sources
exports/hitandrun/SOURCES.md, FACTS_AND_RIGHTS.md, MISSING_AND_LIMITATIONS.md
