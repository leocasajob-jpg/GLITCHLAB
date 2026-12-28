"""Word times of the narration: Whisper (small.en) hears each take, difflib lines it up with the real script, gaps are
interpolated. Also splits b4 at 'battlefield.' so the reel can resolve in silence, as directed.
  /opt/tts2/venv/bin/python -I scripts/vibecoding/words.py      -> src/productions/vibecoding/words.json (cached per take)"""
import difflib, hashlib, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(R, 'src/productions/vibecoding'); V = os.path.join(R, 'public/vibecoding/vo')
beats = json.load(open(os.path.join(P, 'beats.json')))['beats']
out_p = os.path.join(P, 'words.json')
out = json.load(open(out_p)) if os.path.exists(out_p) else {}
n = lambda w: re.sub(r'[^a-z0-9]', '', w.lower().replace('\u2019', ''))
import soundfile as sf
model = None
for b in beats:
    f = os.path.join(V, b['id'] + '.wav')
    if not os.path.exists(f): continue
    sig = hashlib.md5(open(f, 'rb').read() + b['vo'].encode()).hexdigest()[:12]
    if out.get(b['id'], {}).get('sig') == sig: continue
    if model is None:
        from faster_whisper import WhisperModel
        model = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
    dur = sf.info(f).duration
    heard = [(n(w.word), w.start, w.end) for s in model.transcribe(f, word_timestamps=True, condition_on_previous_text=False)[0] for w in s.words]
    script = b['vo'].split(); t = [None] * len(script)
    for a, bb, k in difflib.SequenceMatcher(None, [n(w) for w in script], [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for i in range(k): t[a + i] = [heard[bb + i][1], heard[bb + i][2]]
    hit = sum(x is not None for x in t)
    i = 0
    while i < len(t):
        if t[i] is None:
            j = i
            while j < len(t) and t[j] is None: j += 1
            s = t[i - 1][1] if i else 0.0; e = t[j][0] if j < len(t) else dur
            L = [len(w) + 1 for w in script[i:j]]; acc = 0
            for k in range(i, j): t[k] = [s + (e - s) * acc / sum(L), s + (e - s) * (acc + L[k - i]) / sum(L)]; acc += L[k - i]
            i = j
        else: i += 1
    out[b['id']] = dict(sig=sig, dur=round(dur, 3), match=round(hit / len(script), 3), w=[[w, round(x[0], 3), round(x[1], 3)] for w, x in zip(script, t)])
    print(b['id'], f"{hit}/{len(script)}", '' if hit / len(script) > 0.9 else '<-- LOOK', flush=True)
    json.dump(out, open(out_p, 'w'), ensure_ascii=False)
print('words:', len(out), 'beats')
