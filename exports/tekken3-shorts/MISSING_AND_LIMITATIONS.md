# Limitations and notes: Tekken 3 Shorts

- **Gon (rights doubt, Masashi Tanaka's character): not shown.** The only Tekken Ball match in the acquired footage
  (G24) is Paul vs Gon. Shorts 3 and 4 show it only as a fixed crop of the left 56% of the picture (Paul, the ball and
  the beach), between 19.5 s and 35 s of the clip, where Gon is never inside the crop (checked on a 2 fps sheet, and
  `scripts/tekken3-shorts/check.py` fails the build if a G24 use leaves that window or crop). The ball-select screens
  (before Gon is unlocked in the roster) and the PS1 menus are shown whole. G25 (Gon as player) is not used.
- The crop shows a portrait window of the original 4:3 picture at its true pixel aspect (not stretched); the full
  match could not be shown without Gon.
- Air combo illustration in Short 3 is arcade footage (labelled ARCADE): the acquired PS1 footage has no clean juggle.
- Harada's words are quoted as printed by the PlayStation Blog (8 June 2017); the 8-15% figure is about arcade data
  carried to the home version, and the 3D bar under it is labelled illustrative.
- Hardware figures (System 12 at 48 MHz, twice the PS1's 1 MB VRAM; PS1 at ~34 MHz) are spec-listing values, as in the documentary.
- Narration QC: four lines were flagged by the automatic Whisper check only for digits/spelling ("34" vs "thirty-four",
  "3D", "Tekkenball"); the transcripts match the script. Short 2's first line was regenerated to remove a pause the
  "P.S." spelling caused.
- Platform UI safe zone: captions sit between y 911 (stacked comparisons) and y 1300 of 1920, inside x 60-980.
