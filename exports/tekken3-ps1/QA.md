# Final QA: master `out/tekken3-ps1/tekken3-ps1-master.mp4`

| Check | Result |
|---|---|
| Container | MP4, H.264 3840×2160, 60 fps, ~9.3 Mb/s; AAC 48 kHz stereo 320 kb/s; 676 MB |
| Duration | 9:18.7 (558.72 s, 33,523 frames). Brief asked 9–10 min; chapter plan aimed at 9:30 |
| Loudness | −14.4 LUFS integrated, true peak −1.1 dBTP, LRA 3.0 LU (ffmpeg ebur128). Within 0.5 LU of −14; the −1 dBTP ceiling held |
| Voice / bed balance | Narration about 13 dB above music + SFX (RMS while speaking). Narration stem lines up with the mix (correlation gain 0.99–1.01) |
| Sync | VO placed frame-exact from timeline.json; SRT built from the same timings |
| Blank screens | ffmpeg blackdetect (≥0.4 s, threshold 0.05) over the full master: none |
| Joins between render blocks | Checked at 2:20 / 4:40 / 7:00: no repeated or missing frames (concatenated with stream copy) |
| 3D | All six scenes checked at 8/50/92% of each shot; no broken geometry. Mannequin limbs connected; labels read; reconstructions labelled as illustrative |
| Gameplay presence | **FAIL until footage is supplied.** 30 slots are labelled slates. Share once filled: about 54% full-screen + 5% on 3D screens (target 65%) |
| Watermark / subtitles | Discreet GLITCHLAB mark from Ch2 to the end card; no burned-in subtitles |
| Lint | `npm run lint`: 0 errors (2 warnings in vendored code) |
