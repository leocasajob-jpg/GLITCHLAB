---
name: glitchlab-channel
description: >-
  Runs the GLITCHLAB YouTube channel from its private archive: identity,
  audience, topics, recurring errors, retention, first 30 seconds, titles,
  growth, competitors and statistics older than 30 days. Load it before
  preparing any GLITCHLAB video, Short, title, thumbnail or script, for any
  question on how the channel is doing, and to update the archive.
---

# GLITCHLAB channel archive

Answer the user in Italian.

**This repository is public.** Never commit channel statistics, retention, strategy, comments or
the archive's files here. They live in a private claude.ai artifact titled
**GLITCHLAB archivio canale**.

## Rules

- Nothing is published or changed on the channel without the user's approval of that exact change.
- No vidIQ, paid services or extra credits without the user's authorisation. Data source: `yt-windsor`.
- Measured facts and hypotheses stay separate. No invented numbers.

## 1. Load (every session on the channel)

1. Find it with `list_artifacts`, query `GLITCHLAB archivio`, then `list_files`. No such tools or no
   such artifact: say so, and do not start a second archive.
2. Read `archivio.md`. With `read_file` and `paths`, save `channel.md`, `voice.md` and
   `retention-notes.md` in `~/.claude/youtube/`, where the yt- skills look for them.

## 2. Prepare a video

Before the first draft, tell the user in a few lines what the archive says about this topic.

| Step | Skill | Archive sections |
|---|---|---|
| Topic | yt-ideas | 2, 3, 9 |
| Opening and script | yt-hook, yt-script, yt-human | 4, 5, 6 |
| Title and thumbnail | yt-title, yt-thumb | 7 |
| Description | yt-seo | 2, 7 |
| Shorts | yt-shorts | 5, 8 |
| Upload plan | yt-plan | 8 |

Then check the draft against sections 4 and 6 point by point. The official intro rule in `CLAUDE.md` stands.

## 3. Update the statistics

Windsor.ai's free window is 30 days: **update at least every three weeks**, or days are lost for good.
Copy the artifact's `data/*.csv` to a working folder outside the repository (`DATA`), then:

```bash
A=.agents/skills/glitchlab-channel/archive.py
python3 -B $A status --dir DATA --today YYYY-MM-DD
python3 -B $A add daily-channel rows.json --dir DATA
python3 -B $A add daily-video rows.json --dir DATA
python3 -B $A add videos rows.json --snapshot YYYY-MM-DD --dir DATA
python3 -B $A add retention rows.json --from YYYY-MM-DD --to YYYY-MM-DD --dir DATA
python3 -B $A compare --dir DATA --from D --to D --vs-from D --vs-to D
```

`rows.json` is the `get_data` result. Ask for the whole 30 days each time: recent days still change, and
newer rows replace older ones. Fields (`date_from` to `date_to` always explicit):

- `daily-channel`: `date`, `views`, `engaged_views`, `estimated_minutes_watched`, `subscribers_gained_channel`, `subscribers_lost_channel`
- `daily-video`: `date`, `video`, `creator_content_type`, `views`, `engaged_views`, `estimated_minutes_watched`, `average_view_duration`, `average_view_percentage`, `subscribers_gained`, `subscribers_lost`, `likes`, `comments`, `shares`
- `videos`: `video`, `video_title`, `video_length`, `published_at`, `video_view_count`, `video_like_count`, `video_comment_count`
- `retention`: `video`, `elapsed_video_time_ratio`, `audience_watch_ratio`, `relative_retention_performance`, filter `video` in the long videos and best Shorts

Check that each day's sum in `daily-video` matches `daily-channel`. `audience.csv` and `competitors.csv` are
edited by hand: add rows with a new date, keep the old ones. Competitors: public feeds
`https://www.youtube.com/feeds/videos.xml?channel_id=ID`, with the page's `externalId`.

Then update `archivio.md` (date, tables, tests with their outcome), `retention-notes.md`, and the headline
of `index.html` if it is no longer true. Send only the changed files with `publish_files` in patch mode,
with the live version as `base_version`. Never drop rows.
