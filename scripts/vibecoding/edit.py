"""The cut, as data. One line per shot: S(beat, start, what, props, cues).
start: None = first word of the beat; "phrase" = when the narrator says it; ("phrase", +0.3); (">phrase", 0) = when it ends;
       a number = seconds after the beat starts (use ("$end", 0.1) for the silence after a beat).
what:  'foot' = authentic footage (props: x clip id, from s, rate, y framing 0-200, z0/z1/ox/oy push), 'still' = official image,
       anything else = an original diagram from g1/g2/g3.tsx.
cues:  name -> same syntax, turned into frames relative to the shot. 'beat|phrase' looks in another beat.
over:  overlays drawn on footage: tag (creator + game), box (callout), chip, big.   sfx: [(name, cue)].
timeline.py resolves everything against the real voice (word times), so a new take never needs a manual re-time."""
SHOTS = []


def S(beat, start, what, props=None, cues=None, over=None, sfx=None, chapter=None):
    SHOTS.append(dict(beat=beat, start=start, what=what, props=props or {}, cues=cues or {}, over=over or [], sfx=sfx or [], chapter=chapter))


E = '$end'
SLOT = dict(game='SLOTBOUND', by='Optima Arch · Steam, 2026')
MINE = dict(game='MY ROGUELIKE', by='Built with Claude · my own build', color='#FFC24A')

# ------------------------------------------------------------ 01 The missing hit
S('a1', -0.35, 'open', {}, {'card': 'upgrade', 'sw': ('swing', -0.05), 'extra': ('extra hit', -0.45), 'crowd': 'thirty things'},
  sfx=[('hit', 0.03), ('pop', 'card'), ('hit', 'sw'), ('hit', ('sw', 1.0)), ('hit', 'extra'), ('hit2', ('extra', 0.4)), ('swarm', 'crowd')])
S('a2', None, 'replay', {}, {'pair': 0.5, 'gone': 'a3|took the place', 'same': 'a3|You got an upgrade'},
  sfx=[('hit', ('pair', 0.07)), ('hit2', ('pair', 0.47)), ('erase', 'gone')])
S('a4', None, 'foot', dict(x='sb-war', **{'from': 3.5}, z0=1.0, z1=1.05), {}, over=[('tag', dict(at='game called Slotbound', **SLOT))])
S('a4', 'he needed artificial', 'still', dict(src='vibecoding/stills/sb-1.jpg', z0=1.02, z1=1.09, ox=60, oy=112, credit='Slotbound · Optima Arch · official Steam screenshot'), {'n': 0.4},
  over=[('chip', dict(at='n', text='HOTFIX v1.0.4 (1) · “Volley”', x=64, y=70, color='m'))], sfx=[('pop', 'n')])
S('a4', 'And somehow', 'still', dict(src='vibecoding/stills/sb-3.jpg', z0=1.03, z1=1.1, ox=70, oy=112, credit='Slotbound · Optima Arch · official Steam screenshot'))
S('a4', 'two little lines', 'twolines', {}, {'lines': 0.0}, sfx=[('whoosh', 0.0)])
S('a5', None, 'tools', {}, {'t0': ('Claude', -0.1), 't1': 'ChatGPT', 't2': 'Codex'}, sfx=[('pop', 't0'), ('pop', 't1'), ('pop', 't2')])
S('a5', 'Ive been making', 'foot', dict(x='cr-run_a', **{'from': 1.5}, y=112), {}, over=[('tag', dict(at=0.15, **MINE))])
S('a5', 'Ive beaten it', 'foot', dict(x='cr-exit', **{'from': 11.2}, y=112))
S('a5', 'I can even keep', 'foot', dict(x='cr-endless', **{'from': 5.5}, y=112), {}, over=[('chip', dict(at=0.4, text='ENDLESS MODE', x=64, y=880, color='a'))])
S('a5', 'And Im stuck', 'occl', dict(tease=1), {'go': 0.0})
S('a5', 'bothering me', 'foot', dict(x='cr-hive', **{'from': 8.0}, y=112, z0=1.05, z1=1.18, oy=55))
S('a6', -0.1, 'question', dict(foot=dict(x='cr-door', **{'from': 6.0}, y=110, z0=1.1, z1=1.16, ox=0, oy=55, credit=None)), {'second': 'second run'}, sfx=[('hit', 'second')])
# --- the official 3 s intro goes here (timeline.py) ---

# ------------------------------------------------------------ 02 A slot machine builds an army
S('b1', None, 'karpathy', {}, {'date': 0.1, 'name': ('Andrej', -0.05), 'vibe': 'Vibe coding'}, sfx=[('pop', 'name'), ('hit', 'vibe')], chapter=('02', 'A slot machine builds an army'))
S('b1', 'You describe', 'loop', dict(foot=dict(x='cr-run_a', y=112), **{'from': 2.0}, from3=13.0),
  {'s0': 0.05, 's1': 'let the model', 's2': 'run the result', 's3': 'tell it what', 'quote': 'forget the code'}, sfx=[('tick', 's0'), ('tick', 's1'), ('tick', 's2'), ('tick', 's3')])
S('b2', None, 'twopeople', {}, {'reads': 'reads every change', 'same': 'telling those two', 'pure': 'wouldnt call'})
S('b3', None, 'foot', dict(x='sb-boss', **{'from': 0.0}), {}, over=[('tag', dict(at='Optima Arch', **SLOT))])
S('b3', 'What if you pulled', 'foot', dict(x='sb-war', **{'from': 0.0}))
S('b4', None, 'still', dict(src='vibecoding/stills/sb-1.jpg', z0=1.0, z1=1.0, credit='Slotbound · Optima Arch · official Steam screenshot'), {'grid': 'three by three'},
  over=[('box', dict(x=62, y=296, w=428, h=420, at='grid', text='3 × 3 GRID', color='c'))], sfx=[('pop', 'grid')])
S('b4', 'A match', 'foot', dict(x='sb-spin', **{'from': 0.0}), {'unit': ('put people', 0.2)}, over=[('chip', dict(at='unit', text='MATCH → A UNIT ARRIVES', x=700, y=70, color='m'))], sfx=[('spin', 0.0), ('pop', 'unit')])
S('b4', ('$cut', 0.05), 'foot', dict(x='sb-cave', **{'from': 0.0}, z0=1.0, z1=1.03), {}, sfx=[('spin', 0.1), ('hit', 4.0)])
S('b4b', None, 'foot', dict(x='sb-boss', **{'from': 4.0}, z0=1.25, z1=1.32, ox=68, oy=66))
S('b4b', 'a weak recruit', 'absorb', {}, {'go': 'absorbed', 'strong': 'stronger'}, sfx=[('whoosh', 'go'), ('hit', 'strong')])
S('b5', None, 'fork', {}, {'built': 'building around', 'recruit': 'somebody you could', 'feed': 'feed to', 'ability': 'useful ability', 'sac': 'Do you sacrifice'}, sfx=[('pop', 'recruit'), ('tick', 'ability')])
S('b6', None, 'job', {}, {'stop': 'three matching', 'job': 'Give one', 'army': 'looking at what'}, sfx=[('spin', 'stop'), ('pop', 'job')])
S('b6', 'before I can decide', 'still', dict(src='vibecoding/stills/sb-2.jpg', z0=1.02, z1=1.1, ox=60, oy=112, credit='Slotbound · Optima Arch · official Steam screenshot'))
S('b7', None, 'still', dict(src='vibecoding/stills/sb-5.jpg', z0=1.02, z1=1.1, ox=60, oy=112, credit='Slotbound · Optima Arch · official Steam screenshot'), {}, over=[('chip', dict(at='Codex', text='MOSTLY CODEX', x=640, y=112, color='c'))])
S('b7', 'Hed describe', 'foot', dict(x='sb-systems', **{'from': 0.0}))
S('b7', 'find out where', 'foot', dict(x='sb-worlds', **{'from': 0.0}))
S('b7', 'He spent eight', 'months', {}, {'eight': 0.05, 'nov': 'full game'}, sfx=[('tick', 'eight'), ('hit', 'nov')])

# ------------------------------------------------------------ 03 Count the hits
S('c1', None, 'foot', dict(x='sb-boss', **{'from': 3.0}, z0=1.4, z1=1.5, ox=66, oy=66), chapter=('03', 'Count the hits'))
S('c2', None, 'lanes', {}, {'top': 'top line', 'under': 'line underneath', 'bonus': 'extra swing', 'count1': (E, 0.05), 'four': 'c3|Four on top', 'five': 'c3|Five underneath', 'take': 'c4|take away',
  'count2': ('c4|' + E, 0.05), 'quick': 'c5|two quick swings', 'end': 'c5|By the end', 'both': 'c5|both versions'},
  sfx=[('sweepA', 'count1'), ('sweepB', 'count2'), ('hit', 'four'), ('hit2', 'five'), ('erase', 'take'), ('hit', 'both'), ('hit2', 'bonus')])
S('c6', None, 'patch', dict(k=0), {'h1': 'lose the next', 'h0': 'bonus itself'}, sfx=[('tick', 'h1'), ('tick', 'h0')])
S('c7', None, 'patch', dict(k=1), {'h0': 'got bigger', 'h1': 'c7|outperforming'}, sfx=[('tick', 'h0')])
S('c7', ('got bigger', 0.9), 'mush', dict(mode='chain'), {'endless': 'Deep into'}, sfx=[('chain', 0.3)])
S('c8', None, 'mush', dict(mode='single'), {'who': 0.2, 'one': 'a single enemy', 'never': 'never see'}, sfx=[('hit', ('one', 0.3))])
S('c9', None, 'mush', dict(mode='lines'), {'line': 'whole line', 'first': 'first enemy', 'write': 'Write down', 'twice': 'twice as many'}, sfx=[('chain', 'line'), ('chain', 'twice')])
S('c10', None, 'keyboard', {}, {'second': 'second line'}, sfx=[('pop', 'second')])

# ------------------------------------------------------------ 04 Which way should it turn?
S('d1', None, 'diary', {}, {'eleven': 'Eleven days', 'day2': 'play through', 'rest': 'd2|another nine'}, over=[('tag', dict(at='called Casmo', out='According', game='SPACESHOOTER 3', by='Casmo · built with Claude Code', y=800))],
  sfx=[('tick', 'eleven'), ('pop', 'day2')], chapter=('04', 'Which way should it turn?'))
S('d3', None, 'homing', {}, {'shot': 'd4|homing shots', 'a': 'd4|One is right', 'b': 'd4|The other one', 'half': ('d4|closer to', 0.1), 'turn': ('d5|' + E, -0.3), 'near': 'd6|always picks', 'side': 'd6|save you', 'stick': 'd6|If it sticks', 'win': 'd7|closest enemy when'},
  sfx=[('shot', 'shot'), ('pop', 'a'), ('pop', 'b'), ('freeze', 'half'), ('hit', ('win', 0.9))])
S('d8', None, 'homing', dict(again=1), {'shot': 0.0, 'a': 0.0, 'b': 0.0, 'half': 1.6, 'turn': 1.9, 'near': 999, 'side': 999, 'stick': 999, 'win': 999}, sfx=[('shot', 0.0), ('freeze', 'half')])
S('d9', None, 'merge', {}, {'up': 'Two upgrades', 'one': 'became one', 'fan': 'fan of bullets', 'gone': 'separate choice'}, sfx=[('pop', 'up'), ('whoosh', 'one')])
S('d10', None, 'three', {}, {'same': 'hang on'}, sfx=[('pop', 0.05), ('pop', 0.2), ('pop', 0.35)])
S('d11', None, 'ask', {}, {'give': 'Give me homing', 'complete': 'sounds like', 'second': 'second enemy'}, sfx=[('type', 'give'), ('pop', 'second')])

# ------------------------------------------------------------ 05 The first jump
S('e1', None, 'level', {}, {'frag': 'three fragments', 'enemy': 'an enemy', 'check': 'a checkpoint', 'lives': 'three lives'},
  over=[('tag', dict(at='called A', out='Theres one level', game='A ÚLTIMA CHAMA', by='LaddasOriginal · “The Last Flame” · playable in a browser', y=800, color='#FFC24A'))],
  sfx=[('pop', 'frag'), ('pop', 'enemy'), ('pop', 'check'), ('pop', 'lives')], chapter=('05', 'The first jump'))
S('e2', None, 'roles', {}, {'first': 'first project', 'study': 'still studying', 'gpt': 'ChatGPT', 'art': 'the creator made', 'sound': 'The project page'}, sfx=[('tick', 'gpt'), ('tick', 'art'), ('tick', 'sound')])
S('e3', None, 'jump', {}, {'play': 'watch what happens', 'quiet': (E, 0.1), 'edge': 'e4|right off the edge', 'space': 'e4|press space', 'q1': 'e4|Did they even', 'q2': 'e4|Did they think', 'q3': 'e4|Did they press', 'forgive': 'e5|more forgiving', 'light': 'e5|lighter color'},
  sfx=[('fall', ('edge', 0.8)), ('pop', 'q1'), ('pop', 'q2'), ('pop', 'q3'), ('tick', 'light')])
S('e6', None, 'grid8', {}, {'pix': 'handful of pixels', 'hill': 'take a look'}, sfx=[('whoosh', 'hill')])

# ------------------------------------------------------------ 06 An island in eight pixels
S('f1', None, 'occl', {}, {'go': 0.0}, over=[('tag', dict(at='called Oblo', out='Watch what', game='BX3D · THE ISLAND DEMO', by='Benj Edwards · original 8-bit Nintendo', y=800, color='#4BE08A'))], chapter=('06', 'An island in eight pixels'))
S('f2', None, 'console', {}, {'nes': 'original eight'}, sfx=[('tick', 'nes')])
S('f3', None, 'shade', {}, {'shading': 'watch the shading', 'squares': 'little squares'}, sfx=[('whoosh', 'squares')])
S('f4', None, 'steps', {}, {'views': 'prepare views', 'tiles': 'break the pictures'}, sfx=[('pop', 'views'), ('chain', 'tiles')])
S('f5', None, 'library', {}, {'light': 'light corner', 'dark': 'dark edge', 'other': 'draw other'}, sfx=[('tick', 'light'), ('tick', 'dark'), ('whoosh', 'other')])
S('f6', None, 'counts', {}, {'codex': 'Codex', 'views': 'thirtytwo', 'tiles': 'collection of tiles', 'sizes': 'sixteen'}, sfx=[('pop', 'views'), ('pop', 'tiles'), ('pop', 'sizes')])
S('f7', None, 'inputs', {}, {'where': 'where he is', 'high': 'how high', 'cam': 'which way', 'pick': 'pick the right', 'hide': 'hide part'}, sfx=[('tick', 'where'), ('tick', 'high'), ('tick', 'cam'), ('pop', 'pick')])
S('f8', None, 'occl', dict(exp=1, fill=1), {'go': -1.0, 'fill': 'Your eyes'}, sfx=[('whoosh', 'fill')])
S('f8', 'A stack of', 'shade', {}, {'shading': 0.0, 'squares': 0.0})

# ------------------------------------------------------------ 07 I built one, too
S('g1', None, 'foot', dict(x='cr-door', **{'from': 0.3}, y=112, z0=1.0, z1=1.08, ox=0, oy=50), {}, over=[('tag', dict(at=0.6, **MINE))], chapter=('07', 'I built one, too'))
S('g2', None, 'foot', dict(x='cr-crypt', **{'from': 0.3}, y=112))
S('g2', 'I was working', 'foot', dict(x='cr-title', **{'from': 0.1}, y=90, z0=1.0, z1=1.05, ox=0))
S('g2', 'If youve seen', 'foot', dict(x='cr-run_b', **{'from': 1.0}, y=112))
S('g2', 'you can probably guess', 'foot', dict(x='cr-run_a', **{'from': 3.0}, y=112))
S('g3', None, 'loop', dict(foot=dict(x='cr-slash', y=112), t1='Give the sword a bigger swing.', t3='“Too much. Take it out again.”', **{'from': 2.0}, from3=16.5), {'s0': 0.0, 's1': 'open the new', 's2': 'play it', 's3': 'go back to'}, sfx=[('tick', 's0'), ('tick', 's1'), ('tick', 's2'), ('tick', 's3')])
S('g3', 'Sometimes I want to add', 'foot', dict(x='cr-boss1', **{'from': 6.0}, y=112))
S('g3', 'Being able', 'foot', dict(x='cr-run_b', **{'from': 11.0}, y=112))
S('g4', None, 'foot', dict(x='cr-exit', **{'from': 14.6}, y=112))
S('g5', None, 'foot', dict(x='cr-boss1', **{'from': 20.0}, y=112))
S('g5', 'come back to', 'foot', dict(x='cr-hive', **{'from': 5.6}, y=112))
S('g5', 'In one area', 'foot', dict(x='cr-lamp', **{'from': 0.6}, y=112), {}, over=[('chip', dict(at=0.5, text='LIGHT EVERY LAMP → THE GATE OPENS', x=64, y=860, color='a'))])
S('g5', 'Somewhere else', 'foot', dict(x='cr-ferry', **{'from': 0.8}, y=112), {}, over=[('chip', dict(at=0.5, text='BRING THE OAR → THE FERRY RUNS', x=64, y=860, color='a'))])
S('g6', None, 'foot', dict(x='cr-run_b', **{'from': 15.0}, y=112))
S('g6', 'There are pieces', 'foot', dict(x='cr-sword', **{'from': 0.0}, y=112, z0=1.0, z1=1.04), {}, over=[('chip', dict(at=0.3, text='SWORD: HILT + BLADE + GEM', x=64, y=860, color='a'))])
S('g6', 'Put a set', 'foot', dict(x='cr-sword', **{'from': 5.0}, y=112, z0=1.1, z1=1.2, oy=45))
S('g6', 'you get something', 'foot', dict(x='cr-slash', **{'from': 11.6}, y=112), {}, sfx=[('hit', 0.4)])
S('g7', None, 'foot', dict(x='cr-run_a', **{'from': 16.4}, y=112))
S('g7', 'cross the map', 'foot', dict(x='cr-map', **{'from': 0.1}, y=112))
S('g7', 'characters to unlock', 'foot', dict(x='cr-chars', **{'from': 0.2}, y=112, z0=1.15, z1=1.2, oy=48))
S('g7', 'a daily', 'foot', dict(x='cr-daily', **{'from': 0.0}, y=112, z0=1.15, z1=1.2, oy=48))
S('g7', 'even an endless', 'foot', dict(x='cr-endless', **{'from': 5.0}, y=112))
S('g8', None, 'foot', dict(x='cr-vil', **{'from': 1.0}, y=112))
S('g8', 'And the next thing', 'link', {}, {'land': 'whole new stretch', 'jumps': 'A few jumps', 'explore': 'little exploration', 'ability': 'Maybe a path'}, sfx=[('whoosh', 'land'), ('pop', 'jumps'), ('pop', 'explore'), ('pop', 'ability')])
S('g9', None, 'foot', dict(x='cr-bos', **{'from': 0.2}, y=112))
S('g9', 'before I ever', 'foot', dict(x='cr-door', **{'from': 5.0}, y=112, z0=1.1, z1=1.2, ox=0, oy=50))

# ------------------------------------------------------------ 08 Would you open the door?
S('h1', None, 'marks', {}, {'name': 'Tainted Lost', 'empty': 'empty spaces', 'mega': 'Mega Satan'}, sfx=[('pop', 'name'), ('hit', 'mega')], chapter=('08', 'Would you open the door?'))
S('h2', None, 'route', {}, {'usual': 'different boss', 'card': 'teleport card', 'ahead': 'keep going'}, sfx=[('tick', 'card'), ('whoosh', 'ahead')])
S('h3', None, 'marks', dict(done=1), {'name': 0.0, 'done': 'every completion'}, sfx=[('hit', 'done')])
S('h3', 'And now Im looking', 'foot', dict(x='cr-door', **{'from': 0.2}, y=112))
S('h4', None, 'book', {}, {'open': 'open a book', 'item': 'a drawing', 'rule': 'Clear the first', 'pool': 'h5|that item'}, sfx=[('page', 'open'), ('pop', 'item'), ('hit', 'rule'), ('chain', 'pool')])
S('h6', None, 'cross', {}, {'two': 'two rooms', 'boss': 'from the boss', 'enough': 'enough damage', 'left': 'on your left', 'piece': 'last piece'}, sfx=[('tick', 'two'), ('pop', 'left'), ('pop', 'piece')])
S('h7', None, 'foot', dict(x='cr-door', **{'from': 2.2}, y=112, z0=1.0, z1=1.1, ox=0, oy=55))
S('h7', 'Today', 'cross', dict(stakes=1), {'two': 0.0, 'boss': 0.0, 'enough': 0.0, 'left': 0.0, 'piece': 0.0, 'dodge': 'one bad dodge'}, sfx=[('hit', 'dodge')])
S('h8', None, 'link', {}, {'land': 0.2, 'jumps': 999, 'explore': 999, 'ability': 999})
S('h8', 'But first', 'foot', dict(x='cr-door', **{'from': 5.0}, y=112, z0=1.15, z1=1.35, ox=0, oy=55))
S('h9', None, 'door', dict(foot=dict(x='cr-door', **{'from': 10.0}, y=112, z0=1.35, z1=1.45, ox=0, oy=55)), {'ask': 'h10|open the door'}, sfx=[('hit', ('h10|' + E, 2.9))])
