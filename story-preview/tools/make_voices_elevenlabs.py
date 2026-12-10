#!/usr/bin/env python3
"""Make recorded voices for DarkBarrow Story Mode with ElevenLabs.

Every line the game speaks (dialogue, the narrator, objectives, the heroes' remarks) is recorded once, in a
voice of its own for each character, and saved in story-preview/voice/. The game plays the recording for any
line that has one and falls back to the browser's voice for the rest.

1. Get an API key: elevenlabs.io > your profile > API Keys (give it Text to Speech and Voices access).
2. From the repository root, design a voice for each character from the descriptions in tools/voices.json:
       ELEVENLABS_API_KEY=... python3 story-preview/tools/make_voices_elevenlabs.py --design
   Each character gets a new voice in your ElevenLabs account (called "DarkBarrow - <name>"), and its ID is
   written into voices.json under "eleven". Samples of the other candidates are saved in voice/previews/ so you
   can listen; to swap, paste a different voice ID (any voice from your ElevenLabs library works) into "eleven".
3. Record every line:
       ELEVENLABS_API_KEY=... python3 story-preview/tools/make_voices_elevenlabs.py
   (--list shows what would be made without calling ElevenLabs; --force remakes lines that already exist;
    --only "Old Maren" limits it to one character.)
4. Commit story-preview/voice/ and tools/voices.json, then publish. Re-run after story text changes: only new
   lines are made, so it costs nothing for lines already recorded.
"""
import base64, json, os, sys, time, urllib.request, urllib.error, pathlib
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import make_voices as mv  # the same line list and file names the game uses

API = 'https://api.elevenlabs.io'
VJ = HERE / 'voices.json'
OUT = mv.OUT
MODEL = os.environ.get('ELEVENLABS_MODEL', 'eleven_multilingual_v2')

def call(path, body=None, method='POST', raw=False):
    key = os.environ.get('ELEVENLABS_API_KEY')
    if not key: sys.exit('Set ELEVENLABS_API_KEY (elevenlabs.io > profile > API Keys).')
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body is not None else None, method=method,
                                 headers={'xi-api-key': key, 'Content-Type': 'application/json', 'Accept': '*/*'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
                return data if raw else json.loads(data)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:400]
            if e.code == 429 and attempt < 3: time.sleep(4 * (attempt + 1)); continue
            raise RuntimeError(f'{e.code} {msg}')

def design(voices, only):
    prev = OUT / 'previews'; prev.mkdir(parents=True, exist_ok=True)
    for name, v in voices.items():
        if name.startswith('_') or (only and name != only): continue
        if v.get('eleven') and '--force' not in sys.argv: print(f'{name:22} already has a voice'); continue
        desc = (v.get('brief') or name) + '. A character in a dark medieval fantasy story; clear, natural, expressive delivery.'
        print(f'{name:22} designing: {desc[:70]}...')
        try:
            r = call('/v1/text-to-voice/design', {'voice_description': desc, 'auto_generate_text': True})
        except RuntimeError as e:
            print('   failed:', e); continue
        ps = r.get('previews') or []
        if not ps: print('   no previews returned'); continue
        for i, p in enumerate(ps):
            if p.get('audio_base_64'): (prev / f"{name.replace(' ', '_')}_{i + 1}.mp3").write_bytes(base64.b64decode(p['audio_base_64']))
        pick = ps[0]['generated_voice_id']
        try:
            made = call('/v1/text-to-voice', {'voice_name': 'DarkBarrow - ' + name, 'voice_description': desc[:1000], 'generated_voice_id': pick})
        except RuntimeError as e:
            print('   could not save the voice:', e); continue
        v['eleven'] = made.get('voice_id'); VJ.write_text(json.dumps(voices, indent=2, ensure_ascii=False))
        print(f'   saved as voice {v["eleven"]} (other candidates in voice/previews/)')

def add_reverb(path):
    # soft hall reverb for the narrator: needs ffmpeg; filter and impulse response live next to this script
    import subprocess, shutil
    here = pathlib.Path(__file__).parent
    tmp = path.with_suffix('.dry.mp3'); shutil.move(path, tmp)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp), '-i', str(here / 'reverb_ir.wav'), '-filter_complex', (here / 'reverb_filter.txt').read_text().strip(), '-b:a', '128k', str(path)], check=True)
    tmp.unlink()

def add_fx(path, name):
    # a character effect: tools/fx_<name>_filter.txt run with tools/fx_<name>_ir.wav as a second input (e.g. the Lich-Father:
    # pitched down, a deep undertone and a long dark reverb)
    import subprocess, shutil
    here = pathlib.Path(__file__).parent
    tmp = path.with_suffix('.dry.mp3'); shutil.move(path, tmp)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp), '-i', str(here / f'fx_{name}_ir.wav'), '-filter_complex', (here / f'fx_{name}_filter.txt').read_text().strip(), '-ar', '44100', '-b:a', '128k', str(path)], check=True)
    tmp.unlink()

def level(path):
    # every line at the same loudness (-18 LUFS), so no character is much quieter than another; needs ffmpeg
    import subprocess, shutil
    tmp = path.with_suffix('.raw.mp3'); shutil.move(path, tmp)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp), '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', str(path)], check=True)
    tmp.unlink()

def record(voices, only):
    OUT.mkdir(exist_ok=True)
    idx_path = OUT / 'index.json'
    idx = json.loads(idx_path.read_text()) if idx_path.exists() else {}
    by = {}
    for k, (w, s) in mv.lines.items(): by.setdefault(w, []).append((k, s))
    total = 0
    for w in sorted(by):
        v = voices.get(w, {}); n = len(by[w]); chars = sum(len(s) for _, s in by[w]); total += chars
        print(f"{w:22} {n:3} lines {chars:6} characters  {'voice ' + v['eleven'][:10] if v.get('eleven') else '(no ElevenLabs voice yet: browser voice)'}")
    print(f'All lines together: about {total} characters of speech (ElevenLabs bills by character).')
    if '--list' in sys.argv: return
    made = 0
    for w, items in by.items():
        if only and w != only: continue
        v = voices.get(w, {})
        if not v.get('eleven'): continue
        st = {'stability': v.get('stability', .45), 'similarity_boost': v.get('similarity', .8), 'style': v.get('style', .35), 'use_speaker_boost': True}
        if v.get('speed'): st['speed'] = max(.7, min(1.2, v['speed']))
        for k, s in items:
            f = k + '.mp3'
            if (OUT / f).exists() and '--force' not in sys.argv: idx[k] = f; continue
            try:
                audio = call(f"/v1/text-to-speech/{v['eleven']}?output_format=mp3_44100_128", {'text': s, 'model_id': MODEL, 'voice_settings': st}, raw=True)
            except RuntimeError as e:
                print('  failed:', w, s[:50], e); continue
            (OUT / f).write_bytes(audio)
            if v.get('reverb'): add_reverb(OUT / f)
            if v.get('fx'): add_fx(OUT / f, v['fx'])
            level(OUT / f)
            idx[k] = f; made += 1; print('  made', f, w, '-', s[:60])
            idx_path.write_text(json.dumps(idx, indent=0))
    idx_path.write_text(json.dumps(idx, indent=0))
    print(f'{made} new recordings; {len(idx)} lines have recordings.')

def main():
    voices = json.loads(VJ.read_text())
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    if '--design' in sys.argv: design(voices, only)
    else: record(voices, only)

if __name__ == '__main__': main()
