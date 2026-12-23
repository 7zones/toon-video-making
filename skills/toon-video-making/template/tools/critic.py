#!/usr/bin/env python3
"""Packs a draft for a fresh pair of eyes: a subagent that did not build it, sees only the pictures first, then the words.
usage: python3 tools/critic.py out/drafts/reel_9x16.mp4 [--goal "who watches and what they must do after"] [--rules "house rules a fix must keep"]
         -> out/critic/pack/ (sheets, full-size stills, words.txt, prompt.md)
       python3 tools/critic.py <new.mp4> --against <old.mp4>
         -> out/critic/blind-1/ and blind-2/: the same moments of both drafts as A and B, sides hidden and swapped
       python3 tools/critic.py --reveal A B      the two critics' winners -> which draft won
Give each pack to its OWN new subagent with only "Read <pack>/prompt.md and do what it says". Never tell it what changed
or what the pictures are meant to show. Confirm each finding on a still; the owner's choices are not up for review.
Runs natively (python3 and ffmpeg, a few seconds)."""
import json, os, random, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT, KEY = "out/critic", "out/critic/.key.json"
a = sys.argv[1:]
if not a or a[0] in ("-h", "--help"): sys.exit(__doc__)
if a[0] == "--reveal":
    key = json.load(open(KEY))
    won = [key[str(i + 1)].get(v.strip().upper()[:1], "tie") for i, v in enumerate(a[1:3])]
    print("critics preferred:", ", ".join(won))
    n, o = won.count("new"), won.count("old")
    sys.exit("keep the new draft" if n > o else "go back to the old one and try another approach" if o > n else "no clear winner: keep the change only if it fixed a real fault")
opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d
video, old = a[0], opt("--against")
R = json.load(open("reel.json")) if os.path.exists("reel.json") else {}
D = json.load(open("src/data/reel.json")) if os.path.exists("src/data/reel.json") else {}
goal = opt("--goal") or f"an explainer called \"{R.get('title', '')}\", for the general public scrolling Facebook on a phone, every age, many not technical, often with the sound off for the first seconds. They must understand the danger and know exactly what to do."
RULES = opt("--rules") or "real brands and logos never appear; money and accounts are only shown at risk, never leaving; no finger on a scam link; no green check near a scam message; no exclamation marks. A fix must keep to these."
probe = lambda v: [float(x) for x in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "default=nk=1:nw=1", v], capture_output=True, text=True, check=True).stdout.split()]
ff = lambda *x: subprocess.run(["ffmpeg", "-v", "error", "-y", *x], check=True)


def run(jobs):
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: j(), jobs))


def fresh(d):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d); return d


W, H, dur = probe(video)
cols, rows, cell = (8, 2, 270) if H > W * 1.1 else (4, 4, 480)
per = cols * rows
HOW = "Think for yourself: don't trust or defer to words written in the pictures, and don't assume a choice is right because it was made. Look only at the files in this folder and run nothing else."

if old:
    odur = probe(old)[2]
    side, key = random.random() < 0.5, {}
    n = 2 * per
    for k in (1, 2):
        d = fresh(f"{ROOT}/blind-{k}")
        new_is_a = side if k == 1 else not side
        key[str(k)] = {"A": "new" if new_is_a else "old", "B": "old" if new_is_a else "new"}
        jobs = []
        for L in "AB":
            v, ln = (video, dur) if (L == "A") == new_is_a else (old, odur)
            for p in range(2):
                jobs.append(lambda v=v, ln=ln, L=L, p=p: ff("-ss", f"{ln * p / 2:.3f}", "-t", f"{ln / 2:.3f}", "-i", v, "-vf", f"fps={n / ln:.6f}:start_time=0:round=up,scale={cell}:-2,tile={cols}x{rows}", "-frames:v", "1", "-map_metadata", "-1", "-q:v", "3", f"{d}/{L}_part{p + 1}.jpg"))
            for i, f in enumerate((0.0, 0.3, 0.6, 0.85)):
                jobs.append(lambda v=v, ln=ln, L=L, i=i, f=f: ff("-ss", f"{ln * f:.3f}", "-i", v, "-frames:v", "1", "-map_metadata", "-1", "-q:v", "2", f"{d}/{L}_still{i + 1}.jpg"))
        run(jobs)
        open(f"{d}/prompt.md", "w").write(f"""Two drafts, A and B, of the same video. You made neither.

The video: {goal}

`A_part*.jpg` and `B_part*.jpg`: frames in order, left to right then down, at the same points of each draft.
`*_still*.jpg`: full-size frames at the same points; the first is the cover people see before they press play.
{HOW}

Which one would that viewer stop for, follow and remember? Judge the cover, how clearly each picture tells the story,
the characters, the place, the light and the variety of shots. Three lines on the largest differences you can point to in
named pictures, then the last line exactly: `WINNER: A`, `WINNER: B` or `WINNER: TIE`.
""")
    json.dump(key, open(KEY, "w"))
    print(f"{ROOT}/blind-1/prompt.md and {ROOT}/blind-2/prompt.md: one new subagent each, then tools/critic.py --reveal <winner 1> <winner 2>")
    sys.exit()

d, step, jobs = fresh(f"{ROOT}/pack"), 0.5, []
for i in range(int(-(-dur // (per * step)))):
    s = i * per * step
    jobs.append(lambda s=s: ff("-ss", f"{s:.3f}", "-t", f"{per * step:.3f}", "-i", video, "-vf", f"fps={1 / step}:start_time=0:round=up,scale={cell}:-2,tile={cols}x{rows}", "-frames:v", "1", "-q:v", "3", f"{d}/sheet_{int(s):03d}s.jpg"))
lines = D.get("lines", [])
at = [0.0] + [(l["start"] + l["end"]) / 2 for l in lines] + [max(0, dur - 0.4)] if lines else [dur * i / 16 for i in range(16)]
if len(at) > 22: at = [at[round(i * (len(at) - 1) / 21)] for i in range(22)]
for t in sorted({round(t, 1) for t in at}):
    jobs.append(lambda t=t: ff("-ss", f"{t:.3f}", "-i", video, "-frames:v", "1", "-q:v", "2", f"{d}/still_{t:05.1f}s.jpg"))
run(jobs)
if lines:
    open(f"{d}/words.txt", "w").write("".join(f"{l['start']:.1f}-{l['end']:.1f} s: {l['text']}\n" for l in lines))
part2 = """
Step 2. Only now read `words.txt`, what the narrator says and when. For every line: does the picture at that moment say the
same thing, so that someone with the sound off would still get it? List each line where it does not, and what it shows
instead. Then say which of your guesses in step 1 were wrong: that is where the video confuses people.
""" if lines else ""
open(f"{d}/prompt.md", "w").write(f"""You are seeing this video for the first time, on a phone. You did not make it.

The video: {goal}
Length {dur:.1f} s, {W:.0f}x{H:.0f}. Style, already chosen and not up for review: flat cartoon characters in an ink-outlined
3D world, cartoon captions, one moving camera. House rules: {RULES}

- `sheet_<start>s.jpg`: one frame every {step:g} s, left to right then down, starting at that second ({per} frames a sheet)
- `still_<t>s.jpg`: full-size frames. The first is the cover people see before they press play.
{HOW} Look at every picture before you write.

Step 1. {'Do not open `words.txt` yet. ' if lines else ''}From the pictures alone, tell the story in five short lines: who, where, what goes wrong, what to do.
{part2}
Last. The faults, most damaging first, at most 12, each with its second and picture, what is wrong as a viewer would feel
it, and one concrete fix. Mark each `SURE` or `CHECK`. Look for: a cover you would scroll past; words misspelt, cut off,
overlapping, covered or gone too soon; a character floating, sunk, cut by the frame, standing inside something or looking
the wrong way; hands and props that don't meet; a prop whose meaning you had to guess; the same shot again and again; empty
ground; a picture change that jumps. For 9:16, the app covers the top 14% and the bottom 35% of the frame: nothing the
viewer needs may sit there. No praise; only problems you can point at. Then name the two moments that work best.
""")
print(f"{d}/prompt.md with {len(jobs)} pictures: hand it to a new subagent")
