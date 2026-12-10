#!/usr/bin/env python3
"""Battle sounds for the four Story Mode heroes, in each hero's own ElevenLabs voice.

Each hero gets several takes of every kind of sound, and the game picks one at random each time
(never the same one twice in a row), so they don't get repetitive:
  atk   - a normal attack        heavy - a big swing or spell     hurt - taking a hit
  die   - going down             yay   - laughs and cheers after a kill or a find

From the repository root (needs ffmpeg):
  ELEVENLABS_API_KEY=... python3 story-preview/tools/make_hero_sounds.py          # makes what is missing
  ... --force                     remakes everything     --only Korrin     one hero
Writes story-preview/voice/hero/<hero>_<kind>_<n>.mp3 and story-preview/voice/hero.json.
Uses the eleven_v3 model, which understands cues in square brackets like [laughs] or [grunts in pain].
"""
import json, os, sys, time, pathlib, subprocess, shutil, urllib.request, urllib.error
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'voice' / 'hero'
MODEL = 'eleven_v3'

VOICE = {'Korrin': 'nIQiNHcSDNzdyZHeysmd',   # Cei 2
         'Brynja': 'TVmbglAk3F1GkiCoOq47',   # Isla Skye
         'Aldous': 'RrzlZPdBGeRCXNNt2kdh',   # brigham
         'Elowen': '73fZMjboCm1aBVyxTbBp'}   # Hannah

SOUNDS = {
 'Korrin': {
  'atk':   ['[shouts] Hyaaah!', '[grunts] Hah!', '[roars] Raaagh!', '[effort] Hup!', '[shouts] Hrraah!', '[grunts] Huh!'],
  'heavy': ['[roars] For the Ironspine!', '[bellows] Raaaaagh!', '[shouts] Get DOWN!', '[roars] Haaarrgh!'],
  'hurt':  ['[grunts in pain] Argh!', '[pained] Ungh!', '[growls] Ach!', '[hisses in pain] Aah!', '[grunts] Oof!', '[pained grunt] Hngh!'],
  'die':   ['[groans] Not... like this...', '[gasps] The mountain... calls...'],
  'yay':   ['[laughs heartily] Ha ha ha!', '[laughs] Ha! Next!', '[chuckles] Too easy.', '[booming laugh] HA HA!', '[laughs] Is that all?']},
 'Brynja': {
  'atk':   ['[shouts] Hyah!', '[effort] Hah!', '[fierce] Hiyah!', '[grunts] Hup!', '[shouts] Hai!', '[effort] Huh!'],
  'heavy': ['[battle cry] For Saltmere!', '[shouts] Stand aside!', '[fierce cry] Haaaah!', '[shouts] Break!'],
  'hurt':  ['[pained] Ah!', '[grunts in pain] Ugh!', '[gasps] Hnn!', '[winces] Ach!', '[sharp breath] Ah!', '[grunts] Oof!'],
  'die':   ['[gasps] Father... I am sorry...', '[weakly] The light... goes out...'],
  'yay':   ['[laughs] Ha ha!', '[laughs proudly] Ha! Well struck!', '[chuckles] Is that it?', '[laughs] Come on, then!', '[triumphant laugh] Ha ha ha!']},
 'Aldous': {
  'atk':   ['[incanting] Ignis!', '[sharply] Hah!', '[casting a spell] Fulmen!', '[effort] Begone!', '[incants] Lux!', '[grunts] Hm!'],
  'heavy': ['[booming incantation] Ignis Magnus!', '[commanding] By the old fire, burn!', '[shouts] Stand back!', '[thunderous] Fulgur!'],
  'hurt':  ['[pained] Oh! Ow!', '[grunts] Ooh!', '[gasps] Ah, my bones!', '[wheezes] Hngh!', '[yelps] Ah!', '[pained] Ugh!'],
  'die':   ['[weakly] The ledger... find the ledger...', '[gasps] My spell... fades...'],
  'yay':   ['[chuckles] Heh heh heh.', '[laughs] Ha! Splendid!', '[delighted laugh] Ho ho!', '[chuckles] Fascinating.', '[laughs] Ha ha! As I predicted.']},
 'Elowen': {
  'atk':   ['[effort] Hff!', '[sharp breath] Tsh!', '[quietly] Hah.', '[effort] Hup!', '[exhales sharply] Ha!', '[soft grunt] Nh!'],
  'heavy': ['[fierce whisper] For the Whisperwood!', '[shouts] Now!', '[effort] Haaa!', '[determined] Fly true!'],
  'hurt':  ['[pained] Ah!', '[gasps] Ngh!', '[winces] Ow!', '[sharp breath] Ahh!', '[pained gasp] Hah!', '[grunts] Ugh!'],
  'die':   ['[whispers] The forest... forgive me...', '[gasps] I... could not...'],
  'yay':   ['[soft laugh] Ha.', '[laughs lightly] Ha ha!', '[relieved laugh] Heh.', '[giggles] Got you.', '[laughs] Clean shot!']},
}

def tts(voice, text):
    key = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Set ELEVENLABS_API_KEY')
    body = json.dumps({'text': text, 'model_id': MODEL, 'voice_settings': {'stability': .5, 'similarity_boost': .8}}).encode()
    for attempt in range(4):
        req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128', body,
                                     {'xi-api-key': key, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=60) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 3: time.sleep(4 * (attempt + 1)); continue
            raise RuntimeError(f'{e.code} {e.read().decode(errors="replace")[:300]}')

def tidy(path):
    # trim the silence at both ends and set every take to the same loudness, a little hotter than the story lines
    tmp = path.with_suffix('.raw.mp3'); shutil.move(path, tmp)
    af = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,'
          'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
          'loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:d=0.005')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp), '-af', af, '-ar', '44100', '-b:a', '128k', str(path)], check=True)
    tmp.unlink()

def main():
    force = '--force' in sys.argv
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    OUT.mkdir(parents=True, exist_ok=True)
    man = {}
    for hero, kinds in SOUNDS.items():
        man[hero] = {}
        for kind, texts in kinds.items():
            man[hero][kind] = []
            for i, text in enumerate(texts, 1):
                f = f'{hero.lower()}_{kind}_{i}.mp3'
                p = OUT / f
                if (only is None or only == hero) and (force or not p.exists()):
                    try:
                        p.write_bytes(tts(VOICE[hero], text)); tidy(p); print('made', f, text)
                    except Exception as e:
                        print('failed', f, e); continue
                if p.exists(): man[hero][kind].append('hero/' + f)
    (OUT.parent / 'hero.json').write_text(json.dumps(man, indent=1))
    print('hero.json:', sum(len(v) for k in man.values() for v in k.values()), 'sounds')

if __name__ == '__main__': main()
