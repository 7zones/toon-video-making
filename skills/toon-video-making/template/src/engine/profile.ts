// Each frame shape's layout: where the picture may sit, where the captions go, the top margin for text.
// 9:16 keeps text out of Facebook/Instagram's bottom 35% and top 14%; the other shapes use 6% margins all round.
export type Rect = [number, number, number, number];
export type Profile = {
  /** where the picture's subjects may sit (screen px) */
  R: Rect;
  cap: { y: number; size: number };
  /** the frame's top margin for text */
  top: number;
};
const CAP_H = 1.6; // a caption box is this many times its font size tall
export const profileFor = (W: number, H: number): Profile => {
  const ar = W / H;
  // 9:16: subjects y 300–1110, captions y 1140–1245
  if (ar < 0.7) return { R: [70, 300, W - 70, 1110], cap: { y: 1140, size: 66 }, top: 280 };
  // 4:5, 1:1, 16:9: captions on the bottom margin
  const mx = Math.round(W * 0.06), my = Math.round(H * 0.06);
  const size = ar < 0.9 ? 62 : 58;
  const capY = H - my - Math.round(size * CAP_H);
  return { R: [mx, my, W - mx, capY - 24], cap: { y: capY, size }, top: my };
};
