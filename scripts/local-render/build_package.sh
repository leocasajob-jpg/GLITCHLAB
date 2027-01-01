#!/usr/bin/env bash
# Builds the folder (and ZIP) the user runs on the PC.
#   build_package.sh FFMPEG_DIR OUT_DIR [production.zip ...]
# FFMPEG_DIR = the unpacked npm package @remotion/compositor-win32-x64-msvc of this repository's Remotion version
#   (npm pack @remotion/compositor-win32-x64-msvc@<version>; npm verifies its sha512).
set -eu
here=$(cd "$(dirname "$0")" && pwd); ff=$1; d=$2/GLITCHLAB-Local-Render; shift 2
[ ! -e "$d" ] || { echo "$d exists already"; exit 1; }
mkdir -p "$d/motore/ffmpeg" "$d/produzioni" "$d/VIDEO"
cp -r "$here/pacchetto/." "$d/"; cp "$here"/motore/*.py "$here/motore/avvia.ps1" "$d/motore/"
cp "$ff"/{ffmpeg,ffprobe}.exe "$ff"/*.dll "$ff/LICENSE.md" "$d/motore/ffmpeg/"
for p in "$@"; do cp "$p" "$d/produzioni/"; done
echo "I video finiti arrivano qui." > "$d/VIDEO/qui arrivano i video.txt"
python3 - "$d/motore" <<'P'
import hashlib, json, os, sys
d = sys.argv[1]; f = {os.path.relpath(os.path.join(b, n), d).replace(os.sep, '/'): hashlib.sha256(open(os.path.join(b, n), 'rb').read()).hexdigest() for b, _, N in os.walk(d) for n in N}
json.dump(f, open(d + '/impronte.json', 'w'), indent=0)
P
(cd "$d/.." && python3 -m zipfile -c GLITCHLAB-Local-Render.zip GLITCHLAB-Local-Render)
ls -la "$d/../GLITCHLAB-Local-Render.zip"
