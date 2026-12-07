# I Killed the Hero by Accident (nemesis)
updated: 2026-12-07  stage: delivered
format: 1920x1080 30fps 2:05 `NemesisYouTube`; 1080x1920 30fps 0:50 `NemesisShort`; `NemesisSheet`
files: README.md, scenes/, puppets/, set/, data/vo.json, assets: public/nemesis/, build: scripts/nemesis/

## Locked decisions
- look: flat vector puppets after the PDF character sheet; Finish grain 0.05 vignette 0.35; flashback = warm sepia + vignette
- voices: Kokoro-82M (Apache-2.0) local; cook am_puck -3st, ranger bm_george, sergeant am_fenrir -4.5st, narrator am_michael
- sound: all synthesised (scripts/nemesis/build_sfx.py); one creak for the cord boot; lid/ladle/helmet distinct
- music: original synth cues (kitchen_theme, captain_march, sneaky); none under either final line
- text: YouTube = game title card only (during narration); Short = English subtitles + title over the salute
- watermark: GLITCHLAB wordmark, 55% opacity (bottom-right 16:9, top-right 9:16)

## Scenes (frames @30fps, YouTube)
| # | scene | file | dur |
|---|---|---|---|
| 1 | La prova | scenes/S1Prova.tsx | 210 |
| 2 | Il giorno prima | scenes/S2Giorno.tsx | 600 |
| 3 | La promozione | scenes/S3Promozione.tsx | 540 |
| 4 | Il primo giorno da capitano | scenes/S4Capitano.tsx | 570 |
| 5 | Una minaccia da capitano | scenes/S5Minaccia.tsx | 660 |
| 6 | La rivincita | scenes/S6Rivincita.tsx | 660 |
| 7 | Il terzo incontro | scenes/S7Terzo.tsx | 510 |
Short: 6 beats in Short.tsx, cuts remap scene frames through vertical cameras.

## Open
- [ ] optional: hand-drawn texture pass; more mouth shapes (visemes) than open/width/smile

## Facts verified (claim: source)
- Uruk who kills Talion becomes a captain: pcgamesn.com/middle-earth-shadow-of-mordor/best-games-of-2014-middle-earth-shadow-of-mordor
- Nemesis orcs remember encounters, keep scars: gamesradar.com/shadow-mordor-nemesis-system-amazing-how-works
- Captains return after apparent death, scarred: kotaku.com/nobody-knows-how-to-permanently-kill-shadow-of-mordors-1644777204
