"""FFmpeg: uno spezzone per scena, unione senza ricodifica, lettura a flusso. Nessuna funzione tiene il film in memoria."""
import json, os, subprocess, zlib
import film as F

HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.environ.get('GL_FFMPEG') or os.path.join(HERE, 'ffmpeg'); EXE = '.exe' if os.name == 'nt' else ''; BASSO = 0x4000 if os.name == 'nt' else 0
RGB = 'format=gbrp,zscale=matrixin=gbr:rangein=full:primariesin=709:transferin=709:matrix=709:range=limited:primaries=709:transfer=709:dither=error_diffusion,format=yuv420p'  # come il motore precedente


def cmd(t, *x): return [os.path.join(TOOLS, t + EXE), '-hide_banner', '-v', 'error', *map(str, x)]


def run(t, *x):
    q = subprocess.run(cmd(t, *x), capture_output=True, text=True, encoding='utf-8', errors='replace', creationflags=BASSO)
    if q.returncode: raise RuntimeError(f'{t}: {q.stderr[-400:]}')
    return q.stdout


def info(p):
    s = json.loads(run('ffprobe', '-show_streams', '-show_format', '-of', 'json', p))['streams']; v = next((q for q in s if q['codec_type'] == 'video'), None)
    if not v: raise F.Errore(f'{os.path.basename(p)}: nessun video')
    a, b = map(int, v['r_frame_rate'].split('/')); return dict(w=v['width'], h=v['height'], fps=a / b, n=int(v.get('nb_frames', 0)), codec=v['codec_name'], pix=v['pix_fmt'], spazio=v.get('color_space'), gamma=v.get('color_range'), audio=any(q['codec_type'] == 'audio' for q in s))


def adatto(i, film): return i['codec'] == 'h264' and i['pix'] == 'yuv420p' and (i['w'], i['h'], i['fps']) == (film.w, film.h, film.fps) and i['spazio'] == 'bt709' and i['gamma'] != 'pc'


def codifica(dst, film, ingresso, fotogrammi, log, crf=None, filtro=None):
    """`fotogrammi`: byte di ogni fotogramma, in ordine. Il nome finale compare solo a file completo. Parametri uguali per tutti, così gli spezzoni si uniscono."""
    tmp = dst + '.tmp.mp4'; c = cmd('ffmpeg', '-y', *ingresso, '-i', '-', '-an', *(['-vf', filtro] if filtro else []), '-c:v', 'libx264', '-preset', film.d.get('esportazione', {}).get('preset', 'slow'), '-crf', crf or film.d.get('esportazione', {}).get('crf', 14), '-profile:v', 'high', '-level', '4.2', '-refs', '4', '-maxrate', '60M', '-bufsize', '60M', '-g', film.fps * 2, '-x264-params', 'open-gop=0', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-video_track_timescale', 15360, '-movflags', '+faststart', tmp)
    with open(log, 'ab') as l:
        q = subprocess.Popen(c, stdin=subprocess.PIPE, stdout=l, stderr=l, creationflags=BASSO)
        try:
            for b in fotogrammi: q.stdin.write(b)
            q.stdin.close()
        except (BrokenPipeError, OSError) as e:
            if q.poll() is None and not isinstance(e, BrokenPipeError) and e.errno not in (22, 32): q.kill(); q.wait(); raise
        except BaseException: q.kill(); q.wait(); raise
        if q.wait(): raise RuntimeError('FFmpeg: ' + open(log, encoding='utf-8', errors='replace').read()[-400:])
    os.replace(tmp, dst)


def png(film): return ['-f', 'image2pipe', '-framerate', film.fps, '-c:v', 'png']


MKV = ['-f', 'matroska']  # questo FFmpeg non legge video grezzo da solo: gli si dà un Matroska minimo, senza perdita


def mkv(film, fotogrammi):
    """Fotogrammi yuv420p -> Matroska non compresso, un fotogramma alla volta. Dichiara BT.709: altrimenti FFmpeg 7 suppone BT.601 e sposta i colori."""
    def e(i, b): return bytes.fromhex(i) + (1 << 56 | len(b)).to_bytes(8, 'big') + b
    def u(i, v): return e(i, v.to_bytes(8, 'big'))
    yield e('1A45DFA3', u('4286', 1) + u('42F7', 1) + u('42F2', 4) + u('42F3', 8) + e('4282', b'matroska') + u('4287', 4) + u('4285', 2)) + bytes.fromhex('18538067') + b'\x01' + b'\xff' * 7 + e('1549A966', u('2AD7B1', 1000)) + e('1654AE6B', e('AE', u('D7', 1) + u('73C5', 1) + u('83', 1) + u('23E383', 10 ** 9 // film.fps) + e('86', b'V_UNCOMPRESSED') + e('E0', u('B0', film.w) + u('BA', film.h) + e('2EB524', b'I420') + e('55B0', u('55B1', 1) + u('55B9', 1) + u('55BA', 1) + u('55BB', 1)))))
    for i, b in enumerate(fotogrammi): yield bytes.fromhex('1F43B675') + (1 << 56 | len(b) + 23).to_bytes(8, 'big') + b'\xe7\x88' + round(i * 10 ** 6 / film.fps).to_bytes(8, 'big') + b'\xa3' + (1 << 56 | len(b) + 4).to_bytes(8, 'big') + b'\x81\0\0\x80' + b


def fotogrammi(p, byte, formato='yuv420p', filtro=None, da=0, n=None):
    """Legge un video un fotogramma alla volta."""
    f = ([f'trim=start_frame={da}' + (f':end_frame={da + n}' if n is not None else '')] if da or n is not None else []) + ([filtro] if filtro else [])
    q = subprocess.Popen(cmd('ffmpeg', '-i', p, '-map', '0:v:0', *(['-vf', ','.join(f)] if f else []), '-fps_mode', 'passthrough', '-f', 'image2pipe', '-c:v', 'rawvideo', '-pix_fmt', formato, '-'), stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=BASSO)
    try:
        while True:
            b = q.stdout.read(byte)
            if len(b) < byte: break
            yield b
        e = q.stderr.read().decode('utf-8', 'replace')
        if q.wait() or b: raise RuntimeError(f'{os.path.basename(p)} non si legge fino in fondo: {e[-300:]}')
    finally:
        if q.poll() is None: q.kill()
        q.stdout.close(); q.stderr.close(); q.wait()


def controlli(p, film): return [zlib.crc32(b) for b in fotogrammi(p, film.w * film.h * 3 // 2)]


def unisci(film, pezzi, audio, dst, lavoro, log):
    """Copia dei dati video, nessuna ricodifica. I file .ts sono copie di servizio e si tolgono subito dopo."""
    L = []; lista = os.path.join(lavoro, 'unione.txt')
    try:
        for i, p in enumerate(pezzi): t = os.path.join(lavoro, f'unione-{i:03d}.ts'); L.append(t); run('ffmpeg', '-y', '-i', p, '-map', '0:v:0', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb', '-f', 'mpegts', t)
        with open(lista, 'w', encoding='utf-8') as f: f.write(''.join(f"file '{os.path.basename(t)}'\nduration {s.n / film.fps:.6f}\n" for t, s in zip(L, film.scene)))  # durata esatta: quella stimata dal .ts può sbagliare di un fotogramma
        run('ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lista, '-i', audio, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-video_track_timescale', 15360, '-movflags', '+faststart', dst)
    finally: [os.remove(t) for t in [*L, lista] if os.path.exists(t)]


def tempi(p):
    """Distanze diverse fra un fotogramma e il successivo: una sola quando il ritmo è regolare."""
    x = sorted(int(r.strip(',')) for r in run('ffprobe', '-select_streams', 'v:0', '-show_entries', 'packet=pts', '-of', 'csv=p=0', p).split() if r.strip(',')); return len(x), sorted({b - a for a, b in zip(x, x[1:])})
