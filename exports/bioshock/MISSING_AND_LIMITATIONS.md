# Missing material and limitations

Stated plainly, as the brief requires.

1. **No official trailer footage.** The reveal trailer and the community-update video exist only on YouTube
   (re9dmFJrWbg, hoAC4cMpd84) and behind the Steam store. Downloading them was not possible without bypassing platform
   restrictions, so it was not done. Section V uses the official 2K press-kit stills instead (labelled), plus
   authentic gameplay of the original game. If 2K publishes the trailer as a downloadable press asset, it can replace the
   stills in `edit.ts` (beats n04 to n07) without touching the rest of the edit.
2. **No remake or Memento Mori gameplay exists publicly.** Nothing in the film is presented as gameplay of either new game.
   The remake comparison (n03) puts Remastered gameplay next to an official screenshot, labelled as such.
3. **YouTube video pages could not be read**, so any detail only spoken in those videos is not in the film.
   Facts come from the 2K newsroom, Take-Two IR and the Steam post (see FACTS_AND_RIGHTS.md).
4. **Teaser = cinematic** is reported by press coverage, not stated in the 2K text I could read. The film labels
   every teaser still as cinematic, which is accurate either way for a still image.
5. **Content ID risk.** Game audio (including licensed 1940s/50s songs heard in Rapture) and footage from 2K games can be
   claimed automatically on YouTube even under fair use. Game audio is kept low and mostly under the narration; a claim,
   if any, would normally be monetisation-only. Not a rights violation, but a practical risk to flag.
6. **Gameplay range.** About 84% of the gameplay is BioShock (2007) Remastered (390 s of 466 s); BioShock 2 and Infinite get shorter windows
   because Section IV is short. Footage comes from one longplayer, so the HUD style is consistent but not varied.
7. **One intentional repeat:** the Rapture reveal from the bathysphere (Section I) returns in Section VI as a bookend.
   All other footage windows are unique (checked by `scripts/bioshock/plan_check.py`).
8. **Narration is synthetic** (the existing GLITCHLAB narrator voice, as on the Tekken 3 video). It was checked line
   by line with Whisper (word error rate per line in `vo-timing.qc.json`) and by listening to the risky names.
9. **Few official teaser images.** 2K's press kit has nine Memento Mori teaser stills, so Section V shows some of them
   twice (the lighthouse three times). No other legitimate source of teaser imagery was available.
10. **Finish.** The planned film grain and colour grade were dropped from the render (they doubled render time);
    the footage is shown as captured, with a light vignette.
