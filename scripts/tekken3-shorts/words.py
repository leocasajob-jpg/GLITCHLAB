"""Word-level timing for the Shorts captions (deterministic).
Transcribes every VO line with faster-whisper (small.en, word timestamps), then maps the
timestamps onto the SCRIPT's words (difflib alignment), so captions always use the script's
spelling (Hwoarang, Bosconovitch, 9.9...) and never the recogniser's guesses.
Usage: OMP_WAIT_POLICY=PASSIVE /opt/tts2/venv/bin/python -I scripts/tekken3-shorts/words.py
Writes scripts/tekken3-shorts/words.json: {beat_id: [{"w": word, "s": sec, "e": sec}]}"""
import difflib, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPT = json.load(open(os.path.join(ROOT, 'scripts/tekken3-shorts/script.json')))
VO = os.path.join(ROOT, 'public/tekken3-shorts/vo')
OUT = os.path.join(ROOT, 'scripts/tekken3-shorts/words.json')


def key(w):
    return re.sub(r'[^a-z0-9]', '', w.lower())


def spoken_key(w):
    """script token -> how whisper is likely to write it (numbers are spoken as words)."""
    k = key(w)
    table = {'3': 'three', '12': 'twelve', '48': 'fortyeight', '34': 'thirtyfour', '99': 'ninepointnine', '1997': 'nineteenninetyseven',
             '1998': 'nineteenninetyeight', 'ps1': 'psone', '3d': 'threed', 'cd': 'cd', 'bosconovitch': 'boskonovitch'}
    return table.get(k, k)


def main():
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
    res = json.load(open(OUT)) if os.path.exists(OUT) else {}
    for b in SCRIPT['beats']:
        wav = os.path.join(VO, b['id'] + '.wav')
        segs, _ = m.transcribe(wav, language='en', word_timestamps=True, beam_size=5, vad_filter=False)
        hw = [w for s in segs for w in s.words]
        hk = [key(w.word) for w in hw]
        toks = b['vo'].split()
        sk = [spoken_key(t) for t in toks]
        # whisper may split a script token into several words ("forty eight"); align on characters per token
        sm = difflib.SequenceMatcher(None, sk, hk, autojunk=False)
        times = [None] * len(toks)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal':
                for d in range(i2 - i1):
                    times[i1 + d] = (hw[j1 + d].start, hw[j1 + d].end)
            elif tag == 'replace' and j2 > j1:
                # spread the matched whisper span over the script tokens, proportional to length
                s0, e0 = hw[j1].start, hw[j2 - 1].end
                L = [max(1, len(sk[i])) for i in range(i1, i2)]
                tot = sum(L); acc = 0
                for d, l in enumerate(L):
                    times[i1 + d] = (s0 + (e0 - s0) * acc / tot, s0 + (e0 - s0) * (acc + l) / tot)
                    acc += l
        # fill gaps (deleted tokens) by interpolation between neighbours
        for i, t in enumerate(times):
            if t is None:
                prev = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
                nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev + 0.3)
                times[i] = (prev, max(prev + 0.05, nxt))
        res[b['id']] = [dict(w=t, s=round(a, 3), e=round(c, 3)) for t, (a, c) in zip(toks, times)]
        miss = sum(1 for tag, i1, i2, *_ in sm.get_opcodes() if tag != 'equal' for _ in range(i2 - i1))
        print(b['id'], len(toks), 'words', 'unmatched', miss, flush=True)
    json.dump(res, open(OUT, 'w'), indent=0)


if __name__ == '__main__':
    main()
