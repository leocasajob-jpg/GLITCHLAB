# Technical report: 4K master (29 December 2026)

**File**: `out/vibecoding/vibecoding-master-2160p60.mp4` (1,027,773,639 bytes; outputs are not in git)
SHA-256 `eb4b57bfb217aeacba9606234f97f6743d458eed3b166901f0ef40dbb6f73051`

| check | result |
|---|---|
| picture | 3840x2160, 60 fps, H.264, 46,487 frames (equal to the timeline). Text and vector graphics are native 4K; footage keeps its source resolution and is enlarged |
| duration | 12:54.78. The brief's ~15:01 was indicative; the length follows the real voice, nothing is cut |
| audio | AAC 48 kHz, -14.0 LUFS integrated, true peak -1.6 dBTP, LRA 3.4. No music |
| A/V alignment | the audio in the master matches the mix with 0 ms offset at 0:03, 1:00, 4:10, 8:20 and 12:35; picture and sound have equal length |
| black | none |
| still pictures | none of 2 s or more, comparing pixels four times a second over the whole film |
| whole film | contact sheet at one frame every 8 s reviewed: order, intro, footage and ending as planned |
| not done | continuous real-time viewing and listening by a person |

`qc_render.py --master` still prints FAIL for 21 "frozen" spans. Its detector averages the difference over the whole frame,
so small moving sprites on a still background count as frozen. The pixel comparison above shows movement in all of them.
Those spans are quiet diagrams, not stopped video. No threshold was changed.

## Corrected before this master
- 54 long holds in diagrams: background dust, idle sprites and moving paths added.
- Slow pushes on 18 footage and screenshot shots had no effect because they were spread over the whole film. They now last as long as the shot.

## Rebuild
`PARTS=12 RES=2160 CONC=4 scripts/render/master.sh vibecoding VibeCodingDoc` (needs the git-ignored media in `public/vibecoding/`).
Scene sources, rights notes and replacement timecodes: `MATERIALS.md`.
Nothing has been published.
