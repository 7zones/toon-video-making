"""Record the narrator (ElevenLabs) one passage at a time: each passage is read in ONE take, so its sentences flow with the
narrator's own breaths (tools/assemble.py splits the take back into lines by Whisper's word times). Each take gets the text
around it for context and is Whisper-checked against the script; the cleanest read (then the one closest to the typical
pace) goes into voice/picks.json. Takes are named by a hash of their text, speed and voice settings, so an unchanged
passage is never recorded (or paid for) twice, and a rewritten one or a changed voice is recorded fresh. A passage whose first line has "tone": "serious" is
read with the v4 [serious] cue (not spoken), a little slower.
usage: ~/.venvs/reel/bin/python tools/record.py [line ids...] [--takes 3]   (line ids pick the passages that contain them;
       a higher --takes adds takes t4, t5... next to the ones already recorded). Without line ids, a passage whose
       picked take already matches its text is kept as it is, so a re-run costs nothing and changes nothing.
Ends with the ElevenLabs characters billed this run and for the whole project (each take's .json keeps its cost)."""
import json, subprocess, sys, os, re, difflib, hashlib, glob
import mlx_whisper
sys.path.insert(0, os.path.dirname(__file__))
from passages import passages, pid
argv = sys.argv[1:]
takes = int(argv[argv.index('--takes') + 1]) if '--takes' in argv else 3
only = {a for i, a in enumerate(argv) if not a.startswith('--') and (i == 0 or argv[i - 1] != '--takes')}
R = json.load(open('reel.json')); L = R['lines']; speed = R['voice'].get('speed', 1.0)
# every voice setting that changes how a take sounds (its display name does not; the speed is added per passage)
voice_key = json.dumps({k: v for k, v in R['voice'].items() if k not in ('name', 'speed')}, sort_keys=True, ensure_ascii=False)
PROMPT = R.get('whisper_prompt', '')
picks = json.load(open('voice/picks.json')) if os.path.exists('voice/picks.json') else {}
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def norm(s): return re.sub(r'[^\w\s]', ' ', s.lower().replace('-', ' ')).split()
os.makedirs('voice/takes', exist_ok=True)
spent = 0
for i0, run in passages(L):
    name = pid(run)
    if only and not only & {l['id'] for l in run}: continue
    said = ' '.join(l['text'] for l in run)
    serious = run[0].get('tone') == 'serious'
    text = ('[serious] ' if serious else '') + said
    sp = round(speed * (0.92 if serious else 1), 3)
    tag = hashlib.sha1(f"{text}|{sp}|{voice_key}".encode()).hexdigest()[:6]
    # already picked for this exact text: keep it (name its lines on the command line to weigh it again)
    if not only and f"/{name}_{tag}_" in picks.get(name, '') and os.path.exists(picks[name]): print(name, 'kept', os.path.basename(picks[name])); continue
    res = []
    for n in range(1, takes + 1):
        base = f"voice/takes/{name}_{tag}_t{n}"
        if not os.path.exists(base + '.mp3'):
            cmd = [sys.executable, 'tools/el_tts.py', base, text, '--speed', str(sp)]
            if i0 > 0: cmd += ['--prev', L[i0 - 1]['text']]
            if i0 + len(run) < len(L): cmd += ['--next', L[i0 + len(run)]['text']]
            p = subprocess.run(cmd, capture_output=True, text=True)
            if p.returncode: sys.exit(p.stderr.strip())
            spent += int(p.stdout.split()[-1])
        r = mlx_whisper.transcribe(base + '.mp3', path_or_hf_repo='mlx-community/whisper-large-v3-mlx', language=R.get('language', 'vi'), initial_prompt=PROMPT)
        want, got = norm(said), norm(r['text'])
        diffs = [f"{' '.join(want[i1:i2])} -> {' '.join(got[j1:j2])}" for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=want, b=got).get_opcodes() if op != 'equal']
        bad = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=want, b=got).get_opcodes() if op != 'equal')
        res.append((bad, dur(base + '.mp3'), base, diffs))
    med = sorted(r[1] for r in res)[len(res) // 2]
    best = min(res, key=lambda r: (r[0], abs(r[1] - med)))
    picks[name] = best[2] + '.mp3'
    for r in res: print(name, os.path.basename(r[2]), f'{r[1]:.2f}s', 'diff', r[0], ' | '.join(r[3]), '<- picked' if r is best else '', flush=True)
# drop picks of passages that no longer exist (the script changed)
names = {pid(run) for _, run in passages(L)}
picks = {k: v for k, v in picks.items() if k in names}
json.dump(picks, open('voice/picks.json', 'w'), ensure_ascii=False, indent=1)
total = sum(json.load(open(f))['cost'] for f in glob.glob('voice/takes/*.json'))
print(f'ElevenLabs: {spent} characters this run, {total} for this project')
