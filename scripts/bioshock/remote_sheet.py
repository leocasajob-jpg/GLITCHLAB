"""Contact sheet straight from a remote longplay (HTTP range seeks), without downloading it.
  python3 -I scripts/bioshock/remote_sheet.py <url> <out.jpg> <from> <to> <step>   or   ... <url> <out.jpg> --at t1,t2,...
"""
import subprocess, sys, os, tempfile
os.environ.setdefault('http_proxy', os.environ.get('HTTPS_PROXY', ''))
from concurrent.futures import ThreadPoolExecutor
url, out = sys.argv[1], sys.argv[2]
ts = [float(x) for x in sys.argv[4].split(',')] if sys.argv[3] == '--at' else \
     [float(t) for t in range(int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]))]
tmp = tempfile.mkdtemp()
font = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def grab(it):
    i, t = it
    lab = f"{int(t)//3600}\\:{int(t)%3600//60:02d}\\:{int(t)%60:02d} ({int(t)})"
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', str(t), '-i', url, '-frames:v', '1',
                    '-vf', f"scale=320:180,drawtext=fontfile={font}:text='{lab}':x=4:y=4:fontsize=14:fontcolor=white:box=1:boxcolor=black@0.6",
                    os.path.join(tmp, f'{i:03d}.jpg')])
with ThreadPoolExecutor(6) as ex:
    list(ex.map(grab, enumerate(ts)))
cols = 6
subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-pattern_type', 'glob', '-i', os.path.join(tmp, '*.jpg'),
                '-vf', f'tile={cols}x{(len(ts) + cols - 1) // cols}', '-frames:v', '1', '-q:v', '3', out], check=True)
print(out, len(ts), 'frames')
