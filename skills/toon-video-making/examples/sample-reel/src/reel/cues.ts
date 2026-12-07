// Sound cues from the same word-keyed times the picture uses (t.ts, story.ts): cartoon foley locked to actions, a soft
// whoosh on each camera glide, restraint under the voice, nothing cheerful during the danger. Names are files in
// assets/sfx (see assets/sfx/SOURCES.md for what each sounds like and where its peak is).
// Build: node tools/cues.mjs -> docs/cues.json; then the mix (tools/build.sh does both).
import { T } from "./t";
import { GLIDES, IN1, YANK_A, LAND, DEAD, POP_B, SNAP, FLY, FLY_D, SLIP, IN2, YANK_D, UP2, SIGNED, DOWN, DOWN_D, Z } from "./story";

export type Cue = { t: number; sfx: string; gain_db: number };
const r2 = (x: number) => Math.round(x * 100) / 100;

export const cues = (): Cue[] => {
  const out: Cue[] = [];
  const c = (t: number, sfx: string, gain_db: number) => out.push({ t: r2(t), sfx, gain_db });
  // the camera's glides (cuts are silent)
  GLIDES.forEach((g) => { if (g.t > 0.5 && g.dur >= 0.5) c(g.t + 0.05, g.big ? "whoosh_big" : "whoosh_soft", g.big ? -15 : -20); });
  // a: serious from the first frame; the phone goes into the water; each photo is pulled under
  c(0.08, "impact_2", -9);
  c(IN1 - 0.25, "swish_2", -15);
  c(IN1, "pop_2", -8);
  c(IN1 + 0.02, "impact", -17);
  YANK_A.forEach((y, i) => c(y, "pop_2", -13 - (i % 2)));
  // b: under the water: it lands on the bed, the screen flickers and dies, the photos go one by one
  c(LAND, "impact", -15);
  c(LAND + 0.35, "glitch_short", -18);
  c(DEAD, "lock_2", -13);
  POP_B.forEach((p, i) => c(p, "pop_2", -11 - (i % 2)));
  // c: the turn; the cloud; each snap; the copies fly up and are kept
  c(T.cStart - 0.05, "shimmer_2", -17);
  c(T.cAnh, "pop", -14);
  SNAP.forEach((s) => c(s, "shutter", -12));
  c(T.mang - 0.35, "tick", -12);
  FLY.forEach((f) => { c(f + 0.1, "swish", -17); c(f + FLY_D - 0.05, "ding", -12); });
  // d: it slips into the water again; the other phone; signed in; the photos come back down
  c(SLIP + 0.05, "swish_2", -15);
  c(IN2, "pop_2", -8);
  YANK_D.forEach((y) => c(y, "pop_2", -14));
  c(UP2 + 0.1, "swish", -16);
  c(SIGNED, "unlock", -15);
  DOWN.forEach((d) => c(d + DOWN_D - 0.05, "pop", -15));
  // e: the real screens: a tap on each step, the switch
  c(Z.zin, "whoosh_soft", -21);
  for (const tt of [T.cai, T.ten, T.eCloud, T.eAnh]) c(tt + 0.07, "tap", -13);
  c(T.dong + 0.07, "lock_2", -11);
  c(T.dong + 0.3, "success", -17);
  c(Z.zout, "whoosh_soft", -21);
  // the end card
  c(T.outro + 0.15, "pop", -13);
  return out;
};
