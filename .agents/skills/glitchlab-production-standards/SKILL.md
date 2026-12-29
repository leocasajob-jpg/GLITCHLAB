---
name: glitchlab-production-standards
description: Mandatory standards for every GLITCHLAB documentary and Short. Load at the start of any new production, before writing the edit, before generating narration, and before any QA pass. Covers the enforced 8-stage pipeline (scripts/production/pipeline.py), automated gameplay acquisition and extraction (acquire.py, scenes.py, extract.py, check_shots.py, credits.py, preflight.py), token rules, the mandatory gameplay acquisition procedure (no edit before authentic footage is acquired, verified and credited), the official channel narrator voice (Chatterbox + the fixed synthetic reference, settings, interpretation and pronunciation rules, QC), and the house aesthetic (first 30 seconds, arcade/console comparisons, 3D mannequins and lighting, brightness, phone-legible text, repetition, endings, black frames).
---

# GLITCHLAB production standards

These rules come from the Tekken 3 production, after the client's review of the 720p preview.
Apply them to every documentary and Short. They decide **what** gets made. For **how fast** it renders,
see `glitchlab-render-pipeline`; for token hygiene, see `glitchlab-token-optimization`.

## 0. Standard pipeline (enforced by scripts)

Every new video follows this order. `scripts/production/pipeline.py` records it in `scripts/<slug>/pipeline.json`
and refuses to mark a stage done while an earlier one is open; `preflight.py` refuses a full render otherwise.

| # | stage | tool | done when |
|---|---|---|---|
| 1 | `sources` | research (web), `acquire.py search/files` | facts checked, footage sources chosen, terms read |
| 2 | `gameplay` | `acquire.py fetch <slug>` | every source downloaded/reused, probed, version verified on picture |
| 3 | `script` | writing | narration script final (`beats.json` with moods) |
| 4 | `narration` | `scripts/agent/voice/narrate.py` | `vo-qc.json` without CHECK lines |
| 5 | `clips` | `scenes.py` + `extract.py <slug>` | all clips cut, no CHECK, `clips.gen.ts` generated |
| 6 | `edit` | Remotion (`GameplayClip`, `GameplayMontage`, house components) | `check_shots.py` OK, `credits.py` OK |
| 7 | `qa` | `preflight.py <slug> --preview`, `scripts/render/preview.sh`, `qc_render.py` | 720p preview reviewed |
| 8 | `render` | `scripts/render/master.sh <slug> <Comp>` | 1440p60 master, `qc_render.py --master` OK |

```bash
python3 -I scripts/production/pipeline.py new <slug> "<Title>"   # scaffold, then: status / done / gate / reopen
```

Never start a full render with missing essentials; never render a film that contains a placeholder or slate
(preflight blocks both). Do not modify or re-render finished productions (Tekken 3 is closed).

## 1. Gameplay acquisition: automatic and MANDATORY before the edit

Do not write a shot list against footage you do not have, and do **not** ask the user to record gameplay:
acquire it. Ask only when no authentic, reusable source exists (say which searches failed).

1. **Find authentic sources** for the exact version the story is about (platform, region, release).
   World of Longplays first (their files are mirrored on archive.org; terms: reuse allowed with credit to the
   longplayer and "World of Longplays · longplays.org"; re-read the longplay page and note the date in `terms_checked`).
   Then other sources whose terms allow documentary reuse (record the terms). Never a later game, remaster or other
   version as a stand-in; no paid stock, no unclear rips.
   `acquire.py search "<game>" [--platform PSX]` lists candidates; `acquire.py files <identifier>` lists the files
   (originals and deinterlaced first) and the stated licence.
2. **Check the library first**: `acquire.py lib [<game>]`. Sources already acquired by any production are listed
   in `assets/library/index.json` with their probe results and scene lists: reuse them, do not re-analyse.
3. **Record provenance** in `scripts/<slug>/clips.json` (single source of truth): one `sources` entry per file
   (`file, title, longplayer, site, page, download, platform, region, terms, terms_checked, version_verified, notes`,
   optional `crop`, `deint`, `credit_site`) and one `clips` entry per cut (`id, src, start, dur, what`).
4. **Download + automatic checks**: `acquire.py fetch <slug>` downloads into `library/media/` (resumable, skipped
   when present), then probes once (duration, resolution, frame rate, interlacing, codec) and scans once (black,
   frozen and silent spans, loudness). Everything is cached in the index: never run ffprobe/ffmpeg by hand for this.
5. **Find the moments without watching**: `scenes.py <file> --from S --to S` prints scene cuts and writes ONE
   timecoded contact sheet (max 48 thumbnails). Read that single image to choose start times; `scenes.py --at
   <file> t1,t2` for a precise check. Never step through frames one by one.
6. **Verify the version on the picture** (title screen + copyright line, menus, HUD) with one `--at` sheet; write
   the result in `version_verified`.
7. **Extract**: `extract.py <slug>` cuts only new or changed clips (native aspect to `output` size, source frame rate,
   yadif on interlaced sources, audio levelled to -20 LUFS), checks duration/size/fps/freezes, writes
   `clips.qc.json` and `src/productions/<slug>/clips.gen.ts`, and ONE review sheet `out/<slug>/clips-sheet.jpg`
   (start/middle/end of only the clips cut now). Look at that sheet once for relevance; nothing else.
8. **Insert**: the edit imports `CLIP` from `clips.gen.ts` and uses `GameplayClip` / `GameplayMontage`
   (`src/glitchlab/gameplay`): the credit is drawn automatically on every frame that shows footage.
9. **Check every use**: `check_shots.py <slug>` (instant, from cached black spans) after every timeline change;
   it must print `black check: OK`.
10. **Credits and manifest**: `credits.py <slug>` writes `exports/<slug>/SOURCES.md`, `GAMEPLAY_TABLE.md`,
   `CREDITS.txt` (description + end card) and fails if a used source lacks credit, terms or version check.

A shot whose footage is missing is a blocker to report, never a slate or placeholder in a deliverable
(`GameplayClip` throws on a missing file). When a third party's character or IP is part of the footage and its
rights are unclear, keep its screen time short and note the doubt in `MISSING_AND_LIMITATIONS.md`.
Network: archive.org (and longplays.org to read terms) must be allowed in the environment; if the proxy refuses
them, ask the user to allow those hosts rather than asking for recordings.

## 1b. Token rules (spend tokens on research, story and art direction)

- Deterministic work goes through the scripts above; do not re-implement them inline or rewrite working files.
- Look only at contact sheets the scripts produce (one image per decision), never at raw frame dumps.
- Results are cached (`assets/library/index.json`, `clips.qc.json`, `out/qc/`): never repeat an analysis whose
  input did not change. Scripts print one line per item and a summary; do not add intermediate reports.
- Checkpoint with `scripts/agent/checkpoint.sh`; report to the user at stage ends, not after every command.

## 2. The channel voice (official GLITCHLAB narrator)

> **Voice under replacement (client decision, 29 Dec 2026).** The client does not like the voice described below. `vibecoding` keeps it;
> every later video must use a different one. Do not generate narration for a new production until the client has chosen the
> new voice from samples and this section has been updated.

One voice for every documentary and Short, so the channel is recognisable. Chosen and approved on the Tekken 3
documentary: keep the engine, reference and settings below unchanged.

| | |
|---|---|
| Engine | Chatterbox (Resemble AI, **MIT**, 0.5B), CPU, local. Pip `chatterbox-tts==0.1.7` in `/opt/tts2/venv` (Python 3.11) plus `setuptools<81` (Perth watermark import) and `faster-whisper` for QC |
| Rights | Chatterbox code and weights: MIT (commercial use allowed); the reference voice is synthetic (Kokoro-82M, Apache-2.0), so no person's likeness is used. Re-check both licences when upgrading the package or weights and note it in the production's `MISSING_AND_LIMITATIONS.md` |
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

## 4. Permanent GLITCHLAB standards

- Authentic gameplay is the main visual; 3D only where it explains something footage cannot.
- Channel voice: Chatterbox with the settings above (licences verified as noted).
- Dynamic, cinematic cutting (section 3). Shorts: 1080x1920, word-by-word captions with `ShortsCaptions`
  (`src/glitchlab/typography`) from `scripts/production/captions.py`.
- Light 720p previews only when a review is needed; final master 2560x1440 at 60 fps.
- Audio: -14 LUFS integrated, true peak no higher than -1 dBTP (`qc_render.py --master` enforces it).
- 3D render cache and chunked rendering (`glitchlab-render-pipeline`).
- No paid service, API, stock or upgrade without the user's explicit approval.

## 5. Checklist per production

`python3 -I scripts/production/pipeline.py status <slug>` is the checklist. Before the master:
`preflight.py <slug>` OK (stages, clips, black check, credits, narration QC, placeholders, assets), 3D cached and
stills reviewed for brightness, text sizes and repetition per section 3, `qc_render.py --master` OK after it.
