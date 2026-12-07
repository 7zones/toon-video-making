// The reel's timing data (src/data/reel.json, written by tools/assemble.py): every line, every word's start and end,
// the caption chunks, the end card time. The single timing source for the picture, the captions and the sound.
export type Word = { w: string; s: number; e: number };
export type Line = { id: string; text: string; start: number; end: number; words: Word[]; file: string };
export type Caption = { text: string; s: number; e: number; words: Word[] };
export type ReelData = { id: string; fps: number; width: number; height: number; duration: number; lines: Line[]; captions: Caption[]; outro: number };

/** seconds helpers bound to a reel */
export const mk = (d: ReelData) => {
  const L = (id: string) => {
    const l = d.lines.find((x) => x.id === id);
    if (!l) throw new Error(`line ${id} missing in ${d.id}`);
    return l;
  };
  /** time (s) the word `needle` starts inside line `id` (nth occurrence; whole words only, so "20" never matches "2026") */
  const W = (id: string, needle: string, nth = 0) => {
    const l = L(id);
    const n = needle.toLowerCase();
    const hits = l.words.filter((w) => w.w.toLowerCase().replace(/[.,:;!?]/g, "") === n);
    if (!hits.length) throw new Error(`word "${needle}" not in ${d.id}/${id}: ${l.words.map((w) => w.w).join(" ")}`);
    return hits[Math.min(nth, hits.length - 1)].s;
  };
  return { L, W, s: (id: string) => L(id).start, e: (id: string) => L(id).end };
};
