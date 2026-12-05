# Production checkpoint template

Copy to `src/productions/<slug>/CHECKPOINT.md`. Keep it under ~40 lines. Overwrite, don't append a diary.
State only; script, narration and research live in their own files (paths below).

```markdown
# <Title> (<slug>)
updated: YYYY-MM-DD  stage: research | script | animatic | build | polish | delivered
format: 1920x1080 30fps, ~MM:SS, comps: <Id>, <Id>-Short
files: script.md, sources.md, scenes/, assets: public/<slug>/

## Locked decisions
- look: <grade / grain / letterbox>, palette from theme.ts
- narration: <voice/style>, VO file(s): <path>
- music: <track, licence>, bpm <n>

## Scenes (frames @30fps)
| # | scene | file | dur | status | notes |
|---|---|---|---|---|---|
| 1 | Cold open | scenes/ColdOpen.tsx | 240 | done | glitchCut out |

## Open
- [ ] <next concrete task>

## Facts verified (claim: source)
- <claim>: <source URL or document>
```
