#!/usr/bin/env python3
"""ElevenLabs text-to-speech for one take (API key only: ELEVENLABS_API_KEY from the environment, else the nearest .env
up the tree; never printed). Names are respelled with reel.json "say" before sending, so the voice reads them right.
usage: el_tts.py OUT_BASENAME "text" [--prev TEXT] [--next TEXT] [--speed 1.0]   -> OUT.mp3 + OUT.json (alignment)"""
import sys, os, json, base64, urllib.request, urllib.error, argparse, pathlib, re
ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('text')
ap.add_argument('--prev'); ap.add_argument('--next'); ap.add_argument('--speed', type=float)
a = ap.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
R = json.load(open(root / 'reel.json')); V = R['voice']
key = os.environ.get('ELEVENLABS_API_KEY')
for d in [] if key else [root, *root.parents]:
    f = d / '.env'
    if f.exists():
        for l in f.read_text().splitlines():
            if l.startswith('ELEVENLABS_API_KEY='): key = l.split('=', 1)[1].strip().strip('"\''); break
    if key: break
if not key: sys.exit('no ELEVENLABS_API_KEY in the environment or any .env above the project')
say = R.get('say', {})
def respell(t):
    for k in sorted(say, key=len, reverse=True):
        t = re.sub(r'(?<![\w.])' + re.escape(k) + r'(?![\w])', say[k], t)
    return t
settings = {'stability': V.get('stability', 0.4), 'similarity_boost': V.get('similarity', 0.8), 'style': V.get('style', 0.0),
            'use_speaker_boost': True, 'speed': a.speed or V.get('speed', 1.0)}
body = {'text': respell(a.text), 'model_id': V.get('model', 'eleven_v4'), 'voice_settings': settings}
if a.prev: body['previous_text'] = respell(a.prev)
if a.next: body['next_text'] = respell(a.next)
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V['id']}/with-timestamps?output_format=mp3_44100_192",
                             data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json'})
try:
    r = urllib.request.urlopen(req, timeout=300)
except urllib.error.HTTPError as e:
    sys.exit(f'HTTP {e.code} {e.read().decode()[:400]}')
d = json.load(r)
cost = int(r.headers.get('character-cost') or len(body['text']))   # billed characters (the text's length if not reported)
open(a.out + '.mp3', 'wb').write(base64.b64decode(d['audio_base64']))
json.dump({'sent': body['text'], 'display': a.text, 'cost': cost, 'alignment': d.get('alignment'), 'voice': V['id'], 'model': body['model_id'], 'settings': settings},
          open(a.out + '.json', 'w'), ensure_ascii=False)
print(cost)
