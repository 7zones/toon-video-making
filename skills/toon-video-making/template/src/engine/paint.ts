// Painted canvas textures for the 3D world (cached), sign faces and icon decals. All on-screen words use fonts with
// Vietnamese glyphs (Be Vietnam Pro, Baloo 2), loaded before anything is drawn (Reel3D.tsx waits for them).
import * as THREE from "three";
import { F } from "../lib/fonts";

export const INKC = "#1d1420";
export const rng = (seed: number) => {
  let s = (Math.abs(Math.floor(seed)) * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const hash = (k: string) => { let h = 7; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, repeat = true) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d")!, rng(hash(key)));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

const _c = new THREE.Color(), _h = { h: 0, s: 0, l: 0 };
/** colour jitter in HSL (lightness x(1 +- dv)) */
export const jit = (r: () => number, hex: string, dv = 0.08, dh = 4, ds = 0.1) => {
  _c.set(hex).getHSL(_h);
  const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _c.setHSL((_h.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _h.s * k(ds)), Math.min(0.97, _h.l * k(dv)));
  return "#" + _c.getHexString();
};
/** soft mottled paint: a base colour with large faint blotches and fine speckle */
export const mottle = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, base: string, amt = 0.06, n = 90) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 80;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const lt = r() < 0.5;
    gr.addColorStop(0, lt ? `rgba(255,255,255,${amt})` : `rgba(40,20,30,${amt})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); g.restore(); }
  }
  for (let i = 0; i < w * h / 180; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(30,20,30,0.05)"; g.fillRect(r() * w, r() * h, 2, 2); }
};

// ---------------- surfaces ----------------
export const tiles = (key: string, a: string, b: string, grout: string, n = 4) => ctex(key, 512, 512, (g, r) => {
  const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = jit(r, (i + j) % 2 ? a : b, 0.035, 2, 0.06); g.fillRect(i * s, j * s, s, s);
    const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s);
    gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(0,0,0,0.05)"); g.fillStyle = gr; g.fillRect(i * s, j * s, s, s);
  }
  g.strokeStyle = grout; g.lineWidth = 5;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
});
export const plaster = (key: string, base: string, amt = 0.07) => ctex(key, 512, 512, (g, r) => mottle(g, r, 512, 512, base, amt));
export const wood = (key: string, base: string, n = 6) => ctex(key, 512, 512, (g, r) => {
  const s = 512 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = jit(r, base, 0.08, 3, 0.1); g.fillRect(0, i * s, 512, s);
    g.strokeStyle = "rgba(60,30,15,0.18)"; g.lineWidth = 2;
    for (let k = 0; k < 5; k++) { const y = i * s + 6 + r() * (s - 12); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + k) * 3); g.stroke(); }
    g.fillStyle = "rgba(40,20,10,0.55)"; g.fillRect(0, i * s, 512, 3);
  }
});
export const fabric = (key: string, base: string) => ctex(key, 256, 256, (g, r) => {
  mottle(g, r, 256, 256, base, 0.05, 30);
  g.strokeStyle = "rgba(0,0,0,0.05)"; g.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
});
export const asphalt = () => ctex("asphalt", 512, 512, (g, r) => {
  mottle(g, r, 512, 512, "#5b5d66", 0.08, 70);
  for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.12)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
export const ashlar = (key: string, base: string) => ctex(key, 512, 512, (g, r) => {
  mottle(g, r, 512, 512, base, 0.05, 40);
  g.strokeStyle = "rgba(90,70,60,0.35)"; g.lineWidth = 3;
  for (let j = 0; j < 8; j++) {
    const y = j * 64; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
    for (let i = 0; i < 4; i++) { const x = (i * 128 + (j % 2) * 64) % 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
});
export const roofTiles = (key: string, base: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
    const x = i * 32 - (j % 2) * 16, y = j * 32;
    g.fillStyle = jit(r, base, 0.1, 3, 0.1); g.beginPath(); g.ellipse(x + 16, y + 20, 15, 14, 0, 0, Math.PI); g.fill();
    g.strokeStyle = "rgba(60,20,10,0.4)"; g.lineWidth = 2; g.stroke();
  }
});

// ---------------- text ----------------
export const font = (w: number, px: number, fam: "be" | "baloo" = "be") => `${w} ${px}px "${fam === "be" ? F.be : F.baloo}"`;
/** fits a line into maxW by shrinking the size; returns the size used */
export const fitText = (g: CanvasRenderingContext2D, text: string, w: number, px: number, maxW: number, fam: "be" | "baloo" = "be") => {
  let s = px;
  g.font = font(w, s, fam);
  while (g.measureText(text).width > maxW && s > 10) { s -= 1; g.font = font(w, s, fam); }
  return s;
};
export const rrect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
};

// ---------------- sign faces (unlit, so the words stay readable in any light) ----------------
/** a painted wooden board with lettering, lines centred */
export const boardTex = (key: string, lines: { t: string; c?: string }[], w = 1024, h = 300, bg = "#f6e7c4", rim = "#8a5a34") => ctex(key, w, h, (g, r) => {
  mottle(g, r, w, h, bg, 0.05, 40);
  g.lineWidth = 18; g.strokeStyle = rim; rrect(g, 9, 9, w - 18, h - 18, 30); g.stroke();
  g.lineWidth = 6; g.strokeStyle = INKC; rrect(g, 2, 2, w - 4, h - 4, 34); g.stroke();
  const n = lines.length, lh = (h - 70) / n;
  g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => {
    const s = fitText(g, l.t, 800, Math.min(150, lh * 0.95), w - 110, "baloo");
    g.font = font(800, s, "baloo");
    g.fillStyle = l.c ?? INKC;
    g.fillText(l.t, w / 2, 35 + lh * (i + 0.56));
  });
}, false);
export const padlock = (g: CanvasRenderingContext2D, x: number, y: number, s: number, col: string) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.lineWidth = 16; g.strokeStyle = INKC; g.beginPath(); g.arc(0, -34, 40, Math.PI, 0); g.lineTo(40, 0); g.moveTo(-40, 0); g.lineTo(-40, -34); g.stroke();
  g.lineWidth = 9; g.strokeStyle = "#9aa0a8"; g.beginPath(); g.arc(0, -34, 40, Math.PI, 0); g.lineTo(40, 0); g.moveTo(-40, 0); g.lineTo(-40, -34); g.stroke();
  rrect(g, -62, -10, 124, 96, 16); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = INKC; g.beginPath(); g.arc(0, 26, 12, 0, Math.PI * 2); g.fill(); g.fillRect(-5, 30, 10, 28);
  g.restore();
};
/** a coin emblem for the pediment (a generic money sign, no logo) */
export const coinTex = () => ctex("coin", 256, 256, (g) => {
  g.fillStyle = "#e9dfc9"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#e6b84a"; g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.fill();
  g.lineWidth = 10; g.strokeStyle = "#8f6a1e"; g.stroke();
  g.beginPath(); g.arc(128, 128, 70, 0, Math.PI * 2); g.lineWidth = 6; g.stroke();
}, false);
/** a cloud puff, painted */
export const cloudTex = (k: number) => ctex("cloud" + k, 512, 256, (g, r) => {
  const puffs = 6 + k;
  for (let i = 0; i < puffs; i++) {
    const x = 90 + r() * 330, y = 150 - r() * 50, rad = 50 + r() * 50;
    const gr = g.createRadialGradient(x - rad * 0.3, y - rad * 0.4, rad * 0.1, x, y, rad);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.75, "rgba(246,240,245,1)"); gr.addColorStop(1, "rgba(230,225,240,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
}, false);
/** a soft round contact shadow (multiplied onto the floor) */
export const blobTex = () => ctex("blob", 128, 128, (g) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  gr.addColorStop(0, "rgba(70,55,80,0.55)"); gr.addColorStop(0.55, "rgba(70,55,80,0.35)"); gr.addColorStop(1, "rgba(70,55,80,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
/** a window glass pane: sky reflection, frame bars */
export const glassTex = (key: string, warm: boolean) => ctex(key, 256, 384, (g) => {
  const gr = g.createLinearGradient(0, 0, 256, 384);
  if (warm) { gr.addColorStop(0, "#ffe3a8"); gr.addColorStop(1, "#f6b36a"); } else { gr.addColorStop(0, "#bcd8f0"); gr.addColorStop(1, "#7fa6cf"); }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(30, 0); g.lineTo(90, 0); g.lineTo(20, 140); g.lineTo(0, 140); g.lineTo(0, 60); g.closePath(); g.fill();
  g.strokeStyle = "#e9e4da"; g.lineWidth = 14; g.strokeRect(0, 0, 256, 384); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 384); g.moveTo(0, 192); g.lineTo(256, 192); g.stroke();
}, false);
/** a framed picture for the wall */
export const pictureTex = (k: number) => ctex("pic" + k, 256, 320, (g, r) => {
  const sky = ["#9fd3f2", "#ffd59a", "#c9e7c0"][k % 3];
  g.fillStyle = sky; g.fillRect(0, 0, 256, 320);
  g.fillStyle = ["#5fa36a", "#e07a5f", "#4f8fc0"][k % 3];
  g.beginPath(); g.moveTo(0, 320); g.lineTo(0, 200); g.quadraticCurveTo(80, 110, 150, 190); g.quadraticCurveTo(210, 140, 256, 170); g.lineTo(256, 320); g.fill();
  g.fillStyle = "#fff2b3"; g.beginPath(); g.arc(70 + r() * 120, 80, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#f3ead8"; g.lineWidth = 30; g.strokeRect(0, 0, 256, 320);
}, false);
/** a wall calendar page: one big day number */
export const calendarTex = () => ctex("calendar", 256, 320, (g) => {
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = "#d8413a"; g.fillRect(0, 0, 256, 80);
  g.fillStyle = "#d8413a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(800, 150, "be"); g.fillText("1", 128, 200);
}, false);
/** clock face (hands are 3D) */
export const clockTex = () => ctex("clock", 256, 256, (g) => {
  g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = INKC;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 ? 5 : 9, 0, Math.PI * 2); g.fill(); }
}, false);
