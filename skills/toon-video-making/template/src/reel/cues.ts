// Sound cues from the same word-keyed times the picture uses (t.ts, story.ts): cartoon foley locked to actions, a soft
// whoosh on each camera glide, restraint under the voice, nothing positive near a scam. Names are files in assets/sfx
// (see assets/sfx/SOURCES.md for what each sounds like and where its peak is).
// Build: node tools/cues.mjs -> docs/cues.json; then the mix (tools/build.sh does both).
import { T } from "./t";
import { GLIDES } from "./story";

export type Cue = { t: number; sfx: string; gain_db: number };
const r2 = (x: number) => Math.round(x * 100) / 100;

export const cues = (): Cue[] => {
  const out: Cue[] = [];
  const c = (t: number, sfx: string, gain_db: number) => out.push({ t: r2(t), sfx, gain_db });
  // the camera's glides (cuts are silent); a turn of about half a circle gets the fuller whoosh
  GLIDES.forEach((g) => { if (g.t > 0.5 && g.dur >= 0.5) c(g.t + 0.05, g.big ? "whoosh_big" : "whoosh_soft", g.big ? -15 : -19); });
  // serious from the first frame: a low hit under the hook
  c(0.08, "impact_2", -9);
  // the turn to the fix
  c(T.turn, "shimmer", -16);
  // the end card
  c(T.outro + 0.15, "pop", -13);
  return out;
};
