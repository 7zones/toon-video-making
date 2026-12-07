"""Mix the reel: the voice stem, the music (one track, played in parts that each enter on a downbeat; voice-led ducking
and a speech-band carve) and the sound cues -> public/audio/mix.wav at -14 LUFS with a true-peak ceiling.
usage: docker run --rm -v "$PWD":/w -w /w reel-py python tools/mix.py   (music: reel.json "music"; cues: docs/cues.json)"""
import sys, os, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfiltfilt, sosfilt
SR = 48000; meter = pyln.Meter(SR)
choice = json.load(open('reel.json')).get('music', {})
music_path = choice.get('file')
music_db = choice.get('lufs', -18.5)
duck_db = choice.get('duck', 7.0)
ceil_db = choice.get('ceil', -2.3)  # a little under -2 dBTP so the AAC encode stays under it
cue_path = 'docs/cues.json'

def load(p, mono=False):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1' if mono else '2', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    return x if mono else x.reshape(-1, 2)

d = json.load(open('src/data/reel.json')); N = int(d['duration'] * SR); dur = d['duration']
line_start = lambda i: next(l['start'] for l in d['lines'] if l['id'] == i)

def plan():
    """The music is ONE track for the whole video (the owner found a second, different track at the turn "weird"); its
    sections carry the mood: "parts" in reel.json say where each part of the video plays from in the track.
      {"from": s}                 the first part, from track time s at frame 0
      {"at": "h", "from": s}      from line h's first word, track time s (snapped to a downbeat), on the cut to the fix
      {"at": "h", "end": e}       the same, starting wherever it must so the track's ending e lands on the last frame
      {"from": s, "end": e}       a last part, track s to its ending e, entering on a bar line of the part before it
    With "bar0" (a downbeat's track time) and "bar" (bar length) from tools/beats.py, every part enters on a downbeat:
    the first part starts up to a bar later so it reaches the next part on a downbeat, and the last part enters on a bar
    line of the part before it. An ending lands within half a bar of the last frame: the mix prints by how much, and
    adding that to gaps.outro_len (then rebuilding) lands it exactly.
    Returns [(video start, track start)] and the ending's landing error."""
    parts = choice.get('parts') or [{'from': 0.0}]
    bar, bar0 = choice.get('bar'), choice.get('bar0', 0.0)
    snap = (lambda x: bar0 + round((x - bar0) / bar) * bar) if bar else (lambda x: x)
    out = [[0.0, parts[0].get('from', 0.0)]]; land = None
    for i, p in enumerate(parts[1:], 1):
        if 'at' in p and 'from' not in p:  # play on to the track's own ending
            v = line_start(p['at']) if isinstance(p['at'], str) else p['at']
            f = snap(p['end'] - (dur - v)); land = v + (p['end'] - f) - dur
            if i == 1 and bar: out[0][1] += (bar0 - (out[0][1] + v)) % bar
            out.append([v, f]); continue
        f = snap(p['from'])
        if 'end' in p:
            v = dur - (p['end'] - f)
            if bar:  # onto a bar line of the part before it (a downbeat of that part)
                pv, pf = out[-1]; g = pv + (bar0 - pf) % bar
                v = g + round((v - g) / bar) * bar
            land = v + (p['end'] - f) - dur
        else:
            v = line_start(p['at']) if isinstance(p['at'], str) else p['at']
            if i == 1 and bar:  # the first part starts later (under a bar) so it is on a downbeat here too
                out[0][1] += (bar0 - (out[0][1] + v)) % bar
        out.append([v, f])
    return out, land
vo = load('public/audio/vo.wav', mono=True)[:N]; vo = np.pad(vo, (0, N - len(vo)))
# --- VO polish: gentle high-pass, presence, light compression
sos_hp = butter(2, 75, 'hp', fs=SR, output='sos'); vo = sosfilt(sos_hp, vo).astype(np.float32)
# --- voice activity envelope (from line spans, exact)
act = np.zeros(N, dtype=np.float32)
for l in d['lines']:
    a, b = int(l['start'] * SR), int(l['end'] * SR); act[a:b] = 1
# bridge short gaps (<1.2 s) so music doesn't pump between lines
idx = np.where(np.diff(np.concatenate([[0], act, [0]])) != 0)[0].reshape(-1, 2)
for (s0, e0), (s1, e1) in zip(idx[:-1], idx[1:]):
    if (s1 - e0) / SR < 1.2: act[e0:s1] = 0.75
def smooth(env, att, rel):
    out = np.empty_like(env); y = 0.0
    a = np.exp(-1 / (att * SR / 64)); r = np.exp(-1 / (rel * SR / 64))
    e = env[::64]; o = np.empty_like(e)
    for i, v in enumerate(e):
        c = a if v > y else r; y = c * y + (1 - c) * v; o[i] = y
    return np.repeat(o, 64)[:len(env)]
duck = smooth(act, 0.12, 0.9)
mix = np.zeros((N, 2), dtype=np.float32)
mus_stem = np.zeros((N, 2), dtype=np.float32)
if music_path:
    track = load(music_path); parts, land = plan()
    # each later part enters with a short equal-power crossfade that ends just after its downbeat (same track, same key
    # and tempo, both on a downbeat: it sounds like an edit, not a change of song)
    xf, tail = int(choice.get('xf', 0.25) * SR), int(0.04 * SR)
    m = np.zeros((N, 2), dtype=np.float32)
    for i, (v, f) in enumerate(parts):
        a = int(v * SR); s0 = max(0, a - xf + tail) if i else 0
        e0 = min(N, int(parts[i + 1][0] * SR) + tail) if i + 1 < len(parts) else N
        if e0 <= s0: continue
        k0 = int(f * SR) + (s0 - a); seg = np.zeros((e0 - s0, 2), dtype=np.float32)
        lo, hi = max(0, k0), min(len(track), k0 + e0 - s0)
        if hi > lo: seg[lo - k0:hi - k0] = track[lo:hi]
        if hi < k0 + e0 - s0 and i + 1 < len(parts): print(f'warning: music part {i} runs past the end of the track')
        w = np.ones(e0 - s0, dtype=np.float32); r = np.sin(np.linspace(0, np.pi / 2, xf)).astype(np.float32)
        if i: w[:min(xf, len(w))] = r[:min(xf, len(w))]
        if i + 1 < len(parts): w[-xf:] *= r[::-1][-min(xf, len(w)):]
        m[s0:e0] += seg * w[:, None]
    print('music parts (video s <- track s):', ', '.join(f'{v:.2f} <- {f:.2f}' for v, f in parts)
          + (f'; its ending lands {land:+.2f} s from the last frame' if land is not None else ''))
    l = meter.integrated_loudness(m); m = m * 10 ** ((music_db - l) / 20)
    # speech-band carve under voice: dip 1.5–4.5 kHz by up to 4 dB
    band = sosfiltfilt(butter(2, [1500, 4500], 'bp', fs=SR, output='sos'), m, axis=0)
    m = m - band[:, :] * (1 - 10 ** (-4 / 20)) * duck[:, None]
    g = 10 ** (-duck_db * duck / 20)
    # fades
    fi = int(SR * 0.4); m[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo_start = int((d['duration'] - choice.get('fade', 2.6)) * SR)
    fo = np.ones(N, dtype=np.float32); fo[fo_start:] = np.cos(np.linspace(0, np.pi / 2, N - fo_start)) ** 1.2
    mus_stem = m * (g * fo)[:, None]
    mix += mus_stem
# --- SFX
cues = json.load(open(cue_path)) if os.path.exists(cue_path) else []
PEAK = {'whoosh_soft', 'whoosh_big', 'swish', 'riser', 'reverse_swell'}
cache = {}
for c in cues:
    name = c['sfx']; f = next((p for p in [f'assets/sfx/{name}.mp3', f'assets/sfx/{name}.wav'] if os.path.exists(p)), None)
    if not f: print('missing sfx', name); continue
    if f not in cache:
        x = load(f); pk = np.max(np.abs(x)) + 1e-9; x = x / pk * 10 ** (-6 / 20)
        env = np.abs(x).max(1); thr = env.max() * 0.1
        onset = int(np.argmax(env > thr)); peak = int(np.argmax(np.convolve(env, np.ones(2400) / 2400, 'same')))
        cache[f] = (x, onset, peak)
    x, onset, peak = cache[f]
    ref = peak if name in PEAK else onset
    t0 = int(c['t'] * SR) - ref
    gl = 10 ** ((c.get('gain_db', 0) - 8) / 20)
    a0 = max(0, t0); b0 = min(N, t0 + len(x))
    if b0 <= a0: continue
    seg = x[a0 - t0:b0 - t0] * gl
    seg = seg * (10 ** (-3 * duck[a0:b0] / 20))[:, None]
    mix[a0:b0] += seg
mix += vo[:, None]
# --- master: -14 LUFS, true-peak-ish limit at -2.0 dBFS (4x oversampled peak estimate)
def limit(x, ceil_db=-2.0):
    c = 10 ** (ceil_db / 20)
    from scipy.signal import resample_poly
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
    pk = up.reshape(-1, 4).max(1)[:len(x)]
    need = np.minimum(1, c / np.maximum(pk, 1e-9))
    # look-ahead 3 ms min-filter, then smooth release
    la = int(SR * 0.003); from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, size=2 * la + 1)
    y = 1.0; out = np.empty_like(g); rel = np.exp(-1 / (0.08 * SR))
    for i in range(len(g)):
        y = g[i] if g[i] < y else rel * y + (1 - rel) * g[i]; out[i] = y
    return x * out[:, None]
for _ in range(3):
    l = meter.integrated_loudness(mix); mix = mix * 10 ** ((-14 - l) / 20); mix = limit(mix, ceil_db)
sf.write('public/audio/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
# per-line voice vs music check (loudness during each line, after mastering gain)
if music_path:
    gain = 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
    diffs = []
    for l in d['lines']:
        a, b = int(l['start'] * SR), int(l['end'] * SR)
        if b - a < SR: continue
        lv = meter.integrated_loudness(vo[a:b]); lm = meter.integrated_loudness(mus_stem[a:b].mean(1))
        diffs.append((round(lv - lm, 1), l['id']))
    print('voice-music dB per line:', sorted(diffs)[:4], 'median', sorted(diffs)[len(diffs)//2][0])
print('mix LUFS', round(meter.integrated_loudness(mix), 2), 'peak dB', round(20 * np.log10(np.abs(mix).max()), 2), 'music', os.path.basename(music_path) if music_path else None, 'sfx', len(cues))
