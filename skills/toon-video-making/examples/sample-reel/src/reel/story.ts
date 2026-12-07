// This reel's story in the 3D look: a pier on a lake at dusk (the phone slips into the water and drags the photos tied
// to it under), a cut down to the lake bed (the screen dies, the photos go one by one), then a cut back up in the
// morning (every photo he takes sends a copy up to the cloud; the phone goes in again and the copies stay; he signs in
// on another phone and they come down). Every pose and prop is a pure function of t keyed to the words (t.ts); the
// real iPhone screens grow out of the second phone at the framing marked `still`.
import * as THREE from "three";
import { T } from "./t";
import { ramp, pop, clamp, lerp, smooth, smoother, easeOut, easeIn, win, arc } from "../engine/t";
import { frame, rig, Shot, V3, Cam } from "../engine/camera";
import { Story, Mood, Card, blink, q2, cardPt, HANDS } from "../engine/world";
import { GRADES } from "../engine/grade";
import { rick } from "../engine/rick";
import { fade } from "../engine/screen";
import { Lake, DAD, KID_D, KID_M, KID_S, SPLASH as SP, CLOUD, DOCK, UW, WATER, PHH, P2, PH2 } from "./set";
import { library, refill, finder, dying, signin, home3d, synced } from "./pages";
import { drawFish, drawShoal } from "./paint";

// ---------------- the light: a low warm dusk through the danger, a clear morning from the turn ----------------
export const DUSK: Mood = {
  sky: ["#ffd08c", "#ffb47c", "#f0907c", "#b884aa", "#6c7cc0"], sun: [-0.6, 0.36, 0.71],
  lit: [1.66, 1.3, 0.98], shade: [0.52, 0.46, 0.66], lift: [0.05, 0.05, 0.12], term: 0.14,
  fog: "#f6c79c", fogFar: 230, cloud: [1.05, 0.86, 0.84], grade: GRADES.golden,
  cast: [1, 0.9, 0.8],   // the warm low light on the cast at dusk (the morning leaves them white)
};
export const MORNING: Mood = {
  sky: ["#fff1d6", "#dcedf4", "#a9d5f0", "#7fbcea", "#5aa0e2"], sun: [0.5, 0.62, 0.6],
  lit: [1.6, 1.52, 1.34], shade: [0.52, 0.53, 0.66], lift: [0.05, 0.06, 0.11], term: 0.2,
  fog: "#dfeaf0", fogFar: 300, cloud: [1.02, 1.0, 1.0], grade: GRADES.day,
};

// ---------------- moments the picture, the screens and the sound share ----------------
/** the two hard cuts: down under the water, and back up to the pier */
export const CUT_B = T.bStart - 0.1, CUT_C = T.cStart - 0.1;
/** the light turns from the cut back up */
const DAYT = CUT_C + 0.2;
/** the phone goes into the water (a), and the photos tied to it are pulled under (one time per card) */
export const IN1 = T.lan + 0.07;
export const YANK_A = [T.the, T.het, T.aMat, T.coThe].map((x) => x + 0.08);
/** under the water: it lands on the bed, its screen dies, the photos go (one time per card) */
export const LAND = T.nuoc + 0.1, DEAD = T.layMat + 0.32;
export const POP_B = [T.bAnh, T.bThe, T.cung, T.bMat].map((x) => x + 0.07);
/** the morning: he snaps three photos; a copy of each flies up to the cloud */
export const SNAP = [T.chup + 0.07, T.tam + 0.07, T.tam + 0.43];
export const FLY = [T.tu + 0.07, T.tu + 0.37, T.tu + 0.67], FLY_D = 0.85;
/** the phone slips again, goes in, and pulls its photos under */
export const SLIP = T.du + 0.03, IN2 = SLIP + 0.5;
export const YANK_D = [IN2 + 0.16, IN2 + 0.3, IN2 + 0.44];
/** the other phone comes up; signed in; the photos come down from the cloud */
export const UP2 = T.dang - 0.1, SIGNED = T.cuaMinh + 0.3;
export const DOWN = [T.lai - 0.1, T.lai + 0.08, T.lai + 0.26], DOWN_D = 0.65;
/** the real screens over the second phone: in as line e starts, out before line f */
export const Z = { zin: T.eStart + 0.25, zout: T.fStart - 0.42 };

// ---------------- under the water: how high the phone's foot is above the bed ----------------
const SINK0 = 2.3, SINK1 = 2.0, REST = 0.03;
const uwY = (t: number) => (t < T.bMay ? lerp(SINK0, SINK1, clamp((t - CUT_B) / (T.bMay - CUT_B))) : lerp(SINK1, REST, ramp(t, T.bMay, LAND - T.bMay, smoother)));
const UWP = (y: number, x = 0, z = 0): V3 => [UW[0] + x, UW[1] + y, UW[2] + z];

// ---------------- the camera ----------------
const still = (c: Cam, roll: number): Cam => ({ ...c, roll });
// every held framing trucks sideways while it holds (parallax between near and far keeps the picture alive): how fast
// (a fraction of the framing's height per second), which way (1 = the camera goes right), a rise or fall with it, and
// whether it starts exactly on its framing (frame 0) or is centred on it halfway through the hold
type Truck = { side?: 1 | -1; v?: number; dy?: number; push?: number; fixed?: boolean; raw?: boolean };
const TR: Truck[] = [];
const shot = (at: number, move: number, c: Cam, cInf: number, tr: Truck = {}): Shot => { TR.push(tr); return { at, move, c, cInf }; };
const S: Shot[] = [
  // a: frame 0, the thumbnail: the phone just out of his hand at the pier's end, the photos tied to it, his face
  shot(0, 0, frame([2.19, 1.45, -0.45], 3.6, 0.428, 46, 3, -4), 6, { side: -1, v: 0.03, dy: 0, push: 0.03, fixed: true }),
  // "một lần": down with it to the water; the photos hang over the place it went in, strings taut
  shot(IN1 - 0.1, 0.45, frame([SP[0] + 0.02, WATER + 0.3, SP[2]], 2.6, 0.452, 44, -3, -7), 8, { side: -1, push: 0.05 }),
  // "có thể mất hết": closer, from the other side: they go under one by one
  shot(T.coThe - 0.1, 0.45, frame([SP[0], WATER + 0.25, SP[2]], 2.2, 0.47, 42, 7, -6), 9, { side: 1, push: 0.05 }),
  // "nếu chưa bật sao lưu": the two of them, nothing to be done
  shot(T.neu + 0.05, 0.45, frame([1.3, 1.5, -0.55], 3.4, 0.367, 44, -4, -3), 8, { side: 1, v: 0.04, push: 0.05 }),
  // b: a cut under the water: the phone going down, the photos tied to it
  shot(CUT_B, 0, frame(UWP(2.83), 2.9, 0.367, 46, -6, 2), 5, { side: 1, v: 0.085, dy: -0.048, push: 0.08 }),
  // "chỉ nằm trong đúng chiếc máy đó": its screen, every photo in it
  shot(T.chiNam + 0.02, 0.45, frame(UWP(2.4), 1.35, 0.367, 40, 5, 0), 9, { side: 1, v: 0.05, dy: -0.082, push: 0.08 }),
  // from below: going down, away from the light
  shot(T.chiec + 0.2, 0.5, frame(UWP(2.62), 3.1, 0.367, 46, -8, 18), 6, { side: -1, v: 0.075, dy: -0.032, push: 0.08 }),
  // "rơi xuống nước": down to the bed with it, it lands; its screen dies
  shot(LAND - 0.15, LAND - 0.15 - T.bMay, frame(UWP(0.56), 2.9, 0.367, 44, 4, -3), 6, { side: -1, v: 0.085, push: 0.05 }),
  // "thì ảnh cũng có thể mất theo": the photos go
  shot(T.bAnh - 0.1, 0.42, frame(UWP(0.54), 2.5, 0.367, 42, -5, -1), 8, { side: 1, v: 0.085, push: -0.05 }),
  // the dead phone alone on the bed
  shot(T.theo + 0.02, 0.5, frame(UWP(0.24, 0.22), 3.6, 0.5, 46, 4, -4), 5, { side: -1, v: 0.085 }),
  // c: a cut back up, morning comes: a picture together
  shot(CUT_C, 0, frame([1.5, 1.0, -0.6], 4.8, 0.36, 46, -2, -5), 6, { side: 1, v: 0.09 }),
  // "Ảnh iCloud": the cloud over the lake
  shot(T.cAnh + 0.12, 0.45, frame([CLOUD[0], CLOUD[1] - 0.12, CLOUD[2]], 3.5, 0.38, 44, 3, -8), 6, { side: -1, push: 0.05 }),
  // "chụp xong tấm nào": the two of them, each photo out of his phone
  shot(T.chup - 0.25, 0.55, frame([1.66, 1.9, -0.6], 4.4, 0.405, 44, -8, -2), 8, { side: 1, v: 0.06, push: 0.04 }),
  // "tự lưu thêm một bản": the copies fly up
  shot(T.tu - 0.1, 0.55, frame([1.64, 2.04, -1.0], 4.9, 0.345, 46, 8, 1), 5, { side: 1, dy: 0.07, push: 0.04 }),
  // "lên iCloud": kept up there
  shot(T.cLen + 0.05, 0.45, frame([CLOUD[0] - 0.07, CLOUD[1] - 0.1, CLOUD[2]], 3.4, 0.38, 44, 28, -8), 7, { side: -1, push: 0.05 }),
  // d: back to him; the phone slips again
  shot(T.dStart + 0.05, 0.5, frame([1.59, 1.9, -0.6], 4.4, 0.405, 44, 5, -2), 7, { side: -1, push: 0.03 }),
  // "máy có mất": into the water
  shot(IN2 - 0.05, 0.42, frame([SP[0], WATER, SP[2]], 2.4, 0.46, 44, 4, -9), 8, { side: 1, push: 0.05 }),
  // "bạn chỉ cần": the copies are still up there
  shot(T.chiCan + 0.12, 0.5, frame([CLOUD[0], CLOUD[1] - 0.1, CLOUD[2]], 3.5, 0.38, 44, 6, -9), 6, { side: -1, push: 0.05 }),
  // "đăng nhập iCloud của mình": another phone
  shot(T.dang + 0.32, 0.5, frame([1.6, 1.9, -0.6], 4.4, 0.405, 44, -7, -2), 8, { side: 1, push: 0.03 }),
  // "trên máy khác": signed in
  shot(T.cuaMinh + 0.19, 0.4, frame(PH2.screenPt(0.5, 0.5), 1.05, 0.36, 40, PH2.a - 4, PH2.p), 10, { side: 1, v: 0.04, push: 0.05 }),
  // "là lại xem được ảnh": they come down to it
  shot(T.lai - 0.2, 0.5, frame([1.42, 2.05, -1.0], 4.9, 0.38, 46, 6, 1), 5, { side: 1, dy: -0.08, push: 0.04 }),
  // e: into the phone (the real screens grow out of it: the camera holds still)
  { ...shot(T.eStart + 0.2, 0.45, still(frame(PH2.screenPt(0.5, 0.36), 0.5, 0.36, 40, PH2.a, PH2.p), -0.012), 6, { raw: true }), push: 0, drift: [0, 0, 0] },
  // f: back out: the two of them, the phone in his hand, the switch on
  shot(Z.zout + 1.0, 0.5, frame([1.52, 1.9, -0.6], 4.4, 0.405, 44, 7, -2), 9, { side: -1, push: 0.03 }),
  // "đừng để mất máy rồi mới tiếc": everything in one picture, the cloud over them
  shot(T.dung + 0.3, 0.55, frame([1.33, 2.05, -1.0], 5.2, 0.335, 46, -7, -1), 5, { side: 1, dy: 0.1, push: 0.05 }),
  // closing: one long rise out over the lake under the end card, still rising at the last frame
  { ...shot(T.end + 2.2, T.end + 2.2 - (T.outro - 0.5), frame([1.4, 5.1, -2.3], 10.2, 0.6, 50, 0, -3), 4, { raw: true }), push: 0.02, drift: [0, 0, 0] },
];
const TRUCK = 0.065;
S.forEach((sh, i) => {
  const tr = TR[i];
  if (tr.raw) return;
  const hold = i + 1 < S.length ? S[i + 1].at - S[i + 1].move - sh.at : 3;
  const dx = sh.c.look[0] - sh.c.pos[0], dz = sh.c.look[2] - sh.c.pos[2], dist = Math.hypot(dx, sh.c.look[1] - sh.c.pos[1], dz);
  const H = 2 * dist * Math.tan((sh.c.fov * Math.PI) / 360), yaw = Math.atan2(dx, dz);
  const k = clamp((tr.v ?? TRUCK) * hold, 0.025, 0.15) * H * (tr.side ?? (i % 2 ? -1 : 1));
  const d: V3 = [-Math.cos(yaw) * k, (tr.dy ?? 0) * H, Math.sin(yaw) * k];
  sh.drift = d; sh.push = (tr.push ?? 0.06) * clamp(hold / 1.2, 0.3, 1);
  // (the camera goes by d and its aim by half of d: start a half of each back, so the subject is centred mid-hold)
  if (!tr.fixed) sh.c = { ...sh.c, pos: [sh.c.pos[0] - d[0] / 2, sh.c.pos[1], sh.c.pos[2] - d[2] / 2], look: [sh.c.look[0] - d[0] / 4, sh.c.look[1], sh.c.look[2] - d[2] / 4] };
});
export const { camAt, GLIDES } = rig(S, T.end);

// ---------------- the cast ----------------
const DAD_L = { outfit: "tee", top: "#2f9c95", pants: "#b89868", shoes: "#6b4a34", hat: "straw", hatCol: "#e8cf8e", goatee: "#4a3528", skin: "#f0d2b4" };
const KID_L = { kid: true, outfit: "hoodie", top: "#f2c230", print: "#ff6b5e", pants: "#4f79c9", shoes: "#f4f1ea", hairStyle: "pigtails", hair: "#3a2a22", skin: "#f6dcc4" };

const mix = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const off = (a: V3, x: number, y: number, z = 0): V3 => [a[0] + x, a[1] + y, a[2] + z];
/** where the tied photos fan out above the falling phone (from its foot), then hang over the place it went in */
const FAN: [number, number][] = [[0.02, 0.62], [0.21, 0.8], [0.4, 0.74], [0.56, 0.54]];
/** dusk: where the phone is at frame 0 (just past his fingertips), and when it really drops */
const P0: V3 = [DAD[0] + 0.6, 0.96, DAD[2] + 0.13], DROP = T.roi - 0.14;
const HOV_X = [-0.36, -0.12, 0.12, 0.36], HOV_Y = [0.4, 0.55, 0.47, 0.34];
/** under the water: where the photos float above the phone's foot */
const OB: [number, number][] = [[-0.42, 0.7], [-0.15, 0.93], [0.14, 0.87], [0.42, 0.66]];
/** the morning: where each new photo floats over his phone */
const HC: V3[] = [[1.96, 2.1, -0.3], [2.18, 2.16, -0.3], [2.4, 2.02, -0.3]];

const pose = (w: Lake, t: number, cam: THREE.PerspectiveCamera) => {
  const under = t >= CUT_B && t < CUT_C, dusk = 1 - w.m;
  const yawTo = (p: V3) => Math.atan2(cam.position.x - p[0], cam.position.z - p[2]);
  const show = (c: Card, p: V3, look: object, o: Record<string, unknown>, s = 1) => {
    const o2 = { ...o, squash: ((o.squash as number) ?? 0) + 0.02 * Math.sin(t * 3.2 + p[0] * 2) };
    c.show(cam, p, s, (g) => rick(g, look, o2), JSON.stringify(o2, q2));
  };
  const ph1 = w.ph1, ph2 = w.ph2;
  const setPh = (p: V3, rx: number, ry: number, rz: number) => { ph1.g.visible = true; ph1.g.rotation.order = "YXZ"; ph1.g.position.set(p[0], p[1], p[2]); ph1.g.rotation.set(rx, ry, rz); };
  ph1.g.visible = false; ph2.g.visible = false;
  for (let i = 0; i < 7; i++) w.photos[i].visible = false;
  for (let i = 0; i < 4; i++) w.strings[i].visible = false;
  for (let s = 0; s < 5; s++) w.splash(s, -1, 0, 0);
  w.flash.visible = false;
  for (const m of w.sparks) m.visible = false;
  let sparkN = 0;
  const spark = (p: V3, at: number, k = 1) => {
    for (let j = 0; j < 2 && sparkN < w.sparks.length; j++) {
      const dt = t - at - 0.05 * j, a = j * 2.6 + at * 3;
      w.showLabel(w.sparks[sparkN++], cam, off(p, Math.cos(a) * 0.22 * k, 0.12 + Math.sin(a) * 0.16 * k, 0.06), dt > 0 && dt < 0.6 ? k * pop(t, at + 0.05 * j, 0.25) * (1 - ramp(t, at + 0.35, 0.25)) : 0, dt * 2);
    }
  };

  // ================================================================ a: dusk on the pier
  if (t < CUT_B) {
    // the phone: just out of his fingers (a slow fumble while the headline is read), then down into the water on "lần"
    const fall = (tt: number): V3 => {
      const slow = clamp(tt / DROP), q = clamp((tt - DROP) / (IN1 - DROP), 0, 1.12);
      const a: V3 = [P0[0] + 0.06 * slow, P0[1] + 0.09 * Math.sin(Math.PI * 0.9 * slow), P0[2]];
      return mix(a, [SP[0], WATER - 0.05, SP[2]], q * q);
    };
    const slow = clamp(t / DROP), q = clamp((t - DROP) / (IN1 - DROP), 0, 1.12), p = fall(t);
    if (t < IN1 + 0.05) { setPh(p, 0.25 * slow + 0.5 * q, yawTo(p) - 0.3 * slow, -0.4 - 0.45 * slow - 2.6 * q * q); ph1.paint(t, library); }
    w.splash(0, t - IN1, SP[0], SP[2], 1.25);
    // the photos tied to it: a fan above it as it falls, then hanging over the place it went in, dragged lower,
    // then pulled under one by one
    const settle = ramp(t, DROP - 0.03, 0.62, smooth), drag = 0.12 * ramp(t, T.aAnh, T.coThe - T.aAnh, smooth);
    for (let i = 0; i < 4; i++) {
      const lag = fall(t - 0.05 * (i + 1));
      const trail: V3 = [lag[0] + FAN[i][0], lag[1] + FAN[i][1] + 0.03 * Math.sin(t * 5 + i * 2), lag[2] - 0.04 * i];
      const strain = 0.022 * Math.sin(t * 13 + i * 1.9) * settle;
      const hov: V3 = [SP[0] + HOV_X[i] + strain, WATER + HOV_Y[i] - drag + 0.028 * Math.sin(t * 10 + i * 1.7) * settle, SP[2] - 0.05 - 0.03 * i];
      const y = YANK_A[i], v = ramp(t, y - 0.2, 0.2, easeIn);
      const q = mix(mix(trail, hov, settle), [SP[0] + HOV_X[i] * 0.25, WATER - 0.22, SP[2]], v);
      const on = t < y + 0.02;
      w.showPhoto(i, cam, q, on ? 1 - 0.25 * v : 0, (-0.16 + 0.1 * i) * (1 - v) + 0.05 * Math.sin(t * 2.2 + i) - 0.9 * v * (i % 2 ? 1 : -1), 0, lerp(1, 0.94, dusk));
      const top: V3 = t < IN1 ? [p[0], p[1] + 0.3, p[2]] : [SP[0], WATER - 0.02, SP[2]];
      w.tie(i, off(q, 0, -PHH / 2, 0), top, on);
      w.splash(1 + i, t - y, SP[0] + HOV_X[i] * 0.25, SP[2], 0.6);
    }
    // him: reaching after it, then helpless; her: hands to her mouth
    const gone = t > IN1, late = t > T.neu;
    // (a start as it leaves his fingers, then he shakes)
    const jump = 0.07 * Math.abs(Math.sin(t * 7.5)) * (1 - ramp(t, T.neu - 0.3, 0.3));
    show(w.dad, [DAD[0] + (late ? 0.012 * Math.sin(t * 27) : 0), jump, DAD[2]], DAD_L, { pose: "stand", expr: late ? "nervous" : "shock", look: 1,
      R: late ? { a: "point", b: "hang", t: ramp(t, T.neu, 0.4) } : { a: "point", b: "open", t: gone ? 0.5 + 0.5 * Math.sin(t * 8) : 0.3 + 0.3 * Math.sin(t * 10) },
      L: late ? "mouth" : { a: "open", b: "up", t: 0.5 + 0.5 * Math.sin(t * 7) }, headTilt: late ? 8 + 5 * Math.sin(t * 11) : 5 + 4 * Math.sin(t * 8), blink: blink(t, 0.2) });
    show(w.kid, [KID_D[0] + 0.012 * Math.sin(t * 25 + 1), KID_D[1] + (late ? 0 : 0.05 * Math.abs(Math.sin(t * 8 + 0.6))), KID_D[2]], KID_L, { pose: "stand", expr: late ? "nervous" : "shock", look: 1, R: "mouth", L: late ? "hang" : "mouth", headTilt: late ? 6 + 4 * Math.sin(t * 10 + 1) : 4 * Math.sin(t * 5), blink: blink(t, 0.7), squash: 0.03 * Math.sin(t * 12) }, KID_S);
  }

  // ================================================================ b: under the water
  for (const f of w.fish) f.hide();
  w.shoal.hide();
  for (const m of w.bubbles) m.visible = false;
  for (const m of w.puff) m.visible = false;
  if (under) {
    w.dad.hide(); w.kid.hide();
    const landed = ramp(t, LAND - 0.05, 0.3, easeOut), by = uwY(t);
    const base = UWP(by, 0.09 * Math.sin(t * 1.9) * (1 - landed));
    setPh(base, lerp(-0.04 + 0.1 * Math.sin(t * 1.7), -0.2, landed), 0.16 * Math.sin(t * 1.5) * (1 - landed) + 0.05, lerp(0.26 * Math.sin(t * 2.3), 0.1, landed));
    ph1.paint(t, dying(LAND + 0.2, DEAD));
    const top = off(base, 0, 0.4, 0), drop = Math.sin(Math.PI * ramp(t, T.bMay, LAND - T.bMay + 0.5, (x) => x));
    const rise = 0.5 * win(t, T.chiNam - 0.5, T.chiec + 0.2, 0.45, 0.45);   // (they ride higher while the camera is close on the screen)
    for (let i = 0; i < 4; i++) {
      const q: V3 = [base[0] + OB[i][0] + 0.06 * Math.sin(t * 3.1 + i * 1.7), base[1] + OB[i][1] + rise + 0.05 * Math.sin(t * 3.7 + i * 2.3) + 0.06 * drop * (0.6 + 0.2 * i), base[2] - 0.05 - 0.02 * i];
      const pb = POP_B[i], s = t < pb ? 1 : (1 + 0.35 * ramp(t, pb, 0.1)) * (1 - ramp(t, pb + 0.1, 0.12));
      // the colours drain out of them once the screen has died
      w.showPhoto(i, cam, q, s, -0.12 + 0.08 * i + 0.12 * Math.sin(t * 2.9 + i), 0, lerp(0.92, 0.7, ramp(t, DEAD, 0.4)));
      w.tie(i, off(q, 0, -PHH / 2, 0), top, s > 0.01 && t < pb);
      // each one goes in a little burst of bubbles
      for (let k = 0; k < 3; k++) {
        const m = w.bubbles[34 + i * 3 + k], dt = t - pb - 0.04 * k;
        m.visible = dt > 0 && dt < 1.2; if (!m.visible) continue;
        m.position.set(q[0] + 0.13 * (k - 1) + 0.04 * Math.sin(dt * 7 + k), q[1] + 0.85 * dt + 0.06 * k, q[2] + 0.02); m.quaternion.copy(cam.quaternion); m.scale.setScalar((1.3 + 0.7 * k) * (1 + dt));
        (m.material as THREE.MeshBasicMaterial).opacity = 1 - clamp((dt - 0.7) / 0.5);
      }
    }
    // bubbles all through the water, and a thread of them from the phone until it dies
    w.bubbles.forEach((m, i) => {
      if (i >= 34) return;
      if (i < 28) {
        const sp = 0.05 + 0.012 * (i % 5), u = (((t * sp + i * 0.37) % 1) + 1) % 1;
        m.visible = true; m.position.set(UW[0] + ((i * 1.93) % 8) - 4 + 0.12 * Math.sin(t * 2 + i), UW[1] + 0.1 + 7 * u, UW[2] - 3 + (i % 6) * 0.8);
        m.scale.setScalar(0.7 + 0.5 * ((i * 7) % 4)); (m.material as THREE.MeshBasicMaterial).opacity = 0.85;
      } else {
        const u = (((t * 0.55 + i * 0.31) % 1) + 1) % 1;
        m.visible = t < DEAD; m.position.set(top[0] + 0.07 * Math.sin(t * 5 + i * 2) * u, top[1] + 0.05 + 2.4 * u, top[2] + 0.02);
        m.scale.setScalar(0.5 + 1.1 * u); (m.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - u * u);
      }
      m.quaternion.copy(cam.quaternion);
    });
    // a puff of sand where it lands
    w.puff.forEach((m, i) => {
      const dt = t - LAND + 0.05, a = i * 0.9;
      m.visible = dt > 0 && dt < 1.6; if (!m.visible) return;
      const r = 0.12 + 0.55 * easeOut(dt / 1.6);
      m.position.set(UW[0] + Math.cos(a) * r, UW[1] + 0.1 + 0.28 * easeOut(dt / 1.6) * (0.5 + 0.5 * Math.sin(a * 2.3) ** 2), UW[2] + 0.05 + Math.sin(a) * r * 0.4); m.quaternion.copy(cam.quaternion);
      m.scale.setScalar(0.6 + 1.4 * (dt / 1.6)); (m.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - dt / 1.6);
    });
    // two fish going about their evening; one comes to look at the dead phone
    const flick = Math.round(t * 7) % 2 ? 1 : -1;
    // a shoal crossing behind, again and again (right to left, then left to right)
    const su = (((t - CUT_B) * 0.16 + 0.12) % 1 + 1) % 1, pass = Math.floor((t - CUT_B) * 0.16 + 0.12), dir = pass % 2 ? 1 : -1;
    w.shoal.show(cam, UWP(Math.max(by, 0.5) + 0.55 + 0.25 * Math.sin(pass * 2.2) + 0.08 * Math.sin(t * 2.1), dir * lerp(-3.4, 3.4, su), -1.5 - 0.5 * (pass % 2)), 0.62, (g) => { g.scale(dir, 1); drawShoal(g, flick); }, "sh" + dir + flick);
    const u0 = (((t * 0.13 + 0.86) % 1) + 1) % 1, x0 = lerp(-4.8, 4.8, u0);
    w.fish[0].show(cam, UWP(2.9 + 0.12 * Math.sin(t * 1.3), x0, -1.7), 0.5, (g) => drawFish(g, "#f2a34a", flick), "f0" + flick);
    const near = ramp(t, T.theo - 0.6, 1.4, smooth), x1 = lerp(lerp(4.6, 1.9, ramp(t, CUT_B, T.theo - CUT_B, (x) => x)), 0.62, near);
    w.fish[1].show(cam, UWP(lerp(1.0, 0.42, near) + 0.06 * Math.sin(t * 1.6), x1, lerp(-2.2, 0.12, near)), 0.5, (g) => { g.scale(-1, 1); drawFish(g, "#7fd0e8", flick); }, "f1" + flick);
  }

  // ================================================================ c to f: morning on the pier
  w.cloud.visible = false; w.cloudGlow.visible = false;
  w.showLabel(w.tag, cam, [0, 0, 0], 0); w.showLabel(w.net, cam, [0, 0, 0], 0); w.showLabel(w.tick, cam, [0, 0, 0], 0);
  if (t >= CUT_C) {
    // ---- the cloud, its tag, the copies kept on it ----
    const cs = pop(t, T.cAnh, 0.5), bob = 0.035 * Math.sin(t * 1.3);
    const cp: V3 = [CLOUD[0], CLOUD[1] + bob, CLOUD[2]];
    w.cloud.visible = cs > 0; w.cloud.position.set(...cp); w.cloud.scale.setScalar(cs * (1 + 0.012 * Math.sin(t * 2.1))); w.cloud.rotation.z = 0.015 * Math.sin(t * 0.9);
    // its name tag: only in the framings that hold all of it
    const tagOn = Math.max(pop(t, T.cAnh + 0.22, 0.4) * (1 - ramp(t, T.chup - 0.75, 0.2)), win(t, T.tu - 0.25, T.dStart - 0.35, 0.25, 0.2), win(t, T.chiCan - 0.3, T.dang - 0.05, 0.25, 0.2),
      win(t, T.lai - 0.6, T.eStart - 0.05, 0.25, 0.2), ramp(t, T.dung - 0.1, 0.3));
    w.showLabel(w.tag, cam, off(cp, 0, -0.56, 0.3), tagOn, 0.02 * Math.sin(t * 1.5));
    const arrive = [...FLY.map((f) => f + FLY_D), ...DOWN].reduce((a, at) => a + (t > at ? Math.exp(-3 * (t - at)) : 0), 0);
    w.cloudGlow.visible = cs > 0; w.cloudGlow.position.set(cp[0], cp[1], cp[2] - 0.5);
    (w.cloudGlow.material as THREE.MeshBasicMaterial).opacity = cs * Math.min(1, 0.22 + 0.06 * Math.sin(t * 2.4) + 0.5 * arrive);
    for (let i = 0; i < 3; i++) {
      const f = FLY[i], uu = ramp(t, f, FLY_D, smoother), dock = off(cp, DOCK[i][0], DOCK[i][1], DOCK[i][2]);
      const q = arc(HC[i], dock, 0.45, uu) as V3;
      w.showPhoto(4 + i, cam, q, t < f ? 0 : lerp(1, 0.8, uu), (-0.12 + 0.12 * i) * uu + Math.sin(Math.PI * uu) * 0.5 + 0.02 * Math.sin(t * 1.4 + i));
      spark(dock, f + FLY_D - 0.05, 1);
    }
    w.showLabel(w.tick, cam, off(cp, -0.6, 0.28, 0.5), pop(t, FLY[2] + FLY_D + 0.1, 0.4) * (1 + 0.04 * Math.sin(t * 5)));

    // ---- his own phone: the camera, a photo out of it at each snap, then it slips into the lake ----
    const hand = cardPt(cam, DAD, 1, HANDS.holdUp(1)[0] + 45, HANDS.holdUp(1)[1] + 70, 0.04);
    let top: V3 = [0, 0, 0];
    if (t < SLIP) {
      ph1.hold(cam, hand, 0.06 + 0.02 * Math.sin(t * 2), 0.1); ph1.paint(t, finder(SNAP));
      top = [ph1.g.position.x + 0.05, ph1.g.position.y + 0.4, ph1.g.position.z];   // (its far corner: the strings clear his hat)
    } else if (t < IN2 + 0.06) {
      const uu = clamp((t - SLIP) / (IN2 - SLIP)), e = uu * (0.35 + 0.65 * uu), from: V3 = [hand[0], hand[1] - 0.2, hand[2] + 0.1];
      const p = mix(from, [SP[0], WATER - 0.3, SP[2]], e); p[1] += 0.3 * Math.sin(Math.PI * Math.min(1, uu * 1.5)) * (1 - uu);
      setPh(p, 0.6 * uu, yawTo(p) - 0.7 * uu, 0.06 - 3.4 * uu); ph1.paint(t, finder(SNAP));
      top = [p[0], p[1] + 0.3, p[2]];
    } else top = [SP[0], WATER - 0.02, SP[2]];
    w.splash(0, t - IN2, SP[0], SP[2], 1.25);
    for (let i = 0; i < 3; i++) {
      const sn = SNAP[i], out = easeOut(ramp(t, sn, 0.32, (x) => x));
      if (t < sn) continue;
      if (t < YANK_D[i] + 0.02) {
        // out of the phone on its string; pulled under with it in the end
        const hov = off(HC[i], 0.02 * Math.sin(t * 3.9 + i * 2), 0.035 * Math.sin(t * 4.6 + i * 1.7), 0);
        const y = YANK_D[i], v = ramp(t, y - 0.24, 0.24, easeIn), fol = ramp(t, SLIP, IN2 - SLIP, easeIn) * (1 - v);
        const q = mix(mix(mix(top, hov, out), off(hov, 0.3, -0.5, 0.02), fol), [SP[0] + 0.12 * (i - 1), WATER - 0.22, SP[2]], v);
        w.showPhoto(i, cam, q, pop(t, sn, 0.35) * (1 - 0.25 * v), (-0.14 + 0.13 * i) * (1 - v) + 0.04 * Math.sin(t * 2 + i) + 0.9 * v * (i % 2 ? 1 : -1));
        w.tie(i, off(q, 0, -PHH / 2 * out, 0), top, true);
        w.splash(1 + i, t - y, SP[0] + 0.12 * (i - 1), SP[2], 0.6);
      } else {
        // later: down from the cloud to the other phone (the copies stay up there)
        w.splash(1 + i, t - YANK_D[i], SP[0] + 0.12 * (i - 1), SP[2], 0.6);
        const d = DOWN[i], uu = ramp(t, d, DOWN_D, smoother), dock = off(cp, DOCK[i][0], DOCK[i][1], DOCK[i][2] + 0.02);
        // (a copy of each: into the phone, where its screen fills with them again)
        const into = PH2.screenPt(0.5, 0.3 + 0.12 * i, 0.03);
        const q = arc(dock, into, 0.3, uu) as V3;
        w.showPhoto(i, cam, q, t < d || uu >= 1 ? 0 : lerp(0.8, 0.3, easeIn(uu)), (-0.14 + 0.13 * i) * (1 - uu) - Math.sin(Math.PI * uu) * 0.5);
        spark(off(into, 0, 0.1, 0.02), d + DOWN_D - 0.05, 0.7);
      }
      // the snap: a quick flash at the phone
      const fl = t - sn;
      if (fl > 0 && fl < 0.16 && t < SLIP) { w.flash.visible = true; w.flash.position.set(top[0], top[1] - 0.1, top[2] + 0.08); w.flash.quaternion.copy(cam.quaternion); w.flash.scale.setScalar(0.5 + 3 * fl); (w.flash.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - fl / 0.16); }
    }
    // "lúc có mạng": the network sign by the phone
    w.showLabel(w.net, cam, [2.35, 1.62, -0.3], win(t, T.mang - 0.35, T.tu + 0.2, 0.12, 0.2) * pop(t, T.mang - 0.35, 0.35) * (1 + 0.07 * Math.sin(t * 10)));

    // ---- the other phone: up into his hand, signed in, the photos back; then the real screens; then "on" ----
    if (t > UP2) {
      const up = easeOut(ramp(t, UP2, 0.45, (x) => x));
      ph2.g.visible = true; ph2.g.rotation.order = "YXZ"; ph2.g.position.set(P2.x, (P2.y ?? 0) - 0.55 * (1 - up), P2.z); ph2.g.rotation.set(-P2.lean, P2.yaw, 0.5 * (1 - up));
      const back = refill(DOWN.map((d) => d + DOWN_D - 0.1));
      ph2.paint(t, t < Z.zout + 0.2
        ? (g, tt) => fade(g, tt, T.dEnd + 0.02, (g2, t2) => fade(g2, t2, T.lai - 0.2, signin(SIGNED), back, 0.3), home3d, 0.3)
        : synced);
    }

    // ---- him and her ----
    const lost = t > SLIP && t < T.chiCan, has2 = t > UP2, snapping = t < T.luc + 0.5;
    const snapKick = SNAP.reduce((a, sn) => a + (t > sn ? Math.exp(-9 * (t - sn)) : 0), 0);
    const happy = t > T.lai;
    let expr = "smile", L: unknown = "hip", R: unknown = "holdUp", look = 1, tilt = 2 * Math.sin(t * 1.2) - 3 * snapKick;
    if (t < T.dStart) { expr = t > SNAP[0] && snapping ? "grin" : t > T.tu ? "smile" : "smile"; L = t > T.tu && t < T.cEnd + 0.2 ? { a: "hip", b: "point", t: 0 } : "hip"; }
    else if (t < SLIP) { expr = "smile"; }
    else if (lost) { expr = "shock"; R = { a: "holdUp", b: "point", t: ramp(t, SLIP, 0.2) }; L = { a: "hip", b: "open", t: ramp(t, SLIP, 0.25) }; look = 1; tilt = 6 + 3 * Math.sin(t * 9); }
    else if (!has2) { expr = "think"; R = "chin"; L = "hip"; look = -1; tilt = 5; }
    else if (!happy) { expr = t > SIGNED ? "smile" : "think"; R = { a: "hang", b: "holdUp", t: ramp(t, UP2, 0.4) }; L = "hip"; }
    else if (t < T.fStart) { expr = "beam"; R = "holdUp"; L = t < T.eStart ? { a: "hip", b: "up", t: 0.5 + 0.5 * Math.sin(t * 6) } : "hip"; }
    else {
      expr = t > T.dung && t < T.tiec ? "wink" : "beam"; R = "holdUp";
      L = t > T.outro ? { a: "wave", b: "up", t: 0.5 + 0.5 * Math.sin(t * 6) } : t > T.fBat ? { a: "hip", b: "thumb", t: ramp(t, T.fBat, 0.3) } : "hip";
      look = t > T.fBat ? -1 : 1; tilt = 3 * Math.sin(t * 2.2);
    }
    show(w.dad, DAD, DAD_L, { pose: "stand", expr, look, L, R, headTilt: tilt, blink: blink(t, 0.2) });
    // her: posing for him, jumping when the photos are safe, waving at the end
    const posing = t < T.luc + 0.5, joy = happy && t < T.eStart + 0.3 || t > T.fBat;
    const hop = joy ? 0.13 * Math.abs(Math.sin(t * 6.2)) : posing ? 0.06 * Math.abs(Math.sin(t * 5.6)) + 0.04 * snapKick : lost ? 0.05 * Math.abs(Math.sin(t * 9)) : 0;
    const ko = lost ? { expr: "shock", L: "mouth", R: "mouth", tilt: 4 * Math.sin(t * 8) }
      : joy ? { expr: "laugh", L: { a: "up", b: "wave", t: 0.5 + 0.5 * Math.sin(t * 7) }, R: { a: "up", b: "wave", t: 0.5 + 0.5 * Math.sin(t * 7 + 1.4) }, tilt: 5 * Math.sin(t * 3.1) }
      : posing ? { expr: "beam", L: { a: "wave", b: "up", t: 0.5 + 0.5 * Math.sin(t * 7.5) }, R: "hip", tilt: 7 * Math.sin(t * 4.3) }
      : { expr: t > T.chiCan && t < T.lai ? "think" : "smile", L: "hang", R: t > T.tu && t < T.cEnd + 0.4 ? "point" : "hang", tilt: 3 * Math.sin(t * 1.4) };
    show(w.kid, [KID_M[0], KID_M[1] + hop, KID_M[2]], KID_L, { pose: "stand", expr: ko.expr, look: t > T.chiCan && t < UP2 ? -1 : 1, L: ko.L, R: ko.R === "point" ? { a: "hang", b: "up", t: 0.7 } : ko.R, headTilt: ko.tilt, blink: blink(t, 0.7) }, KID_S);
  }
};

export const STORY: Story<Lake> = { Set: Lake, camAt, day: DAYT, moods: [DUSK, MORNING], pose };
