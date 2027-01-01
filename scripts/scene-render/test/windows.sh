#!/usr/bin/env bash
# Il lanciatore vero (avvia.ps1) fuori da Windows, con PowerShell e un sito Blender finto.
#   GL_FFMPEG=FFMPEG_LINUX test/windows.sh PWSH PYTHON_CON_BPY FFMPEG_WINDOWS FILM.zip CARTELLA_NUOVA
set -eu
qui=$(cd "$(dirname "$0")" && pwd); L="$qui/../../local-render/test"; pwsh=$1; py=$2; ff=$3; film=$4; w=$5; mkdir "$w"; w=$(cd "$w" && pwd); P=8793; mkdir -p "$w/casa/Downloads" "$w/web"
printf '#!/bin/bash\nexec %s %s "$@"\n' "$py" "$L/blender_finto.py" > "$w/blender"; chmod +x "$w/blender"
python3 "$qui/../costruisci.py" "$ff" "$w" "$film" > /dev/null; G="$w/GL è prova (1)"; mv "$w/GLITCHLAB-Motore-a-Scene" "$G"
sed -i "s#https://download.blender.org/release/Blender5.3#http://127.0.0.1:$P/Blender5.3#" "$G/motore/avvia.ps1"
python3 - "$G/motore" <<'PY'
import json,hashlib,sys;d=sys.argv[1];j=json.load(open(d+'/impronte.json'));j['avvia.ps1']=hashlib.sha256(open(d+'/avvia.ps1','rb').read()).hexdigest();json.dump(j,open(d+'/impronte.json','w'))
PY
srv=; giu(){ kill $srv 2>/dev/null || true; wait $srv 2>/dev/null || true; }; trap giu EXIT
go(){ env GL_MODO="$1" POWERSHELL_TELEMETRY_OPTOUT=1 USERNAME=pippo COMPUTERNAME=CASA-PC USERPROFILE="$w/casa" no_proxy=127.0.0.1 NO_PROXY=127.0.0.1 "$pwsh" -NoProfile -File "$L/windows_finto.ps1" normale "$G" > "$w/log" 2>&1 < "${2:-/dev/null}" || true; }
esito(){ if grep -q -- "$2" "$w/log" && ! { [ -n "${3:-}" ] && grep -q -- "$3" "$w/log"; }; then echo "ok      $1"; else echo "FALLITO $1"; cat "$w/log"; exit 1; fi; }
go calcola; esito "senza internet la prima volta: si ferma prima di avviare Blender" 'Non posso verificare Blender'
python3 "$L/sito.py" "$w/web" "$w/blender" $P normale & srv=$!; sleep 1
rm -f "$G/DA-INVIARE.txt"; go stato; esito "stato: elenca le scene mancanti e non calcola" 'MANCA' 'TUTTO PRONTO'; grep -q Fatto "$w/log"; [ ! -e "$G/DA-INVIARE.txt" ]
giu; go calcola; esito "calcolo completo, senza internet" 'TUTTO PRONTO'; grep -q 'ESITO: SUPERATO' "$G"/VIDEO/*-RAPPORTO.txt
go calcola; esito "secondo avvio: niente da fare" 'Già pronto'
go libera; esito "libera spazio senza conferma: non cancella" 'Fatto\|Qualcosa\|0 risultati' 'Liberati'
printf 'prova / 010-apre : campioni 3\r\n' >> "$G/SCELTE.txt"; go calcola; esito "campioni cambiati in SCELTE.txt" 'TUTTO PRONTO'
echo CANCELLA > "$w/si"; go libera "$w/si"; esito "libera spazio con la conferma scritta" 'Liberati'; go calcola; esito "dopo la pulizia il film è ancora pronto" 'Già pronto'
echo >> "$G/motore/film.py"; go calcola; esito "file del motore modificato: non avvia nulla" 'film.py'
python3 - "$G" <<'PY'
import glob,re,sys
t=''.join(open(p,encoding='utf-8-sig',errors='replace').read() for p in glob.glob(glob.escape(sys.argv[1])+'/*.txt')+glob.glob(glob.escape(sys.argv[1])+'/VIDEO/*.txt')); assert 'pippo' not in t and 'CASA-PC' not in t; print('ok      nessun nome personale nei file da inviare')
PY
