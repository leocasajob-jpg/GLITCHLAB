---
name: glitchlab-production-standards
description: Mandatory standards for every GLITCHLAB documentary and Short. Load at the start of any new production, before writing the edit, before generating narration, and before any QA pass. Covers the mandatory gameplay acquisition procedure (no edit before authentic footage is acquired, verified and credited), the official channel narrator voice (Chatterbox + the fixed synthetic reference, settings, interpretation and pronunciation rules, QC), and the house aesthetic (first 30 seconds, arcade/console comparisons, 3D mannequins and lighting, brightness, phone-legible text, repetition, endings, black frames).
---

# GLITCHLAB production standards

These rules come from the Tekken 3 production, after the client's review of the 720p preview.
Apply them to every documentary and Short. They decide **what** gets made. For **how fast** it renders,
see `glitchlab-render-pipeline`; for token hygiene, see `glitchlab-token-optimization`.

## 1. Gameplay acquisition: MANDATORY before the edit

Do not write a shot list against footage you do not have. The edit starts only when all six steps pass.

1. **Find authentic sources** for the exact version the story is about (platform, region, release). Prefer
   longplay archives whose terms allow reuse with credit (World of Longplays: credit the longplayer and
   "World of Longplays · longplays.org" on screen and in the description). Never use footage of a later
   game, remaster or other version as a stand-in. No paid stock, no unclear rips.
2. **Record provenance** in `scripts/<slug>/clips.json`: one `sources` entry per file (title, longplayer,
   site, page URL, download URL, platform, notes) and one `clips` entry per cut (`id`, `src`, `start`,
   `dur`, `what`). This file is the single source of truth for credits and the asset manifest.
3. **Verify the version on the picture itself**: title screen and copyright line, intro FMV, option and
   memory-card menus, HUD. Write the result in the asset manifest. A re-release such as a PS5 Classic
   must match the original frame for frame before it is used as the original.
4. **Extract** with an `extract_clips.py` like `scripts/tekken3/extract_clips.py`: native aspect, source
   frame rate (no interpolation), game audio kept and levelled to -20 LUFS per clip.
5. **Check every use** with a `check_black.py` like `scripts/tekken3/check_black.py`: no shot may run
   past the end of its clip or show black frames (fades, FMV gaps, loading screens). Run it after every
   timeline change; it must print `black check: OK`.
6. **Credit**: on screen on every frame that shows the footage (small, readable, never over chapter
   labels or the watermark), on the end card and in the description. Then build the edit.

A shot whose footage is missing is a blocker to report, never a slate or placeholder in a deliverable.
When a third party's character or IP is part of the footage and its rights are unclear, keep its screen
time short and note the doubt in `MISSING_AND_LIMITATIONS.md`.

## 2. The channel voice (official GLITCHLAB narrator)

One voice for every documentary and Short, so the channel is recognisable.

| | |
|---|---|
| Engine | Chatterbox (Resemble AI, **MIT**, 0.5B), CPU, local. Pip `chatterbox-tts==0.1.7` in `/opt/tts2/venv` (Python 3.11) plus `setuptools<81` (Perth watermark import) and `faster-whisper` for QC |
| Identity | `scripts/agent/voice/glitchlab-narrator-ref.wav`: **synthetic** reference (Kokoro-82M, Apache-2.0, am_michael 0.6 + am_onyx 0.4), adult male, warm, slightly deep (~100 Hz median F0). No real person is cloned. Never replace this file casually; `make_reference.py` rebuilds it |
| Script | `scripts/agent/voice/narrate.py --beats <beats.json> --out <vo dir> --timing <vo-timing.json> --say <say.json> [ids]` |
| Network | model weights from Hugging Face: `HF_HUB_DISABLE_XET=1`; hosts huggingface.co and us.aws.cdn.hf.co must be allowed |
| Speed | about 8-10x real time on 4 cores: a 9-minute narration takes about 1.5-3 hours. Run it in the background and do not render at the same time |
| Watermark | Chatterbox adds an inaudible Perth watermark (responsible-AI marker). Keep it |

**Interpretation (direction).** The narrator is an American creator who loves games and is telling a
story to their own audience. They sound conversational and engaged: not an announcer, not a movie
trailer. Each beat in `beats.json` carries a `mood`:

| mood | use for | exaggeration / cfg / temperature / pause after each sentence |
|---|---|---|
| `neutral` | explanation, facts | 0.50 / 0.45 / 0.75 / 0.42 s |
| `nostalgic` | the 90s, memories, living rooms, the ending | 0.42 / 0.50 / 0.70 / 0.55 s |
| `excited` | reveals, surprises, hooks, turning points | 0.68 / 0.40 / 0.80 / 0.36 s |
| `quote` | quoting a person (read it calmly, never imitate them) | 0.38 / 0.55 / 0.65 / 0.60 s |
| `cta` | the closing call to action | 0.55 / 0.45 / 0.75 / 0.40 s |

Rules:
- Never time-stretch or speed up the voice to fit a cut. Re-time the edit instead: `timeline.py` builds
  the beats from `vo-timing.json`.
- Write numbers and hard names the way they are said in `say.json` (for example "Hwoarang" becomes
  "Hwarang", "1997" becomes "nineteen ninety-seven", "System 12" becomes "System Twelve"). The on-screen text keeps the
  real spelling. Check Japanese names against a trusted pronunciation source before adding them.
- Fragments under 4 words are merged with the next sentence, because Chatterbox garbles very short inputs.
- QC is automatic: every chunk is transcribed with Whisper small.en and retried with new seeds when the
  WER is over 0.12 or the pace is implausible. Read `vo-qc.json`: any line printed with `<-- CHECK` must be
  regenerated or rewritten.
- Every line is levelled to -20 LUFS / -2 dBTP (`loudness-match.py`); in the mix the voice stays on top.
- Breaths: Chatterbox breathes only lightly. Do not paste synthetic breaths in; natural pauses carry the rhythm.

How the voice was chosen (Tekken 3, Dec 2026): three 20-30 s samples of the same intro passage were made:
Chatterbox, Chatterbox-Turbo and Kokoro (the previous voice). All three transcribed cleanly (WER 0.045).
Chatterbox had the widest pitch movement (9.5 semitones, 5th to 95th percentile) and the most natural phrasing,
so it was chosen. Turbo's default voice is female; with the reference it is flatter. Rejected for licence
or access reasons: XTTS-v2 and F5-TTS (non-commercial weights) and Orpheus (gated). If a better MIT or
Apache model appears, repeat the three-sample test with the same reference and passage.

## 3. House aesthetic (from the client's review)

- **First 30 seconds**: open cold on a montage of the most impactful authentic gameplay hits (cut points
  from audio onsets, 0.5-0.6 s each, punch-in, flash, impact SFX), then kinetic type (year, place,
  questions) over the first lines. No slow fade-in before the hook.
- **Comparisons (arcade vs console, before vs after)**: never just two pictures side by side. Give each
  side an annotation chip, a highlight box drawn on, and a synchronised punch-in on the detail being
  discussed (`VsSplit` `notes`: `la`, `lb`, `box`, `s`, `at`).
- **3D**: mannequins are artist's posing figures: glossy clear-coated shells with darker metal ball
  joints, broad chest, generic, never a game model. Light them as in a studio: a key light, a coloured rim
  light on each side, a soft sky and ground fill (`Stage3D` default `exposure` 1.4, `fill` 0.55), and a
  floor and back wall that read as surfaces rather than void.
- **Brightness**: nothing important in near-black. Card backdrops are graphite gradients, not black;
  vignette at most 0.3. Check the stills of every 3D scene on a phone-sized contact sheet.
- **Phone-legible text** (sizes on the 1920x1080 layout): body and labels at least 28 px, small print at least
  21 px, annotations around 31 px bold, kinetic captions around 168 px. Credits stay small but at least 17 px.
- **Repetition**: the same set or scene (for example the CRT living room) at most twice per video,
  typically reveal and finale. Replace the rest with gameplay or new visuals.
- **Ending**: emotional and memorable. Slow motion on the key gameplay, the last 3D look-back, then a short
  typographic callback to the title (here: a CRT power-off, then "It shouldn't have worked. It did."),
  music up, then the end card with credits.
- **No black gaps** anywhere except deliberate ones: `check_black.py` before every render, plus
  `blackdetect` on the final file.

## 4. Checklist per production

1. Gameplay acquired, verified and credited (section 1); `check_black.py` OK.
2. Narration with the channel voice and moods; `vo-qc.json` has no CHECK lines.
3. Edit retimed to the voice; comparisons annotated; text at least the minimum sizes; repetition at most 2.
4. 3D cached (`glitchlab-render-pipeline`), stills reviewed for brightness.
5. 720p preview for review, then the master. Audio: -14 LUFS integrated, true peak no higher than -1 dBTP.
