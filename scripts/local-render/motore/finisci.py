"""Last step on the PC: mixes the sound, writes the videos with FFmpeg, checks them, writes the report."""
import argparse, json, os, shutil, statistics, subprocess, sys, time, traceback, wave
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import numpy as np, comune, grafica as G
p = argparse.ArgumentParser(); [p.add_argument(x, required=True) for x in ('--root', '--prod', '--preset', '--frames', '--work', '--sign')]; a = comune.args(p)
TOOLS = os.environ.get('GL_FFMPEG') or os.path.join(HERE, 'ffmpeg'); EXE = '.exe' if os.name == 'nt' else ''
P = comune.Production(a.prod, a.preset); D = P.d; W, H = P.size; SEC = P.frames / P.fps; SR = 48000; tests = []


def test(name, ok, value): tests.append((name, bool(ok), value)); print(('OK   ' if ok else 'GUARDA ') + name, value, flush=True)
def run(tool, *x): return subprocess.run([os.path.join(TOOLS, tool + EXE), '-hide_banner', '-v', 'error', *map(str, x)], capture_output=True, text=True, encoding='utf-8', errors='replace', check=True).stdout
def frame(f, sub=False): q = f'{a.frames}/s_{f:05d}.png'; return q if sub and os.path.exists(q) else f'{a.frames}/f_{f:05d}.png'


def wav_read(path):
    with wave.open(path) as w:
        if w.getframerate() != SR or w.getsampwidth() != 2: raise ValueError('servono WAV a 48 kHz e 16 bit: ' + path)
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float64) / 32768
    return np.repeat(x, 2, 1) if x.shape[1] == 1 else x


def wav_write(x, path):
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.round(x * 32767).clip(-32768, 32767).astype('<i2').tobytes())


def loudness(x):
    """Integrated LUFS (ITU-R BS.1770) and true peak in dB."""
    n = len(x); z = np.exp(-2j * np.pi * np.fft.rfftfreq(2 * n)); R = lambda b, c: (b[0] + b[1] * z + b[2] * z * z) / (1 + c[0] * z + c[1] * z * z)
    K = R((1.53512485958697, -2.69169618940638, 1.19839281085285), (-1.69065929318241, .73248077421585)) * R((1, -2, 1), (-1.99004745483398, .99007225036621)); y = np.stack([np.fft.irfft(np.fft.rfft(c, 2 * n) * K, 2 * n)[:n] for c in x.T], 1)
    b, s = int(.4 * SR), int(.1 * SR); e = np.array([(y[i:i + b] ** 2).mean(0).sum() for i in range(0, max(1, n - b + 1), s)]); L = -.691 + 10 * np.log10(e + 1e-12); m = L > -70; m &= L > -.691 + 10 * np.log10(e[m].mean() + 1e-12) - 10 if m.any() else m
    F = np.fft.rfft(x, axis=0); up = np.fft.irfft(np.concatenate([F, np.zeros((3 * (n // 2), 2))]), 4 * (n // 2 * 2), axis=0) * 4; return (-.691 + 10 * np.log10(e[m].mean())) if m.any() else -99, 20 * np.log10(np.abs(up).max() + 1e-9)


def encode(dst, mix, sub):
    """PNG files go to FFmpeg one after the other; the picture is tagged and converted as BT.709 (zscale: swscale darkens by about one level)."""
    tmp = dst + '.tmp.mp4'; q = D.get('esportazione', {}); cmd = [os.path.join(TOOLS, 'ffmpeg' + EXE), '-hide_banner', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(P.fps), '-c:v', 'png', '-i', '-', '-i', mix, '-map', '0:v', '-map', '1:a', '-vf', 'format=gbrp,zscale=matrixin=gbr:rangein=full:primariesin=709:transferin=709:matrix=709:range=limited:primaries=709:transfer=709:dither=error_diffusion,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(q.get('crf', 14)), '-profile:v', 'high', '-level', '4.2', '-refs', '4', '-maxrate', '60M', '-bufsize', '60M', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', tmp]
    with open(os.path.join(a.work, 'ffmpeg.log'), 'ab') as log:
        e = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=log, stdout=log)
        try:
            for f in range(P.frames): shutil.copyfileobj(open(frame(f, sub), 'rb'), e.stdin, 1 << 20)
            e.stdin.close()
        except OSError: pass
        if e.wait(): raise RuntimeError('FFmpeg: ' + open(log.name, encoding='utf-8', errors='replace').read()[-400:])
    os.replace(tmp, dst)


def small(path): x = G.read_png(path)[..., :3]; h, w = x.shape[:2]; k = max(1, h // 135); return x[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k, 3).mean((1, 3)) * 255


def main():
    t = time.time(); name = f'{P.name}-{P.preset}'; V = os.path.join(a.root, 'VIDEO'); video = f'{V}/{name}.mp4'; n = int(round(SEC * SR)); mix = np.zeros((n, 2)); mixfile = f'{a.work}/audio.wav'; made = [video]
    thumbs, broken = [], []
    for f in range(P.frames):
        for q in {frame(f), frame(f, True)}:
            try: x = small(q); thumbs += [x] if q == frame(f) else []
            except Exception: broken.append(q)
    for q in broken: os.remove(q)
    if broken: print('rovinati', broken, flush=True); os._exit(6)
    thumbs = np.stack(thumbs)
    for w in D.get('audio', []):
        x = wav_read(P.path(w)); test(f'Durata di {os.path.basename(w)}', abs(len(x) - n) <= SR * .1, f'{len(x) / SR:.2f} s su {SEC:.2f} s'); m = min(n, len(x)); mix[:m] += x[:m]
    test('Audio senza distorsione', np.abs(mix).max() < 1, f'picco {np.abs(mix).max():.3f}'); wav_write(mix, mixfile); encode(video, mixfile, False)
    if D.get('sottotitoli'):
        shutil.copyfile(P.path(D['sottotitoli']['srt']), f'{V}/{name}.srt')
        if D['sottotitoli'].get('grafica'): encode(f'{V}/{name}-con-sottotitoli.mp4', mixfile, True); made.append(f'{V}/{name}-con-sottotitoli.mp4')
    for v in made:
        tag = 'con sottotitoli' if v != video else 'video'; s = json.loads(run('ffprobe', '-show_streams', '-show_format', '-count_frames', '-of', 'json', v)); vs, au = (next(q for q in s['streams'] if q['codec_type'] == k) for k in ('video', 'audio'))
        ws, hs = G.read_png(frame(0)).shape[1::-1]
        test(f'Formato, {tag}', vs['width'] == ws and vs['height'] == hs and vs['r_frame_rate'] == f'{P.fps}/1' and vs['pix_fmt'] == 'yuv420p' and vs.get('color_space') == 'bt709' and vs.get('color_range') == 'tv', f'{vs["width"]}x{vs["height"]}, {vs["r_frame_rate"]} fps, {vs.get("color_space")}'); test(f'Numero di fotogrammi, {tag}', int(vs['nb_read_frames']) == P.frames, f'{vs["nb_read_frames"]} su {P.frames}'); test(f'Durata audio, {tag}', abs(float(au['duration']) - SEC) < .06, f'{float(au["duration"]):.3f} s su {SEC:.3f} s')
    qc = f'{a.work}/controllo'; shutil.rmtree(qc, ignore_errors=True); os.makedirs(qc); th, tw = thumbs.shape[1:3]; run('ffmpeg', '-i', video, '-vf', f'zscale=matrixin=709:rangein=limited:matrix=gbr:range=full,format=gbrp16,scale={tw}:{th}:flags=area,format=rgb48', '-c:v', 'png', f'{qc}/%05d.png'); got = np.stack([G.read_png(f'{qc}/{f + 1:05d}.png')[..., :3] * 255 for f in range(P.frames)])
    err = np.abs(got - thumbs).mean((1, 2, 3)); wrong = [f for f in range(P.frames) for o in (f - 1, f + 1) if 0 <= o < P.frames and np.abs(got[f] - thumbs[o]).mean() < err[f] - .02]; test('Ogni fotogramma al suo posto', not wrong and err.max() < 1.5, f'scarto massimo {err.max():.2f} su 255' + (f', da guardare {wrong[:5]}' if wrong else ''))
    step = np.abs(np.diff(thumbs, axis=0)).mean((1, 2, 3)); cuts = set(D.get('stacchi', [])); light = thumbs.mean((1, 2, 3)); still = [f + 1 for f in range(P.frames - 1) if step[f] < .01]; test('Nessun fotogramma ripetuto', not still, f'{len(still)} ripetuti {still[:5]}')
    jump = [f + 1 for f in range(P.frames - 1) if f + 1 not in cuts and step[f] > 4 * np.median(step[max(0, f - 8):f + 9]) + 1]; test('Nessun salto fuori dagli stacchi', not jump, f'{len(jump)} salti {jump[:5]}'); flick = [f for f in range(1, P.frames - 1) if not {f, f + 1} & cuts and abs(light[f] - (light[f - 1] + light[f + 1]) / 2) > 1]; test('Luminosità stabile', not flick, f'{len(flick)} sbalzi {flick[:5]}'); test('Nessun fotogramma nero', light.min() > 4 or D.get('neri_ammessi'), f'minimo {light.min():.0f} su 255')
    if D.get('riferimento'):
        z = np.load(P.path(D['riferimento'])); ref, which = z['miniature'].astype(np.float32), z['fotogrammi']
        if ref.shape[1:] == thumbs.shape[1:]: e = np.abs(ref - thumbs[which]).mean((1, 2, 3)); test('Uguale al riferimento preparato nel cloud', e.max() < 3, f'{len(which)} fotogrammi, scarto medio {e.mean():.2f}, massimo {e.max():.2f} su 255 (fotogramma {which[e.argmax()]})')
    run('ffmpeg', '-y', '-i', video, '-vn', '-ar', SR, '-c:a', 'pcm_s16le', f'{a.work}/audio-letto.wav'); y = wav_read(f'{a.work}/audio-letto.wav'); m = min(len(y), n); F = np.fft.rfft(mix[:m, 0], 2 * m); c = np.fft.irfft(np.fft.rfft(y[:m, 0], 2 * m) * np.conj(F), 2 * m); k = int(c.argmax()); k = k - 2 * m if k > m else k; same = c.max() / (np.sqrt((mix[:m, 0] ** 2).sum() * (y[:m, 0] ** 2).sum()) + 1e-9)
    if D.get('audio'): test('Audio sincronizzato', abs(k) <= SR * .005 and same > .98, f'ritardo {1000 * k / SR:.2f} ms, somiglianza {same:.4f}'); l, pk = loudness(y); lo, hi = D.get('controlli', {}).get('lufs', [-20, -13]); test('Volume', lo <= l <= hi and pk <= -1, f'{l:.1f} LUFS, picco {pk:.1f} dB')
    pick = np.linspace(0, P.frames - 1, 25).astype(int); rows = [np.concatenate([G.read_png(frame(f))[..., :3][::4, ::4] for f in pick[i:i + 5]], 1) for i in range(0, 25, 5)]; G.write_png(np.concatenate(rows), f'{V}/{name}-provino.png')
    ev = [e for e in comune.events(f'{a.work}/registri/rendering.jsonl')]; ren = {(e['k'], e['f']): e['s'] for e in ev if e['event'] == 'render'}; g = [e for e in ev if e['event'] == 'gpu']; info = json.load(open(f'{a.work}/sessione.json', encoding='utf-8')); done = sum(j in ren for j in P.jobs()); test('Immagini 3D calcolate su questo PC', done == len(P.jobs()), f'{done} su {len(P.jobs())}'); ok = all(q[1] for q in tests); R = [f'RAPPORTO GLITCHLAB LOCAL RENDER - {D["titolo"]}', f'Data: {time.strftime("%d/%m/%Y %H:%M")}   Preset: {P.preset} ({P.samples} campioni)   Durata: {SEC:g} s', '', f'ESITO: {"SUPERATO" if ok else "DA GUARDARE"}', '', 'CALCOLO 3D', f'  Dispositivo: {g[-1]["name"] if g else "n/d"}   HIP RT: {"attivo" if g and g[-1]["rt"] else "spento"}   Pulizia dal rumore sulla GPU: {"sì" if g and g[-1]["gpu_denoise"] else "no"}']
    for q in D['passaggi']: v = [s for (kk, f), s in ren.items() if kk == q['nome']]; R += [f'  Passaggio {q["nome"]}: {len(v)} immagini, mediana {statistics.median(v):.2f} s, totale {sum(v) / 60:.1f} min'] if v else []
    R += [f'  Totale 3D: {sum(ren.values()) / 60:.1f} min. Ultima sessione, 3D e composizione insieme: {info["minuti"]:.1f} min con {info["lavoratori"]} processi.', f'  Montaggio e controlli: {(time.time() - t) / 60:.1f} min.', '', 'CONTROLLI'] + [f'  {"OK    " if o else "GUARDA"}  {x}: {v}' for x, o, v in tests] + ['', 'FILE'] + [f'  {os.path.basename(v)}  {os.path.getsize(v) / 1e6:.1f} MB' for v in made] + ['', 'NOTE'] + ([f'  - {x}' for x in info['note']] or ['  Nessun problema.']) + ['', 'Da fare a mano: guardare il video e ascoltare l\'audio.']
    open(f'{V}/{name}-RAPPORTO.txt', 'w', encoding='utf-8-sig', newline='\r\n').write('\n'.join(R) + '\n'); json.dump(dict(firma=a.sign, esito='SUPERATO' if ok else 'DA GUARDARE', byte=os.path.getsize(video)), open(f'{a.work}/stato.json', 'w', encoding='utf-8'))


try: main(); code = 0
except subprocess.CalledProcessError as e: print('ERRORE', e.stderr[-400:]); code = 3
except BaseException: traceback.print_exc(); code = 3
sys.stdout.flush(); sys.stderr.flush(); os._exit(code)
