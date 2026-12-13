# QA report: GLITCHLAB_BioShock_The_Dark_History_of_Rapture_1440p60.mp4

Checked 2026-12-13 on the delivered file (not a preview). Tools: scripts/production/qc_render.py --master,
scripts/bioshock/final_qc.sh (report and contact sheets in out/bioshock/qc/), plan_check.py, clipqc.py, check_shots.py,
motion.py, Whisper QC per narration line.

## Format
| Check | Result |
|---|---|
| Container / codecs | MP4, H.264 High (yuv420p) + AAC-LC 320 kb/s, 48 kHz stereo, faststart |
| Resolution / frame rate | 2560 x 1440, 60 fps, 16:9 |
| Duration | 9:59.9 (incl. 3.5 s channel ident and 18 s end screen) |
| Video bitrate / size | ~26.9 Mb/s, 2.04 GB |
| Integrated loudness | **-14.1 LUFS** (target -14) |
| True peak | **-1.1 dBTP** (limit -1.0) |
| Loudness range | 2.9 LU |
| Audio/picture sync | narration offset 0.0 ms at 1:00, 5:00, 9:00 (cross-correlation against the timeline) |
| Voice over bed | 15.0 dB average under narration (14.1 to 16.7 dB per section) |

## Picture
- **Black frames**: none inside the film. qc_render passes. The stricter scan (pix_th 0.08) finds only 0.7 s + 0.3 s at
  9:41.9 (the existing GLITCHLAB end-screen file's own opening) and the last 0.5 s (the dark end-screen hold).
  The channel ident's black head and tail are keyed out over Rapture footage.
- **Frozen picture >= 2 s**: 1:55.7 (the bathysphere arrival scene, still by design); 8:02 to 8:10 and 8:34 (official
  teaser stills with slow camera moves). No frozen gameplay otherwise. Static propaganda slides in Section I carry push-ins.
- **Footage share** (on-screen time, film body without ident/end screen): authentic gameplay about 77% (81% counting
  gameplay under full-screen graphics), official 2K stills about 17%, full-screen graphics about 6%, chapter cards 2%.
- **Repetition**: 123 gameplay shots, every source window unique except one intentional bookend (Rapture reveal, Sections I and VI).
  The "No gods or kings" banner is teased in the cold open and shown in context in Section I. Teaser stills repeat in
  Section V (only 9 official stills exist; see MISSING_AND_LIMITATIONS.md).
- **Hacking minigame / menus**: removed from the edit except one hacking screen under "Hack a security turret" (motivated).
- **Labels**: every gameplay frame credited (Spazbo4, World of Longplays); every remake still "official screenshot";
  every Memento Mori still "teaser still, cinematic" / "cinematic, not gameplay". No cinematic is presented as gameplay.
- **Text legibility**: smallest on-screen text is the credit line (19 px at 1080p layout = 25 px at 1440p); all other
  text >= 24 px layout. Quote cards fixed after QC (a stacking bug had dimmed them; verified at full resolution).
- **No permanent subtitles**; in-game subtitles from the original footage remain where the game shows them.
- Watermark: small "GLITCHLAB" top right, off during the ident and end screen.

## Narration
- 51 lines, 1,398 words, existing GLITCHLAB narrator voice, never time-stretched. Whisper word error rate 0 on most lines;
  flags were number formatting only ("2019" vs "twenty nineteen", "2K" vs "Two K"), except:
  - e05 (closing question): first take heard as "Bileshock"; re-rolled, new take clean.
  - d06: "Garry Schyman" transcribed as "Gary Scheinman" on two takes (Whisper spelling of the name); kept.
- On-screen text pinned to the spoken word with word timestamps (TWICE., WOULD YOU KINDLY, name tags, both quotes).
- "Would you kindly" is teased; the twist is not revealed.

## Known minor issues (not fixed)
- Two rendering finishes (CSS colour grade, film grain) were dropped because they doubled render time; vignette kept.
- Content ID: game audio/footage may draw automated claims (see MISSING_AND_LIMITATIONS.md).
