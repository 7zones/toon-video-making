// Timing and easing (the engine). The reel's own table of moments (src/reel/t.ts) keys every event to a word of
// src/data/reel.json through keyer(); no hard-coded seconds. Pure numbers only: the sound cues read these tables too.
import { mk, ReelData } from "../lib/timeline";

export const FPS = 30;
/** keys whose word was not found (they fell back to a fraction of their line); tools/keys.mjs prints them */
export const MISSES: string[] = [];
/** k(line, needle, f, nth): the start of the word holding `needle` in that line (else fraction f of the line, recorded
 *  in MISSES), less `lead` seconds so a reaction lands just before its word; s / e: a line's start and end */
export const keyer = (D: ReelData, lead = 2 / FPS) => {
  const { s, e, W } = mk(D);
  const fr = (id: string, f: number) => s(id) + f * (e(id) - s(id));
  const kw = (id: string, needle: string, f: number, nth = 0) => {
    try { return W(id, needle, nth); } catch { MISSES.push(`${id} "${needle}"`); return fr(id, f); }
  };
  return { s, e, k: (id: string, needle: string, f: number, nth = 0) => kw(id, needle, f, nth) - lead };
};

// ---------------- easing ----------------
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const smoother = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10); };
export const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const easeIn = (u: number) => Math.pow(clamp(u), 3);
/** 0 -> 1 over [t0, t0 + dur] with an ease (held at 0 before and 1 after, whatever the ease) */
export const ramp = (t: number, t0: number, dur: number, ease: (u: number) => number = smoother) => ease(clamp((t - t0) / Math.max(dur, 1e-6)));
/** 0 -> 1 with a springy overshoot (pops that settle) */
export const pop = (t: number, t0: number, dur = 0.35) => {
  const u = clamp((t - t0) / dur);
  if (u <= 0) return 0;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
};
/** on between a and b with soft edges */
export const win = (t: number, a: number, b: number, fin = 0.25, fout = 0.25) => Math.min(ramp(t, a, fin), 1 - ramp(t, b - fout, fout));
/** quadratic bezier arc between two points with a lift at the middle */
export const arc = (a: number[], b: number[], lift: number, u: number) => {
  const x = clamp(u);
  return [lerp(a[0], b[0], x), lerp(a[1], b[1], x) + lift * 4 * x * (1 - x), lerp(a[2], b[2], x)];
};
/** quadratic bezier a -> (via) -> b */
export const curve3 = (a: number[], m: number[], b: number[], u: number) => { const x = clamp(u), q = 1 - x; return [0, 1, 2].map((k) => q * q * a[k] + 2 * q * x * m[k] + x * x * b[k]); };
