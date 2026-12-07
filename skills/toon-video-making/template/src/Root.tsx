import React from "react";
import { Composition } from "remotion";
import { REEL } from "./reel/config";
import { Reel } from "./reel/Reel";

// one reel, four Facebook shapes: 9:16 is the design, the others are windows onto it (engine/view.ts)
const SHAPES = [["Reel", 1080, 1920], ["Reel-45", 1080, 1350], ["Reel-11", 1080, 1080], ["Reel-169", 1920, 1080]] as const;
export const Root: React.FC = () => (
  <>
    {SHAPES.map(([id, w, h]) => (
      <Composition key={id} id={id} component={Reel} durationInFrames={Math.ceil(REEL.D.duration * 30)} fps={30} width={w} height={h} />
    ))}
  </>
);
