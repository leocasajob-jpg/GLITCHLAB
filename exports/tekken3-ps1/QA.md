# QA: Tekken 3 on PS1 Shouldn't Have Worked

## 720p preview `out/tekken3-ps1/preview-720.mp4` (checked before the 4K master)

| Check | Result |
|---|---|
| Container | H.264 1280×720, 60 fps, 33,628 frames (9:20.5), AAC 192 kb/s |
| Render time | 26 min for the full film (3D shots from the render cache; the cache itself took 22 min, once). The previous 1080p pass was estimated at about 6 h |
| Placeholders | None. Every gameplay slot holds World of Longplays footage; contact sheets every 2 s over the whole film reviewed |
| Footage vs narration | Checked beat by beat on the sheets; sidestep (b33), King (b31–b32), Practice Mode (b40), Gon (b35, b38, b43) fixed as described in `MISSING_AND_LIMITATIONS.md` |
| Credits | On screen whenever gameplay is: side panel (full-screen gameplay), under the labels (side-by-sides), bottom-left (3D screens), end card. They wait for chapter labels and never touch the watermark |
| Blank screens | blackdetect (≥0.4 s, threshold 0.05): one 0.4 s dip at 3:08.8, the black gap between the PS1 intro FMV and the title screen in the source, right before chapter 4. Kept |
| Narration | 48 lines at −20 LUFS ±0.4, true peak ≤ −2 dBTP; average 156 words/min |
| Voice over bed | Median 13.9 dB above music + SFX + game sound (scripts/agent/vo-bed-ratio.py); lowest lines b25 7.9 dB (chapter-start hit), b01 9.5 dB |
| Raw mix | −16.9 LUFS integrated, peak −0.3 dBFS; the master pass normalises to −14 LUFS / −1 dBTP |
| Lint | `npm run lint`: 0 errors (2 warnings in vendored code) |

## 4K master

Not rendered yet: waiting for approval of the preview. Steps and checks: `README.md`.
