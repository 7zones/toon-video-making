import { clamp } from "./t";

/** A movement measured on a real clip by tools/motion_ref.py (motion/<name>.json). */
export type Motion = { fps: number; seconds: number; x: number[]; y: number[]; angle?: number[]; scale?: number[]; hits: { t: number; force: number }[] };

const sample = (a: number[] | undefined, f: number, rest: number) => {
  if (!a) return rest;
  const g = Math.max(0, Math.min(a.length - 1, f));
  const i = Math.floor(g);
  return i + 1 < a.length ? a[i] + (a[i + 1] - a[i]) * (g - i) : a[i];
};

/**
 * Where the real object was `t` seconds after its movement began (held at both ends). `x`/`y` run over the
 * movement's own range (0 at the start, 1 = its full travel, down positive): multiply by the travel you want in metres, y negated in the 3D world.
 * `speed` 2 plays it twice as fast; `settle` draws the last part toward `rest` so the element lands exactly on its
 * place in the world (real clips rarely stop where the scene needs them to).
 */
export const follow = (m: Motion, t: number, { speed = 1, settle = 0.35, rest }: { speed?: number; settle?: number; rest?: { x?: number; y?: number; angle?: number } } = {}) => {
  const s = t * speed;
  const f = s * m.fps;
  const u = rest && settle > 0 ? clamp((s - (m.seconds - settle)) / settle) : 0;
  const k = u * u * (3 - 2 * u);
  const to = (v: number, r?: number) => (r === undefined ? v : v + (r - v) * k);
  return { x: to(sample(m.x, f, 0), rest?.x), y: to(sample(m.y, f, 0), rest?.y), angle: to(sample(m.angle, f, 0), rest?.angle), scale: sample(m.scale, f, 1), done: s >= m.seconds };
};

/** 1 at each impact, gone ~0.12 s later: squash = 1 - 0.14 * impact(...), stretch the other axis by the inverse. */
export const impact = (m: Motion, t: number, speed = 1, decay = 0.05) =>
  m.hits.reduce((v, h) => {
    const d = t - h.t / speed;
    return d < -0.017 ? v : Math.max(v, h.force * (d < 0 ? 1 + d / 0.017 : Math.exp(-d / decay)));
  }, 0);
