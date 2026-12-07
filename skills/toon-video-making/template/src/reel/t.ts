// Every moment of this reel, keyed to a word of src/data/reel.json (no hard-coded seconds). Reactions land 2 frames
// before their word: k(line, word, fallback fraction of the line, nth occurrence). Pure numbers only: the sound cues
// read this file too. STARTER: it only knows the first and last lines; replace it with one key per picture beat
// (see the skill's examples/sample-reel/src/reel/t.ts), then check them all with `node tools/keys.mjs`.
import d from "../data/reel.json";
import { ReelData } from "../lib/timeline";
import { keyer } from "../engine/t";

export const D = d as unknown as ReelData;
const { s, e, k } = keyer(D);
const ids = D.lines.map((l) => l.id);
const first = ids[0], last = ids[ids.length - 1], mid = ids[Math.floor(ids.length / 2)];

export const T = {
  aStart: s(first),
  /** the hook's headline leaves once its words have been said */
  headOut: e(first) - 0.6,
  /** the turn from the danger to the fix (daylight comes) */
  turn: s(mid),
  lastStart: s(last), lastEnd: e(last),
  firstWordOfLast: k(last, D.lines[D.lines.length - 1].words[0].w, 0.05),
  outro: D.outro, close: D.outro + 0.55, end: D.duration,
};
