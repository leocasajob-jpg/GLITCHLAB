"""Writes the per-Short delivery texts into exports/tekken3-shorts/: an SRT that matches the on-screen
caption pages, and a metadata file with the English title, description, hashtags and credits.
Usage: python3 scripts/tekken3-shorts/deliverables.py"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TL = json.load(open(os.path.join(ROOT, 'src/productions/tekken3-shorts/timeline.json')))
SCRIPT = json.load(open(os.path.join(ROOT, 'scripts/tekken3-shorts/script.json')))
OUT = os.path.join(ROOT, 'exports/tekken3-shorts'); os.makedirs(OUT, exist_ok=True)
FPS = TL['fps']
DOC = 'Tekken 3 on PS1 Shouldn\'t Have Worked'

META = {
    's1': dict(slug='impossible-ps1-port', title='Tekken 3 Was Never Supposed to Run This Well on PS1 #shorts',
               desc='Namco\'s System 12 arcade board had a faster CPU and twice the video memory of the PlayStation. So how did Tekken 3 make it home? Katsuhiro Harada said the arcade data had to be squeezed to 8-15%. Here is what Namco cut, and what it refused to cut.',
               tags='#Tekken3 #PS1 #PlayStation #RetroGaming #Namco #FightingGames #GamingHistory #Shorts'),
    's2': dict(slug='biggest-graphical-trick', title='Tekken 3\'s Clever PS1 Background Trick #shorts',
               desc='In the arcade, Tekken 3\'s stages were real 3D scenery. On PlayStation, everything behind the fighters became one panoramic image wrapped around the arena. Watch the horizon when the camera turns.',
               tags='#Tekken3 #PS1 #GameDev #RetroGaming #Namco #PlayStation #GamingHistory #Shorts'),
    's3': dict(slug='volleyball-mode', title='Why Tekken 3 Had a Volleyball Mode #shorts',
               desc='Tekken Ball started as a mode to teach air combos with a beach ball. In Katsuhiro Harada\'s words, "Tekken Ball was my fault." It didn\'t work as a lesson, and it became really popular anyway.',
               tags='#Tekken3 #TekkenBall #PS1 #RetroGaming #Namco #FightingGames #Harada #Shorts'),
    's4': dict(slug='ps1-had-more', title='The PS1 Tekken 3 Gave You MORE Than the Arcade #shorts',
               desc='Flatter backgrounds and fewer polygons, but the PlayStation version of Tekken 3 added Tekken Force, Tekken Ball, Dr. Bosconovitch, CG endings and Practice Mode. It wasn\'t a smaller arcade game. It was a bigger one.',
               tags='#Tekken3 #PS1 #PlayStation #TekkenForce #RetroGaming #Namco #GamingHistory #Shorts'),
}
SOURCES = {
    's1': ['PlayStation Blog, "Extended Play: How Tekken 3 made everybody love kung-fu fighting", 8 June 2017 (Harada quote)',
           'GameSpot, Tekken 3 review (PS1), 30 March 1998 (9.9/10)', 'Namco System 12 and PlayStation hardware spec listings'],
    's2': ['GameSpot, Tekken 3 review (PS1), 30 March 1998 (2D backgrounds noted; 9.9/10)'],
    's3': ['PlayStation Blog, "Extended Play: How Tekken 3 made everybody love kung-fu fighting", 8 June 2017 (Harada on Tekken Ball)'],
    's4': ['PlayStation Blog, 8 June 2017; GameSpot review, 30 March 1998; on-screen PS1 menus and unlock screens'],
}
PLAT = {'s1': 'Darius320 (Arcade) and Spazbo4 (PlayStation)', 's2': 'Darius320 (Arcade) and Spazbo4 (PlayStation)',
        's3': 'Spazbo4 (PlayStation) and Darius320 (Arcade)', 's4': 'Darius320 (Arcade) and Spazbo4 (PlayStation)'}


def paginate(caps, combine_ms=1100, max_chars=26):
    """Same pages as ShortsCaptions (createTikTokStyleCaptions + maxChars split), in ms."""
    pages = []
    for c in caps:
        if not pages or (c['text'].startswith(' ') and c['startMs'] - pages[-1][0]['startMs'] > combine_ms):
            pages.append([c])
        else:
            pages[-1].append(c)
    out = []
    for p in pages:
        cur = []
        for c in p:
            if cur and sum(len(x['text']) for x in cur) + len(c['text']) > max_chars + (3 if len(c['text'].strip()) <= 2 else 0):
                out.append(cur); cur = []
            cur.append(c)
            if re.search(r'[.?!]$', c['text']):
                out.append(cur); cur = []
        if cur:
            out.append(cur)
    res = []
    for i, p in enumerate(out):
        nxt = out[i + 1][0]['startMs'] if i + 1 < len(out) else p[-1]['endMs'] + 400
        res.append((p[0]['startMs'], min(nxt, p[-1]['endMs'] + 600), ''.join(x['text'] for x in p).strip().rstrip(',;:')))
    return res


def ms(v):
    h, v = divmod(int(v), 3600000); m, v = divmod(v, 60000); s_, v = divmod(v, 1000)
    return f'{h:02d}:{m:02d}:{s_:02d},{v:03d}'


def ts(fr):
    ms = int(round(fr / FPS * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


for n, (sid, sh) in enumerate(TL['shorts'].items(), 1):
    m = META[sid]
    base = os.path.join(OUT, f'tekken3-short{n}-{m["slug"]}')
    # SRT: caption pages, plus the quote beats (their words are on the quote card, not in the captions)
    cues = paginate(sh['captions'])
    for b in sh['beats']:
        if not b['caption']:
            line = next(x['vo'] for x in SCRIPT['beats'] if x['id'] == b['id'])
            cues.append((b['voAt'] * 1000 // FPS, (b['voAt'] + b['voDur']) * 1000 // FPS, line))
    cues.sort()
    with open(base + '.srt', 'w') as f:
        for i, (a, e, t) in enumerate(cues, 1):
            f.write(f'{i}\n{ms(a)} --> {ms(e)}\n{t}\n\n')
    narration = ' '.join(next(x['vo'] for x in SCRIPT['beats'] if x['id'] == b['id']) for b in sh['beats'])
    with open(base + '.md', 'w') as f:
        f.write(f'# Short {n}: {sh["title"]}\n\n')
        f.write(f'**File:** `tekken3-short{n}-{m["slug"]}-1080x1920-60fps.mp4` · 1080x1920 · 60 fps · H.264 + AAC · {sh["total"] / FPS:.1f} s\n\n')
        f.write(f'## YouTube title\n{m["title"]}\n\n## Description\n{m["desc"]}\n\n')
        f.write(f'Full documentary on GLITCHLAB: "{DOC}". (On YouTube, set it as this Short\'s Related video so the link is clickable.)\n\n')
        f.write(f'Gameplay: World of Longplays (longplays.org), longplayers {PLAT[sid]}. Used with credit.\n')
        f.write('Music and sound effects: original GLITCHLAB score. Narration: GLITCHLAB synthetic narrator (open-source Chatterbox TTS).\n')
        f.write('Sources: ' + '; '.join(SOURCES[sid]) + '.\n\n')
        f.write(f'{m["tags"]}\n\n## Narration (as spoken)\n{narration}\n')
    print('wrote', os.path.basename(base), len(cues), 'cues')
