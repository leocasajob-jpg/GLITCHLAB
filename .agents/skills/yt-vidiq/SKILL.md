---
name: yt-vidiq
description: >-
  Data source for the twelve yt- skills on the GLITCHLAB channel: which vidIQ
  tool replaces each Chrome / YouTube Studio step, how to convert its results
  for the yt- scripts, and what stays limited. Load it before any yt- skill
  that needs channel, video, comment, retention or niche data.
---

# vidIQ instead of Chrome

Channel: GLITCHLAB, `@glitchlab_4k`, `UCqZQtl_5cPW8tw9faUUQS-A`. The yt- skills say
"with Chrome connected, open Studio"; use the vidIQ connector (`mcp__vidIQ__*`,
load with ToolSearch) first, and Chrome only for what is listed under Limits.
If the vidIQ tools are missing, say so: the connector is off in this session.

## Read only

Never change or publish anything on the channel unless the user approves that exact
change in the current conversation. That covers `vidiq_update_video`,
`vidiq_update_video_thumbnail`, `vidiq_reply_to_comment`, `vidiq_youtube_comment_remove`,
`vidiq_social_post_*` create/update/publish, `vidiq_social_account_*` connect/remove,
`vidiq_update_competitors` and `vidiq_creator_blueprint_note_*` save/remove.
Tools that generate media cost more credits: quote the price and ask first.
Most reads cost 5 credits (`vidiq_balance` is free), so reuse results.

## Which tool for which skill

| Skill | vidIQ source |
|---|---|
| yt-stats | `vidiq_channel_analytics` by `day` (this week and the week before), `report=top_videos` |
| yt-retention | `vidiq_channel_analytics` `report=audience_retention`, `filters=video==ID`; `vidiq_video_transcript` |
| yt-reply | `vidiq_video_comments` with `channelId`, `order=time`; unanswered = no reply with `byChannelOwner: true` |
| yt-plan | `vidiq_best_time_to_post` (free) |
| yt-ideas | `vidiq_outliers` (its breakout score replaces `outliers.py`), then `vidiq_video_comments` on the top three |
| yt-seo | `vidiq_keyword_research`; then `seocheck.py` |
| yt-title | `titlecheck.py` first, `vidiq_score_title` only on the finalists |
| yt-script, yt-hook | retention notes made from the data above; `vidiq_video_transcript` of past videos for `voice.md` |
| yt-shorts | `vidiq_video_transcript` for the moments; the video file still comes from the user |
| yt-thumb | video file from the user; `vidiq_score_thumbnail` is optional |
| yt-human | none needed |

## Retention, step by step

Save the tool's JSON as `retention.json` and the transcript text as `t.txt`, then
(from the repo root):

```bash
python3 .agents/skills/yt-vidiq/vidiq_convert.py curve retention.json -o curve.txt
python3 .agents/skills/yt-vidiq/vidiq_convert.py transcript t.txt -o transcript.txt
python3 .agents/skills/yt-retention/retention.py drops curve.txt --srt transcript.txt
```

## Limits

- Retention has 100 points per video: one every 5 to 6 s on a 9 minute video, not every second.
  Transcript lines are about 15 s long, so quote the words near the drop, not the whole line.
- Analytics run a day or two behind. Compare only days that came back; never fill the gap.
- Views count from the first frame since 2026-08-27: compare weeks on `engagedViews`.
- Best times are a benchmark for channels in the same language until GLITCHLAB has enough videos.
- Thumbnail impressions and CTR, viewers-online hours and Test & Compare results need the vidIQ
  browser extension running in the user's browser (`vidiq_channel_analytics_extended`).
  Without it, say the number is not available.
- vidIQ does not hand over the original video file.
