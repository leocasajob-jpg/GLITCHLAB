#!/bin/bash
# Full-length QA preview at 1280x720 with the final mix, reusing the 3D render cache.
# ~3D shots come from public/tekken3/prerender (built here if missing), so this is a 2D-only render.
cd /home/user/GLITCHLAB
python3 scripts/tekken3/prerender.py || exit 1
pkill -f chrome-headless-shell
scripts/agent/quiet.sh npx remotion render Tekken3PS1 out/tekken3-ps1/preview-720.mp4 \
  --scale=0.6666666666666666 --concurrency=4 --crf=25 --audio-codec=aac --audio-bitrate=192k
