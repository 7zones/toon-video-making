// Every frame shape is a window onto the 9:16 story. The 9:16 picture zone (x 0-1080, y 300-1110, above the captions) is
// fitted into the shape's own picture zone (profileFor), and the camera renders that window of the same 9:16 view
// (setViewOffset), so a 4:5, 1:1 or 16:9 frame sees exactly what 9:16 sees there, plus more of the room around it.
// Anything placed in 9:16 px (ink and blur widths, the phone screen's position) maps with one scale and shift.
import { profileFor } from "./profile";

export type View = {
  k: number;   // output px per 9:16 px
  ox: number;  // 9:16 px under the output's top-left corner
  oy: number;
  VW: number;  // the output's size in 9:16 px
  VH: number;
  tall: boolean; // 9:16 itself: everything as designed
};

export const viewFor = (W: number, H: number): View => {
  if (W / H < 0.7) return { k: W / 1080, ox: 0, oy: 0, VW: 1080, VH: 1920, tall: true };
  const [x0, y0, x1, y1] = profileFor(W, H).R;
  const k = Math.min((x1 - x0) / 1080, (y1 - y0) / 810);
  return { k, ox: 540 - (x0 + x1) / 2 / k, oy: 705 - (y0 + y1) / 2 / k, VW: W / k, VH: H / k, tall: false };
};

/** a 9:16 point -> output px */
export const toOut = (v: View, x: number, y: number) => ({ x: v.k * (x - v.ox), y: v.k * (y - v.oy) });
