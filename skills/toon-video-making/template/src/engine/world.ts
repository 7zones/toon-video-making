// The 3D look's world (the engine): the sky, the sun and the light's mood (one mood for the danger, another from the
// turn to the fix), materials that take the toon shading and the ink, building helpers, and flat cartoon characters on
// cards. It holds no place of its own: every reel builds its own place, cast and props in a class that extends World
// (src/reel/set.ts), and its story poses them as a pure function of t.
import * as THREE from "three";
import { twoTone, TONE, untone } from "./shade";
import { NOINK } from "./ink";
import { boardTex, cloudTex, blobTex, rrect, INKC } from "./paint";
import { ramp, lerp, smooth } from "./t";
import { CamAt, V3 } from "./camera";
import { GRADES, GradeParams } from "./grade";

/** metres per character design unit (a standing adult is about 640 units, 1.66 m) */
export const U = 0.0026;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- materials ----------------
const matCache = new Map<string, THREE.Material>();
export const lam = (key: string, color: string, map?: THREE.Texture) => {
  let m = matCache.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ color, map: map ?? null })); matCache.set(key, m); }
  return m;
};
export const flat = (color: THREE.ColorRepresentation | THREE.Color, map?: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) =>
  new THREE.MeshBasicMaterial({ color, map: map ?? null, ...extra });

// ---------------- geometry helpers ----------------
export type MOpts = { rx?: number; ry?: number; rz?: number; cast?: boolean; recv?: boolean; parent?: THREE.Object3D };
export const roundShape = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
/** a rounded slab centred on the origin, front face at +depth/2 */
export const slab = (w: number, h: number, depth: number, r: number, bevel = 0.012) => {
  const g = new THREE.ExtrudeGeometry(roundShape(w - 2 * bevel, h - 2 * bevel, Math.max(0.001, r - bevel)), { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return g;
};
/** planar UVs for an extruded slab's front face (0..1 across w x h) */
export const planarUV = (g: THREE.BufferGeometry, w: number, h: number) => {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + 0.5; uv[i * 2 + 1] = p.getY(i) / h + 0.5; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
};

/** what a reel tells the world */
// ---------------- the light ----------------
/** one mood of the light: the sky from the horizon up, the sun's direction, the toon tones, the fog, the clouds' tint
 *  and the colour grade. A reel may pass its own pair (night to morning, rain to sun...); copy one and change it. */
export type Mood = {
  sky: [string, string, string, string, string];
  sun: V3; lit: V3; shade: V3; lift: V3; term: number;
  fog: string; fogFar: number; cloud: V3; grade: GradeParams;
  /** the tint the cast's flat cards take in this light (they are unlit, so without it they stay daytime-bright at
   *  night); default white. A story can still tint a card per frame (a warm bulb nearby) after the engine has. */
  cast?: V3;
};
/** warm evening light: the danger */
export const DUSK: Mood = {
  sky: ["#ffd6a0", "#ffc394", "#f4aa92", "#c9a0b4", "#8f97cc"], sun: [-0.5, 0.55, 0.67],
  lit: [1.62, 1.34, 1.02], shade: [0.54, 0.48, 0.64], lift: [0.05, 0.05, 0.12], term: 0.14,
  fog: "#f6cfa6", fogFar: 220, cloud: [1.05, 0.88, 0.85], grade: GRADES.golden,
};
/** clear daylight: the fix */
export const DAY: Mood = {
  sky: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], sun: [-0.42, 0.74, 0.52],
  lit: [1.6, 1.52, 1.36], shade: [0.5, 0.5, 0.6], lift: [0.05, 0.06, 0.11], term: 0.2,
  fog: "#b8d0ec", fogFar: 300, cloud: [1.0, 1.0, 1.02], grade: GRADES.day,
};

/** night: deep blue, lamps and lit windows carry the picture (about a quarter of daylight's brightness); a danger mood */
export const NIGHT: Mood = {
  sky: ["#3d4578", "#2c3566", "#1f2852", "#161d40", "#0e1430"], sun: [0.42, 0.72, 0.55],
  lit: [0.44, 0.48, 0.74], shade: [0.19, 0.21, 0.38], lift: [0.03, 0.03, 0.08], term: 0.16,
  fog: "#2a3260", fogFar: 150, cloud: [0.3, 0.34, 0.5], cast: [0.74, 0.78, 0.98],
  grade: { ky: [0, 0.07, 0.21, 0.47, 0.74, 0.9, 1], sat: [1.0, 1.1, 1.15], tintS: [0.045, -0.01], tintM: [0.02, -0.004], tintH: [-0.015, 0.014], vig: [0.3, 0.36] },
};

/** a reel's story: the place it is set in, the camera, the light's turn, and every pose as a pure function of t */
export type Story<W extends World = World> = {
  /** the class that builds this reel's place, cast and props (src/reel/set.ts) */
  Set: new (story: Story<W>) => W;
  camAt: CamAt;
  /** when the first mood turns into the second (the turn to the fix) */
  day: number;
  /** the light before and after `day` (default: dusk, then daylight) */
  moods?: [Mood, Mood];
  /** poses the cast and every prop for time t (and paints any phone screens) */
  pose: (w: W, t: number, cam: THREE.PerspectiveCamera) => void;
};

export abstract class World {
  root = new THREE.Group();
  sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight;
  sky: THREE.Mesh; skyMat: THREE.ShaderMaterial;
  fog = new THREE.Fog("#efb98f", 30, 260);
  clouds: THREE.Mesh[] = [];
  trees: THREE.Group[] = [];
  /** how far the light has turned this frame: 0 = the first mood, 1 = the second */
  m = 0;
  private castTint: V3 = [1, 1, 1];

  constructor(readonly story: Story<any>) {
    const R = this.root;
    // ---- sky dome, clouds all around, sun, fill ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el)); c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: cloudTex(i % 3), transparent: true, depthWrite: false, fog: false }));
      const a = (i / 14) * Math.PI * 2 + 0.3 * Math.sin(i * 7.1), d = 160 + (i % 4) * 45, w = 40 + (i % 3) * 22;
      m.position.set(Math.sin(a) * d, 38 + (i % 3) * 20, Math.cos(a) * d); m.scale.set(w, w / 2, 1);
      m.userData.x0 = m.position.x; m.userData.v = 1.2 + 0.5 * (i % 3);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
  }

  /** builds the reel's place, cast and props once (called right after construction) */
  abstract build(): void;
  /** the place's own background life at time t (fans, leaves, traffic, a clock...); the light's turn is `this.m` */
  life(_t: number) {}

  // ---------------- cast ----------------
  /** a character card (design box w x h units, the floor point at ox, oy); draw it with rick() in the story */
  cast(w = 600, h = 880, ox = 300, oy = 810, shadow = true) { const c = new Card(this.root, w, h, ox, oy, shadow); this.cards.push(c); return c; }
  /** a pointing hand card for taps (its fingertip is the origin): draw it with drawHand() */
  handCard() { const c = new Card(this.root, 240, 330, 95, 20, false); this.cards.push(c); return c; }
  private cards: Card[] = [];

  // ---------------- labels ----------------
  /** a picture that always faces the camera (a place or number label, a speech bubble, a ring, a tick), w x h metres,
   *  unlit and never inked; hidden until showLabel. It writes depth, so the world's ink lines behind it never show through. */
  label(tex: THREE.Texture, w: number, h: number) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, fog: false, toneMapped: false }));
    m.layers.set(NOINK); m.renderOrder = 4; m.visible = false; this.root.add(m); return m;
  }
  /** shows a label at p, turned to the camera, scaled by s (0 hides it), rolled rz radians */
  showLabel(m: THREE.Mesh, cam: THREE.Camera, p: V3, s: number, rz = 0) {
    if (s <= 0.001) { m.visible = false; return; }
    m.visible = true; m.position.set(...p); m.quaternion.copy(cam.quaternion); m.rotateZ(rz); m.scale.setScalar(s);
  }

  // ---------------- building helpers ----------------
  add(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x: number, y: number, z: number, o: MOpts = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
    (o.parent ?? this.root).add(m);
    return m;
  }
  /** axis box from min to max corners */
  boxAt(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material | THREE.Material[], o: MOpts = {}) {
    return this.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, o);
  }
  plane(w: number, h: number, mat: THREE.Material, x: number, y: number, z: number, o: MOpts = {}) {
    return this.add(new THREE.PlaneGeometry(w, h), mat, x, y, z, { cast: false, ...o });
  }

  /** a clay pot with a leafy plant; h = total height */
  pot(x: number, y: number, z: number, h: number, cast = true) {
    const r = h * 0.18;
    this.add(new THREE.CylinderGeometry(r, r * 0.75, h * 0.3, 16), lam("pot", "#c8693e"), x, y + h * 0.15, z, { cast });
    const leaf = lam("leaf", "#4f9a4a"), leaf2 = lam("leaf2", "#6cb35a");
    for (let k = 0; k < 5; k++) {
      const a = k * 1.3, s = h * (0.22 + 0.06 * (k % 2));
      this.add(new THREE.IcosahedronGeometry(s, 1), k % 2 ? leaf : leaf2, x + Math.cos(a) * h * 0.12, y + h * (0.45 + 0.12 * (k % 3)), z + Math.sin(a) * h * 0.1, { cast });
    }
  }
  /** a simple step-through scooter */
  scooter(x: number, z: number, yaw: number) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; this.root.add(g);
    const body = lam("scooter", "#d64545"), dark = lam("tyre", "#2a2a30"), seat = lam("seat", "#3b2a24"), chrome = lam("chrome", "#c9cfd6");
    for (const zz of [-0.62, 0.62]) {
      this.add(new THREE.TorusGeometry(0.2, 0.06, 10, 24), dark, 0, 0.26, zz, { ry: Math.PI / 2, parent: g });
      this.add(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), chrome, 0, 0.26, zz, { rz: Math.PI / 2, parent: g });
    }
    this.add(slab(0.36, 0.5, 0.9, 0.16, 0.04), body, 0, 0.55, -0.32, { rx: -Math.PI / 2, parent: g });
    this.add(slab(0.3, 0.14, 0.62, 0.06, 0.03), seat, 0, 0.84, -0.3, { rx: -Math.PI / 2, parent: g });
    this.add(slab(0.34, 0.8, 0.14, 0.12, 0.04), body, 0, 0.72, 0.5, { rx: -0.25, parent: g });
    this.add(new THREE.BoxGeometry(0.3, 0.08, 0.5), body, 0, 0.32, 0.12, { parent: g });
    this.add(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8), chrome, 0, 1.12, 0.58, { rz: Math.PI / 2, parent: g });
    this.add(new THREE.SphereGeometry(0.07, 12, 10), lam("light", "#fff3c4"), 0, 1.02, 0.66, { parent: g });
    return g;
  }

  /** a street tree (it sways in the breeze) */
  tree(x: number, z: number, s: number) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); this.root.add(g); this.trees.push(g);
    this.add(new THREE.CylinderGeometry(0.12, 0.18, 3.0, 8), lam("bark", "#8a5a3c"), 0, 1.5, 0, { parent: g });
    const lv = [lam("leafA", "#4f9a4a"), lam("leafB", "#62ae4c"), lam("leafC", "#3f8a44")];
    for (let k = 0; k < 6; k++) { const a = k * 1.1; this.add(new THREE.IcosahedronGeometry(0.85 - (k % 3) * 0.12, 1), lv[k % 3], Math.cos(a) * 0.6, 3.3 + (k % 3) * 0.35, Math.sin(a) * 0.5, { parent: g }); }
  }

  /** a board with lettering; ropes = hanging length above it; stick = on a handle */
  sign(g: THREE.Group, key: string, lines: { t: string; c?: string }[], w: number, h: number, ropes: number, stick = false) {
    const tex = boardTex(key, lines, 1024, Math.round(1024 * h / w));
    const edge = lam("boardEdge", "#8a5a34");
    this.add(new THREE.BoxGeometry(w, h, 0.05), [edge, edge, edge, edge, flat("#ffffff", tex), edge], 0, 0, 0, { parent: g });
    if (ropes > 0) for (const s of [-1, 1]) this.add(new THREE.CylinderGeometry(0.008, 0.008, ropes, 6), lam("rope", "#7a5a3a"), s * w * 0.38, h / 2 + ropes / 2, 0, { parent: g, cast: false });
    if (stick) this.add(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 8), lam("woodDark2", "#7a4f33"), 0, -h / 2 - 0.35, -0.02, { parent: g });
    g.visible = false; this.root.add(g);
  }
  // =====================================================================================================
  /** pose everything for time t; returns where the lens should focus */
  update(t: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = this.story.camAt(t);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    this.light(t, scene, c.look, cam);
    for (const cd of this.cards) { cd.base = this.castTint; cd.mat.color.setRGB(...this.castTint); }
    this.trees.forEach((g, i) => { g.rotation.z = 0.012 * Math.sin(t * 1.1 + i); g.rotation.x = 0.01 * Math.sin(t * 0.8 + i * 2); });
    this.life(t);
    this.story.pose(this, t, cam);
    return { focus: V(...c.focus), cInf: c.cInf };
  }

  /** the first mood until the story's turn, then the second */
  private light(t: number, scene: THREE.Scene, look: V3, cam: THREE.PerspectiveCamera) {
    const [A, B] = this.story.moods ?? [DUSK, DAY];
    const m = (this.m = ramp(t, this.story.day - 0.2, 1.6, smooth));
    const L3 = (a: V3, b: V3) => [0, 1, 2].map((i) => lerp(a[i], b[i], m)) as V3;
    this.castTint = L3(A.cast ?? [1, 1, 1], B.cast ?? [1, 1, 1]);
    const sunDir = V(...L3(A.sun, B.sun)).normalize();
    TONE.uLitCol.value.set(...L3(A.lit, B.lit));
    TONE.uShadeCol.value.set(...L3(A.shade, B.shade));
    TONE.uShadeLift.value.set(...L3(A.lift, B.lift));
    TONE.uLambert.value = 0.35; TONE.uSideK.value = 0.86; TONE.uTerm.value = lerp(A.term, B.term, m); TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.08;
    const su = this.skyMat.uniforms, ca = new THREE.Color(), cb = new THREE.Color();
    for (let i = 0; i < 5; i++) { untone(A.sky[i], ca); untone(B.sky[i], cb); (su["c" + i].value as THREE.Color).copy(ca).lerp(cb, m); }
    const e = [0, 4, 10, 22, 45].map((d) => THREE.MathUtils.degToRad(d));
    (su.e.value as THREE.Vector4).set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(A.fog, ca); untone(B.fog, cb); this.fog.color.copy(ca).lerp(cb, m); this.fog.near = 40; this.fog.far = lerp(A.fogFar, B.fogFar, m);
    scene.fog = this.fog; scene.background = null;
    const ct = L3(A.cloud, B.cloud);
    for (const cl of this.clouds) { cl.position.x = cl.userData.x0 + cl.userData.v * t; cl.lookAt(cam.position.x, cl.position.y, cam.position.z); (cl.material as THREE.MeshBasicMaterial).color.setRGB(...ct); }
    // shadow camera around what we look at
    const f = V(...look), dist = cam.position.distanceTo(f);
    const Rr = THREE.MathUtils.clamp(dist * 0.9 + 4, 7, 32);
    this.sun.position.copy(f).addScaledVector(sunDir, 80); this.sun.target.position.copy(f);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 160; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02 * (Rr / 10);
  }
}
/** the world point at (dx, dy) design units on a character card standing at p, scaled s, as it faces the camera
 *  (dy up from the feet; dx to the screen right), lifted fwd metres toward the camera: where to put a hand-held prop */
export const cardPt = (cam: THREE.Camera, p: V3, s: number, dx: number, dy: number, fwd = 0.04): V3 => {
  const yaw = Math.atan2(cam.position.x - p[0], cam.position.z - p[2]);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
  return [p[0] + rx * dx * U * s + fx * fwd, p[1] + dy * U * s, p[2] + rz * dx * U * s + fz * fwd];
};
/** where rick()'s hands are for each arm pose (design units from the feet, standing adult; side -1 = screen left,
 *  1 = screen right): HANDS.holdUp(1) with cardPt places a phone in a raised right hand */
export const HANDS = {
  point: (side: number) => [side * 186, 446], holdUp: (side: number) => [side * 100, 430],
  hold: (side: number) => [side * 36, 362], up: (side: number) => [side * 100, 590],
} as const;

/** 4-frame blinks every 2 to 4 s, each character on its own beat */
export const blink = (t: number, seed: number) => {
  const per = 2.6 + 0.9 * Math.sin(seed * 7.3), ph = ((t + seed * 1.37) % per + per) % per;
  return ph < 0.13;
};
export const q2 = (_k: string, v: unknown) => (typeof v === "number" ? Math.round(v * 40) / 40 : v);

/** a cartoon hand pointing up with its index finger; the fingertip is the card's origin */
export const drawHand = (g: CanvasRenderingContext2D) => {
  g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "#fff4ea"; g.strokeStyle = INKC; g.lineWidth = 9;
  g.beginPath();
  g.moveTo(-14, 6); g.quadraticCurveTo(-14, -6, 0, -6); g.quadraticCurveTo(14, -6, 14, 6); g.lineTo(14, 92);
  g.quadraticCurveTo(40, 82, 56, 98); g.quadraticCurveTo(80, 98, 82, 118); g.quadraticCurveTo(104, 116, 104, 140); g.lineTo(104, 190);
  g.quadraticCurveTo(96, 250, 40, 252); g.quadraticCurveTo(-20, 252, -44, 200); g.lineTo(-70, 140); g.quadraticCurveTo(-76, 120, -58, 116);
  g.quadraticCurveTo(-44, 114, -32, 132); g.lineTo(-14, 150); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 5; g.strokeStyle = "rgba(29,20,32,0.6)";
  g.beginPath(); g.moveTo(56, 100); g.lineTo(56, 140); g.moveTo(82, 120); g.lineTo(82, 150); g.stroke();
  g.fillStyle = "#3d7ea6"; g.strokeStyle = INKC; g.lineWidth = 9; rrect(g, -50, 240, 140, 60, 18); g.fill(); g.stroke();
};
// ---------------- character cards ----------------
/** a flat drawing standing in the world: yaw-only billboard, its own ink, a soft contact shadow on the floor.
 *  Design box w x h units, origin (the floor point) at (ox, oy) from the top-left. Redrawn only when it changes. */
export class Card {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; blob: THREE.Mesh;
  /** the light's tint on this card: the world sets it for the cast every frame (Mood.cast); white for any other card */
  base: V3 = [1, 1, 1];
  private cv = document.createElement("canvas"); private tex: THREE.CanvasTexture; private key = ""; private k = 0;
  constructor(parent: THREE.Object3D, private w: number, private h: number, private ox: number, private oy: number, shadow = true) {
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide });
    const geo = new THREE.PlaneGeometry(w * U, h * U); geo.translate((w / 2 - ox) * U, (oy - h / 2) * U, 0);
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.layers.set(NOINK); this.mesh.renderOrder = 1; this.mesh.visible = false;
    parent.add(this.mesh);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
      map: blobTex(), depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.layers.set(NOINK); this.blob.renderOrder = 0.5; this.blob.visible = false;
    if (shadow) parent.add(this.blob);
  }
  show(cam: THREE.PerspectiveCamera, p: V3, scale: number, draw: (g: CanvasRenderingContext2D) => void, key: string) {
    const d = cam.position.distanceTo(V(p[0], p[1] + 1.0 * scale, p[2]));
    const pxPerUnit = (U * scale / Math.max(0.3, d)) * (1920 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2)));
    const want = pxPerUnit * 1.25;
    const k = [0.5, 0.8, 1.2, 1.7, 2.4].find((x) => x >= want) ?? 2.4;
    if (k !== this.k || key !== this.key) {
      if (k !== this.k) { this.cv.width = Math.round(this.w * k); this.cv.height = Math.round(this.h * k); this.tex.dispose(); }
      const g = this.cv.getContext("2d")!;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
      g.setTransform(k, 0, 0, k, this.ox * k, this.oy * k);
      draw(g);
      this.tex.needsUpdate = true; this.k = k; this.key = key;
    }
    this.mesh.visible = true;
    this.mesh.position.set(p[0], p[1], p[2]);
    this.mesh.rotation.set(0, Math.atan2(cam.position.x - p[0], cam.position.z - p[2]), 0);
    this.mesh.scale.setScalar(scale);
    this.mat.color.setRGB(this.base[0], this.base[1], this.base[2]);
    this.blob.visible = p[1] < 0.05 && scale > 0.5;
    this.blob.position.set(p[0], 0.008, p[2]); this.blob.scale.set(0.7 * scale, 0.32 * scale, 1);
  }
  tint(v: number) { this.mat.color.setScalar(v); }
  hide() { this.mesh.visible = false; this.blob.visible = false; }
}
