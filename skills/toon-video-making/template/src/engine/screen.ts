// What the big phone can show, drawn per frame on a 720 x 1480 canvas (the screen texture): the engine's kit of pages.
// A toon version of the real screens: big rows so a viewer on a phone can read them, the exact Vietnamese labels of iOS
// where it matters. Each page is made for its reel's moments (page(times) -> (g, t) => draw); the reel's story puts
// them in order (src/reel/story.ts).
import { ramp, clamp, smoother, easeOut, pop } from "./t";
import { font, rrect, fitText, padlock, INKC } from "./paint";

export const SW = 720, SH = 1480;
/** where each tap lands (canvas px): on the right part of a row, so its words stay readable under the finger */
export const TAP = { s1: [275, 492], s2: [618, 710], s3: [618, 570], now: [608, 430 + 370], auto: [618, 360], a: [600, 370], b: [600, 560] } as const;
export const R = 92; // screen corner radius
export const BLUE = "#0a84ff", GREEN = "#34c759", RED = "#ff3b30", GREY = "#8e8e93", BG = "#f2f2f7";

// ---------------- small parts ----------------
export type Page = (g: CanvasRenderingContext2D, t: number) => void;
export const status = (g: CanvasRenderingContext2D, dark = false) => {
  const c = dark ? "#fff" : "#111";
  g.fillStyle = c; g.font = font(700, 38); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("9:41", 88, 62);
  // dynamic island
  g.fillStyle = "#000"; rrect(g, SW / 2 - 110, 30, 220, 62, 31); g.fill();
  // signal + battery
  for (let i = 0; i < 4; i++) { g.fillStyle = c; rrect(g, 520 + i * 14, 72 - 10 - i * 7, 9, 12 + i * 7, 2); g.fill(); }
  g.strokeStyle = c; g.globalAlpha = 0.5; g.lineWidth = 3; rrect(g, 592, 50, 50, 26, 7); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = c; rrect(g, 597, 55, 38, 16, 4); g.fill();
};
export const gearPath = (g: CanvasRenderingContext2D, x: number, y: number, r: number, teeth = 8) => {
  g.beginPath();
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2, rr = i % 4 < 2 ? r : r * 0.8;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i) g.lineTo(px, py); else g.moveTo(px, py);
  }
  g.closePath();
  g.moveTo(x + r * 0.36, y); g.arc(x, y, r * 0.36, 0, Math.PI * 2, true);
};
export const icon = (g: CanvasRenderingContext2D, x: number, y: number, s: number, bg: string, glyph: (g: CanvasRenderingContext2D) => void) => {
  g.save(); g.translate(x, y);
  rrect(g, 0, 0, s, s, s * 0.24); g.fillStyle = bg; g.fill();
  g.translate(s / 2, s / 2); g.scale(s / 100, s / 100); glyph(g);
  g.restore();
};
export const G = {
  handset: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-41, 3); g.quadraticCurveTo(0, -31, 41, 3); g.quadraticCurveTo(46, 10, 41, 17); g.quadraticCurveTo(36, 23, 28, 20); g.lineTo(17, 16);
    g.quadraticCurveTo(12, 13, 13, 3); g.quadraticCurveTo(0, -3, -13, 3); g.quadraticCurveTo(-12, 13, -17, 16); g.lineTo(-28, 20); g.quadraticCurveTo(-36, 23, -41, 17); g.quadraticCurveTo(-46, 10, -41, 3); g.closePath(); g.fill();
  },
  gear: (g: CanvasRenderingContext2D) => { g.fillStyle = "#fff"; gearPath(g, 0, 0, 36, 9); g.fill("evenodd"); },
  bell: (g: CanvasRenderingContext2D) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-24, 16); g.quadraticCurveTo(-22, -30, 0, -32); g.quadraticCurveTo(22, -30, 24, 16); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 22, 8, 0, Math.PI * 2); g.fill(); },
  plane: (g: CanvasRenderingContext2D) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(0, -34); g.lineTo(6, -6); g.lineTo(34, 8); g.lineTo(6, 4); g.lineTo(4, 26); g.lineTo(14, 34); g.lineTo(-14, 34); g.lineTo(-4, 26); g.lineTo(-6, 4); g.lineTo(-34, 8); g.lineTo(-6, -6); g.closePath(); g.fill(); },
  hand: (g: CanvasRenderingContext2D) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 4, 22, 0, Math.PI * 2); g.fill(); g.fillRect(-20, -30, 10, 30); g.fillRect(-6, -36, 10, 36); g.fillRect(8, -30, 10, 30); },
  info: (g: CanvasRenderingContext2D) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -18, 7, 0, Math.PI * 2); g.fill(); g.fillRect(-6, -4, 12, 34); },
  update: (g: CanvasRenderingContext2D) => { g.strokeStyle = "#fff"; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 24, -2.6, 1.2); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(12, 30); g.lineTo(-4, 14); g.lineTo(-4, 40); g.closePath(); g.fill(); },
  disk: (g: CanvasRenderingContext2D) => { g.strokeStyle = "#fff"; g.lineWidth = 9; g.strokeRect(-24, -20, 48, 40); },
  clock: (g: CanvasRenderingContext2D) => { g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 26, 0, Math.PI * 2); g.moveTo(0, -14); g.lineTo(0, 0); g.lineTo(12, 8); g.stroke(); },
};
/** a round call button: a red one ends the call (handset lying down), a green one answers it (handset upright) */
export const callButton = (g: CanvasRenderingContext2D, x: number, y: number, r: number, kind: "end" | "answer") => {
  g.save(); g.translate(x, y); g.fillStyle = kind === "end" ? "#ff3b30" : "#34c759"; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.scale(r / 76, r / 76); if (kind === "answer") g.rotate(-2.36); G.handset(g); g.restore();
};
export const badge = (g: CanvasRenderingContext2D, x: number, y: number, r = 22) => {
  g.fillStyle = RED; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff"; g.font = font(700, r * 1.35); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("1", x, y + 2);
};
export const chevron = (g: CanvasRenderingContext2D, x: number, y: number) => {
  g.strokeStyle = "#c4c4c7"; g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 13, y); g.lineTo(x, y + 14); g.stroke();
};
export const toggle = (g: CanvasRenderingContext2D, x: number, y: number, p: number) => {
  const c = (a: number, b: number) => Math.round(a + (b - a) * p);
  g.fillStyle = `rgb(${c(222, 52)},${c(222, 199)},${c(226, 89)})`; rrect(g, x, y - 34, 116, 68, 34); g.fill();
  g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,0.25)"; g.shadowBlur = 8; g.shadowOffsetY = 3;
  g.beginPath(); g.arc(x + 34 + 48 * p, y, 29, 0, Math.PI * 2); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0;
};
export type Row = { label: string; icon?: keyof typeof G; bg?: string; badge?: boolean; value?: string; sw?: number; key?: string };
export const ROW = 140;
export const group = (g: CanvasRenderingContext2D, y: number, rows: Row[], hl?: string, hlA = 0) => {
  const x = 36, w = SW - 72;
  rrect(g, x, y, w, rows.length * ROW, 40); g.fillStyle = "#fff"; g.fill();
  g.save(); rrect(g, x, y, w, rows.length * ROW, 40); g.clip();
  rows.forEach((r, i) => {
    const ry = y + i * ROW;
    if (hl && r.key === hl && hlA > 0) { g.fillStyle = `rgba(10,132,255,${0.2 * hlA})`; g.fillRect(x, ry, w, ROW); }
    let tx = x + 34;
    if (r.icon) { icon(g, x + 24, ry + 36, 68, r.bg ?? GREY, G[r.icon]); tx = x + 112; }
    g.fillStyle = "#111"; g.textAlign = "left"; g.textBaseline = "middle";
    const maxW = (r.sw !== undefined ? x + w - 170 : x + w - 80) - tx - (r.badge ? 64 : 0) - (r.value ? 110 : 0);
    const s = fitText(g, r.label, 600, 54, maxW); g.font = font(600, s);
    g.fillText(r.label, tx, ry + ROW / 2 + 2);
    if (r.value) { g.fillStyle = GREY; g.textAlign = "right"; g.font = font(500, 50); g.fillText(r.value, x + w - 64, ry + ROW / 2 + 2); }
    if (r.badge) badge(g, x + w - 92, ry + ROW / 2, 27);
    if (r.sw !== undefined) toggle(g, x + w - 150, ry + ROW / 2, r.sw);
    else chevron(g, x + w - 52, ry + ROW / 2);
    if (i < rows.length - 1) { g.fillStyle = "#d6d6da"; g.fillRect(tx, ry + ROW - 2, x + w - tx, 2); }
  });
  g.restore();
};
export const title = (g: CanvasRenderingContext2D, text: string, back?: string, big = true) => {
  if (back) {
    g.strokeStyle = BLUE; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(64, 142); g.lineTo(42, 166); g.lineTo(64, 190); g.stroke();
    g.fillStyle = BLUE; g.font = font(500, 44); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(back, 80, 168);
  }
  g.fillStyle = "#000"; g.textBaseline = "alphabetic";
  if (big) { g.textAlign = "left"; const s = fitText(g, text, 800, 88, SW - 80); g.font = font(800, s); g.fillText(text, 40, back ? 296 : 262); }
  else { g.textAlign = "center"; const s = fitText(g, text, 700, 50, SW - 120); g.font = font(700, s); g.fillText(text, SW / 2, 250); }
};
export const tapRing = (g: CanvasRenderingContext2D, x: number, y: number, t: number, at: number) => {
  const p = clamp((t - at + 0.06) / 0.5);
  if (p <= 0 || p >= 1) return;
  g.fillStyle = `rgba(120,120,128,${0.35 * (1 - p)})`; g.beginPath(); g.arc(x, y, 40 + 60 * p, 0, Math.PI * 2); g.fill();
};
/** the home screen; Settings (with its red badge) is tapped at `s1` */
export const home = (s1: number): Page => (g, t) => {
  const wall = g.createLinearGradient(0, 0, SW, SH); wall.addColorStop(0, "#7fb2ff"); wall.addColorStop(0.55, "#b58cf0"); wall.addColorStop(1, "#ff9fb0");
  g.fillStyle = wall; g.fillRect(0, 0, SW, SH);
  status(g, true);
  const s = 132, gap = (SW - 4 * s) / 5;
  const cols = ["#34c759", "#ff9500", "#5ac8fa", "#ff2d55", "#af52de", "#ffcc00", "#30b0c7", "#ff6b3d", "#64d2ff", "#a2845e", "#32d74b"];
  let ci = 0;
  for (let i = 0; i < 16; i++) {
    const x = gap + (i % 4) * (s + gap), y = 190 + Math.floor(i / 4) * (s + 104);
    if (i === 5) { // Settings
      const p = clamp((t - s1 + 0.1) / 0.25), press = p > 0 && p < 1 ? 1 - 0.08 * Math.sin(Math.PI * p) : 1;
      g.save(); g.translate(x + s / 2, y + s / 2); g.scale(press, press); g.translate(-x - s / 2, -y - s / 2);
      icon(g, x, y, s, "#8e8e93", G.gear);
      g.restore();
      badge(g, x + s - 6, y + 6, 26);
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = font(700, 36); g.fillText("Cài đặt", x + s / 2, y + s + 46);
      // a soft glow ring so the eye finds it
      const glow = 0.5 + 0.5 * Math.sin(t * 6);
      if (t < s1 + 0.1) { g.strokeStyle = `rgba(255,255,255,${0.45 + 0.4 * glow})`; g.lineWidth = 8; rrect(g, x - 12, y - 12, s + 24, s + 24, 40); g.stroke(); }
      continue;
    }
    if (i >= 12) continue;
    icon(g, x, y, s, cols[ci++ % cols.length], (gg) => { gg.fillStyle = "rgba(255,255,255,0.9)"; gg.beginPath(); gg.arc(0, 0, 22 + (i % 3) * 6, 0, Math.PI * 2); gg.fill(); });
  }
  // dock
  g.fillStyle = "rgba(255,255,255,0.3)"; rrect(g, 28, SH - 240, SW - 56, 200, 64); g.fill();
  for (let i = 0; i < 4; i++) icon(g, gap + i * (s + gap), SH - 206, s, ["#34c759", "#0a84ff", "#ff9500", "#ff2d55"][i], (gg) => { gg.fillStyle = "rgba(255,255,255,0.9)"; gg.beginPath(); gg.arc(0, 0, 24, 0, Math.PI * 2); gg.fill(); });
  tapRing(g, gap + (s + gap) + s / 2, 190 + s + 104 + s / 2, t, s1);
};
/** Cài đặt; Cài đặt chung tapped at `s2` */
export const settingsRoot = (s2: number): Page => (g, t) => {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); status(g);
  title(g, "Cài đặt");
  group(g, 320, [{ label: "Chế độ máy bay", icon: "plane", bg: "#ff9500", sw: 0 }, { label: "Thông báo", icon: "bell", bg: "#ff3b30", key: "n" }]);
  const hl = Math.min(clamp((t - s2 + 0.12) / 0.12), 1 - clamp((t - s2 - 0.6) / 0.2));
  group(g, 640, [{ label: "Cài đặt chung", icon: "gear", bg: GREY, badge: true, key: "gen" }, { label: "Trợ năng", icon: "hand", bg: BLUE }], "gen", hl);
  tapRing(g, TAP.s2[0], TAP.s2[1], t, s2);
};
/** Cài đặt chung; Cập nhật phần mềm tapped at `s3` */
export const general = (s3: number): Page => (g, t) => {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); status(g);
  title(g, "Cài đặt chung", "Cài đặt");
  const hl = Math.min(clamp((t - s3 + 0.12) / 0.12), 1 - clamp((t - s3 - 0.6) / 0.2));
  group(g, 360, [{ label: "Giới thiệu", icon: "info", bg: GREY }, { label: "Cập nhật phần mềm", icon: "update", bg: GREY, badge: true, key: "upd" }], "upd", hl);
  group(g, 700, [{ label: "Dung lượng iPhone", icon: "disk", bg: GREY }]);
  tapRing(g, TAP.s3[0], TAP.s3[1], t, s3);
};
/** Cập nhật phần mềm: "Cập nhật ngay" tapped at `now`, the Tự động cập nhật row at `auto` */
export const swUpdate = (now: number, auto: number): Page => (g, t) => {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); status(g);
  title(g, "Cập nhật phần mềm", "Chung", false);
  const hl = Math.min(clamp((t - auto + 0.12) / 0.12), 1 - clamp((t - auto - 0.6) / 0.2));
  group(g, 290, [{ label: "Tự động cập nhật", value: "Tắt", key: "auto" }], "auto", hl);
  // the update card: what it is, then the button, all in the upper half of the screen
  const y = 430;
  g.fillStyle = "#fff"; rrect(g, 36, y, SW - 72, 470, 40); g.fill();
  const ig = g.createLinearGradient(70, y + 40, 210, y + 180); ig.addColorStop(0, "#5ac8fa"); ig.addColorStop(0.55, "#007aff"); ig.addColorStop(1, "#5856d6");
  g.fillStyle = ig; rrect(g, 66, y + 40, 132, 132, 32); g.fill();
  g.save(); g.translate(132, y + 106); g.scale(1.25, 1.25); G.gear(g); g.restore();
  g.fillStyle = "#111"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = font(700, 54); g.fillText("Bản cập nhật mới", 226, y + 84);
  g.fillStyle = GREY; g.font = font(500, 40); g.fillText("Bản sửa lỗi bảo mật", 226, y + 140);
  for (let i = 0; i < 2; i++) { g.fillStyle = "#e5e5ea"; rrect(g, 66, y + 206 + i * 46, i === 1 ? 320 : SW - 132, 22, 11); g.fill(); }
  const press = clamp((t - now + 0.1) / 0.14) * (1 - clamp((t - now - 0.2) / 0.2));
  const prog = ramp(t, now + 0.25, 2.4, (u) => u);
  if (t < now + 0.25) {
    g.save(); g.translate(SW / 2, y + 370); g.scale(1 - 0.05 * press, 1 - 0.05 * press);
    g.fillStyle = press > 0 ? "#0064dc" : BLUE; rrect(g, -(SW - 132) / 2, -55, SW - 132, 110, 55); g.fill();
    g.fillStyle = "#fff"; g.font = font(700, 54); g.textAlign = "center"; g.fillText("Cập nhật ngay", 0, 3);
    g.restore();
  } else {
    g.fillStyle = "#e5e5ea"; rrect(g, 66, y + 340, SW - 132, 18, 9); g.fill();
    g.fillStyle = BLUE; rrect(g, 66, y + 340, (SW - 132) * (0.04 + 0.96 * prog), 18, 9); g.fill();
    g.fillStyle = GREY; g.font = font(600, 44); g.textAlign = "left"; g.fillText(`Đang tải về… ${Math.round(4 + 96 * prog)}%`, 66, y + 412);
  }
  tapRing(g, TAP.now[0], TAP.now[1], t, now);
  tapRing(g, TAP.auto[0], TAP.auto[1], t, auto);
};
/** Tự động cập nhật: its two switches turn on at `a` and `b` */
export const autoPage = (at: number, bt: number): Page => (g, t) => {
  g.fillStyle = BG; g.fillRect(0, 0, SW, SH); status(g);
  title(g, "Tự động cập nhật", "Quay lại", false);
  const a = ramp(t, at, 0.35, smoother), b = ramp(t, bt, 0.35, smoother);
  const lit = (at: number) => Math.min(clamp((t - at + 0.1) / 0.12), 1 - clamp((t - at - 0.7) / 0.3));
  group(g, 300, [{ label: "Tự động tải về", sw: a, key: "a" }], "a", lit(at));
  group(g, 490, [{ label: "Tự động cài đặt", sw: b, key: "b" }], "b", lit(bt));
  tapRing(g, TAP.a[0], TAP.a[1], t, at);
  tapRing(g, TAP.b[0], TAP.b[1], t, bt);
};
/** a message thread (no words: the real message is told elsewhere) */
export const messages = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, SW, SH); status(g);
  g.fillStyle = "#f2f2f7"; g.fillRect(0, 100, SW, 150);
  g.fillStyle = "#c7c7cc"; g.beginPath(); g.arc(SW / 2, 175, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e9e9eb"; rrect(g, 36, 330, 560, 250, 44); g.fill();
  for (let i = 0; i < 3; i++) { g.fillStyle = i === 2 ? "#0a84ff" : "#8e8e93"; rrect(g, 76, 380 + i * 64, i === 2 ? 420 : 470, 28, 14); g.fill(); }
};

export const slide = (g: CanvasRenderingContext2D, t: number, at: number, from: Page, to: Page, dur = 0.42) => {
  const p = ramp(t, at, dur, smoother);
  if (p <= 0) { from(g, t); return; }
  if (p >= 1) { to(g, t); return; }
  g.save(); g.translate(-SW * 0.3 * p, 0); from(g, t); g.fillStyle = `rgba(0,0,0,${0.15 * p})`; g.fillRect(0, 0, SW, SH); g.restore();
  g.save(); g.translate(SW * (1 - p), 0); g.shadowColor = "rgba(0,0,0,0.3)"; g.shadowBlur = 30; to(g, t); g.restore();
};
export const fade = (g: CanvasRenderingContext2D, t: number, at: number, from: Page, to: Page, dur = 0.3) => {
  const p = ramp(t, at, dur, smoother);
  if (p < 1) from(g, t);
  if (p > 0) { g.globalAlpha = p; to(g, t); g.globalAlpha = 1; }
};

/** the screen's frame: clears it, clips the page to the rounded glass, then rims the glass */
export const glass = (g: CanvasRenderingContext2D, draw: () => void) => {
  g.clearRect(0, 0, SW, SH);
  g.save();
  rrect(g, 0, 0, SW, SH, R); g.clip();
  draw();
  g.restore();
  // glass edge
  g.strokeStyle = "rgba(0,0,0,0.85)"; g.lineWidth = 6; rrect(g, 3, 3, SW - 6, SH - 6, R - 3); g.stroke();
};
