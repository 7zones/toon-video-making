// STARTER SET, a placeholder to replace: plain ground, a few grey blocks, one person. Build this video's own place here
// (where its story happens: a market, a bus stop, a classroom, a bank hall, a farm...), its own cast (new looks from
// rick's outfits, hair, hats and props) and its own props, with the World's helpers. Never copy another reel's set.
// Everything starts hidden or neutral; the story (story.ts) shows and poses what it uses, as a pure function of t.
import * as THREE from "three";
import { World, Card, lam } from "../engine/world";
import { V3 } from "../engine/camera";

// ---------------- where things are (metres; x right, y up, z toward the camera's usual side) ----------------
export const SPOT: V3 = [0, 0, 0];

export class Place extends World {
  person!: Card;
  build() {
    this.plane(120, 120, lam("ground", "#d9d2c4"), 0, 0, 0, { rx: -Math.PI / 2 });
    for (const [x, z, w, h] of [[-3.2, -4, 2, 2.6], [0.4, -6, 3, 3.4], [3.6, -4.5, 2.2, 2.2]]) this.boxAt(x - w / 2, 0, z - 1, x + w / 2, h, z + 1, lam("block", "#bdb8ae"));
    this.person = this.cast();
  }
}
