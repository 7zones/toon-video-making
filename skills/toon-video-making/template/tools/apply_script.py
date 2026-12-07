"""Copy the settled script (GPT's docs/script_final.json) into reel.json: its lines (id, text, tone, picture), the hook
headline and the closing line. Takes, gaps, voice and music settings already in reel.json stay as they are.
usage: docker run --rm -v "$PWD":/w -w /w reel-py python tools/apply_script.py [docs/script_final.json]"""
import json, sys
src = sys.argv[1] if len(sys.argv) > 1 else 'docs/script_final.json'
S = json.load(open(src)); R = json.load(open('reel.json'))
old = {l['id']: l for l in R.get('lines', [])}
R['lines'] = [{k: v for k, v in {'id': l['id'], 'text': l['text'].strip(), 'tone': l.get('tone'), 'picture': l.get('picture'),
              'take': old.get(l['id'], {}).get('take')}.items() if v} for l in S['lines']]
for k in ('head', 'close'):
    if S.get(k): R[k] = S[k]
# the headline and the closing line stand large on screen: longer parts are shrunk to fit and read smaller
for k, n in (('head', 20), ('close', 18)):
    for part in R.get(k, []):
        if len(part) > n: print(f'too long for the {k} ({len(part)} > {n} characters): "{part}"')
json.dump(R, open('reel.json', 'w'), ensure_ascii=False, indent=1)
print(len(R['lines']), 'lines;', sum(len(l['text'].split()) for l in R['lines']), 'words')
