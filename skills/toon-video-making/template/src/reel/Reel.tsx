import React from "react";
import { useCurrentFrame } from "remotion";
import { Reel3D } from "../engine/Reel3D";
import { REEL } from "./config";
import { Screens } from "./screens";

export const Reel: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <Reel3D reel={REEL}>
      <Screens t={t} />
    </Reel3D>
  );
};
