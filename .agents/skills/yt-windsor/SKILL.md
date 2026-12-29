---
name: yt-windsor
description: >-
  Data source for the twelve yt- skills on the GLITCHLAB channel: Windsor.ai
  first, never vidIQ or anything that costs money or credits. Says what each
  skill takes from Windsor.ai, how to convert retention for the scripts, and
  what stays limited. Load it before any yt- skill that needs channel data.
---

# Windsor.ai as the channel's data source

Channel: GLITCHLAB, `@glitchlab_4k`, `UCqZQtl_5cPW8tw9faUUQS-A`.

**Status:** channel totals, per-video results, traffic sources and retention read from live data
on 2026-12-29 (connector `youtube`). Comments, search terms, audience and lifetime totals work too.
Field ids come from `https://connectors.windsor.ai/youtube/fields`. Data ended 3 days before today.
The free plan refuses any request that starts more than 30 days ago: keep older days with `glitchlab-channel`.

## Rules

- Do not use vidIQ, paid services or tools that spend credits, free balance included.
- If the Windsor.ai tools are missing, say so and stop: no substitute source, no invented numbers.
- Read only. Windsor.ai connectors can also write (`execute_action`, posting, comment replies,
  video updates, `create_destination_task`). Never call those without the user's approval of that
  exact change in the current conversation.
- If Windsor.ai asks for an upgrade, tell the user. Never start a trial or a paid plan.

## Reading data

1. `get_connectors`: find the YouTube connector and the account that is GLITCHLAB.
2. `get_fields` when a field is not in the table below: never guess an id.
3. `get_data`: explicit start and end dates; leave out the last days if they come back empty.
   A slow pull returns a pending job: repeat the same call.

## What each skill takes

| Skill | Fields |
|---|---|
| yt-stats | `date`, `video`, `video_title`, `creator_content_type`, `views`, `engaged_views`, `estimated_minutes_watched`, `average_view_duration`, `average_view_percentage`; whole channel: `subscribers_gained_channel`, `subscribers_lost_channel` |
| yt-retention | `elapsed_video_time_ratio`, `audience_watch_ratio`, `relative_retention_performance`, `stopped_watching`, filter `video`, several ids work in one call; `video_length` |
| yt-reply | `comment_id`, `comment_text`, `comment_author`, `comment_published_at`, `comment_reply_count`, `comment_video_id` (top-level comments; a reply count does not say who replied) |
| yt-plan | `week_day_iso` with `views`, `engaged_views`; upload days from `published_at`. No viewers-online hours |
| yt-ideas | own best videos, `traffic_source`, `traffic_source_detail`; other channels from public YouTube pages |
| yt-seo | `traffic_source_detail` for `YT_SEARCH`: the terms that already bring viewers; `video_tags`, `video_description`. No search volumes |
| yt-title, yt-thumb | no impressions or CTR; `titlecheck.py` and `thumbs.py` work without data |
| yt-script, yt-hook | the retention notes written from the data above |
| yt-shorts | rises in the retention curve; video file and transcript from the user |
| yt-human | none needed |

Not in Windsor.ai's list: thumbnail impressions and CTR, viewers-online hours, transcripts
(only `video_has_captions`), Test & Compare results, other channels' data, video files.

## Retention

```bash
python3 .agents/skills/yt-windsor/curve_convert.py rows.json --length 9:18 --video=ID -o curve.txt
python3 .agents/skills/yt-retention/retention.py drops curve.txt --srt transcript.srt
```

YouTube gives about 100 points per video, so a 9 minute video has one every 5 to 6 s.
The curve shows where viewers left, not why: give reasons as hypotheses.
Views count from the first frame since 2026-08-27, so compare periods on engaged views.
