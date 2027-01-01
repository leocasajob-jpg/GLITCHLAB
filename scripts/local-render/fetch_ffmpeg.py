"""Downloads FFmpeg for Windows and proves where it comes from, then writes the folder that build_package.sh uses.
python fetch_ffmpeg.py OUT_DIR [--from DIR_WITH_THE_TWO_DOWNLOADS]
1. npm package @remotion/compositor-win32-x64-msvc, same version as this repository: its SHA-512 must be the one in package-lock.json and the
   npm registry's signature over name, version and SHA-512 must be valid (public key of the registry, as shipped inside npm).
2. Its msvcr100.dll (Microsoft) and zlib1.dll were changed after their makers signed them, so nobody can check them: they are not used. zlib1.dll
   comes from Ubuntu's package libz-mingw-w64 (SHA-256 below, from Ubuntu's signed index) and does not need msvcr100.dll."""
import base64, hashlib, io, json, os, subprocess, sys, tarfile, tempfile, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); NAME = '@remotion/compositor-win32-x64-msvc'
NPM_KEY = ('SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U', 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEY6Ya7W++7aUPzvMTrezH6Ycx3c+HOKYCcNGybJZSCJq/fd7Qa8uuAKtdIkUQtQiEKERhAmE5lMMJhP8OkDOa2g==')
ZLIB = ('http://archive.ubuntu.com/ubuntu/pool/universe/libz/libz-mingw-w64/libz-mingw-w64_1.3.1+dfsg-1_all.deb', 'eb4ffd7e941578c58a323331b6b6953cef8a0bd61d6e0ba82f1b9b6e66650d16')
sha = lambda b: hashlib.sha256(b).hexdigest()
out = sys.argv[1]; local = sys.argv[sys.argv.index('--from') + 1] if '--from' in sys.argv else None


def get(url, names):
    for n in names if local else []:
        if os.path.exists(os.path.join(local, n)): return open(os.path.join(local, n), 'rb').read()
    return urllib.request.urlopen(url, timeout=120).read()


lock = json.load(open(os.path.join(HERE, '../../package-lock.json')))['packages']['node_modules/' + NAME]; version = lock['version']; file = f'compositor-win32-x64-msvc-{version}.tgz'
tgz = get(lock['resolved'], [file, 'remotion-' + file]); integrity = 'sha512-' + base64.b64encode(hashlib.sha512(tgz).digest()).decode(); assert integrity == lock['integrity'], 'SHA-512 differs from package-lock.json'
meta = json.loads(get(f'https://registry.npmjs.org/{NAME}/{version}', ['npm-win.json'])); good = False
with tempfile.TemporaryDirectory() as t:
    open(t + '/k', 'w').write(f'-----BEGIN PUBLIC KEY-----\n{NPM_KEY[1]}\n-----END PUBLIC KEY-----\n'); open(t + '/m', 'w').write(f'{NAME}@{version}:{integrity}')
    for s in meta['dist'].get('signatures', []):
        if s['keyid'] == NPM_KEY[0]: open(t + '/s', 'wb').write(base64.b64decode(s['sig'])); good |= subprocess.run(['openssl', 'dgst', '-sha256', '-verify', t + '/k', '-signature', t + '/s', t + '/m'], capture_output=True).returncode == 0
    assert good, 'npm signature not valid'
    deb = get(ZLIB[0], [os.path.basename(ZLIB[0])]); assert sha(deb) == ZLIB[1], 'wrong Ubuntu package'; open(t + '/d.deb', 'wb').write(deb); subprocess.run(['dpkg-deb', '-x', t + '/d.deb', t + '/x'], check=True); zlib = open(t + '/x/usr/x86_64-w64-mingw32/lib/zlib1.dll', 'rb').read(); ztext = open(t + '/x/usr/share/doc/libz-mingw-w64/copyright', encoding='utf-8').read()
os.makedirs(out); rows = []
def put(n, b, origin): open(os.path.join(out, n), 'wb').write(b); rows.append(f'{sha(b)}  {n}\r\n    {origin}')
for m in tarfile.open(fileobj=io.BytesIO(tgz)):
    n = os.path.basename(m.name)
    if n in ('ffmpeg.exe', 'ffprobe.exe', 'LICENSE.md') or n.endswith('.dll') and n not in ('zlib1.dll', 'msvcr100.dll'): put(n, tarfile.open(fileobj=io.BytesIO(tgz)).extractfile(m).read(), f'npm {NAME} {version}')
put('zlib1.dll', zlib, 'Ubuntu libz-mingw-w64 1.3.1+dfsg-1'); open(os.path.join(out, 'LICENSE-zlib.txt'), 'w', encoding='utf-8').write(ztext)
open(os.path.join(out, 'PROVENIENZA.txt'), 'w', encoding='utf-8-sig', newline='').write(f"""FFMPEG: DA DOVE VIENE OGNI FILE\r\n\r\n1. Pacchetto npm {NAME} {version}, pubblicato da Remotion.\r\n   {lock['resolved']}\r\n   {integrity}\r\n   L'impronta coincide con package-lock.json e la firma del registro npm è valida.\r\n   Limite: i singoli file non hanno una firma digitale di Remotion. La firma npm prova che sono quelli pubblicati,\r\n   non con quali sorgenti sono stati compilati.\r\n2. zlib1.dll: {ZLIB[0]}\r\n   SHA-256 del pacchetto {ZLIB[1]}, dall'indice firmato di Ubuntu.\r\n   Sostituisce la zlib1.dll del pacchetto npm, modificata dopo la firma originale. Per lo stesso motivo msvcr100.dll\r\n   (Microsoft) è stata tolta: nessun file ne ha più bisogno.\r\n\r\nAVVIA controlla le impronte SHA-256 di tutti questi file prima di eseguirli.\r\n\r\n""" + '\r\n'.join(rows) + '\r\n')
print('verified', len(rows), 'files ->', out)
