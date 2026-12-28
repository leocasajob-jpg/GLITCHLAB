"""Extract the eight VO blocks from the approved script (Markdown) into beats.json, word for word.
One beat per paragraph, split further only where the direction asks for a pause inside a paragraph.
  python3 -I scripts/vibecoding/beats.py <script.md>"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]
md = Path(sys.argv[1]).read_text()
SPLIT = ['Count again.', 'Literally.']
MOOD = {'a1': 'excited', 'a7': 'excited', 'h1': 'nostalgic', 'h11': 'nostalgic', 'h12': 'nostalgic'}
beats, words = [], 0
blocks = re.findall(r'<!-- VO_START -->\n(.*?)<!-- VO_END -->', md, re.S)
assert len(blocks) == 8
for bi, blk in enumerate(blocks):
    words += len(blk.split()); n = 0
    for p in [x.strip() for x in blk.split('\n\n') if x.strip()]:
        parts = [p]
        for s in SPLIT:
            parts = [y for x in parts for y in ([x[:x.index(s) + len(s)], x[x.index(s) + len(s):].strip()] if s in x else [x]) if y]
        for x in parts:
            n += 1; i = 'abcdefgh'[bi] + str(n)
            beats.append({'id': i, 'sec': 'abcdefgh'[bi], 'mood': MOOD.get(i, 'neutral'), 'vo': x})
assert ' '.join(b['vo'] for b in beats).split() == ' '.join(blocks).split()
(R / 'src/productions/vibecoding/beats.json').write_text(json.dumps({'beats': beats}, indent=1, ensure_ascii=False) + '\n')
print(words, 'words,', len(beats), 'beats'); [print(b['id'], len(b['vo'].split()), b['vo'][:60]) for b in beats]
