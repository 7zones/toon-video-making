// A phone in the world (a kit prop) with a live screen the story paints each frame: a big one leaning back on a little
// stand, or (stand = false, about 0.075 x 0.155 m, base 0) one a character holds up (hold() each frame). Its geometry is pure numbers (phoneAt), so the camera framings and the real iPhone screens
// (screens.tsx) can find its screen without the world.
import * as THREE from "three";
import { V3 } from "./camera";
import { SW, SH, glass, Page } from "./screen";
import { World, lam, slab } from "./world";

/** where the phone stands: floor point (x, y, z), turned yaw radians, leaning back lean radians; size in metres */
export type PhoneSpec = { x: number; y?: number; z: number; yaw: number; lean: number; w: number; h: number; d: number; base: number; body?: string };

/** the phone's geometry: screenPt(u, v, off) is a point on its screen ((u, v) from 0 to 1 from the top-left, lifted off
 *  the glass by off metres); a, p = the lens angles of frame() that look square on to the screen; n = its normal */
export const phoneAt = (P: PhoneSpec) => {
  const screenPt = (u: number, v: number, off = 0.01): V3 => {
    const sw = P.w - 0.06, sh = P.h - 0.06;
    const lx = (u - 0.5) * sw, ly = P.h / 2 + P.base + (0.5 - v) * sh;
    const lz = P.d / 2 + 0.004 + off;
    // lean back about the floor point (three.js: rotation.x = -lean, then rotation.y = yaw, order YXZ)
    const cl = Math.cos(P.lean), sl = Math.sin(P.lean);
    const y1 = ly * cl + lz * sl, z1 = -ly * sl + lz * cl;
    const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw);
    return [P.x + lx * cy + z1 * sy, (P.y ?? 0) + y1, P.z - lx * sy + z1 * cy];
  };
  const n: V3 = [Math.sin(P.yaw) * Math.cos(P.lean), Math.sin(P.lean), Math.cos(P.yaw) * Math.cos(P.lean)];
  return { spec: P, screenPt, a: (-P.yaw * 180) / Math.PI, p: (-P.lean * 180) / Math.PI, n };
};

export class BigPhone {
  g = new THREE.Group();
  private cv = document.createElement("canvas"); private ctx: CanvasRenderingContext2D; private tex: THREE.CanvasTexture;
  constructor(w: World, readonly P: PhoneSpec, stand = true) {
    this.g.position.set(P.x, P.y ?? 0, P.z); this.g.rotation.order = "YXZ"; this.g.rotation.set(-P.lean, P.yaw, 0);
    w.root.add(this.g);
    w.add(slab(P.w, P.h, P.d, 0.12 * (P.w / 0.72), 0.018), lam("phoneBody" + (P.body ?? ""), P.body ?? "#3d4556"), 0, P.base + P.h / 2, 0, { parent: this.g });
    // side buttons
    for (const [y, hh] of [[P.base + P.h * 0.78, P.h * 0.08], [P.base + P.h * 0.66, P.h * 0.08]]) w.boxAt(-P.w / 2 - 0.012, y, -0.015, -P.w / 2 + 0.004, y + hh, 0.015, lam("phoneBtn", "#2c3240"), { parent: this.g });
    if (stand) w.boxAt(-P.w * 0.28, 0, -0.28 * (P.h / 1.48), P.w * 0.28, 0.06, 0.06, lam("stand", "#2c3240"), { parent: this.g });
    this.cv.width = SW; this.cv.height = SH;
    this.ctx = this.cv.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    w.add(new THREE.PlaneGeometry(P.w - 0.06, P.h - 0.06), new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5 }), 0, P.base + P.h / 2, P.d / 2 + 0.004, { parent: this.g, cast: false });
  }
  /** holds the phone up in a hand at `hand` (world point), its screen turned to the camera, lifted toward the camera by
   *  `fwd` metres so it sits in front of the character's card, tilted `tilt` radians */
  hold(cam: THREE.Camera, hand: V3, tilt = 0, fwd = 0.1) {
    const dx = cam.position.x - hand[0], dz = cam.position.z - hand[2], l = Math.hypot(dx, dz) || 1;
    this.g.visible = true;
    this.g.position.set(hand[0] + (dx / l) * fwd, hand[1] - this.P.h / 2, hand[2] + (dz / l) * fwd);
    this.g.rotation.set(-0.05, Math.atan2(dx, dz), tilt);
  }
  /** paints the screen for time t with a page (engine/screen.ts helpers, or your own in src/reel/pages.ts) */
  paint(t: number, page: Page) { glass(this.ctx, () => page(this.ctx, t)); this.tex.needsUpdate = true; }
}
