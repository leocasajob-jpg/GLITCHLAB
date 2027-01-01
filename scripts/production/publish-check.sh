#!/usr/bin/env bash
# What would a push publish? This repository is PUBLIC. Lists every file in every commit that is not on the remote yet
# (a file deleted later is still in the history) and stops on private material.
#   scripts/production/publish-check.sh            commits of HEAD that no remote branch has
#   scripts/production/publish-check.sh --staged   what is staged now
# Exit 1 = do not push. A clean result is not an authorisation: show the list to the user and wait for a yes.
set -eu
cd "$(git rev-parse --show-toplevel)"
if [ "${1:-}" = --staged ]; then
	files=$(git -c core.quotePath=false diff --cached --name-only --diff-filter=d); added=$(git diff --cached -U0 | grep '^+' || true)
else
	files=$(git -c core.quotePath=false log --format= --name-only HEAD --not --remotes | sort -u); added=$(git log --format= -p -U0 HEAD --not --remotes | grep '^+' || true)
	echo "commits:"; git log --format='  %h %s' HEAD --not --remotes
fi
[ -n "$files" ] || { echo "nothing to publish"; exit 0; }
echo "files:"; printf '%s\n' "$files" | sed 's/^/  /'
bad=$(printf '%s\n' "$files" | grep -iE '^src/productions/|^public/(lab|glitchlab|fonts)/.*\.(srt|vtt)$|\.(mp4|mov|mkv|webm|wav|mp3|m4a|flac|ogg|aac|srt|vtt|zip|pem|key|p12)$|(^|/)(beats|words|vo-timing|timeline)[^/]*\.json$|(^|/)(script|copione|narration)[^/]*\.(md|txt|json)$|(^|/)\.env|credentials|secret|cookies|\.local\.json$' || true)
bad+=$(printf '%s\n' "$files" | grep -E '^public/' | grep -vE '^public/(fonts|lab|glitchlab)/' | sed 's/^/\n/' || true)
leak=$(printf '%s\n' "$added" | grep -nE '(ghp|gho|github_pat|sk|xox[abp]|hf)[-_][A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY|[A-Za-z0-9._%+-]+@(gmail|outlook|hotmail|icloud|yahoo|libero)\.[a-z]+' | cut -c1-60 || true)
if [ -n "$(printf '%s' "$bad" | tr -d '[:space:]')" ]; then echo "PRIVATE MATERIAL:"; printf '%s\n' "$bad" | sed '/^$/d; s/^/  /' | sort -u; fi
if [ -n "$leak" ]; then echo "POSSIBLE CREDENTIALS OR ADDRESSES in added lines:"; printf '%s\n' "$leak" | sed 's/^/  /'; fi
[ -z "$(printf '%s' "$bad$leak" | tr -d '[:space:]')" ] || { echo "STOP: do not push"; exit 1; }
echo "no private material found by name or pattern: now show the list to the user and wait for their yes"
