// What this reel gives the engine: its timing data, story, frame-0 headline, end card and mix (from reel.json).
import R from "../../reel.json";
import { Reel3DConfig } from "../engine/Reel3D";
import { D, T } from "./t";
import { STORY } from "./story";

export const REEL: Reel3DConfig = {
  D, story: STORY,
  head: R.head as [string, string], headOut: T.headOut,
  // the captions rest while the same words stand large on screen (the hook's headline, to "mất hết")
  quiet: (t) => t < T.headOut - 0.1,
  logo: R.brand.logo, site: R.brand.site, close: R.close as [string, string],
  outro: T.outro, closeAt: T.close, mix: "audio/mix.wav",
};
