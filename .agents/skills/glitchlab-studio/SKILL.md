---
name: glitchlab-studio
description: Produces a GLITCHLAB video with the eight gl-* agents (sources, script, art, scene, motion, sound, edit, review) and the scripts in scripts/production. Load it at the start of every new documentary, pilot or Short, and when resuming one. Says who does what, in which order, how to build, check and deliver, and what must never reach the public repository.
---

# GLITCHLAB studio

The main session is the director: it plans, integrates, renders and answers for the result. Answer the user in Italian.
These agents add to the existing skills, they do not replace them.

## 1. Who does what

| Step | Agent | Also load | Leaves |
|---|---|---|---|
| 1 Facts | `gl-sources` | | `docs/sources.md` |
| 2 Script | `gl-script` | yt-hook, yt-script, yt-human | `audio/beats.json` |
| 3 Look | `gl-art` | | three key frames, rules in `CHECKPOINT.md` |
| 4 Voice, effects | `gl-sound` | glitchlab-channel | `public/<slug>/vo/`, `sfx.wav` |
| 5 Scenes | `gl-scene` | remotion-best-practices | `scene/`, `scene/checks.ts` |
| 6 Graphics | `gl-motion` | remotion-best-practices | `motion/` |
| 7 Edit | `gl-edit` | remotion-captions | `edit/` |
| 8 Review | `gl-review` | | list of problems with time and fix |

- Call an agent when its step exists in the job. A Short with a finished script needs no `gl-script`; a title change needs none.
- Always run `gl-review` before a delivery, with a fresh context: whoever made the video does not approve it.
- At most two agents at once, only on independent work (facts + sound, scene + motion). Each writes in its own folder; only the
  director edits `Film.tsx`, `src/Root.tsx` and `src/glitchlab`.
- Give each agent the slug, the files to read, what to return, and the limits (no paid services, no push).
- `gl-*` type not found: start a general-purpose agent and tell it to read and follow `.claude/agents/gl-<role>.md`.
- In the final report name the agents that really ran, and what the director did alone. Never call an agent active if it was not run.

## 2. Files of a production

`src/productions/<slug>/`: `Film.tsx`, `CHECKPOINT.md`, `scene/`, `motion/`, `audio/beats.json`, `edit/edit.json`, `docs/`.
Media in `public/<slug>/`, renders in `out/<slug>/`. The composition goes in `src/Root.tsx` inside a `<Folder>`.
Long videos: 60 fps and `<LongForm>` with the official intro after the hook (`src/glitchlab/branding/README.md`); leave its length
free with a `{"fixed": seconds}` pause. Shorts never have the intro.

## 3. Build

`VENV` is a Python environment outside the repository with `numpy scipy soundfile faster-whisper "av<19"`; the channel's voice kit
(private archive) installs one. Media is never committed.

```bash
VENV/bin/python -I scripts/production/build_timeline.py --slug <slug>   # timeline.json, SRT, narration.wav (edit.json is described in the file)
VENV/bin/python -I scripts/production/sfx.py --slug <slug>              # sfx.wav, ducked under the voice
scripts/agent/quiet.sh npx remotion render <Id> out/<slug>/master.mp4 --crf=16 --color-space=bt709
```

Reuse `src/glitchlab/explainer`: `makePainter` + `orbitCamera` (flat perspective scenes on a canvas, no WebGL), `Headline`,
`TermTitle`, `ViewTag`, `StatusChip`, `RevealRing`, `SplitDivider`.

Blender scenes: the user's PC renders them (AMD GPU, one double click). Prepare the production for `scripts/local-render` (its README
says how) instead of rendering it in the cloud; here render only a few test frames.

## 4. Check, then deliver

```bash
NODE_PATH=$(npm root -g) node scripts/production/verify-visibility.cjs src/productions/<slug>/scene/checks.ts   # hidden means hidden
scripts/production/contact-sheet.sh cuts out/<slug>/master.mp4 src/productions/<slug>/edit/timeline.json out/<slug>/cuts.png
scripts/production/verify-master.sh out/<slug>/master.mp4 src/productions/<slug>/edit/<slug>.en.srt
VENV/bin/python -I scripts/production/verify_speech.py out/<slug>/master.mp4 src/productions/<slug>/audio/beats.json
npm run lint
```

Look at the contact sheet: scripts do not see an ugly frame. Say plainly what was not checked (listening by ear, a real phone).
Deliver the MP4, the SRT and a ZIP of the sources, because the cloud machine is temporary.

## 5. The repository is public

Never push scripts, narration, voice takes, videos, subtitles, unreleased topics, statistics or credentials. Productions stay on a
local branch that is never pushed (`git switch -c local/<slug>`), and in the ZIP given to the user. Reusable code goes on the
working branch in its own commit, without names or data of the production. Before every push:

```bash
scripts/production/publish-check.sh
```

It reads every commit that would leave, not only the last. Then show the list to the user and wait for a yes.
