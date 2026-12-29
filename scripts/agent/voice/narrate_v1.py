"""GLITCHLAB channel narrator, version 1 (used up to `vibecoding`; later videos use narrate.py): Chatterbox (Resemble AI, MIT) from the fixed synthetic
reference glitchlab-narrator-ref.wav, CPU only, no paid API.

Usage:
  HF_HUB_DISABLE_XET=1 /opt/tts2/venv/bin/python -I scripts/agent/voice/narrate_v1.py \
      --beats src/productions/<slug>/beats.json --out public/<slug>/vo \
      --timing src/productions/<slug>/vo-timing.json [--say say.json] [beat ids...]

beats.json: {"beats": [{"id": "b01", "vo": "text", "mood": "neutral|nostalgic|excited|quote|cta"}]}
Each line is split into sentences (very short ones merged), every chunk is generated with the mood's
settings, checked with Whisper (retries with new seeds, keeps the best), trimmed, joined with natural
pauses, resampled to 48 kHz and levelled to -20 LUFS / -2 dBTP. Never time-stretched.
Writes <out>/<id>.wav, <timing> (seconds per line) and <timing minus .json>.qc.json (per chunk WER, retries).
To use more cores, run two workers on disjoint ids with --threads 2 and separate --timing files, then merge them."""
import argparse, json, os, re, subprocess, sys
import numpy as np, soundfile as sf, torch

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
REF = os.path.join(HERE, 'glitchlab-narrator-ref.wav')

# Interpretation: Chatterbox exaggeration (emotion intensity) / cfg_weight (lower = looser, more
# conversational pacing) / temperature, plus the pause after each sentence (seconds).
MOODS = {
    'neutral':   dict(exaggeration=0.50, cfg_weight=0.45, temperature=0.75, gap=0.42),
    'nostalgic': dict(exaggeration=0.42, cfg_weight=0.50, temperature=0.70, gap=0.55),
    'excited':   dict(exaggeration=0.68, cfg_weight=0.40, temperature=0.80, gap=0.36),
    'quote':     dict(exaggeration=0.38, cfg_weight=0.55, temperature=0.65, gap=0.60),
    'cta':       dict(exaggeration=0.55, cfg_weight=0.45, temperature=0.75, gap=0.40),
}
# channel-wide spoken forms (on-screen text keeps the real spelling); a production can add more with --say
SAY = [(r'\bGLITCHLAB\b', 'Glitch Lab'), (r'\b19(\d)(\d)\b', lambda m: 'nineteen ' + YR[int(m.group(1) + m.group(2))])]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
NUM2 = {n: ONES[n] if n < 20 else TENS[n // 10] + ('' if n % 10 == 0 else '-' + ONES[n % 10]) for n in range(100)}
YR = {**NUM2, **{n: 'oh ' + ONES[n] for n in range(1, 10)}}
MAX_WER, TRIES = 0.12, 4


def spoken(t, extra):
    for a, b in extra + SAY:
        t = re.sub(a, b, t)
    return t


def chunks(text):
    """Sentences, with fragments under 4 words merged into the next one (Chatterbox garbles very short inputs)."""
    sents = [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    out = []
    for s in sents:
        if out and len(out[-1].split()) < 4:
            out[-1] += ' ' + s
        else:
            out.append(s)
    if len(out) > 1 and len(out[-1].split()) < 4:
        last = out.pop()
        out[-1] += ' ' + last
    return out


# spelling variants Whisper uses for names the channel says often (compared on both sides, QC only)
ALIAS = [(r'\b(claude|clawed|clod|cloud)\b', 'clawd'), (r'\b[kc]a[sz]mo\b', 'casmo'), (r'\bchat ?gpt\b', 'chat g p t'), (r'\bai\b|\ba\.i\.', 'a i')]


def norm(s):
    s = s.lower().replace('\u2019', "'").replace('\u2018', "'")  # curly apostrophes are not reading errors
    for a, b in ALIAS:
        s = re.sub(a, b, s)
    s = re.sub(r'\b19(\d\d)\b', lambda m: 'nineteen ' + YR[int(m.group(1))], s.lower())
    s = re.sub(r'\b200(\d)\b', lambda m: 'two thousand ' + ONES[int(m.group(1))], s)
    s = re.sub(r'\b20([1-9]\d)\b', lambda m: 'twenty ' + NUM2[int(m.group(1))], s)
    s = re.sub(r'\bthousand and\b', 'thousand', s)
    s = re.sub(r'\b100\b', 'one hundred', s.replace('%', ' percent'))
    s = re.sub(r'\b\d{1,2}\b', lambda m: NUM2[int(m.group(0))], s)
    return re.sub(r"[^a-z0-9' ]", ' ', s.replace('-', ' ')).split()


def wer(r, h):
    d = np.arange(len(h) + 1)
    for i in range(1, len(r) + 1):
        p = d.copy(); d[0] = i
        for j in range(1, len(h) + 1):
            d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (r[i - 1] != h[j - 1]))
    return d[-1] / max(1, len(r))


def trim(x, sr, thr=0.01):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    return x[max(0, idx[0] - int(0.04 * sr)):min(len(x), idx[-1] + int(0.12 * sr))]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--beats', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--timing', required=True); ap.add_argument('--say')
    ap.add_argument('--threads', type=int, default=os.cpu_count() or 4)
    ap.add_argument('--seed', type=int, default=0, help='change to re-roll a line that failed QC')
    ap.add_argument('ids', nargs='*')
    a = ap.parse_args()
    extra = [(p, r) for p, r in json.load(open(a.say))] if a.say else []
    os.makedirs(a.out, exist_ok=True)
    qc_path = os.path.splitext(a.timing)[0] + '.qc.json'
    qc = json.load(open(qc_path)) if os.path.exists(qc_path) else {}
    timing = json.load(open(a.timing)) if os.path.exists(a.timing) else {}

    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel
    torch.set_num_threads(a.threads)
    tts = ChatterboxTTS.from_pretrained(device='cpu')
    asr = WhisperModel('small.en', device='cpu', compute_type='int8')
    sr = tts.sr
    beats = json.load(open(a.beats))['beats']
    for b in beats:
        if not b.get('vo') or (a.ids and b['id'] not in a.ids):
            continue
        mood = b.get('mood') or ('quote' if b.get('voice') == 'quote' else 'neutral')
        m = MOODS[mood]
        parts, rep = [], []
        for ci, c in enumerate(chunks(spoken(b['vo'], extra))):
            best = None
            for t in range(TRIES):
                torch.manual_seed(1000 * ci + 17 * t + sum(map(ord, b['id'])) + 7919 * a.seed)
                w = tts.generate(c, audio_prompt_path=REF, exaggeration=m['exaggeration'],
                                 cfg_weight=m['cfg_weight'], temperature=m['temperature'])[0].numpy()
                w = trim(w, sr)
                tmp = os.path.join(a.out, f".{b['id']}.chk.wav"); sf.write(tmp, w, sr)
                hyp = ' '.join(s.text for s in asr.transcribe(tmp, beam_size=5, language='en')[0])
                os.remove(tmp)
                e = wer(norm(c), norm(hyp))
                wps = len(c.split()) / (len(w) / sr)
                score = e + (0.5 if not 1.6 <= wps <= 4.6 else 0)  # truncations / runaway tails
                if best is None or score < best[0]:
                    best = (score, w, e, hyp, t)
                if score <= MAX_WER:
                    break
            parts.append(best[1])
            rep.append(dict(text=c, wer=round(best[2], 3), tries=best[4] + 1, heard=best[3].strip()))
            gap = m['gap'] + (0.08 if c.endswith('?') else 0)
            parts.append(np.zeros(int(gap * sr), np.float32))
        x = np.concatenate(parts[:-1])
        x *= 0.89 / max(1e-6, float(np.max(np.abs(x))))
        tmp = os.path.join(a.out, b['id'] + '.24k.wav'); sf.write(tmp, x, sr, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af',
                        'aresample=48000:resampler=soxr:precision=28', '-c:a', 'pcm_s16le',
                        os.path.join(a.out, b['id'] + '.wav')], check=True)
        os.remove(tmp)
        timing[b['id']] = round(len(x) / sr, 3)
        qc[b['id']] = dict(mood=mood, chunks=rep)
        worst = max(r['wer'] for r in rep)
        print(b['id'], mood, timing[b['id']], 'worst WER', worst, '' if worst <= MAX_WER else '<-- CHECK', flush=True)
        json.dump(timing, open(a.timing, 'w'), indent=1, sort_keys=True)
        json.dump(qc, open(qc_path, 'w'), indent=1, sort_keys=True)
    print('total VO s', round(sum(timing.values()), 1))
    subprocess.run(['python3', '-I', os.path.join(HERE, '..', 'loudness-match.py'),
                    a.out, '--target', '-20', '--tp', '-2'], stdout=subprocess.DEVNULL, check=True)


if __name__ == '__main__':
    main()
