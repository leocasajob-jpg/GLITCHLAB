# CHECKPOINT: tekken3-shorts (4 vertical Shorts)
State: DELIVERED 2026-12-12 (not published). Pipeline: all 8 stages done (`pipeline.py status tekken3-shorts`).
- Compositions T3-Short1..4, 1080x1920 60 fps; timeline from `scripts/tekken3-shorts/build.py` (voice-timed, never stretched).
- VO: 30 Chatterbox lines (channel voice), `public/tekken3-shorts/vo`; captions word-timed by `words.py`, rendered with ShortsCaptions (tones, maxChars 26).
- Footage reused from Tekken 3 (symlink), 3D from the doc's render cache; music from the doc's synth kit (`music.py`).
- Checks: `check.py` (black/clip end/Gon rule) OK, `check_shots.py` OK, `credits.py` OK, `preflight.py` OK.
- Outputs (gitignored): out/tekken3-shorts/tekken3-short{1..4}-*.mp4 (37-61 MB), tekken3-shorts-source.zip.
- Loudness: -14.1/-14.2 LUFS, TP -1.1..-1.3 dBTP. Render time ~4 min per Short.
Open: add the documentary URL as Related video once it is published.
