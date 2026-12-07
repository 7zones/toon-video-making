"""Technical QA on a draft: black frames, frozen stretches, loudness, true peak, silence holes.
usage: docker run --rm -v "$PWD":/w -w /w reel-py python tools/qa.py out/drafts/reel_9x16.mp4"""
import sys, subprocess, json, re, numpy as np
f = sys.argv[1]
def run(a): return subprocess.run(a, capture_output=True, text=True).stderr
bl = run(['ffmpeg', '-i', f, '-vf', 'blackdetect=d=0.1:pix_th=0.06', '-an', '-f', 'null', '-'])
blacks = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bl)
fr = run(['ffmpeg', '-i', f, '-vf', 'freezedetect=n=0.0008:d=1.5', '-an', '-f', 'null', '-'])
freezes = re.findall(r'freeze_start: ([\d.]+).*?freeze_end: ([\d.]+)', fr, re.S)
lo = run(['ffmpeg', '-i', f, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'])
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', lo); TP = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', lo)
si = run(['ffmpeg', '-i', f, '-af', 'silencedetect=n=-45dB:d=1.2', '-vn', '-f', 'null', '-'])
sil = re.findall(r'silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)', si)
print(json.dumps({'black': blacks, 'freeze>1.5s': freezes, 'LUFS': I[-1] if I else None, 'TP': TP[-1] if TP else None, 'silence>1.2s': sil}, indent=0))
