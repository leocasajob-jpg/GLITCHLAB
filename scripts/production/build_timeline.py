"""Turns the measured narration into timeline, narration track and subtitles (role gl-edit).

  VENV/bin/python -I scripts/production/build_timeline.py --slug <slug>

Reads  src/productions/<slug>/audio/beats.json   {"beats": [{"id": "b01", "vo": "One sentence. Another.", "mood": "neutral"}]}
       src/productions/<slug>/edit/edit.json     (below)
       public/<slug>/vo/<id>.wav                 one take per beat, from the channel's voice kit
Writes src/productions/<slug>/edit/{timeline.json,words.json,<slug>.en.srt} and public/<slug>/narration.wav

edit.json:
  {"fps": 60, "frames": null,          frames: number = pauses are scaled to hit it exactly; null = length follows the voice
   "tail": 1.0, "pause": 0.45,         seconds after the last sentence, default pause before a sentence
   "pauses": {"b02.1": 1.2, "b03.1": {"fixed": 3.2}},     fixed = never scaled (e.g. the official intro)
   "cuts":   {"plan": {"at": "b02.1", "offset": -0.2}},   sentence start; "edge": "end" for its end; "word": first word starting so
   "events": {"title": {"at": "b03.2", "word": "example"}, "later": {"at": "@title", "offset": 0.5}},
   "cues":   [{"type": "title", "at": "@title", "gain": 0.55}]}
cuts and events become frame numbers, cues seconds. Words are never cut, sped up or slowed down: only pauses change,
and each sentence may be levelled by 3 dB at most."""
import argparse, difflib, hashlib, json, os, re, sys
import numpy as np, soundfile as sf

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower().replace('’', ''))
LINE = 38  # characters per subtitle line, two lines at most


def word_times(beats, vo, cache):
    """Whisper hears each take, difflib lines it up with the real script; a word it missed is interpolated."""
    out = json.load(open(cache)) if os.path.exists(cache) else {}
    model = None
    for b in beats:
        f = f"{vo}/{b['id']}.wav"
        if not os.path.exists(f): sys.exit(f'missing take: {f}')
        sig = hashlib.md5(open(f, 'rb').read() + b['vo'].encode()).hexdigest()[:12]
        if out.get(b['id'], {}).get('sig') == sig: continue
        if model is None:
            from faster_whisper import WhisperModel
            model = WhisperModel('small.en', device='cpu', compute_type='int8')
        dur = sf.info(f).duration
        heard = [(norm(w.word), w.start, w.end) for s in model.transcribe(f, word_timestamps=True, condition_on_previous_text=False)[0] for w in s.words]
        script = b['vo'].split(); t = [None] * len(script)
        for i, j, k in difflib.SequenceMatcher(None, [norm(w) for w in script], [h[0] for h in heard], autojunk=False).get_matching_blocks():
            for q in range(k): t[i + q] = [heard[j + q][1], heard[j + q][2]]
        hit = sum(x is not None for x in t)
        for i in range(len(t)):
            if t[i] is None:
                a = t[i - 1][1] if i else 0.0; z = next((x[0] for x in t[i + 1:] if x), dur); t[i] = [a, max(a + .05, z)]
        out[b['id']] = dict(sig=sig, dur=dur, match=f'{hit}/{len(t)}', w=[[w, round(a, 3), round(z, 3)] for w, (a, z) in zip(script, t)])
        print(b['id'], 'words matched', out[b['id']]['match'], '' if hit > .9 * len(t) else '<-- CHECK')
    json.dump(out, open(cache, 'w'), indent=1, ensure_ascii=False)
    return out


def quiet_cut(x, sr, a, z):
    """Quietest 30 ms between two sentences: that is where the audio is divided."""
    a, z = max(0, a - .05), z + .05; h = int(.03 * sr); i0 = int(a * sr); i1 = max(i0 + h + 1, int(z * sr))
    return min((float(np.sum(x[i:i + h] ** 2)), i + h // 2) for i in range(i0, i1 - h + 1, 48))[1]


def level(y, whole):
    rms = lambda q: float(np.sqrt(np.mean(q[np.abs(q) > .006] ** 2)))
    return min(10 ** (np.clip(20 * np.log10(rms(whole) / rms(y)), -3, 3) / 20), .84 / float(np.max(np.abs(y))))


def sentences(beats, W, vo, cfg):
    segs = []; rate = None; known = set()
    for b in beats:
        x, sr = sf.read(f"{vo}/{b['id']}.wav", dtype='float32'); w = W[b['id']]['w']; rate = rate or sr
        if sr != rate or x.ndim > 1: sys.exit(f"{b['id']}: takes must be mono with one sample rate")
        ends = [i for i, (t, *_) in enumerate(w) if re.search(r'[.!?]["”’)]*$', t) or i == len(w) - 1]
        cuts = [0] + [quiet_cut(x, sr, w[i][2], w[i + 1][1]) for i in ends[:-1]] + [len(x)]
        lead = 0
        for k, e in enumerate(ends):
            key = f"{b['id']}.{k + 1}"; known.add(key); c0, c1 = cuts[k], cuts[k + 1]; loud = np.where(np.abs(x[c0:c1]) > .006)[0]
            if not len(loud): sys.exit(f'{key}: silent take')
            c0, c1 = c0 + max(0, loud[0] - int(.06 * sr)), min(c1, c0 + loud[-1] + int(.14 * sr))  # drop only the silence around the sentence
            y = x[c0:c1] * level(x[c0:c1], x); f = int(.012 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
            p = cfg.get('pauses', {}).get(key, cfg.get('pause', .45)); fixed = isinstance(p, dict)
            segs.append(dict(key=key, x=y, c0=c0 / sr, w=w[lead:e + 1], pause=p['fixed'] if fixed else p, fixed=fixed)); lead = e + 1
    odd = set(cfg.get('pauses', {})) - known
    if odd: sys.exit(f'edit.json pauses for unknown sentences: {sorted(odd)}')
    return segs, rate


def subtitles(ws):
    """One sentence, or pieces of it that fit two lines."""
    text = [a for a, *_ in ws]; total = len(' '.join(text)); parts = max(1, -(-total // (2 * LINE - 2))); cur, groups, out = [], [], []
    for j, a in enumerate(text):
        cur.append(j); size = len(' '.join(text[q] for q in cur))
        if j == len(text) - 1 or (len(groups) < parts - 1 and (size >= total / parts or (a.endswith(',') and size > total / parts * .7))): groups.append(cur); cur = []
    for c in groups:
        tx = ' '.join(text[q] for q in c)
        if len(tx) > LINE:
            sp = min((q for q, ch in enumerate(tx) if ch == ' '), key=lambda q: abs(q - len(tx) / 2)); tx = tx[:sp] + '\n' + tx[sp + 1:]
        out.append([ws[c[0]][1] - .04, ws[c[-1]][2] + .9, tx])
    return out


def stamp(t):
    ms = round(t * 1000); return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--slug', required=True); a = ap.parse_args()
    P, PUB = f'{ROOT}/src/productions/{a.slug}', f'{ROOT}/public/{a.slug}'
    cfg = json.load(open(f'{P}/edit/edit.json')); beats = [b for b in json.load(open(f'{P}/audio/beats.json'))['beats'] if b.get('vo')]
    fps, frames, tail = cfg['fps'], cfg.get('frames'), cfg.get('tail', 1.0)
    segs, sr = sentences(beats, word_times(beats, PUB + '/vo', P + '/edit/words.json'), PUB + '/vo', cfg)
    speech = sum(len(s['x']) for s in segs) / sr; fixed = sum(s['pause'] for s in segs if s['fixed']); free = sum(s['pause'] for s in segs if not s['fixed']) + tail
    k = 1.0 if frames is None else (frames / fps - speech - fixed) / free
    if k < .35: sys.exit(f'the narration ({speech:.1f} s) does not fit {frames / fps:.1f} s: shorten the script, never speed up the voice')
    if frames is None: frames = int(np.ceil((speech + fixed + free) * fps))
    out = np.zeros(round(frames / fps * sr), np.float32); t = 0; S = {}; subs = []
    for s in segs:
        t += s['pause'] * (1 if s['fixed'] else k); i = int(t * sr); y = s['x'][:len(out) - i]; out[i:i + len(y)] += y; d = len(s['x']) / sr
        ws = [[w, round(t + max(0, p - s['c0']), 3), round(t + min(d, q - s['c0']), 3)] for w, p, q in s['w']]
        S[s['key']] = dict(start=round(t, 3), end=round(t + d, 3), words=ws); subs += subtitles(ws); t += d
    for u, v in zip(subs, subs[1:]): u[1] = min(max(u[1], u[0] + 1.0), v[0] - .04)
    subs[-1][1] = min(subs[-1][1], frames / fps - .1)

    times = {}

    def when(r, name):
        at = r['at']
        if isinstance(at, (int, float)): base = at
        elif at.startswith('@'):
            if at[1:] not in times: sys.exit(f'{name}: {at} is not defined before it is used')
            base = times[at[1:]]
        elif at not in S: sys.exit(f'{name}: no sentence {at}')
        elif 'word' in r:
            base = next((w[1] for w in S[at]['words'] if norm(w[0]).startswith(norm(r['word']))), None)
            if base is None: sys.exit(f"{name}: no word '{r['word']}' in {at}")
        else: base = S[at][r.get('edge', 'start')]
        return base + r.get('offset', 0)

    def frames_of(kind):
        res = {}
        for name, r in cfg.get(kind, {}).items(): times[name] = when(r, f'{kind}.{name}'); res[name] = int(round(times[name] * fps))
        return res
    cut, ev = frames_of('cuts'), frames_of('events'); cut['end'] = frames
    cues = sorted(({**{q: v for q, v in c.items() if q not in ('at', 'edge', 'word', 'offset')}, 't': round(max(0, when(c, f"cue {c['type']}")), 3)} for c in cfg.get('cues', [])), key=lambda c: c['t'])
    order = list(cut.values())
    if order != sorted(order): sys.exit(f'cuts are not in order: {cut}')
    vo = [{'id': q, 'from': v['start'], 'dur': round(v['end'] - v['start'], 3)} for q, v in S.items()]
    json.dump(dict(fps=fps, frames=frames, cut=cut, ev=ev, vo=vo, cues=cues, sentences=S), open(P + '/edit/timeline.json', 'w'), indent=1, ensure_ascii=False)
    sf.write(PUB + '/narration.wav', out, sr, subtype='PCM_16')
    open(f'{P}/edit/{a.slug}.en.srt', 'w', encoding='utf-8').write(''.join(f'{i}\n{stamp(p)} --> {stamp(q)}\n{l}\n\n' for i, (p, q, l) in enumerate(subs, 1)))
    print(f'{frames} frames, speech {speech:.1f} s, pause scale {k:.2f}, longest free pause {max([q["pause"] for q in segs if not q["fixed"]] or [0]) * k:.2f} s, {len(subs)} subtitles')
    print('cuts', cut); print('events', ev)


if __name__ == '__main__':
    main()
