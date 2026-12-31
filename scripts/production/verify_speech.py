"""Transcribes a finished video and compares it, word for word, with the script.

  VENV/bin/python -I scripts/production/verify_speech.py out/<slug>/master.mp4 src/productions/<slug>/audio/beats.json

Exit 1 if words differ. A difference can also be a transcription mistake: listen to that point before changing anything."""
import difflib, json, re, sys
from faster_whisper import WhisperModel

norm = lambda t: re.sub(r"[^a-z0-9 ]", '', t.lower().replace('’', '').replace("'", '').replace('-', ' ')).split()
model = WhisperModel('small.en', device='cpu', compute_type='int8')
heard = norm(' '.join(s.text for s in model.transcribe(sys.argv[1], beam_size=5)[0]))
script = norm(' '.join(b['vo'] for b in json.load(open(sys.argv[2]))['beats'] if b.get('vo')))
diff = [(script[a:b], heard[c:d]) for op, a, b, c, d in difflib.SequenceMatcher(None, script, heard, autojunk=False).get_opcodes() if op != 'equal']
print(f'script {len(script)} words, heard {len(heard)}, differences {len(diff)}')
for a, b in diff[:20]: print('  script:', ' '.join(a) or '-', '| heard:', ' '.join(b) or '-')
sys.exit(bool(diff))
