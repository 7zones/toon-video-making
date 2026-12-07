// This reel's world: a wooden pier on a small lake (hills across the water, reeds, lotus leaves, a moored boat, a
// lantern post), and, for the two hard cuts, the bed of the same lake under the water. The cast: a father on a day out
// and his young daughter. The props that carry the story: the photos as cards tied to the phone by strings, a cloud
// over the lake that keeps a copy of each ("Ảnh iCloud"), two hand-held phones. Everything the story shows later
// starts hidden and is posed from t.
import * as THREE from "three";
import { World, Card, lam, flat } from "../engine/world";
import { NOINK } from "../engine/ink";
import { rep, wood } from "../engine/paint";
import { BigPhone, phoneAt, PhoneSpec } from "../engine/phone";
import { lerp, clamp } from "../engine/t";
import { V3 } from "../engine/camera";
import { photoTex, photoBack, glowTex, ringTex, bubbleTex, sparkTex, netTex, tickTex, tagTex, birdTex, waterTex, leafTex, deepTex, bedTex, shaftTex, PHOTOS } from "./paint";

// ---------------- where things are (metres; x right along the pier, y up from its deck, z toward the camera) ----------------
/** the lake's surface (the deck is y 0) */
export const WATER = -0.5;
export const PIER = { x0: -9.2, x1: 2.45, z0: -1.7, z1: 0 };
/** he stands near the pier's end, the open water to his right */
export const DAD: V3 = [1.7, 0, -0.5];
/** the girl stands on a long crate beside him (so she fits in the picture with him): at its far end at dusk, right
 *  next to him in the morning */
export const CRATE = 0.44, CRATE_X: [number, number] = [0.4, 1.5];
export const KID_D: V3 = [0.74, CRATE, -0.64];
export const KID_M: V3 = [1.16, CRATE, -0.64];
export const KID_S = 0.85;
/** where the phone goes into the water, off the pier's end: at dusk (a), and again in the morning (d) */
export const SPLASH: V3 = [2.95, WATER, -0.3];
/** the cloud over the lake that keeps the copies, and where each copy sits on it */
export const CLOUD: V3 = [1.25, 2.75, -1.9];
export const DOCK: V3[] = [[-0.34, -0.03, 0.34], [0.0, 0.1, 0.4], [0.34, -0.04, 0.34]];
/** the lake bed under the water (the second place), far from the pier */
export const UW: V3 = [300, -40, 0];
/** the photo cards' size */
export const PW = 0.27, PHH = 0.316;
/** the second phone: fixed in his hand, since the real screens grow out of it */
export const P2: PhoneSpec = { x: 2.06, y: 1.08, z: -0.2, yaw: 0.08, lean: 0.06, w: 0.2, h: 0.41, d: 0.024, base: 0, body: "#efe6d6" };
export const PH2 = phoneAt(P2);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

/** a sprite that glows (unlit, additive, never inked) */
const glow = (color: THREE.ColorRepresentation, w: number, h = w, map = glowTex()) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  m.layers.set(NOINK); m.renderOrder = 3; return m;
};
/** a see-through picture (ripples, bubbles): unlit, never inked */
const sheet = (map: THREE.Texture, w: number, h = w, color: THREE.ColorRepresentation = "#ffffff") => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  m.layers.set(NOINK); m.renderOrder = 2; m.visible = false; return m;
};

export class Lake extends World {
  // cast
  dad!: Card; kid!: Card; fish: Card[] = []; shoal!: Card;
  // phones: his own (it falls in), and the other one he signs in on
  ph1!: BigPhone; ph2!: BigPhone;
  // the photos: 0..3 are tied to the phone, 4..6 are the copies kept in the cloud
  photos: THREE.Mesh[] = []; strings: THREE.Mesh[] = [];
  cloud = new THREE.Group(); cloudGlow!: THREE.Mesh; tag!: THREE.Mesh; net!: THREE.Mesh; tick!: THREE.Mesh; sparks: THREE.Mesh[] = []; flash!: THREE.Mesh;
  // water life
  private waterMap!: THREE.Texture; private glints: THREE.Mesh[] = []; private leaves: THREE.Object3D[] = []; private reeds: THREE.Group[] = [];
  private boat = new THREE.Group(); private birds: THREE.Mesh[] = []; private sunDusk!: THREE.Mesh; private sunDay!: THREE.Mesh;
  private lanternMat = flat(new THREE.Color(1, 1, 1)); private lanternGlow!: THREE.Mesh; private lanternPool!: THREE.Mesh;
  // splashes: a few rings and drops each
  private rings: THREE.Mesh[][] = []; private drops: THREE.Mesh[][] = [];
  // under the water
  bubbles: THREE.Mesh[] = []; private weeds: THREE.Group[] = []; private shafts: THREE.Mesh[] = []; puff: THREE.Mesh[] = [];

  build() {
    this.lake(); this.shores(); this.pier(); this.dressing(); this.underwater(); this.props();
    this.dad = this.cast(); this.kid = this.cast();
    for (let i = 0; i < 2; i++) this.fish.push(this.cast(300, 200, 150, 100, false));
    this.shoal = this.cast(700, 320, 350, 160, false);
  }

  // ---------------------------------------------------------------- the lake
  private lake() {
    this.waterMap = rep(waterTex(), 110, 110);
    this.plane(700, 700, lam("lake", "#62b3c6", this.waterMap), 0, WATER, -120, { rx: -Math.PI / 2 });
    // the low sun over the far hills (dusk) and the morning sun, each with its path of glints on the water
    this.sunDusk = glow("#ffb86a", 60); this.sunDusk.position.set(-58, 9, -210); this.root.add(this.sunDusk);
    this.sunDay = glow("#fff6dc", 44); this.sunDay.position.set(64, 40, -210); this.root.add(this.sunDay);
    for (let i = 0; i < 22; i++) {
      const m = glow("#ffffff", 1, 1); m.userData = { i, z: -5 - i * 4.2 - 2 * Math.sin(i * 3.3), j: Math.sin(i * 7.7) };
      this.glints.push(m); this.root.add(m);
    }
  }

  // ---------------------------------------------------------------- the far shore and the bank the pier starts from
  private shores() {
    this.boxAt(-320, -0.7, -170, 320, 0.5, -84, lam("farBank", "#86b46c"));
    const hill = [lam("hillA", "#6fa66e"), lam("hillB", "#5f9a72"), lam("hillC", "#88b874")];
    for (let i = 0; i < 9; i++) {
      const m = this.add(new THREE.SphereGeometry(1, 24, 14), hill[i % 3], -150 + i * 37 + 9 * Math.sin(i * 2.3), -1.5, -118 - (i % 3) * 16, { cast: false });
      m.scale.set(30 + 8 * (i % 2), 9 + 4 * ((i * 5) % 3), 16);
    }
    const mount = lam("mount", "#8a8fbe");
    for (let i = 0; i < 4; i++) { const m = this.add(new THREE.ConeGeometry(1, 1, 5), mount, -120 + i * 85, 12, -178, { cast: false }); m.scale.set(52, 26 + 8 * (i % 2), 20); }
    for (let i = 0; i < 15; i++) this.tree(-74 + i * 10.5 + 3 * Math.sin(i * 4.1), -82 - (i % 3) * 3, 2.5 + 0.5 * (i % 3));
    // the bank at the pier's foot (far to the left): grass, two trees, bushes
    const grass = lam("bank", "#86b86a");
    this.boxAt(-60, -1.6, -16, PIER.x0 + 0.3, 0.02, 8, grass);
    const m = this.add(new THREE.SphereGeometry(1, 20, 12), grass, -13.5, -0.4, -4, { cast: false }); m.scale.set(6, 1.3, 7);
    this.tree(-11.4, -3.2, 1.25); this.tree(-14.2, 1.2, 1.1); this.tree(-19, -6, 1.5);
    const bush = [lam("bushA", "#5fa35a"), lam("bushB", "#73b565")];
    for (const [x, z, s] of [[-9.9, -2.6, 0.5], [-10.3, 0.9, 0.42], [-12.2, 2.4, 0.6], [-10.9, -5.2, 0.55]]) this.add(new THREE.IcosahedronGeometry(s, 1), bush[Math.round(s * 10) % 2], x, s * 0.6, z);
  }

  // ---------------------------------------------------------------- the pier
  private pier() {
    const { x0, x1, z0, z1 } = PIER;
    const planks = ["#b98a5d", "#c2946a", "#ae7f54"].map((c, i) => lam("plank" + i, "#ffffff", wood("plankW" + i, c, 2)));
    const n = Math.round((x1 - x0) / 0.3), pw = (x1 - x0) / n;
    for (let i = 0; i < n; i++) this.boxAt(x0 + i * pw + 0.012, -0.07, z0 - 0.04 * ((i * 7) % 3), x0 + (i + 1) * pw - 0.012, 0, z1 + 0.03 * ((i * 5) % 3), planks[(i * 7) % 3]);
    const beam = lam("beam", "#7d5636");
    for (const z of [z0 + 0.14, z1 - 0.14]) this.boxAt(x0, -0.22, z - 0.06, x1 - 0.05, -0.07, z + 0.06, beam);
    const post = lam("post", "#6f4b30"), cap = lam("postCap", "#8d6540");
    // the posts under the deck; along the back, up to the lantern, taller ones carry a rope rail (the end is open)
    for (const x of [-7.9, -5.3, -2.75, -0.2, 2.33]) for (const z of [z1 - 0.09, z0 + 0.09]) this.add(new THREE.CylinderGeometry(0.085, 0.095, 1.5, 10), post, x, -0.82, z);
    const xs = [-7.9, -5.3, -2.75, 0.1];
    for (const x of xs) {
      this.add(new THREE.CylinderGeometry(0.075, 0.085, 1.05, 10), post, x, 0.48, z0 + 0.06);
      this.add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), cap, x, 0.99, z0 + 0.06);
    }
    const rope = lam("rope", "#d9c9a2");
    for (let k = 0; k + 1 < xs.length; k++) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(V(lerp(xs[k], xs[k + 1], u), 0.86 - 0.2 * 4 * u * (1 - u), z0 + 0.06)); }
      this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 6), rope, 0, 0, 0, { cast: false });
    }
    // the lantern post where the rail ends: lit at dusk, off in the morning
    const lx = 0.1, lz = z0 + 0.06, dark = lam("iron", "#3b3f47");
    this.add(new THREE.CylinderGeometry(0.05, 0.06, 1.35, 8), post, lx, 1.66, lz);
    this.boxAt(lx - 0.04, 2.26, lz - 0.025, lx + 0.46, 2.31, lz + 0.025, dark);
    this.add(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 5), dark, lx + 0.4, 2.18, lz, { cast: false });
    this.add(new THREE.ConeGeometry(0.13, 0.09, 4), dark, lx + 0.4, 2.1, lz, { ry: Math.PI / 4 });
    this.add(new THREE.BoxGeometry(0.15, 0.2, 0.15), this.lanternMat, lx + 0.4, 1.96, lz, { cast: false });
    this.boxAt(lx + 0.31, 1.83, lz - 0.09, lx + 0.49, 1.86, lz + 0.09, dark);
    this.lanternGlow = glow("#ffc46e", 1.5); this.lanternGlow.position.set(lx + 0.4, 1.96, lz + 0.1); this.root.add(this.lanternGlow);
    this.lanternPool = glow("#ffc070", 3.4); this.lanternPool.rotation.x = -Math.PI / 2; this.lanternPool.position.set(lx + 0.5, 0.012, -0.9); this.root.add(this.lanternPool);
    // the crate she stands on
    const crate = lam("crate", "#ffffff", wood("crateW", "#c9a36b", 2)), slat = lam("crateSlat", "#a17a4c");
    const [cx0, cx1] = CRATE_X, kz = KID_D[2];
    this.boxAt(cx0 + 0.03, 0, kz - 0.26, cx1 - 0.03, CRATE - 0.035, kz + 0.26, crate);
    this.boxAt(cx0, CRATE - 0.035, kz - 0.29, cx1, CRATE, kz + 0.29, slat);
    for (const x of [cx0 + 0.07, (cx0 + cx1) / 2, cx1 - 0.07]) this.boxAt(x - 0.035, 0, kz + 0.26, x + 0.035, CRATE - 0.035, kz + 0.285, slat);
    this.boxAt(cx0 + 0.03, 0.16, kz + 0.26, cx1 - 0.03, 0.23, kz + 0.28, slat);
    // a bucket and a fishing rod left by the rail
    this.add(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 14), lam("bucket", "#4f86c6"), -1.15, 0.12, z0 + 0.42);
    this.add(new THREE.TorusGeometry(0.13, 0.012, 6, 16, Math.PI), lam("iron", "#3b3f47"), -1.15, 0.24, z0 + 0.42, { cast: false });
    this.add(new THREE.CylinderGeometry(0.011, 0.016, 2.1, 6), lam("rod", "#3d3a44"), -1.75, 0.98, z0 + 0.16, { rz: -0.26, rx: -0.06 });
  }

  // ---------------------------------------------------------------- lived-in dressing: lotus, reeds, the boat, birds
  private dressing() {
    const leaf = lam("lotusLeaf", "#ffffff", leafTex()); (leaf as THREE.MeshLambertMaterial).alphaTest = 0.5;
    const petal = lam("petal", "#f7a9c6"), heart = lam("lotusHeart", "#ffd65a");
    const spots: [number, number, number, boolean][] = [[-2.25, 0.95, 0.34, true], [-1.75, 1.75, 0.25, false], [1.55, 1.0, 0.3, false], [2.45, 1.55, 0.36, true], [1.15, 1.85, 0.22, false],
      [4.4, 0.6, 0.3, false], [-3.2, 0.3, 0.28, false], [0.9, -2.7, 0.32, true], [-1.3, -3.2, 0.3, false], [2.5, -3.5, 0.34, false], [-4.4, 1.4, 0.36, true], [4.6, -1.2, 0.3, false], [-0.4, -4.6, 0.36, false], [5.4, 1.6, 0.34, true]];
    spots.forEach(([x, z, r, bloom], i) => {
      const g = new THREE.Group(); g.position.set(x, WATER + 0.012, z); g.rotation.y = i * 1.9; g.userData.ph = i * 1.3; this.root.add(g); this.leaves.push(g);
      this.plane(2 * r, 2 * r, leaf, 0, 0, 0, { rx: -Math.PI / 2, parent: g });
      if (bloom) {
        for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; const m = this.add(new THREE.SphereGeometry(1, 8, 6), petal, Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05, { parent: g, cast: false }); m.scale.set(0.045, 0.11, 0.045); m.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
        this.add(new THREE.SphereGeometry(0.035, 8, 6), heart, 0, 0.1, 0, { parent: g, cast: false });
      }
    });
    // reeds and cattails: clumps at the frame's edges and out on the water
    const stem = [lam("reedA", "#6a9a4c"), lam("reedB", "#84ad58")], head = lam("cattail", "#7a4b2e");
    for (const [x, z, s] of [[-2.45, 1.25, 1.0], [-3.1, 0.75, 0.85], [4.5, 1.1, 1.0], [5.1, 0.3, 0.8], [-2.6, -2.5, 1.1], [4.3, -3.2, 1.0], [-5.6, 0.6, 1.1], [6.6, -0.9, 1.0], [0.3, -5.2, 0.9]]) {
      const g = new THREE.Group(); g.position.set(x, WATER, z); g.scale.setScalar(s); g.userData.ph = x * 1.7 + z; this.root.add(g); this.reeds.push(g);
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4, d = 0.07 + 0.05 * (k % 3), h = 1.0 + 0.16 * ((k * 5) % 4), lean = 0.1 * Math.sin(k * 1.7);
        this.add(new THREE.CylinderGeometry(0.009, 0.014, h, 5), stem[k % 2], Math.cos(a) * d + lean * h * 0.5, h / 2, Math.sin(a) * d, { rz: -lean, parent: g, cast: false });
        if (k % 2 === 0) this.add(new THREE.CapsuleGeometry(0.028, 0.14, 3, 8), head, Math.cos(a) * d + lean * h * 0.9, h * 0.9, Math.sin(a) * d, { rz: -lean, parent: g, cast: false });
        else { const m = this.add(new THREE.BoxGeometry(0.035, h * 0.8, 0.004), stem[(k + 1) % 2], Math.cos(a) * d - 0.08, h * 0.4, Math.sin(a) * d, { rz: 0.22 + 0.05 * k, parent: g, cast: false }); m.rotation.y = a; }
      }
    }
    // a small wooden boat moored off the pier's end
    const B = this.boat; B.position.set(5.9, WATER - 0.02, -4.8); B.rotation.y = 0.35; this.root.add(B);
    const hull = lam("hull", "#3f78b8"), trim = lam("hullTrim", "#f3ead6"), inner = lam("hullIn", "#8a6240"), seat = lam("boatSeat", "#c9a46a");
    this.add(new THREE.BoxGeometry(1.7, 0.3, 0.66), hull, 0, 0.1, 0, { parent: B });
    for (const s of [-1, 1]) this.add(new THREE.BoxGeometry(0.467, 0.3, 0.467), hull, s * 0.85, 0.1, 0, { ry: Math.PI / 4, parent: B });
    this.add(new THREE.BoxGeometry(1.74, 0.05, 0.7), trim, 0, 0.26, 0, { parent: B });
    this.add(new THREE.BoxGeometry(1.56, 0.03, 0.54), inner, 0, 0.28, 0, { parent: B, cast: false });
    for (const sx of [-0.4, 0.35]) this.add(new THREE.BoxGeometry(0.14, 0.04, 0.62), seat, sx, 0.31, 0, { parent: B });
    this.add(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 6), seat, 0.1, 0.36, 0.2, { rz: Math.PI / 2 - 0.12, parent: B });
    // birds far over the water
    for (let i = 0; i < 4; i++) { const m = this.label(birdTex(), 2.4, 1.2); m.userData.i = i; this.birds.push(m); }
  }

  // ---------------------------------------------------------------- under the water (the second place)
  private underwater() {
    const [ux, uy, uz] = UW, nf = { fog: false } as const;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(36, 32, 20), new THREE.MeshBasicMaterial({ map: deepTex(), side: THREE.BackSide, fog: false, toneMapped: false }));
    dome.position.set(ux, uy + 8, uz); dome.layers.set(NOINK); this.root.add(dome);
    const bed = new THREE.Mesh(new THREE.CircleGeometry(34, 48), flat("#ffffff", bedTex(), { fog: false, toneMapped: false }));
    bed.rotation.x = -Math.PI / 2; bed.position.set(ux, uy, uz); bed.layers.set(NOINK); this.root.add(bed);
    // stones and water weeds on the bed
    const stone = [flat("#4f97a0", undefined, nf), flat("#3f8794", undefined, nf), flat("#63a9a8", undefined, nf)];
    for (const [x, z, s] of [[-1.5, -0.9, 0.42], [1.7, -1.3, 0.55], [-2.6, 0.5, 0.3], [2.5, 0.7, 0.26], [0.85, -2.4, 0.7], [-0.9, -3.1, 0.5], [-3.6, -2.2, 0.8], [3.9, -2.9, 0.9], [0.25, 0.75, 0.1], [-0.6, 0.5, 0.07]]) {
      const m = this.add(new THREE.IcosahedronGeometry(s, 1), stone[Math.round(s * 100) % 3], ux + x, uy + s * 0.25, uz + z, { cast: false, recv: false }); m.scale.y = 0.62; m.rotation.y = s * 9;
    }
    const weed = ["#3f9f72", "#2f8f78", "#58b582"].map((c) => flat(c, undefined, { fog: false, side: THREE.DoubleSide }));
    for (const [x, z, h] of [[-1.95, -0.6, 1.5], [-1.2, -1.5, 1.1], [2.1, -0.9, 1.7], [1.35, -1.9, 1.2], [-3.0, -1.4, 1.9], [3.2, -1.8, 1.6], [-0.2, -2.9, 1.3], [2.9, 0.4, 0.9], [-2.9, 0.9, 1.0], [0.7, -3.6, 2.0], [-4.3, -0.4, 1.4], [4.5, -0.6, 1.5]]) {
      const g = new THREE.Group(); g.position.set(ux + x, uy, uz + z); g.userData.ph = x * 2.1 + z; this.root.add(g); this.weeds.push(g);
      for (let k = 0; k < 4; k++) {
        const hh = h * (0.6 + 0.14 * k), geo = new THREE.PlaneGeometry(0.11, hh, 1, 4); geo.translate(0, hh / 2, 0);
        const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / hh; p.setX(i, p.getX(i) * (1 - 0.75 * u) + 0.1 * Math.sin(u * 3 + k) * u); }
        const m = this.add(geo, weed[(k + Math.round(h * 10)) % 3], (k - 1.5) * 0.09, 0, 0.02 * k, { parent: g, cast: false, recv: false }); m.rotation.z = (k - 1.5) * 0.14;
      }
    }
    // tall weeds near the lens, at the sides: they sweep past as the camera moves
    const near = ["#1f7f6e", "#2a8a70"].map((c) => flat(c, undefined, { fog: false, side: THREE.DoubleSide }));
    for (const [x, z, h] of [[-0.98, 1.2, 2.6], [1.02, 1.3, 2.9], [-1.32, 0.8, 3.2], [1.36, 0.7, 3.0]]) {
      const g = new THREE.Group(); g.position.set(ux + x, uy, uz + z); g.userData.ph = x * 3.1 + z; g.userData.k = 0.55; this.root.add(g); this.weeds.push(g);
      for (let k = 0; k < 3; k++) {
        const hh = h * (0.7 + 0.15 * k), geo = new THREE.PlaneGeometry(0.1, hh, 1, 6); geo.translate(0, hh / 2, 0);
        const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / hh; p.setX(i, p.getX(i) * (1 - 0.7 * u) + 0.12 * Math.sin(u * 4 + k * 2) * u); }
        const m = this.add(geo, near[k % 2], (k - 1) * 0.07, 0, 0.02 * k, { parent: g, cast: false, recv: false }); m.rotation.z = (k - 1) * 0.09;
      }
    }
    // shafts of light from the surface, bubbles going up, a puff of sand where the phone lands
    for (let i = 0; i < 6; i++) {
      const m = glow("#d8fff6", 2.2, 15, shaftTex()); m.position.set(ux - 6 + i * 2.5, uy + 7.2, uz - 5 - (i % 3) * 2); m.rotation.z = 0.22 + 0.05 * (i % 3); m.userData.ph = i * 1.9;
      (m.material as THREE.MeshBasicMaterial).opacity = 0.2; this.shafts.push(m); this.root.add(m);
    }
    for (let i = 0; i < 46; i++) { const m = sheet(bubbleTex(), 0.1); this.bubbles.push(m); this.root.add(m); }
    for (let i = 0; i < 7; i++) { const m = sheet(glowTex(), 0.6, 0.6, "#d9e6c8"); this.puff.push(m); this.root.add(m); }
  }

  // ---------------------------------------------------------------- the phones, the photos, the cloud, the little signs
  private props() {
    this.ph1 = new BigPhone(this, { x: 0, y: 0, z: 0, yaw: 0, lean: 0, w: 0.2, h: 0.41, d: 0.024, base: 0, body: "#2c3a5a" }, false);
    this.ph2 = new BigPhone(this, P2, false);
    this.ph1.g.visible = false; this.ph2.g.visible = false;
    const edge = lam("photoEdge", "#f4efe2"), back = flat("#ffffff", photoBack());
    for (let i = 0; i < 7; i++) {
      const k = i < 4 ? i : i - 4;
      const m = this.add(new THREE.BoxGeometry(PW, PHH, 0.008), [edge, edge, edge, edge, flat("#ffffff", photoTex(k % PHOTOS)), back], 0, 0, 0, { recv: false });
      m.visible = false; this.photos.push(m);
    }
    const str = flat("#6a5560");
    for (let i = 0; i < 4; i++) { const m = this.add(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), str, 0, 0, 0, { cast: false, recv: false }); m.layers.set(NOINK); m.visible = false; this.strings.push(m); }
    // the cloud: a few soft puffs, a glow behind it, its tag below
    const C = this.cloud; C.position.set(...CLOUD); C.visible = false; this.root.add(C);
    const puff = lam("cloudPuff", "#ffffff");
    for (const [x, y, z, r] of [[0, 0.06, 0, 0.36], [-0.36, -0.06, 0.02, 0.27], [0.37, -0.05, 0.02, 0.29], [-0.17, 0.25, -0.03, 0.24], [0.2, 0.22, -0.03, 0.21], [-0.58, -0.12, 0, 0.17], [0.6, -0.11, 0, 0.18], [0, -0.14, 0.04, 0.26]]) {
      const m = this.add(new THREE.SphereGeometry(r, 24, 16), puff, x, y, z, { parent: C, cast: false, recv: false }); m.scale.z = 0.72;
    }
    this.cloudGlow = glow("#fff3c8", 3.6); this.cloudGlow.visible = false; this.root.add(this.cloudGlow);
    this.tag = this.label(tagTex("Ảnh iCloud"), 0.66, 0.227);
    this.net = this.label(netTex(), 0.3, 0.3);
    this.tick = this.label(tickTex(), 0.3, 0.3);
    for (let i = 0; i < 8; i++) this.sparks.push(this.label(sparkTex(), 0.16, 0.16));
    this.flash = glow("#ffffff", 1.2); this.flash.visible = false; this.root.add(this.flash);
    // splashes
    const dropM = flat("#eaf8ff");
    for (let s = 0; s < 5; s++) {
      const rs: THREE.Mesh[] = [], ds: THREE.Mesh[] = [];
      for (let i = 0; i < 3; i++) { const m = sheet(ringTex(), 1); m.rotation.x = -Math.PI / 2; rs.push(m); this.root.add(m); }
      for (let i = 0; i < 7; i++) { const m = this.add(new THREE.SphereGeometry(0.035, 8, 6), dropM, 0, 0, 0, { cast: false, recv: false }); m.visible = false; ds.push(m); }
      this.rings.push(rs); this.drops.push(ds);
    }
  }

  // ================================================================ what the story sets each frame (pure functions of t)
  /** a photo card at p, turned to the camera, scale s (0 hides it), rolled rz, tipped back rx */
  showPhoto(i: number, cam: THREE.Camera, p: V3, s: number, rz = 0, rx = 0, tint = 1) {
    const m = this.photos[i];
    if (s <= 0.001) { m.visible = false; return; }
    m.visible = true; m.position.set(...p); m.quaternion.copy(cam.quaternion); m.rotateZ(rz); if (rx) m.rotateX(rx); m.scale.setScalar(s);
    ((m.material as THREE.Material[])[4] as THREE.MeshBasicMaterial).color.setScalar(tint);
  }
  /** string i stretched from a to b (hidden when on is false) */
  tie(i: number, a: V3, b: V3, on = true) {
    const m = this.strings[i]; m.visible = on; if (!on) return;
    const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length();
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, Math.max(l, 0.001), 1);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
  }
  /** splash number `slot` at (x, z) on the lake, dt seconds after it began, size k */
  splash(slot: number, dt: number, x: number, z: number, k = 1) {
    const rs = this.rings[slot], ds = this.drops[slot];
    rs.forEach((m, i) => {
      const u = clamp((dt - i * 0.16) / 1.3);
      m.visible = dt > i * 0.16 && u < 1; if (!m.visible) return;
      m.position.set(x, WATER + 0.014 + 0.002 * i, z); m.scale.setScalar(k * (0.16 + 1.25 * Math.sqrt(u)));
      (m.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - u) * (1 - u);
    });
    ds.forEach((m, i) => {
      const a = i * 0.9 + slot, v = (1.9 + 0.5 * (i % 3)) * Math.sqrt(k), life = (2 * v) / 9.8;
      m.visible = dt > 0 && dt < life; if (!m.visible) return;
      const r = (0.28 + 0.1 * (i % 2)) * k * (dt / life);
      m.position.set(x + Math.cos(a) * r, WATER + v * dt - 4.9 * dt * dt, z + Math.sin(a) * r * 0.6); m.scale.setScalar(k * (1 - 0.5 * (dt / life)));
    });
  }

  life(t: number) {
    const dusk = 1 - this.m;
    // the water drifts; glints twinkle along the sun's path (the low dusk sun on the left, the morning sun on the right)
    this.waterMap.offset.set(t * 0.046, t * 0.014);
    this.sunDusk.visible = dusk > 0.02; (this.sunDusk.material as THREE.MeshBasicMaterial).opacity = 0.95 * dusk;
    this.sunDay.visible = this.m > 0.02; (this.sunDay.material as THREE.MeshBasicMaterial).opacity = 0.7 * this.m;
    const sx = lerp(-58, 64, this.m);
    for (const g of this.glints) {
      const { i, z, j } = g.userData as { i: number; z: number; j: number };
      const tw = 0.5 + 0.5 * Math.sin(t * (3.1 + 0.37 * i) + i * 2.3), w = 0.5 + 0.045 * -z;
      g.position.set((sx * z) / -210 + j * (0.6 + 0.02 * -z) + 0.25 * Math.sin(t * 0.7 + i), WATER + 0.02, z);
      g.scale.set(w * (0.6 + 0.9 * tw), 0.05 + 0.0035 * -z, 1);
      (g.material as THREE.MeshBasicMaterial).color.setRGB(lerp(1, 1, dusk), lerp(1, 0.78, dusk), lerp(0.95, 0.5, dusk));
      (g.material as THREE.MeshBasicMaterial).opacity = (0.25 + 0.75 * tw) * lerp(0.55, 0.9, dusk);
    }
    // the lantern: lit at dusk, off by morning (a little flicker)
    const fl = 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 3.7);
    this.lanternMat.color.setRGB(lerp(0.95, 3.0 * fl, dusk), lerp(0.93, 2.0 * fl, dusk), lerp(0.86, 0.9, dusk));
    this.lanternGlow.visible = this.lanternPool.visible = dusk > 0.05;
    (this.lanternGlow.material as THREE.MeshBasicMaterial).opacity = 0.85 * dusk * fl; (this.lanternPool.material as THREE.MeshBasicMaterial).opacity = 0.3 * dusk * fl;
    // leaves bob on the water, reeds sway, the boat rocks, birds cross the sky
    for (const g of this.leaves) { const ph = g.userData.ph as number; g.position.y = WATER + 0.012 + 0.006 * Math.sin(t * 1.5 + ph); g.rotation.z = 0.03 * Math.sin(t * 1.2 + ph); g.rotation.x = 0.03 * Math.sin(t * 0.9 + ph * 2); }
    for (const g of this.reeds) { const ph = g.userData.ph as number; g.rotation.z = 0.06 * Math.sin(t * 1.3 + ph) + 0.025 * Math.sin(t * 3.1 + ph * 2); g.rotation.x = 0.03 * Math.sin(t * 0.9 + ph); }
    this.boat.position.y = WATER - 0.02 + 0.02 * Math.sin(t * 1.4); this.boat.rotation.z = 0.035 * Math.sin(t * 1.1); this.boat.rotation.x = 0.02 * Math.sin(t * 1.7);
    this.birds.forEach((b, k) => {
      const per = 30 + 4 * k, u = (((t * 1.0 + k * 9.3 + 12) % per) + per) % per / per, dir = k % 2 ? -1 : 1;
      b.visible = true; b.position.set(dir * lerp(-42, 42, u), 13 + 2.2 * k + 0.8 * Math.sin(t * 0.8 + k), -70 - 6 * k);
      b.scale.set(1, 0.55 + 0.45 * Math.sin(t * 7 + k * 2), 1);
    });
    // under the water: weeds sway, light shafts lean, bubbles keep rising
    for (const g of this.weeds) { const ph = g.userData.ph as number, k = (g.userData.k as number) ?? 1; g.rotation.z = k * (0.16 * Math.sin(t * 1.15 + ph) + 0.05 * Math.sin(t * 2.7 + ph)); }
    for (const m of this.shafts) { const ph = m.userData.ph as number; m.rotation.z = 0.22 + 0.06 * Math.sin(t * 0.5 + ph); (m.material as THREE.MeshBasicMaterial).opacity = 0.16 + 0.08 * Math.sin(t * 0.9 + ph * 2); }
  }
}
