# Missing materials and limitations

Read this before you publish. The gameplay gap from the first version is closed: every gameplay slot now holds
authentic Tekken 3 footage from World of Longplays, and no "AUTHENTIC GAMEPLAY REQUIRED" slate is left in the film.
What remains are rights questions and a few shots where the footage is close to, but not exactly, what the narration describes.

## Rights and monetisation (decide before upload)
1. **Credits are mandatory.** World of Longplays allows use in documentaries only if the video *and* the description
   credit the site, the channel and the longplayers (Spazbo4, Darius320). The on-screen credit is in the film;
   keep the credit block from `YOUTUBE_DESCRIPTION.md` in the description, unchanged.
2. **Bandai Namco video policy.** It covers *individuals*, not companies. If the channel is run by a company,
   the policy does not cover it and permission is needed. Monetisation is allowed only through platform features
   (YouTube Partner Program, Super Chat and similar), and Bandai Namco or a third-party rights holder can ask for it
   to be turned off. No sponsorships or paid placements on this video under that policy.
3. **Third-party character: Gon** (b35, b38, Tekken Ball b41–b43). Gon is Masashi Tanaka's manga character, licensed
   into Tekken 3. The Bandai Namco policy says third-party content may need its own rights holder's permission.
   Shots with Gon on screen add up to about 39 s (full-roster select, his own fight, Tekken Ball). If you want zero risk, swap those shots (G08, G25, G24) for other
   home-exclusive footage, such as Dr. Bosconovitch (G26) or Tekken Force (G23).
4. **Game audio.** Gameplay keeps its own sound, mixed low under the narration and full in the gaps, so the film carries Namco's music and effects. A Content ID claim from Bandai
   Namco or a music rights holder is possible; the policy allows them to ask for revenue features to be turned off.
5. **Spoilers.** The policy asks for consideration of spoilers. The film shows True Ogre and CG endings; the
   description says so.

## Shots that are close but not exact (footage limits, narration kept factual)
- **Sidestep (b33).** No longplay has a clean, isolated sidestep-and-punish. The shot shows Jin vs Law moving
  around the 3D arena on arcade and PS1 (G06/G20). The narration describes the mechanic; the footage does not claim
  to be a sidestep demonstration.
- **King's chain throws (b31–b32).** The footage (G18) shows King grabbing and throwing Paul: a single throw, not a
  full multi-part chain throw. The narration says chain throws exist in the port, which is true; the footage illustrates
  King's grappling rather than one specific chain.
- **Practice Mode (b40).** Neither PS1 longplay enters Practice Mode, so that clip (G27) was dropped. b40 still says
  the mode existed (true) over a CG ending, which is the other half of the same sentence.
- **Arcade vs PS1 throw comparison** (formerly G19) dropped: the arcade longplay has no clean King throw.
- **Side-by-side comparisons** (b03, b17, b20, b27, b33, b47) come from separate playthroughs, so the two sides are
  not frame-synced. The on-screen label says "Side by side · separate playthroughs".
- **Emulation.** World of Longplays captures on emulators. The "Arcade" footage is the System 12 game in
  emulation, not a cabinet capture; the "PS1 (PS5)" longplay is the PS1 game running as a PS1 Classic on PS5.
  Both run the original game software. The manifest records which clip comes from which.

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
- The PlayStation Blog interview (both Harada quotes) was read on the page. The GameSpot score and date were verified
  by the producer; GameSpot blocks automated requests from this environment.
- The remaining items marked **[check]** in `SOURCES.md` still rest on search excerpts (development time, timeline dates).

## Technical notes
- **Format:** the master is 3840×2160 at 60 fps, rendered at 2× scale from a 1920×1080 layout.
  - Gameplay is 640×480 (4:3) scaled up inside a 16:9 frame with side panels; it keeps the source cadence (60 / 59.94 fps), so no frame blending.
- **Audio:** the master is normalised to −14 LUFS integrated and −1 dBTP true peak.
  - The score and SFX are original syntheses, not licensed library music.
  - No permanent subtitles. The SRT is a sidecar file.
