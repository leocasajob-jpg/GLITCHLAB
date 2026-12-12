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
3. **Third-party character: Gon** (reduced). Gon is Masashi Tanaka's manga character, licensed into Tekken 3.
   Bandai Namco's policy says third-party material inside its games may need that rights holder's own permission, and
   a web search found no public video policy covering Gon (Kodansha's licensing FAQ, https://licensing.kodansha.com/faq,
   only points commercial uses to an inquiry form). That doubt remains, so Gon's screen
   time was cut from about 39 s to about 18 s: b35 no longer opens on the roster with Gon selected (it now shows the
   PS1 main menu), the Tekken Ball shots skip the full-screen "Paul vs Gon" portrait card, and b38 is shorter.
   What remains: his own fight while the narration names him (b38, 6.8 s) and the Tekken Ball match, where he is the
   small CPU opponent (b42, 10.8 s); b43 now shows Paul's win pose instead of Gon's knock-out close-up. For zero risk, replace G25 with Dr. Bosconovitch footage and drop the Gon
   sentence from b38, and cut Tekken Ball to the select screen (G24 from 0) plus the graphic card.
4. **Game audio.** Gameplay keeps its own sound (every clip levelled to −20 LUFS), mixed low under the narration and full in the gaps, so the film carries Namco's music and effects. A Content ID claim from Bandai
   Namco or a music rights holder is possible; the policy allows them to ask for revenue features to be turned off.
5. **Spoilers.** The policy asks for consideration of spoilers. The film shows True Ogre and CG endings; the
   description says so.

## Narration matched to the footage (fixed in this pass)
- **Sidestep (b33).** No longplay has a clean, isolated sidestep-and-punish, so the line no longer describes one.
  It now says that fighters circle each other, stepping in and out of the screen to dodge, while the camera swings around
  them, which is what the shots show (arcade G06 next to PS1 G11, then G20).
- **King (b31–b32).** The footage shows King grabbing Paul by the legs and swinging him around (and the replay).
  The line now says exactly that; it no longer claims chain throws, which the footage does not show.
- **Practice Mode (b40).** Neither longplay enters the mode, but the PS1 main menu lists it: b40 now cuts from a CG ending
  to that menu (G34) as the narration names Practice Mode.
- **Gon (b38)** shortened, see Rights 3.
- **Side-by-side comparisons** (b03, b17, b20, b27, b33, b47) come from separate playthroughs, so the two sides are
  not frame-synced. The on-screen label says "Side by side · separate playthroughs".
- **Emulation.** World of Longplays captures on emulators. The "Arcade" footage is the System 12 game in
  emulation, not a cabinet capture. The "PS1 (PS5)" longplay is the PS1 game as a PS1 Classic on PS5: same title
  screen, copyright line, intro, menus and HUD as the original disc (checked frame by frame against the LP longplay).

## Visual material not found with a usable licence
- No photo of a **Namco System 12 board**. The hardware scene uses a labelled schematic instead.
- No photo of a **Tekken 3 cabinet** (e.g. Namco Noir). The arcade sequence is a 3D reconstruction labelled as such.
- No capture of the **GameSpot review page**. The review card is typographic and paraphrased.
- No official **Namco press or development material**.

## Narration
- The voice is the **GLITCHLAB channel narrator**: Chatterbox TTS (Resemble AI, MIT), local, from a fixed **synthetic**
  speaker reference (Kokoro-82M blend, Apache-2.0). It is not a human narrator and no real person was cloned.
  Chatterbox embeds an inaudible Perth watermark that marks the audio as AI-generated.
  - Chosen from three 20–30 s samples of the intro (`out/tekken3-ps1/voice-samples/`: A Chatterbox, B Chatterbox-Turbo,
    C Kokoro, the previous voice). All three transcribed cleanly; A had the widest pitch movement, so A was chosen.
  - Interpretation per beat (`mood` in `beats.json`): neutral, nostalgic (90s passages, ending), excited (reveals),
    quote (Harada, read calmly), cta. Never time-stretched: the edit was retimed to the new voice.
  - Measured: 1,318 words, 465.8 s of speech, average 170 words per minute (livelier than the previous 156).
    Every line levelled to −20 LUFS, true peak ≤ −2 dBTP.
  - Pronunciation checked by speech recognition (Whisper small.en) chunk by chunk (`exports/tekken3-ps1/vo-qc.json`):
    no real errors. The two flagged chunks are spelling differences ("C.D." vs "CD", "Tekkenball" written as one word).
    Respellings for the TTS: Hwoarang → "Hwarang", Bosconovitch → "Boskonovitch".
  - The engine breathes only lightly; no synthetic breaths were added. Pauses come from the read itself plus 0.36–0.6 s
    between sentences, depending on the mood.
  - To swap in a human read, record over `exports/tekken3-ps1/SCRIPT.md`. One WAV per beat goes into `public/tekken3/vo/<beat>.wav` (48 kHz),
    then `python3 -I scripts/agent/loudness-match.py public/tekken3/vo`, update `vo-timing.json`, run `scripts/tekken3/timeline.py`, and re-render.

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
