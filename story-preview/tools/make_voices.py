#!/usr/bin/env python3
"""Make recorded voices for DarkBarrow Story Mode with Cartesia.

1. Choose a voice for each character in tools/voices.json (IDs from https://play.cartesia.ai).
2. Get an API key from https://play.cartesia.ai/keys
3. From the repository root:   CARTESIA_API_KEY=sk_car_... python3 story-preview/tools/make_voices.py
   (--list shows what would be made, without calling Cartesia; --force remakes files that exist)
4. Commit story-preview/voice/ and publish. The game plays a recording for every line that has one
   and uses the browser's voice for the rest. Re-run after story text changes: only new lines are made.
"""
import json, os, re, sys, urllib.request, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = (ROOT / 'story.js').read_text()
OUT = ROOT / 'voice'
VOICES = json.loads((HERE / 'voices.json').read_text())
HEROES = ['Korrin', 'Aldous', 'Brynja', 'Elowen']

STR = r"'((?:[^'\\]|\\.)*)'"
def unesc(s): return re.sub(r'\\(.)', lambda m: {'n': '\n', 't': '\t'}.get(m.group(1), m.group(1)), s)
def base(who): return re.sub(r'\s*\(.*\)\s*$', '', who)
def norm(text):
    m = re.fullmatch(r'\((.*)\)', text)  # no newlines inside, like the game's /^\((.*)\)$/
    if m: text = m.group(1)
    return re.sub(r'\n+', '. ', text)
def key(who, say):  # FNV-1a over UTF-16 code units: the same as S.vkey in the game
    h = 0x811c9dc5
    data = (who + '|' + say).encode('utf-16-le')
    for i in range(0, len(data), 2):
        h ^= data[i] | (data[i + 1] << 8); h = (h * 0x01000193) & 0xffffffff
    return '%08x' % h

lines = {}
def add(who, text):
    w, s = base(who), norm(text)
    if s.strip(): lines[key(w, s)] = (w, s)
for w, t in re.findall(r"who:" + STR + r",text:" + STR, SRC): add(unesc(w), unesc(t))
for t in re.findall(r"who:S\.NAMES\[hid\(lead\(\)\)\]\+' \(leader\)',text:" + STR, SRC):
    for h in HEROES: add(h, unesc(t))
for w, t in re.findall(r"\bsub\(" + STR + "," + STR + r"\)", SRC): add(unesc(w) or 'Narrator', unesc(t))
for w, t in re.findall(r"S\.voice\(" + STR + "," + STR, SRC): add(unesc(w), unesc(t))
m = re.search(r"const INTRO=\[(.*?)\];", SRC, re.S)
if m:
    for a, b in re.findall(r"\[" + STR + "," + STR + r"\]", m.group(1))[1:]:
        a, b = unesc(a), unesc(b)
        if re.fullmatch(r'[A-Z ]+', a): a = a.lower()
        add('Narrator', a + '. ' + b)
m = re.search(r"const BARK=\{(.*?)\};", SRC, re.S)
if m:
    for t in re.findall(STR, m.group(1)):
        for h in HEROES: add(h, unesc(t))
def objsay(t): return re.sub(r'\s+', ' ', re.sub(r'\s*\(\s*\d+\s*/\s*\d+\s*\)', '', t)).strip()  # as S.objSay in the game
def add_obj(t):  # a whole objective (not a scrap of one built up at run time)
    t = objsay(t)
    if len(t) >= 12 and t[0].isupper() and not t.endswith((',', ' to')): add('Narrator', 'New objective. ' + t)
for arr in re.findall(r"(?:quest\([^\[]*|ACT2_STEPS=)\[([^\]]*)\]", SRC):
    for t in re.findall(STR, arr): add_obj(unesc(t))
# objectives reworded for where you are (S.objFix)
def _body(name):  # the text of a function body, by matching its braces
    i = SRC.find(name); i = SRC.find('{', i) if i >= 0 else -1
    if i < 0: return ''
    d = 0
    for j in range(i, len(SRC)):
        d += {'{': 1, '}': -1}.get(SRC[j], 0)
        if d == 0: return SRC[i:j]
    return ''
for t in re.findall(r"return" + STR, _body('S.objFix=')): add_obj(unesc(t))

# the arcade announcer's lines, which Story Mode has the narrator speak (S.speak in story.js); the heroes are always these four, in player order
from itertools import combinations
ANN_HEROES = ['Korrin', 'Brynja', 'Aldous', 'Elowen']
for r in range(1, 5):
    for c in combinations(ANN_HEROES, r): add('Narrator', 'Welcome, ' + ' and '.join(c))
for t in ['Welcome back, adventurers', 'The guardian is slain!', 'The exit key is yours!', 'The guardian holds the exit key',
          'Use potions to destroy all monsters on screen', 'Keys open doors', 'Destroy generators to stop the monsters',
          'Onward, heroes!', 'Deeper into the crypt', 'Well fought, adventurers', 'Game over',
          'Beware! The Soul Reaper approaches', 'The Soul Reaper is banished!']: add('Narrator', t)
for h in ANN_HEROES:
    for t in ['{} is starving!', "{} is at death's door!", '{} destroyed the food!', '{} needs resurrecting', '{} is back', '{} returns']:
        add('Narrator', t.format(h))
_eng = (ROOT.parent / 'index.html').read_text()
_b = _eng.find('const BOSSES=[')
for b in dict.fromkeys(re.findall(r"name:'([^']*)'", _eng[_b:_b + 8000])): add('Narrator', 'Beware the ' + b + '!')

# the arcade game's announcer in the narrator's voice (ARCN in index.html): whole phrases for the four classic heroes, and
# pieces ("Welcome", names, "and", endings) that the game chains together for anyone else
ARC_NAMES = ['Barbarian', 'Shieldmaiden', 'Wizard', 'Wood Elf', 'Hero']
ARC_ENDS = ['is starving!', "is at death's door!", 'destroyed the food!', 'needs resurrecting', 'is back', 'returns', 'is ready']
for t in ['Welcome', 'and', 'Welcome back, adventurers', 'The party descends in 20 seconds'] + ARC_NAMES + ARC_ENDS: add('Narrator', t)
for h in ARC_NAMES[:4]:
    add('Narrator', 'Welcome, ' + h)
    for e in ARC_ENDS: add('Narrator', h + ' ' + e)

def main():
    force, listing = '--force' in sys.argv, '--list' in sys.argv
    OUT.mkdir(exist_ok=True)
    idx_path = OUT / 'index.json'
    idx = json.loads(idx_path.read_text()) if idx_path.exists() else {}
    by = {}
    for k, (w, s) in lines.items(): by.setdefault(w, []).append((k, s))
    for w in sorted(by):
        v = VOICES.get(w, {})
        print(f"{w:22} {len(by[w]):3} lines  {'voice ' + v['id'][:8] if v.get('id') else '(no voice chosen: browser voice)'}")
    if listing: return
    api = os.environ.get('CARTESIA_API_KEY')
    if not api: sys.exit('Set CARTESIA_API_KEY (from https://play.cartesia.ai/keys).')
    made = 0
    for w, items in by.items():
        v = VOICES.get(w, {})
        if not v.get('id'): continue
        for k, s in items:
            f = k + '.mp3'
            if (OUT / f).exists() and not force: idx[k] = f; continue
            body = {'model_id': 'sonic-3.6', 'transcript': s, 'voice': {'id': v['id']}, 'language': 'en',
                    'output_format': {'container': 'mp3', 'sample_rate': 44100, 'bit_rate': 128000}}
            gc = {x: v[x] for x in ('speed', 'emotion', 'volume') if x in v}
            if gc: body['generation_config'] = gc
            req = urllib.request.Request('https://api.cartesia.ai/tts/bytes', data=json.dumps(body).encode(), method='POST',
                headers={'Authorization': 'Bearer ' + api, 'Cartesia-Version': '2026-08-14', 'Content-Type': 'application/json'})
            try:
                with urllib.request.urlopen(req, timeout=60) as r: (OUT / f).write_bytes(r.read())
            except Exception as e:
                print('  failed:', w, s[:50], e); continue
            idx[k] = f; made += 1; print('  made', f, w, '-', s[:60])
            idx_path.write_text(json.dumps(idx, indent=0))
    idx_path.write_text(json.dumps(idx, indent=0))
    print(f'{made} new recordings; {len(idx)} lines have recordings.')

if __name__ == '__main__': main()
