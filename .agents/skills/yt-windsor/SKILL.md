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

**Status: not verified with live data.** When this was written the connector was not
reachable from the session. On first use, confirm the points marked (verify) and
correct this file.

## Rules

- Do not use vidIQ, paid services or tools that spend credits, free balance included.
- If the Windsor.ai tools are missing, say so and stop: no substitute source, no invented numbers.
- Read only. Windsor.ai connectors can also write (`execute_action`, posting, comment replies,
  video updates, `create_destination_task`). Never call those without the user's approval of that
  exact change in the current conversation.
- If Windsor.ai asks for an upgrade, tell the user. Never start a trial or a paid plan.

## Reading data

1. `get_connectors`: find the YouTube connector and the account that is GLITCHLAB.
2. `get_fields`: take the field ids from here, never from memory. Confirmed in Windsor's docs:
   `date`, `average_view_duration`, `average_view_percentage`.
3. `get_data`: explicit start and end dates; leave out the last days if they come back empty.
   A slow pull returns a pending job: repeat the same call.

## What each skill takes

| Skill | Source |
|---|---|
| yt-stats | Windsor.ai: views, watch time, subscribers, by day and by video |
| yt-retention | Windsor.ai audience retention fields (verify), one video at a time; transcript from the user |
| yt-plan | Windsor.ai daily results by weekday; viewers-online hours (verify), else `channel.md` |
| yt-ideas | Windsor.ai for what works on GLITCHLAB; other channels from public YouTube pages |
| yt-reply | comment text (verify), else Chrome or pasted comments |
| yt-title, yt-thumb | CTR and impressions (verify); `titlecheck.py` and `thumbs.py` work without data |
| yt-seo | traffic from search (verify); `seocheck.py` works without data. No search volumes |
| yt-script, yt-hook | the retention notes written from the data above |
| yt-shorts | retention picks the moments; video file and transcript from the user |
| yt-human | none needed |

## Retention

```bash
python3 .agents/skills/yt-windsor/curve_convert.py rows.json --length 9:18 --time FIELD --watch FIELD -o curve.txt
python3 .agents/skills/yt-retention/retention.py drops curve.txt --srt transcript.srt
```

YouTube gives about 100 points per video, so a 9 minute video has one every 5 to 6 s.
The curve shows where viewers left, not why: give reasons as hypotheses.
Views count from the first frame since 2026-08-27, so compare periods on engaged views if available.
