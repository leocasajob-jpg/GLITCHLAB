#!/usr/bin/env bash
# Is Blender really checked BEFORE it runs? Needs pwsh. test/verifica.sh PWSH PYTHON_WITH_BPY FFMPEG_DIR NEW_WORK_DIR
set -eu
here=$(cd "$(dirname "$0")" && pwd); pwsh=$1; py=$2; ff=$3; w=$4; mkdir "$w"; w=$(cd "$w" && pwd); N=blender-5.3.1-windows-x64; P=8791; mkdir -p "$w/casa/Downloads" "$w/web"
printf '#!/bin/bash\nexec %s %s "$@"\n' "$py" "$here/blender_finto.py" > "$w/blender"; chmod +x "$w/blender"
"$here/../build_package.sh" "$ff" "$w/p" > /dev/null; G="$w/p/GL è prova (1)"; mv "$w/p/GLITCHLAB-Local-Render" "$G"
sed -i "s#https://download.blender.org/release/Blender5.3#http://127.0.0.1:$P/Blender5.3#" "$G/motore/avvia.ps1"
python3 - "$G/motore" <<'PY'
import json,hashlib,sys;d=sys.argv[1];j=json.load(open(d+'/impronte.json'));j['avvia.ps1']=hashlib.sha256(open(d+'/avvia.ps1','rb').read()).hexdigest();json.dump(j,open(d+'/impronte.json','w'))
PY
srv=; sito(){ python3 "$here/sito.py" "$w/web" "$w/blender" $P "$1" & srv=$!; sleep 1; }; giu(){ kill $srv 2>/dev/null || true; wait $srv 2>/dev/null || true; }; trap giu EXIT
go(){ rm -f "$w/web/eseguito"; env POWERSHELL_TELEMETRY_OPTOUT=1 USERNAME=pippo COMPUTERNAME=CASA-PC USERPROFILE="$w/casa" no_proxy=127.0.0.1 NO_PROXY=127.0.0.1 "$pwsh" -NoProfile -File "$here/windows_finto.ps1" "${1:-normale}" "$G" > "$w/log" 2>&1 || true; }
# esito NAME ran|not TEXT
esito(){ ran=not; [ -e "$w/web/eseguito" ] && ran=ran; if [ "$ran" = "$2" ] && grep -q "$3" "$w/log"; then echo "OK    $1"; else echo "ERROR $1 ($ran)"; cat "$w/log"; exit 1; fi; }
B="$G/strumenti/b/$N"; prova="$w/casa/Downloads/X/X/strumenti/b"
go; esito "no internet, first time: stops, nothing run" not 'Non posso verificare Blender, quindi non lo avvio'
mkdir -p "$prova"; python3 "$here/sito.py" "$w/web" "$w/blender" 1 prepara; unzip -q "$w/web/Blender5.3/$N.zip" -d "$prova"
go; esito "no internet, copy of the benchmark present: stops" not 'Non posso verificare Blender'
sito senza-pezzi; go; esito "site without partial reads: stops" not 'non permette di leggere solo'; giu
sito normale; echo bad > "$prova/$N/python3.dll"; mkdir -p "$prova/$N/5.3/x/__pycache__"; echo bad > "$prova/$N/5.3/x/__pycache__/a.pyc"
go; esito "benchmark copy reused, extra files left behind" ran '3 file confrontati con l.elenco ufficiale, 0 non'; [ ! -e "$B/python3.dll" ] && [ ! -e "$B/5.3/x" ] || { echo "ERROR extra files copied"; exit 1; }
giu; go; esito "second start, offline" ran 'impronte SHA-256 salvate, 0 non'
echo z >> "$B/license/b.txt"; go; esito "changed file, offline: stops" not 'Non posso verificare Blender'
sito normale; go; esito "changed file, online: replaced" ran 'elenco ufficiale, 0 non'
echo bad > "$B/evil.dll"; giu; go; esito "extra DLL, offline: stops" not 'evil.dll (in più)'
sito normale; printf '#!/bin/bash\necho x >> "%s/web/eseguito"\n' "$w" > "$prova/$N/blender.exe"; rm -rf "$G/strumenti"; go rotto; esito "changed benchmark copy and damaged download: stops" not 'impronta SHA-256 sbagliata'
go; esito "changed benchmark copy: official download" ran 'non la uso'
echo troncato > "$G/strumenti/impronte-blender.txt"; go; esito "damaged stored list: checked again online" ran 'elenco ufficiale, 0 non'
echo z >> "$G/motore/ffmpeg/avutil-59.dll"; go; esito "changed FFmpeg DLL: stops" not 'avutil-59.dll'
cp "$ff/avutil-59.dll" "$G/motore/ffmpeg/"; echo z > "$G/motore/json.py"; go; esito "extra script in the engine: stops" not 'json.py (in più)'
