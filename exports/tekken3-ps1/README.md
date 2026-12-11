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
/opt/tts/venv/bin/python -I scripts/tekken3/music.py      # score + SFX (deterministic)
python3 scripts/tekken3/timeline.py                       # only if beats.json or VO changed
scripts/tekken3/render_parts.sh 0 1 2 3                   # or: npx remotion render Tekken3PS1 out/x.mp4 --scale=2 --gl=angle
npx remotion render Tekken3PS1 out/tekken3-ps1/mix-raw.wav --codec=wav
# mux + loudnorm: see scripts/tekken3/master.sh
```
