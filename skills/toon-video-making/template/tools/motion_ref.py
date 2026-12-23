#!/usr/bin/env python3
"""Takes the movement out of a real clip, so an animation can move the way a real thing moved.
  motion_ref.py <clip> <name> --box X,Y,W,H [--at S] [--from S] [--to S] [--smooth 0.0] [--flip]
  motion_ref.py <clip> --look [--at S]      writes out/motion/look.jpg with a grid, to read the box off it

Film anything on a phone, held still: a ball dropped on the floor, a book closing, a phone slid across a table, a
cloth settling. The tool follows the object inside the box (its pixels in the clip, at --at seconds, default the
start) and writes motion/<name>.json plus a check picture out/motion/<name>.jpg: the path drawn over the clip and the
curves. Look at it before using the curve: a tracker that slipped shows as a jump or a path that leaves the object.
In the story: `const p = follow(bounce, t - T.drop)` (src/engine/motion.ts) gives x, y, angle, scale.

x and y are in units of the movement's own larger range (0 at the first frame, right and DOWN positive, --flip mirrors
x), so the curve is the timing and the shape, never the clip's pixels. `hits` are the moments it struck something
(the vertical or horizontal speed reversed sharply): land the sound and the squash on them.
Runs in Docker (reel-py): docker run --rm -v "$PWD":/w -w /w reel-py python tools/motion_ref.py ..."""
import json
import os
import subprocess
import sys

import cv2
import numpy as np

a = sys.argv[1:]


def opt(n, d=None, cast=float):
    return cast(a[a.index(n) + 1]) if n in a else d


clip, look = a[0], "--look" in a
t_at, t0, t1, smooth = opt("--at", None), opt("--from", 0.0), opt("--to", 1e9), opt("--smooth", 0.0)
cap = cv2.VideoCapture(clip)
fps = cap.get(cv2.CAP_PROP_FPS)
frames, stamps = [], []
k = 0
while True:
    ok, f = cap.read()
    if not ok or k / fps > t1:
        break
    if k / fps >= t0 - 1e-6:
        frames.append(f)
        stamps.append(k / fps)
    k += 1
if len(frames) < 4:
    sys.exit(f"only {len(frames)} frames between {t0} and {t1} s")
H, W = frames[0].shape[:2]
os.makedirs("out/motion", exist_ok=True)
start = int(np.argmin([abs(s - (t_at if t_at is not None else t0)) for s in stamps]))
if look:
    g = frames[start].copy()
    st = max(20, round(max(W, H) / 16 / 20) * 20)
    for x in range(0, W, st):
        cv2.line(g, (x, 0), (x, H), (255, 255, 255), 1)
        cv2.putText(g, str(x), (x + 3, 16), 0, 0.5, (0, 255, 255), 1)
    for y in range(st, H, st):
        cv2.line(g, (0, y), (W, y), (255, 255, 255), 1)
        cv2.putText(g, str(y), (3, y - 3), 0, 0.5, (0, 255, 255), 1)
    cv2.imwrite("out/motion/look.jpg", g)
    sys.exit(f"out/motion/look.jpg: {W}x{H}, {fps:.2f} fps, frame at {stamps[start]:.2f} s")
name, (bx, by, bw, bh) = a[1], opt("--box", None, lambda s: [float(v) for v in s.split(",")])
bg = np.median(np.stack(frames[:: max(1, len(frames) // 40)]), 0).astype(np.uint8)  # the still room behind the object


def follow(order):
    """Template at the start frame, matched near a constant-velocity guess; what differs from the empty room counts
    more, so a fast object over a busy floor keeps its lock. Rotation and scale come from its features."""
    out = {}
    ref = frames[start]
    x, y, w, h = int(bx), int(by), int(bw), int(bh)
    tpl = ref[y : y + h, x : x + w].astype(np.float32)
    c, v = np.array([bx + bw / 2, by + bh / 2]), np.zeros(2)
    lost = 0
    for i in order:
        f = frames[i].astype(np.float32)
        r = int(max(w, h) * 1.2 + 1.6 * np.hypot(*v) + 12 * (1 + lost))
        g = c + v
        X0, Y0 = int(np.clip(g[0] - w / 2 - r, 0, W - w)), int(np.clip(g[1] - h / 2 - r, 0, H - h))
        X1, Y1 = int(np.clip(g[0] + w / 2 + r, w, W)), int(np.clip(g[1] + h / 2 + r, h, H))
        win = f[Y0:Y1, X0:X1]
        if win.shape[0] < h or win.shape[1] < w:
            break
        s = cv2.matchTemplate(win, tpl, cv2.TM_CCOEFF_NORMED)
        move = np.clip(np.abs(f - bg)[Y0:Y1, X0:X1].max(2) / 40, 0, 1)
        s = s + 0.6 * cv2.boxFilter(move, -1, (w, h), anchor=(0, 0), normalize=True, borderType=cv2.BORDER_CONSTANT)[: s.shape[0], : s.shape[1]]
        _, score, _, (px, py) = cv2.minMaxLoc(s)

        def sub(m, p, n):  # a parabola through the peak and its neighbours: a fraction of a pixel
            if 0 < p < n - 1:
                l, c0, r0 = m(p - 1), m(p), m(p + 1)
                den = l - 2 * c0 + r0
                return p + (0.5 * (l - r0) / den if abs(den) > 1e-9 else 0)
            return p

        q = np.array([X0 + sub(lambda k: s[py, k], px, s.shape[1]) + w / 2, Y0 + sub(lambda k: s[k, px], py, s.shape[0]) + h / 2])
        if score < 0.45:  # hidden or blurred away: coast on the last speed, the gap is filled afterwards
            lost += 1
            c = g
            if lost > 12:
                break
            continue
        v, c, lost = q - c if not lost else (q - c) / (lost + 1), q, 0
        out[i] = (*q, float(min(score, 1)))
    return out


pts = follow(range(start, len(frames)))
if start:
    pts.update(follow(range(start, -1, -1)))
idx = np.array(sorted(pts))
if len(idx) < 0.6 * len(frames):
    print(f"warning: followed only {len(idx)} of {len(frames)} frames; try a tighter --box, another --at, or --from/--to")
full = np.arange(idx[0], idx[-1] + 1)
P = np.stack([np.interp(full, idx, [pts[i][j] for i in idx]) for j in (0, 1)], 1)

# Refine: the matcher slides when the object turns, so take each centre (and the turn and size) from the object's own
# corners against the start frame, else from its silhouette against the empty room, else keep the matcher's.
x, y, w, h = int(bx), int(by), int(bw), int(bh)
orb = cv2.ORB_create(400, scaleFactor=1.1, edgeThreshold=5, patchSize=21)


def corners(i, X0, Y0, X1, Y1):
    return orb.detectAndCompute(cv2.resize(cv2.cvtColor(frames[i][Y0:Y1, X0:X1], cv2.COLOR_BGR2GRAY), None, fx=2, fy=2), None)


def shape(i, cx, cy):
    """Centre and area of what differs from the empty room, in a window a little larger than the object."""
    m = max(w, h) * 0.85
    X0, Y0, X1, Y1 = int(max(0, cx - m)), int(max(0, cy - m)), int(min(W, cx + m)), int(min(H, cy + m))
    d = cv2.GaussianBlur(np.abs(frames[i][Y0:Y1, X0:X1].astype(np.float32) - bg[Y0:Y1, X0:X1]).max(2), (0, 0), 1.5)
    q = np.clip((d - 18) / 30, 0, 1)
    area = float(q.sum())
    if area < 1:
        return None, 0
    yy, xx = np.mgrid[Y0:Y1, X0:X1]
    return np.array([(q * xx).sum() / area + 0.5, (q * yy).sum() / area + 0.5]), area


box_c = np.array([bx + bw / 2, by + bh / 2])
s0, area0 = shape(start, *box_c)
k0, d0 = corners(start, x, y, x + w, y + h)
seen = {}  # frame position in `full` → (angle, scale)
for n, i in enumerate(full):
    cx, cy = P[n]
    m = max(w, h) * 0.8
    X0, Y0, X1, Y1 = int(max(0, cx - m)), int(max(0, cy - m)), int(min(W, cx + m)), int(min(H, cy + m))
    k1, d1 = corners(i, X0, Y0, X1, Y1) if d0 is not None and len(k0) >= 12 else (None, None)
    if d1 is not None:
        ms = [q[0] for q in cv2.BFMatcher(cv2.NORM_HAMMING).knnMatch(d0, d1, k=2) if len(q) == 2 and q[0].distance < 0.75 * q[1].distance]
        if len(ms) >= 8:
            M, inl = cv2.estimateAffinePartial2D(np.float32([k0[q.queryIdx].pt for q in ms]), np.float32([k1[q.trainIdx].pt for q in ms]))
            size = 0 if M is None else float(np.hypot(M[0, 0], M[1, 0]))
            if 0.4 < size < 2.5 and inl.sum() >= max(8, 0.5 * len(ms)):
                c = (M @ np.array([bw, bh, 1.0])) / 2 + [X0, Y0]  # the box centre, carried over (corners are at 2x)
                if np.hypot(*(c - P[n])) < 0.4 * max(w, h):
                    P[n], seen[n] = c, (float(np.arctan2(M[1, 0], M[0, 0])), size)
                    continue
    if s0 is not None and area0 > 0.25 * w * h:
        c, area = shape(i, cx, cy)
        if c is not None and 0.65 < area / area0 < 1.7 and np.hypot(*(c - P[n])) < 0.4 * max(w, h):
            P[n] = c + (box_c - s0)
ang, scl = np.zeros(len(full)), np.ones(len(full))
turns = len(seen) > 0.4 * len(full)
if turns:
    ks = sorted(seen)
    ang = np.degrees(np.interp(range(len(full)), ks, np.unwrap([seen[q][0] for q in ks])))
    scl = np.interp(range(len(full)), ks, [seen[q][1] for q in ks])

if smooth > 0:  # seconds; keep it near 0 for anything that hits: smoothing rounds the impact off
    r = max(1, int(3 * smooth * fps))
    ker = np.exp(-0.5 * (np.arange(-r, r + 1) / max(smooth * fps, 1e-6)) ** 2)
    ker /= ker.sum()
    P = np.stack([np.convolve(np.pad(P[:, j], r, mode="edge"), ker, "valid") for j in (0, 1)], 1)
if "--flip" in a:
    P[:, 0] = -P[:, 0]
span = float(max(np.ptp(P[:, 0]), np.ptp(P[:, 1]), 1e-6))
N = (P - P[0]) / span
hits, w4 = [], 4
if len(N) > 4 * w4:  # an impact turns the speed around within a few frames; the end of a swing takes many
    before, after = np.zeros_like(N), np.zeros_like(N)
    before[w4:] = (N[w4:] - N[:-w4]) * fps / w4
    after[:-w4] = (N[w4:] - N[:-w4]) * fps / w4
    top = np.abs(before).max() + 1e-9
    turn = np.where(before * after < 0, np.abs(before - after), 0) / top
    turn[:w4] = turn[-w4:] = 0
    for i, j in zip(*np.nonzero(turn > 0.45)):
        if turn[i, j] >= turn[max(0, i - w4) : i + w4 + 1].max():
            hits.append({"t": round(float(i / fps), 3), "force": round(float(min(1, turn[i, j] / 2)), 2)})
hits.sort(key=lambda q: q["t"])
os.makedirs("motion", exist_ok=True)
json.dump({"fps": round(fps, 3), "seconds": round((len(N) - 1) / fps, 3), "x": np.round(N[:, 0], 4).tolist(), "y": np.round(N[:, 1], 4).tolist(),
           **({"angle": np.round(ang - ang[0], 2).tolist(), "scale": np.round(scl / scl[0], 4).tolist()} if turns else {}), "hits": hits}, open(f"motion/{name}.json", "w"))

pic = frames[start].copy()
Q = P * [-1 if "--flip" in a else 1, 1]
for i in range(1, len(Q)):
    cv2.line(pic, tuple(int(v) for v in Q[i - 1]), tuple(int(v) for v in Q[i]), (80, 255, 80), 2, cv2.LINE_AA)
for q in Q:
    cv2.circle(pic, tuple(int(v) for v in q), 3, (0, 140, 255), -1, cv2.LINE_AA)
s = 540 / pic.shape[0]
pic = cv2.resize(pic, None, fx=s, fy=s)
plot = np.full((540, 900, 3), 24, np.uint8)
for arr, col, lab, yy in ((N[:, 0], (80, 200, 255), "x", 20), (N[:, 1], (120, 255, 120), "y (down)", 40)):
    lo, hi = min(N.min(), 0), max(N.max(), 0)
    pp = np.stack([30 + 840 * np.arange(len(arr)) / (len(arr) - 1), 40 + 460 * (arr - lo) / (hi - lo + 1e-9)], 1).astype(int)
    cv2.polylines(plot, [pp], False, col, 2, cv2.LINE_AA)
    cv2.putText(plot, lab, (30, yy), 0, 0.5, col, 1, cv2.LINE_AA)
for q in hits:
    X = int(30 + 840 * q["t"] * fps / (len(N) - 1))
    cv2.line(plot, (X, 40), (X, 500), (90, 90, 255), 1)
cv2.imwrite(f"out/motion/{name}.jpg", np.hstack([pic, plot]))
print(f"motion/{name}.json: {len(N)} frames, {(len(N) - 1) / fps:.2f} s, hits at {[q['t'] for q in hits]}, turn and size {'measured' if turns else 'not measurable (left at 0 and 1)'}")
print(f"out/motion/{name}.jpg: check that the path stays on the object")
