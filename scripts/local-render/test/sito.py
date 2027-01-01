"""Stand-in for download.blender.org, with a tiny fake Blender. python sito.py DIR FAKE_BLENDER_COMMAND PORT [normale|senza-pezzi|prepara]"""
import hashlib, http.server, os, re, sys, zipfile
d, cmd, port = sys.argv[1], sys.argv[2], int(sys.argv[3]); mode = sys.argv[4] if len(sys.argv) > 4 else 'normale'; N = 'blender-5.3.1-windows-x64'; os.makedirs(d + '/Blender5.3', exist_ok=True); z = f'{d}/Blender5.3/{N}.zip'
if not os.path.exists(z):
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as q:
        for n, t, m in ((f'{N}/blender.exe', f'#!/bin/bash\necho x >> "{d}/eseguito"\nexec {cmd} "$@"\n', 0o100755), (f'{N}/5.3/datafiles/a.txt', 'ciao' * 9000, 0o100644), (f'{N}/license/b.txt', 'x', 0o100644)): i = zipfile.ZipInfo(n); i.external_attr = m << 16; i.create_system = 3; i.compress_type = 8; q.writestr(i, t)
    open(d + '/Blender5.3/blender-5.3.1.sha256', 'w').write(hashlib.sha256(open(z, 'rb').read()).hexdigest() + f'  {N}.zip\n')
if mode == 'prepara': sys.exit()


class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        p = s.translate_path(s.path)
        if not os.path.isfile(p): return s.send_error(404)
        b = open(p, 'rb').read(); n = len(b); r = re.match(r'bytes=(\d*)-(\d*)', s.headers.get('Range', '')); part = r and mode == 'normale'
        if part: a = int(r[1]) if r[1] else max(0, n - int(r[2])); e = min(int(r[2]), n - 1) if r[1] and r[2] else n - 1; b = b[a:e + 1]
        s.send_response(206 if part else 200)
        if part: s.send_header('Content-Range', f'bytes {a}-{e}/{n}')
        s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def log_message(s, *a): pass
os.chdir(d); http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
