# Missing materials and limitations

Read this before you publish. The master is technically finished, but it is **not ready to publish as-is**,
because the authentic gameplay is missing.

## Blocking (must be fixed before upload)
1. **All 30 gameplay clips (G01–G29, G32) are missing.** Their slots show a labelled slate.
   - Slots: about **54% of the runtime** is full-screen gameplay or arcade-vs-PS1 splits, plus about **5%** gameplay shown on the CRT and arcade screens inside the 3D scenes.
   - Fix: drop the clips into `public/tekken3/footage/<ID>.mp4` and re-render. The specs are in `ASSET_MANIFEST.md`.
2. **Gameplay share is below the 65% target.**
   - Even with every clip present, about 59% of the runtime shows gameplay. The rest goes to the five required 3D sequences (18%), hardware (5%), archive photos (7%) and data cards (about 12%).
   - To reach 65%, change the shot lists in `src/productions/tekken3-ps1/beats.json` so these beats lead with gameplay: b13, b20, b45, b46. Then re-run `scripts/tekken3/timeline.py`.

## Visual material not found with a usable licence
- No photo of a **Namco System 12 board**. The hardware scene uses a labelled schematic instead.
- No photo of a **Tekken 3 cabinet** (e.g. Namco Noir). The arcade sequence is a 3D reconstruction labelled as such.
- No capture of the **GameSpot review page**. The review card is typographic and paraphrased.
- No official **Namco press or development material**.

## Narration
- The voice is **Kokoro-82M TTS** (local, Apache-2.0, voice `am_michael`), not a human narrator.
  - It is clear and natural, but listen once for pronunciation. Only Hwoarang (spoken "Hwarang") was respelled for the TTS; check Bosconovitch, Harada and Yoshimitsu by ear.
  - To swap in a human read, record over `exports/tekken3-ps1/SCRIPT.md`. One WAV per beat goes into `public/tekken3/vo/<beat>.wav` (48 kHz). Then run `scripts/tekken3/vo_measure.py` and `scripts/tekken3/timeline.py`, and re-render; the cut re-times itself.

## Verification limits
- The source pages could not be opened in this environment. Facts were checked through search excerpts (`SOURCES.md`, items marked **[check]**).
- The GameSpot review date (30 March 1998) comes from your brief and was not read on the page.

## Technical notes
- **Format:** the master is 3840×2160 at 60 fps, rendered at 2× scale from a 1920×1080 layout.
  - Gameplay will keep its own cadence. A 60 fps capture plays frame for frame. A 30 fps or 25/50 fps (PAL) capture is shown without frame blending.
- **Audio:** the master is normalised to −14 LUFS integrated and −1 dBTP true peak.
  - The score and SFX are original syntheses, not licensed library music.
  - No permanent subtitles. The SRT is a sidecar file.
