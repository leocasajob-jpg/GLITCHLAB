# Tekken 3 on PS1 Shouldn't Have Worked: deliverables

| File | What |
|---|---|
| `out/tekken3-ps1/tekken3-ps1-master.mp4` | Final master: 3840×2160, 60 fps, H.264 + AAC, −14 LUFS / −1 dBTP (not in git; rendered locally) |
| `out/tekken3-ps1/narration.wav` | VO-only stem on the final timeline, 48 kHz 24-bit (not in git; `scripts/tekken3/deliverables.py`) |
| `SCRIPT.md` | Narration script with timecodes and shot notes (1,310 words) |
| `tekken3-ps1.srt` | English captions, sidecar only (no burned-in subtitles) |
| `CHAPTERS.txt`, `YOUTUBE_DESCRIPTION.md` | Chapter list, description draft with sources and photo credits |
| `ASSET_MANIFEST.md` | Every asset: provenance, URL, licence, use; the 30 gameplay clips still needed |
| `SOURCES.md` | Fact-check log |
| `MISSING_AND_LIMITATIONS.md` | What is missing and what to fix before publishing |
| `SHORTS.md` | Cut points for 5 Shorts (not cut) |
| `QA.md` | Final QA results |

Editable project: `src/productions/tekken3-ps1/` (Remotion; open with `npm run dev`, composition `Tekken3PS1`).

Rebuild from scratch:
```bash
python3 -I scripts/tekken3/extract_clips.py <longplay dir> # gameplay clips from the World of Longplays files (audio levelled)
HF_HUB_DISABLE_XET=1 /opt/tts2/venv/bin/python -I scripts/agent/voice/narrate.py --beats src/productions/tekken3-ps1/beats.json \
  --out public/tekken3/vo --timing src/productions/tekken3-ps1/vo-timing.json --say scripts/tekken3/say.json   # channel voice
python3 scripts/tekken3/timeline.py                       # only if beats.json or VO changed
python3 scripts/tekken3/check_black.py                    # no black frames / clip overruns in any shot
/opt/tts/venv/bin/python -I scripts/tekken3/music.py      # score + SFX on the current timeline (deterministic)
python3 scripts/tekken3/prerender.py                      # 3D render cache (only missing/changed shots)
scripts/tekken3/preview.sh                                # 720p QA preview with the final mix
scripts/tekken3/render_parts.sh 0 1 2 3                   # silent 2560x1440 master in chunks (RES=2160 for 4K; reuses the 3D cache)
npx remotion render Tekken3PS1 out/tekken3-ps1/mix-raw.wav --codec=wav
scripts/tekken3/master.sh                                 # concat + loudnorm + mux -> tekken3-ps1-master-1440p.mp4
```
