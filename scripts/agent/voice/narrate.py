"""GLITCHLAB channel narrator, version 2 (approved by the client on 29 Dec 2026): VoxCPM2 (OpenBMB, Apache-2.0) speaking with
the fixed synthetic reference glitchlab-narrator-v2-ref.wav. CPU only, no paid API. `vibecoding` and earlier use narrate_v1.py.

  HF_HUB_DISABLE_XET=1 /opt/tts4/venv/bin/python -I scripts/agent/voice/narrate.py \
      --beats src/productions/<slug>/beats.json --out public/<slug>/vo \
      --timing src/productions/<slug>/vo-timing.json [--say say.json] [beat ids...]

beats.json: {"beats": [{"id": "b01", "vo": "text", "mood": "neutral", "style": "optional delivery note for this line"}]}
Short sentences are read together (up to MAXW words) so the phrasing flows. Every take is checked for its words (Whisper) and for
being the same voice as the reference (speaker embedding), and re-read with a new seed when it fails; the best take is kept.
Output: <out>/<id>.wav at 48 kHz, -20 LUFS / -2 dBTP, <timing> and <timing minus .json>.qc.json. Never time-stretched."""
import argparse, json, os, re, subprocess, sys, types, importlib.util
import numpy as np, soundfile as sf, torch

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from narrate_v1 import norm, spoken, trim, wer

REF = os.path.join(HERE, 'glitchlab-narrator-v2-ref.wav')
# delivery note given to the model, and the pause after each take (s). Avoid whispering: it changes the voice.
MOODS = {
    'neutral':   ('relaxed and natural, telling a friend, quietly amused', 0.42),
    'nostalgic': ('warm, nostalgic, slow', 0.60),
    'excited':   ('curious and excited, telling a friend', 0.38),
    'tense':     ('low and intense, building suspense', 0.60),
    'ironic':    ('amused, dry humour, smiling', 0.45),
    'quote':     ('calm and measured, reading a quote', 0.60),
    'cta':       ('friendly, direct, smiling', 0.42),
}
MAXW, TRIES = 32, 5
GOOD_WER, GOOD_SIM = 0.02, 0.835   # accept at once
MAX_WER, MIN_SIM = 0.12, 0.81      # below this the line is printed with <-- CHECK


def takes(text):
    out = []
    for s in (x.strip() for x in re.split(r'(?<=[.!?])\s+', text) if x.strip()):
        if out and len((out[-1] + ' ' + s).split()) <= MAXW:
            out[-1] += ' ' + s
        else:
            out.append(s)
    return out


def speaker():
    """Speaker embedding from the chatterbox-tts package (MIT), loaded without the rest of that package."""
    root = importlib.util.find_spec('chatterbox').submodule_search_locations[0]
    for n, p in (('chatterbox', root), ('chatterbox.models', os.path.join(root, 'models'))):
        m = types.ModuleType(n); m.__path__ = [p]; sys.modules[n] = m
    from chatterbox.models.voice_encoder import VoiceEncoder
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    import librosa
    ve = VoiceEncoder(); ve.load_state_dict(load_file(hf_hub_download('ResembleAI/chatterbox', 've.safetensors'))); ve.eval()

    def emb(x, sr):
        e = ve.embeds_from_wavs([librosa.resample(x, orig_sr=sr, target_sr=16000)], sample_rate=16000).mean(0)
        return e / np.linalg.norm(e)
    return emb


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

    torch.set_num_threads(a.threads)
    if not hasattr(torch.jit, 'script'):  # removed in recent torch, only an optimisation in voxcpm
        torch.jit.script = lambda f=None, **k: f
    from voxcpm import VoxCPM
    from faster_whisper import WhisperModel
    tts = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False)
    sr = tts.tts_model.sample_rate
    asr = WhisperModel('small.en', device='cpu', compute_type='int8')
    emb = speaker(); r, rsr = sf.read(REF, dtype='float32'); ref = emb(r, rsr)
    for b in json.load(open(a.beats))['beats']:
        if not b.get('vo') or (a.ids and b['id'] not in a.ids):
            continue
        mood = b.get('mood', 'neutral'); style, gap = MOODS[mood]; style = b.get('style', style)
        parts, rep = [], []
        for ci, c in enumerate(takes(spoken(b['vo'], extra))):
            best = None
            for t in range(TRIES):
                torch.manual_seed(1000 * ci + 17 * t + sum(map(ord, b['id'])) + 7919 * a.seed)
                w = trim(tts.generate(text=f'({style}){c}', reference_wav_path=REF, cfg_value=2.0, inference_timesteps=10).astype(np.float32), sr)
                tmp = os.path.join(a.out, f".{b['id']}.chk.wav"); sf.write(tmp, w, sr)
                hyp = ' '.join(s.text for s in asr.transcribe(tmp, beam_size=5, language='en')[0]); os.remove(tmp)
                e, sim = float(wer(norm(c), norm(hyp))), float(ref @ emb(w, sr))
                pace = len(c.split()) / (len(w) / sr)
                score = e + 2 * max(0, GOOD_SIM - sim) + (0.5 if not 1.4 <= pace <= 4.8 else 0)
                if best is None or score < best[0]:
                    best = (score, w, e, sim, hyp, t)
                if e <= GOOD_WER and score == e:
                    break
            w = best[1]; parts += [w * (0.07 / max(1e-6, float(np.sqrt((w ** 2).mean())))), np.zeros(int(gap * sr), np.float32)]
            rep.append(dict(text=c, wer=round(best[2], 3), voice=round(best[3], 2), tries=best[5] + 1, heard=best[4].strip()))
        x = np.concatenate(parts[:-1]); x *= min(1, 0.89 / max(1e-6, float(np.max(np.abs(x)))))
        sf.write(os.path.join(a.out, b['id'] + '.wav'), x, sr, subtype='PCM_16')
        timing[b['id']] = round(len(x) / sr, 3); qc[b['id']] = dict(mood=mood, chunks=rep)
        e, sim = max(q['wer'] for q in rep), min(q['voice'] for q in rep)
        print(b['id'], mood, timing[b['id']], 'worst WER', e, 'voice', sim, '' if e <= MAX_WER and sim >= MIN_SIM else '<-- CHECK', flush=True)
        json.dump(timing, open(a.timing, 'w'), indent=1, sort_keys=True)
        json.dump(qc, open(qc_path, 'w'), indent=1, sort_keys=True)
    print('total VO s', round(sum(timing.values()), 1))
    subprocess.run(['python3', '-I', os.path.join(HERE, '..', 'loudness-match.py'),
                    a.out, '--target', '-20', '--tp', '-2'], stdout=subprocess.DEVNULL, check=True)


if __name__ == '__main__':
    main()
