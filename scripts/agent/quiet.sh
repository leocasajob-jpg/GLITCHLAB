#!/usr/bin/env bash
# Runs a Remotion / FFmpeg (or any long, chatty) command, keeps the FULL log on disk and
# prints only what an agent needs: errors and warnings (all of them), the last progress
# line, the output file check, the exit code and where the full log is.
#
#   scripts/agent/quiet.sh npx remotion render MyDoc out/my-doc.mp4
#   scripts/agent/quiet.sh ffmpeg -y -i in.mov -c:v libx264 out/in.mp4
#   QUIET_MAX=120 scripts/agent/quiet.sh npm run render:check     # longer summary
#
# The exit code is the command's own. Nothing about the command or its output changes:
# only what is printed to the transcript does. Read the log (with grep/sed -n) when needed.
set -u
[ $# -gt 0 ] || { echo "usage: $0 <command> [args...]"; exit 2; }
ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
LOGDIR="$ROOT/out/logs"
mkdir -p "$LOGDIR"
slug=$(printf '%s_' "$@" | tr -c 'A-Za-z0-9._-' '_' | cut -c1-60)
log="$LOGDIR/$(date +%Y%m%d-%H%M%S)-$slug.log"
max="${QUIET_MAX:-40}"

start=$(date +%s)
"$@" >"$log" 2>&1
code=$?
secs=$(( $(date +%s) - start ))

summary=$(
	tr '\r' '\n' <"$log" | sed -E 's/\x1b\[[0-9;?]*[A-Za-z]//g' | awk -v max="$max" '
	function noise(l) {
		return l ~ /^[[:space:]]*$/ ||
			l ~ /^npm notice/ ||
			l ~ /Detected differing memory amounts|Memory reported by|inadvertently set the --memory|Using the lower amount of memory/ ||
			l ~ /Cached bundle\. Subsequent renders/ ||
			# ffmpeg banner
			l ~ /^(ffmpeg|ffprobe) version / || l ~ /^  (built with|configuration:|lib(avutil|avcodec|avformat|avdevice|avfilter|swscale|swresample|postproc))/ ||
			l ~ /^Press \[q\] to stop/
	}
	function progress(l) {
		return l ~ /━|█|░/ ||
			l ~ /^(Bundling|Bundled|Rendering|Rendered|Encoding|Encoded|Stitching|Getting composition|Composition|Downloading|Copying public)/ ||
			l ~ /[0-9]+\/[0-9]+ *(frames?)?$/ ||
			l ~ /^frame= *[0-9]+/ || l ~ /^size= *[0-9]/ || l ~ /speed= *[0-9.]+x/
	}
	function important(l) { return l ~ /[Ee]rror|ERR!|[Ww]arn|[Ff]ail|[Ee]xception|Traceback|Invalid|not found|No such file|Cannot|cannot|Unable|undefined is not|at .*:[0-9]+:[0-9]+\)?$/ }
	{
		if (noise($0)) next
		if (progress($0)) { lastprog = $0; next }
		# Collapse repeated messages, not repeated structure (indented ffmpeg/stack lines).
		if ($0 !~ /^[[:space:]]/ && ($0 in seen)) { seen[$0]++; next }
		seen[$0] = 1; n++; line[n] = $0; imp[n] = important($0)
	}
	END {
		# Keep every important line, then fill the budget with the tail.
		kept = 0
		for (i = 1; i <= n; i++) if (imp[i]) { keep[i] = 1; kept++ }
		for (i = n; i >= 1 && kept < max; i--) if (!keep[i]) { keep[i] = 1; kept++ }
		hidden = 0
		for (i = 1; i <= n; i++) {
			if (!keep[i]) { hidden++; continue }
			if (hidden) { printf "  [... %d lines in log]\n", hidden; hidden = 0 }
			rep = (line[i] !~ /^[[:space:]]/ && seen[line[i]] > 1) ? sprintf("  (x%d)", seen[line[i]]) : ""
			print line[i] rep
		}
		if (hidden) printf "  [... %d lines in log]\n", hidden
		if (lastprog != "") print "last progress: " lastprog
	}'
)

# Check any media file named in the arguments that the command wrote.
outinfo=""
for a in "$@"; do
	case "$a" in
	*.mp4 | *.mov | *.webm | *.mkv | *.gif | *.wav | *.mp3 | *.aac | *.m4a | *.png | *.jpg | *.jpeg)
		if [ -f "$a" ] && [ "$a" -nt "$log" -o "$(stat -c %Y "$a")" -ge "$start" ] 2>/dev/null; then
			info=$(ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact=p=0:nk=0 "$a" 2>/dev/null | tr '\n' ' ')
			outinfo="$outinfo
output: $a  $info"
		fi
		;;
	esac
done

relog=${log#"$ROOT/"}
printf '%s%s\n[quiet] exit=%d time=%ss log=%s (%s lines)\n' "$summary" "$outinfo" "$code" "$secs" "$relog" "$(wc -l <"$log")"

# Measurement: raw log bytes vs bytes shown (scripts/agent/token-report.sh sums these).
shown=$(( ${#summary} + ${#outinfo} + 80 ))
printf '%s\t%s\t%d\t%d\t%d\n' "$(date -u +%FT%TZ)" "$(printf '%s ' "$@" | cut -c1-80)" "$(wc -c <"$log")" "$shown" "$code" >>"$LOGDIR/quiet-stats.tsv"
exit "$code"
