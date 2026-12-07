import { loadFont as beVN } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as inter } from "@remotion/google-fonts/Inter";
import { loadFont as baloo } from "@remotion/google-fonts/Baloo2";

// every font with its Vietnamese subset (fonts without Vietnamese glyphs, like Lilita One, silently fall back)
const sub = { subsets: ["latin", "vietnamese"] } as const;
export const F = {
  /** signs, labels and numbers in the 3D world */
  be: beVN("normal", { weights: ["400", "500", "600", "700", "800", "900"], ...sub }).fontFamily,
  /** iPhone screens */
  inter: inter("normal", { weights: ["400", "500", "600", "700"], ...sub }).fontFamily,
  /** captions, the hook headline, the end card, stamps */
  baloo: baloo("normal", { weights: ["600", "700", "800"], ...sub }).fontFamily,
};
