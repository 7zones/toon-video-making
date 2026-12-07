"""Map a music track for the mix: its tempo, the downbeat grid (reel.json music "bar0" and "bar") and every bar's level in
three bands, so you can see its sections (a sparse intro, a dark groove, a brighter lift, a break, the ending) and pick
where each part of the video plays from.
usage: docker run --rm -v "$PWD":/w -w /w reel-py python tools/beats.py assets/music/<track>.mp3"""
import sys, numpy as np, librosa

f = sys.argv[1]
y, sr = librosa.load(f, sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time', start_bpm=float(np.atleast_1d(tempo)[0]), tightness=400)
n = np.arange(len(beats)); period, first = np.polyfit(n, beats, 1)
drift = np.abs(np.polyval([period, first], n) - beats).max()
# the downbeat is the beat phase with the strongest low-band onsets (kick and bass land on beat 1)
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=256)); fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
low = librosa.onset.onset_strength(S=librosa.amplitude_to_db(S[fr < 200]), sr=sr, hop_length=256)
grid = first + n * period; v = low[np.clip(librosa.time_to_frames(grid, sr=sr, hop_length=256), 0, len(low) - 1)]
phase = int(np.argmax([v[k::4].mean() for k in range(4)]))
bar = 4 * period; bar0 = first + phase * period
print(f'{f}: {60 / period:.1f} BPM, beat {period:.5f} s, steadiest drift {drift:.3f} s')
print(f'reel.json music: "bar0": {bar0:.3f}, "bar": {bar:.5f}   (4/4 assumed; the downbeat phase is a guess: check by ear)')
P = np.abs(librosa.stft(y, n_fft=2048, hop_length=512)) ** 2; t = librosa.frames_to_time(np.arange(P.shape[1]), sr=sr, hop_length=512)
band = lambda lo, hi: P[(fr >= lo) & (fr < hi)].sum(0)
L, M, H = band(30, 250), band(250, 2000), band(2000, 9000)
print('bar   starts   low   mid  high   (dB; "high" rising = brighter: bells, strings, hats)')
k = 0
while bar0 + k * bar < t[-1]:
    a = bar0 + k * bar; m = (t >= a) & (t < a + bar)
    if m.any():
        db = lambda x: 10 * np.log10(x[m].mean() + 1e-12)
        print(f'{k:3d}  {a:7.2f}  {db(L):5.1f} {db(M):5.1f} {db(H):5.1f}')
    k += 1
