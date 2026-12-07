// This reel's story in the 3D look: the camera's framings, the cast's poses and the props, all as pure functions of t
// keyed to the words (t.ts), played in this reel's own place (set.ts). STARTER, a placeholder to replace beat by beat
// with the script's pictures: one person on plain ground, a push in, the turn to daylight, a rise under the end card.
// The skill's examples/sample-reel is a complete video to learn the API from (its pier and lake are that video's own world).
import * as THREE from "three";
import { T } from "./t";
import { frame, rig, Shot } from "../engine/camera";
import { Story, blink, q2 } from "../engine/world";
import { rick } from "../engine/rick";
import { Place, SPOT } from "./set";

// ---------------- the camera: one framing per beat, a glide between them, a slow creep while each holds ----------------
const S: Shot[] = [
  // frame 0 is the thumbnail
  { at: 0, move: 0, c: frame([0, 1.0, 0], 4.6, 0.45, 48, 0, -6), push: 0.1, cInf: 6 },
  { at: T.headOut + 0.3, move: 0.5, c: frame([0, 1.35, 0], 2.6, 0.42, 46, 8, -4), push: 0.08, cInf: 9 },
  { at: T.turn - 0.4, move: 0.5, c: frame([0, 1.0, 0], 4.0, 0.45, 48, -6, -6), push: 0.08, cInf: 7 },
  // closing: rising out over the place under the end card, to the last frame
  { at: T.outro + 0.75, move: 1.3, c: frame([0, 2.4, 0], 9.0, 0.5, 50, 0, -10), push: 0.02, cInf: 6 },
];
export const { camAt, GLIDES } = rig(S, T.end);

// ---------------- the cast ----------------
const PERSON = { outfit: "tee", top: "#9aa0a8", pants: "#5d6470", shoes: "#2a2a30", hairStyle: "curly", hair: "#2b2522", skin: "#f6e7d8" };
const pose = (w: Place, t: number, cam: THREE.PerspectiveCamera) => {
  const expr = t < T.turn ? "nervous" : "smile";
  const o = { pose: "stand", expr, look: 1, L: "hang", R: t < T.outro ? "hip" : { a: "wave", b: "up", t: 0.5 + 0.5 * Math.sin(t * 6) }, headTilt: 3 * Math.sin(t * 1.2), blink: blink(t, 0.3) };
  w.person.show(cam, SPOT, 1, (g) => rick(g, PERSON, o), JSON.stringify(o, q2));
};

export const STORY: Story<Place> = { Set: Place, camAt, day: T.turn, pose };
