# QA: Tekken 3 on PS1 Shouldn't Have Worked

## Final master `out/tekken3-ps1/tekken3-ps1-master-1440p.mp4`

| Check | Result |
|---|---|
| Container | H.264 2560x1440, 60 fps, 33,422 frames (9:17.0), CRF 16; AAC 320 kb/s 48 kHz; 1.62 GB |
| Render | 3D shots from the render cache (14 shots, 4.7 min); 1440p video in 4 parts, 72 min; audio rendered separately (WAV) |
| Loudness | -14.1 LUFS integrated, true peak -1.2 dBTP, LRA 3.0 LU (ebur128 on the delivered file) |
| Voice over bed | Median 14.4 dB above music + SFX + game sound (`scripts/agent/vo-bed-ratio.py`); lowest b25 7.9 dB (chapter-start hit), b01 10.3 dB |
| Black frames | `check_black.py`: no shot shows black source frames or runs past its clip. blackdetect (>=0.25 s) on the master: one deliberate 0.6 s black at 8:57.8 (CRT switch-off in the closing callback). The old 3:08 dip is gone |
| White or flash frames | No full-white frame (highest mean luma 188/255, the cold-open flash) |
| Narration | Channel voice (Chatterbox, MIT), 48 lines, 1,318 words, 170 words per minute, -20 LUFS per line; Whisper QC with no real errors (`vo-qc.json`) |
| Contact sheets | Whole film every 5 s plus the first 32 s every 2 s, reviewed: cold open, kinetic captions, annotated comparisons, brighter 3D, ending |
| Credits | On screen whenever gameplay is (cold open, side panel, side-by-sides, 3D screens, closing callback) and on the end card |
| Lint | `npm run lint`: 0 errors (2 warnings in vendored code) |

## What changed after the 720p preview review

- Cold open: 2.75 s montage of authentic hits (cut on audio onsets), then kinetic captions "1997 / 1998 / Sacrifice? Keep? How?".
- Arcade/PS1 comparisons: annotation chips, highlight box, synchronised punch-in (b03, b17, b20, b27, b33, b47).
- 3D: new mannequin design (clear-coat shells, metal joints), studio lighting, exposure +33 %, sky and ground fill.
- Brightness: graphite card backdrops, vignette 0.45 -> 0.3.
- Text for phones: every label under 30 px raised by 6 px; annotations 31 px bold; captions 168 px.
- CRT living room: 2 uses (reveal, finale) instead of 4.
- Ending: slow-motion gameplay, the living-room look-back, a CRT switch-off, then "It shouldn't have worked. It did.", with a bright musical resolve.
- New narration voice and an edit retimed to it (no time-stretching): 9:17.
