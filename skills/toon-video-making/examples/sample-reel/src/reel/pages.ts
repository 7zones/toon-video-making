// What this reel's two 3D phones show (720 x 1480 canvas pages, toon versions with no small print): the photo library,
// the camera, a dying screen, signing in on another phone, the home screen the real screens grow out of, and "on".
import { Page, SW, SH, status, toggle, BG } from "../engine/screen";
import { rrect } from "../engine/paint";
import { ramp, pop, clamp } from "../engine/t";
import { drawPicture } from "./paint";

const tile = (g: CanvasRenderingContext2D, k: number, i: number, s = 1) => {
  const w = 306, x = 36 + (i % 2) * (w + 36), y = 196 + Math.floor(i / 2) * (w + 36);
  if (s <= 0) return;
  g.save(); g.translate(x + w / 2, y + w / 2); g.scale(s, s); g.translate(-w / 2, -w / 2);
  g.save(); rrect(g, 0, 0, w, w, 34); g.clip(); drawPicture(g, k, 0, 0, w, w); g.restore();
  g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 4; rrect(g, 0, 0, w, w, 34); g.stroke();
  g.restore();
};
/** the photo library: six tiles (every photo lives here) */
export const library: Page = (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, SW, SH); status(g);
  for (let i = 0; i < 6; i++) tile(g, [0, 1, 2, 3, 1, 0][i], i);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, SH - 190, SW, 190);
  for (let i = 0; i < 4; i++) { g.fillStyle = i === 0 ? "#0a84ff" : "#c7c7cc"; g.beginPath(); g.arc(120 + i * 160, SH - 100, 26, 0, Math.PI * 2); g.fill(); }
};
/** the library filling again on another phone: tile i pops in at times[i] */
export const refill = (times: number[]): Page => (g, t) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, SW, SH); status(g);
  for (let i = 0; i < 6; i++) {
    const w = 306, x = 36 + (i % 2) * (w + 36), y = 196 + Math.floor(i / 2) * (w + 36);
    g.fillStyle = "#eeeef2"; rrect(g, x, y, w, w, 34); g.fill();
    tile(g, [0, 1, 2, 3, 1, 0][i], i, pop(t, times[Math.min(i, times.length - 1)] + 0.06 * i, 0.3));
  }
  g.fillStyle = "#f2f2f7"; g.fillRect(0, SH - 190, SW, 190);
  for (let i = 0; i < 4; i++) { g.fillStyle = i === 0 ? "#0a84ff" : "#c7c7cc"; g.beginPath(); g.arc(120 + i * 160, SH - 100, 26, 0, Math.PI * 2); g.fill(); }
};
/** the camera: the girl in the viewfinder; a white flash and a pressed shutter at each snap */
export const finder = (snaps: number[]): Page => (g, t) => {
  g.fillStyle = "#101014"; g.fillRect(0, 0, SW, SH);
  drawPicture(g, 0, 0, 150, SW, 960);
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5;
  for (const [x, y, sx, sy] of [[60, 210, 1, 1], [SW - 60, 210, -1, 1], [60, 1050, 1, -1], [SW - 60, 1050, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 70); g.lineTo(x, y); g.lineTo(x + sx * 70, y); g.stroke(); }
  const near = snaps.map((s) => t - s).filter((d) => d > -0.08 && d < 0.3).pop();
  const press = near === undefined ? 0 : 1 - clamp(Math.abs(near - 0.04) / 0.14);
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(SW / 2, 1290, 92, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#101014"; g.beginPath(); g.arc(SW / 2, 1290, 80, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(SW / 2, 1290, 70 - 12 * press, 0, Math.PI * 2); g.fill();
  if (near !== undefined && near > 0) { g.fillStyle = `rgba(255,255,255,${0.9 * (1 - clamp(near / 0.26))})`; g.fillRect(0, 0, SW, SH); }
};
/** the screen under water: the library flickers from `from`, and is dead (black) from `dead` */
export const dying = (from: number, dead: number): Page => (g, t) => {
  if (t >= dead) {
    g.fillStyle = "#0b0d12"; g.fillRect(0, 0, SW, SH);
    const k = 1 - ramp(t, dead, 0.5);
    if (k > 0) { g.fillStyle = `rgba(255,255,255,${0.5 * k})`; g.fillRect(0, SH / 2 - 6 - 300 * k, SW, 12 + 600 * k * k); }
    g.fillStyle = "rgba(255,255,255,0.05)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, 0); g.lineTo(0, 520); g.closePath(); g.fill();
    return;
  }
  library(g, t);
  if (t > from) {
    const u = (t - from) / Math.max(0.01, dead - from), n = Math.floor(t * 17);
    const on = Math.sin(n * 12.9898) * 43758.5453; const r = on - Math.floor(on);
    g.fillStyle = `rgba(8,10,16,${Math.min(0.92, (0.25 + 0.6 * u) * (r < 0.35 + 0.4 * u ? 1 : 0.25))})`; g.fillRect(0, 0, SW, SH);
    for (let i = 0; i < 5; i++) { const q = Math.sin((n + i) * 78.233) * 43758.5453, y = (q - Math.floor(q)) * SH; g.fillStyle = "rgba(190,240,255,0.5)"; g.fillRect(0, y, SW, 10 + 22 * (i % 3)); }
  }
};
/** signing in on another phone (no words): the same person, a cloud, a ring that turns into a tick at `ok` */
export const signin = (ok: number): Page => (g, t) => {
  const bg = g.createLinearGradient(0, 0, 0, SH); bg.addColorStop(0, "#eaf4ff"); bg.addColorStop(1, "#ffffff"); g.fillStyle = bg; g.fillRect(0, 0, SW, SH); status(g);
  // the person
  g.fillStyle = "#c9d6e8"; g.beginPath(); g.arc(SW / 2, 400, 150, 0, Math.PI * 2); g.fill();
  g.save(); g.beginPath(); g.arc(SW / 2, 400, 150, 0, Math.PI * 2); g.clip();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(SW / 2, 360, 62, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(SW / 2, 540, 118, 96, 0, 0, Math.PI * 2); g.fill(); g.restore();
  // the cloud
  const cy = 800;
  g.fillStyle = "#4aa3f0"; g.beginPath(); g.arc(SW / 2 - 80, cy + 20, 70, 0, Math.PI * 2); g.arc(SW / 2 + 10, cy - 30, 100, 0, Math.PI * 2); g.arc(SW / 2 + 110, cy + 24, 66, 0, Math.PI * 2); g.fill(); rrect(g, SW / 2 - 150, cy + 10, 326, 80, 40); g.fill();
  // a turning ring, then the tick
  const done = pop(t, ok, 0.4);
  if (done <= 0) {
    g.strokeStyle = "#c7c7cc"; g.lineWidth = 16; g.beginPath(); g.arc(SW / 2, 1090, 62, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#0a84ff"; g.lineCap = "round"; g.beginPath(); g.arc(SW / 2, 1090, 62, t * 7, t * 7 + 1.6); g.stroke();
  } else {
    g.save(); g.translate(SW / 2, 1090); g.scale(done, done);
    g.fillStyle = "#34c759"; g.beginPath(); g.arc(0, 0, 84, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ffffff"; g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-38, 4); g.lineTo(-10, 32); g.lineTo(42, -26); g.stroke();
    g.restore();
  }
};
/** the home screen (the real one grows out of this): the same wallpaper and a grid of plain icons */
export const home3d: Page = (g) => {
  const wall = g.createLinearGradient(0, 0, SW * 0.3, SH); wall.addColorStop(0, "#2F5FD0"); wall.addColorStop(0.48, "#7B4FD6"); wall.addColorStop(1, "#E0679A");
  g.fillStyle = wall; g.fillRect(0, 0, SW, SH); status(g, true);
  const k = SW / 393, cols = ["#ffffff", "#ffffff", "#D1D1D6", "#1c1c1e", "#3A8DEB", "#8e8e93", "#ffffff", "#ffffff", "#C9EBC2", "#1C1C1E", "#ffffff", "#ffffff"];
  for (let i = 0; i < 12; i++) { g.fillStyle = cols[i]; rrect(g, (24 + (i % 4) * 92) * k, (74 + Math.floor(i / 4) * 102) * k, 64 * k, 64 * k, 15 * k); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.28)"; rrect(g, 16 * k, 732 * k, 361 * k, 90 * k, 34 * k); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = ["#34c759", "#ffffff", "#34c759", "#fa3c55"][i]; rrect(g, (30 + i * 88) * k, 745 * k, 64 * k, 64 * k, 15 * k); g.fill(); }
};
/** after the switch is on (no words): a cloud with a tick, and a green switch */
export const synced: Page = (g, t) => {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); status(g);
  g.fillStyle = "#ffffff"; rrect(g, 36, 230, SW - 72, 150, 44); g.fill();
  g.fillStyle = "#d8d8de"; rrect(g, 80, 286, 300, 38, 19); g.fill();
  toggle(g, SW - 36 - 150, 305, 1);
  const cy = 760, b = 1 + 0.03 * Math.sin(t * 3);
  g.save(); g.translate(SW / 2, cy); g.scale(b, b);
  g.fillStyle = "#4aa3f0"; g.beginPath(); g.arc(-110, 30, 96, 0, Math.PI * 2); g.arc(14, -40, 138, 0, Math.PI * 2); g.arc(150, 34, 90, 0, Math.PI * 2); g.fill(); rrect(g, -200, 14, 440, 112, 56); g.fill();
  g.strokeStyle = "#ffffff"; g.lineWidth = 30; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(-50, 10); g.lineTo(-6, 54); g.lineTo(78, -40); g.stroke();
  g.restore();
};
