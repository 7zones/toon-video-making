// The one gliding camera (the engine). Pure numbers (no three.js). The reel's story (src/reel/story.ts) lists its
// framings as Shots keyed to its words; rig() turns them into the camera at any time.
import { clamp, lerp, smoother } from "./t";

export type V3 = [number, number, number];

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Shot = {
  at: number; move: number; c: Cam;
  push?: number;   // fraction of the way toward the look point covered while it holds
  drift?: V3;      // metres drifted while it holds (default: sideways by about a ninth of the framing's height)
  turn?: 1 | -1;   // which way to turn when the turn is about 180 degrees
  via?: V3;        // the glide bends through this point
  cInf: number;    // lens blur (px at 1080 x 1920) of things at infinity
  focus?: V3;      // focus point (default: the look point)
};
/** a framing: subject point c sits at yFrac of the frame height (0 top, 1 bottom), the frame is H metres tall at c's
 *  depth; the lens looks a degrees to the right of straight down -z and p degrees up (negative = down) */
export const frame = (c: V3, H: number, yFrac: number, fov: number, a = 0, p = -8, xShift = 0): Cam => {
  const d = H / (2 * Math.tan((fov * Math.PI) / 360)), ya = (a * Math.PI) / 180, pa = (p * Math.PI) / 180;
  const dir = [Math.sin(ya) * Math.cos(pa), Math.sin(pa), -Math.cos(ya) * Math.cos(pa)];
  const up = [-Math.sin(ya) * Math.sin(pa), Math.cos(pa), Math.cos(ya) * Math.sin(pa)];
  const right = [Math.cos(ya), 0, Math.sin(ya)];
  const off = (0.5 - yFrac) * H;
  const look = [0, 1, 2].map((k) => c[k] - up[k] * off + right[k] * xShift) as V3;
  const pos = [0, 1, 2].map((k) => look[k] - dir[k] * d) as V3;
  return { pos, look, fov };
};
export type CamAt = (t: number) => Cam & { focus: V3; cInf: number };
const yawPitch = (c: Cam) => {
  const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2];
  const h = Math.hypot(dx, dz);
  return { yaw: Math.atan2(dx, dz), pitch: Math.atan2(dy, h), dist: Math.hypot(h, dy) };
};
const fromYP = (pos: V3, yaw: number, pitch: number, dist: number): V3 =>
  [pos[0] + Math.sin(yaw) * Math.cos(pitch) * dist, pos[1] + Math.sin(pitch) * dist, pos[2] + Math.cos(yaw) * Math.cos(pitch) * dist];

/** the camera for a list of shots: it glides into each one, then creeps (push, drift, a little roll) while it holds;
 *  `end` is the reel's last second. Also the start time and length of every glide (the whooshes follow them). */
export const rig = (S: Shot[], end: number): { camAt: CamAt; GLIDES: { t: number; dur: number; big: boolean }[] } => {
  // every framing leans a touch (about 1 degree, alternating) and rolls back a little as it holds
  S.forEach((s, i) => { if (s.c.roll === undefined) s.c.roll = (i % 2 ? 1 : -1) * 0.018; });
  const departOf = (i: number) => (i + 1 < S.length ? S[i + 1].at - S[i + 1].move : end + 1);
  /** where shot i's slow creep has got to at time t */
  const held = (i: number, t: number): Cam => {
    const s = S[i], u = clamp((t - s.at) / Math.max(0.1, departOf(i) - s.at));
    const p = s.push ?? 0.03, yaw = yawPitch(s.c).yaw, side = i % 2 ? -1 : 1;
    // a slow sideways truck while it holds (parallax between near and far), unless the shot sets its own drift; it
    // scales with the framing (a fixed slide pushed close-ups off their subject and was too small on wide shots)
    const H = 2 * Math.hypot(s.c.look[0] - s.c.pos[0], s.c.look[1] - s.c.pos[1], s.c.look[2] - s.c.pos[2]) * Math.tan((s.c.fov * Math.PI) / 360);
    const k = 0.11 * H * side;
    const d = s.drift ?? [-Math.cos(yaw) * k, 0, Math.sin(yaw) * k];
    const pos: V3 = [0, 1, 2].map((k) => s.c.pos[k] + (s.c.look[k] - s.c.pos[k]) * p * u + d[k] * u) as V3;
    const look: V3 = [0, 1, 2].map((k) => s.c.look[k] + d[k] * u * 0.5) as V3;
    return { pos, look, fov: s.c.fov, roll: (s.c.roll ?? 0) * (1 - 0.7 * u) };
  };
  const shotAt = (t: number) => { let i = 0; while (i + 1 < S.length && t >= S[i + 1].at - S[i + 1].move) i++; return i; };
  const camAt: CamAt = (t) => {
    const i = shotAt(t), s = S[i];
    if (t >= s.at || i === 0) { const c = held(i, t); return { ...c, focus: s.focus ?? c.look, cInf: s.cInf }; }
    const a = held(i - 1, s.at - s.move), b = s.c, u = smoother((t - (s.at - s.move)) / s.move);
    const A = yawPitch(a), B = yawPitch(b);
    let dy = B.yaw - A.yaw;
    while (dy > Math.PI) dy -= 2 * Math.PI;
    while (dy < -Math.PI) dy += 2 * Math.PI;
    // turn 1 = turn to the right (yaw decreasing), -1 = to the left, when the turn is about half a circle
    if (s.turn && Math.abs(dy) > Math.PI - 0.6) dy = -s.turn * Math.abs(dy);
    const lp = (k: number) => {
      if (!s.via) return lerp(a.pos[k], b.pos[k], u);
      const q = 1 - u; return q * q * a.pos[k] + 2 * q * u * s.via[k] + u * u * b.pos[k];
    };
    const pos: V3 = [lp(0), lp(1), lp(2)];
    const look = fromYP(pos, A.yaw + dy * u, lerp(A.pitch, B.pitch, u), lerp(A.dist, B.dist, u));
    const prev = S[i - 1];
    const fa = prev.focus ?? a.look, fb = s.focus ?? b.look;
    return { pos, look, fov: lerp(a.fov, b.fov, u), roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
      focus: [lerp(fa[0], fb[0], u), lerp(fa[1], fb[1], u), lerp(fa[2], fb[2], u)], cInf: lerp(prev.cInf, s.cInf, u) };
  };
  return { camAt, GLIDES: S.slice(1).map((s) => ({ t: s.at - s.move, dur: s.move, big: !!s.turn })) };
};
