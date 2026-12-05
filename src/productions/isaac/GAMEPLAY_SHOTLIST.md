# Gameplay shot list (missing authorised footage)

No authorised Binding of Isaac footage, screenshots or sprites could be sourced for this edit:

- No official Nicalis / Edmund McMillen video or asset-reuse policy was found (search 2026-12-05). McMillen has publicly credited YouTubers with the game's success, but that is not a licence.
- Wiki screenshots and sprites are © Edmund McMillen / Nicalis, not under a reuse licence; other creators' gameplay belongs to them.
- This environment cannot run or capture the game.

**What fixes it:** capture the shots below yourself from your own copy of the game (or get written permission from the rights holder), save them under `public/productions/isaac/footage/`, and map each one in `src/productions/isaac/v2/footage.json`. The decision whether game-capture use is acceptable for monetised YouTube (fair use / publisher policy) is yours. Then delete the affected chunks in `out/isaac-v2/chunks/`, re-run the V2 render (it re-renders only missing chunks) and `scripts/isaac-v3-assemble.sh`.

Timecodes are in the final cut (V3, intro included). `inset` keeps the cinematic scene and frames the clip over it; `full` replaces the reconstruction for that segment.

| Segment | Final-cut time | Shot needed | Mode |
|---|---|---|---|
| c1a | 0:50–1:05 | Rebirth character-select screen with The Lost slot locked, then unlocked | inset |
| c1c | 1:17–1:35 | The four deaths of the original unlock: Isaac killed by Mulliboom, Magdalene by her own bomb, Judas by Mom's Foot, Azazel by Satan (one short clip each) | inset |
| c2b | 2:31–2:50 | Greed Mode donation machine counter stuck at 109 | full |
| c2h | 4:09–4:23 | Keeper character select and the first coins-as-health room | inset |
| c3b | 4:35–4:53 | Bombing a wall into a secret room; an I AM ERROR room; a crawlspace | full |
| c3c | 4:53–5:07 | Reaching the Blue Womb door (Hush) before the 30:00 limit, timer visible | full |
| c3d | 5:07–5:24 | Red Key used at a map edge; red rooms on the minimap; Ultra Secret Room | inset |
| c4a | 5:28–5:45 | Home floor: walking the hallway of Isaac's house | full |
| c4b | 5:45–5:56 | Mom's bedroom chest / Red Key, cracked wall in the hallway | inset |
| c4c | 5:56–6:12 | Entering the closet and unlocking a Tainted character; Tainted character-select row | inset |
| c4d | 6:12–6:27 | Tainted Lost and Tainted Keeper in play | inset |
| c6a | 7:53–8:07 | Dogma rising from the TV (fight start) | full |
| c6c | 8:20–8:37 | The Beast fight with the four horsemen light pillars | full |
| c6d | 8:37–8:58 | Final ending cutscene (the father narrating at the bedside) – spoiler, keep short | inset |

Capture at 1920×1080, 60 or 30 fps, no HUD overlays from capture software, game audio separate (the film keeps its own mix). Record the source and licence in each footage.json entry; it is shown on screen as GAMEPLAY — <source>.
