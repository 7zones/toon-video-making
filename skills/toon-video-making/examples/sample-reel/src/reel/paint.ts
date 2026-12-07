// This reel's own painted textures (cached): the photo cards, the water, the things under it, the small signs.
import * as THREE from "three";
import { ctex, font, rrect, INKC, mottle } from "../engine/paint";

const INK = INKC;
/** how many different photos there are */
export const PHOTOS = 4;

/** the picture inside photo k, drawn into the box (x, y, w, h): family moments, no words */
export const drawPicture = (g: CanvasRenderingContext2D, k: number, x: number, y: number, w: number, h: number) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); g.scale(w / 200, h / 200);
  g.lineJoin = "round"; g.lineCap = "round";
  const head = (cx: number, cy: number, r: number, skin: string) => { g.fillStyle = skin; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.stroke(); };
  const smile = (cx: number, cy: number, r: number) => {
    g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * r * 0.36, cy - r * 0.1, r * 0.09, r * 0.14, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.arc(cx, cy + r * 0.18, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  };
  if (k % PHOTOS === 0) {
    // the girl, laughing, a blue sky and a balloon
    const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#7cc4f2"); sky.addColorStop(1, "#cfeafc"); g.fillStyle = sky; g.fillRect(0, 0, 200, 200);
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(152, 82); g.quadraticCurveTo(140, 130, 150, 200); g.stroke();
    g.fillStyle = "#ff6b5e"; g.lineWidth = 5; g.beginPath(); g.ellipse(152, 50, 26, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#f2c230"; g.lineWidth = 5; g.beginPath(); g.moveTo(34, 200); g.quadraticCurveTo(40, 150, 86, 150); g.quadraticCurveTo(132, 150, 138, 200); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#3a2a22"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(86 + s * 48, 104, 13, 18, s * 0.5, 0, Math.PI * 2); g.fill(); }
    head(86, 108, 42, "#f6dcc4"); g.fillStyle = "#3a2a22"; g.beginPath(); g.arc(86, 96, 42, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(86, 76, 44, 92); g.fill();
    smile(86, 114, 42);
  } else if (k % PHOTOS === 1) {
    // the lake at sunset
    const sky = g.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, "#ff9a62"); sky.addColorStop(1, "#ffd98a"); g.fillStyle = sky; g.fillRect(0, 0, 200, 120);
    g.fillStyle = "#fff2b0"; g.beginPath(); g.arc(100, 112, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#7b5a8c"; g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(40, 70, 90, 118); g.quadraticCurveTo(140, 84, 200, 120); g.closePath(); g.fill();
    g.fillStyle = "#3f7fa8"; g.fillRect(0, 118, 200, 82);
    g.fillStyle = "#ffe9a0"; for (let i = 0; i < 6; i++) g.fillRect(76 - i * 6, 128 + i * 12, 48 + i * 12, 5);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 119); g.lineTo(200, 119); g.stroke();
  } else if (k % PHOTOS === 2) {
    // a birthday cake
    g.fillStyle = "#ffd0dc"; g.fillRect(0, 0, 200, 200);
    g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(20 + ((i * 53) % 170), 20 + ((i * 37) % 70), 5, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 5;
    g.fillStyle = "#fff6e6"; rrect(g, 46, 104, 108, 66, 12); g.fill(); g.stroke();
    g.fillStyle = "#ff7e8e"; g.beginPath(); g.moveTo(46, 118); for (let i = 0; i < 6; i++) g.quadraticCurveTo(55 + i * 18, 140, 64 + i * 18, 118); g.lineTo(154, 104); g.lineTo(46, 104); g.closePath(); g.fill(); g.stroke();
    for (const cx of [72, 100, 128]) { g.fillStyle = "#6fb6ef"; g.fillRect(cx - 5, 72, 10, 32); g.strokeRect(cx - 5, 72, 10, 32); g.fillStyle = "#ffc93c"; g.beginPath(); g.ellipse(cx, 60, 7, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
    g.fillStyle = "#e9a04e"; rrect(g, 30, 170, 140, 12, 6); g.fill(); g.stroke();
  } else {
    // the two of them, heads together, green hills
    const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#9fd8f0"); sky.addColorStop(1, "#e4f6e0"); g.fillStyle = sky; g.fillRect(0, 0, 200, 200);
    g.fillStyle = "#6cba6a"; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(60, 96, 120, 140); g.quadraticCurveTo(160, 116, 200, 140); g.lineTo(200, 200); g.lineTo(0, 200); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5;
    g.fillStyle = "#2f9c95"; g.beginPath(); g.moveTo(8, 200); g.quadraticCurveTo(14, 150, 66, 150); g.quadraticCurveTo(112, 150, 118, 200); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#f2c230"; g.beginPath(); g.moveTo(104, 200); g.quadraticCurveTo(108, 164, 142, 164); g.quadraticCurveTo(178, 164, 182, 200); g.closePath(); g.fill(); g.stroke();
    head(64, 104, 44, "#f0d2b4"); smile(64, 110, 44);
    g.fillStyle = "#e8cf8e"; g.beginPath(); g.ellipse(64, 68, 62, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.ellipse(64, 60, 34, 22, 0, Math.PI, 0); g.fill(); g.stroke();
    head(142, 128, 34, "#f6dcc4"); g.fillStyle = "#3a2a22"; g.beginPath(); g.arc(142, 118, 34, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(142, 102, 108, 116); g.fill(); smile(142, 132, 34);
  }
  g.restore();
};

/** a printed photo: a white border (wider at the foot), the picture, a thin ink edge */
export const photoTex = (k: number) => ctex("photo" + (k % PHOTOS), 256, 300, (g) => {
  g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 256, 300);
  drawPicture(g, k, 18, 18, 220, 220);
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(18, 18, 220, 220);
  g.lineWidth = 8; g.strokeRect(4, 4, 248, 292);
}, false);
export const photoBack = () => ctex("photoBack", 64, 64, (g) => { g.fillStyle = "#f1ece0"; g.fillRect(0, 0, 64, 64); g.strokeStyle = "rgba(0,0,0,0.08)"; g.lineWidth = 2; for (let i = 8; i < 64; i += 12) { g.beginPath(); g.moveTo(8, i); g.lineTo(56, i); g.stroke(); } }, false);

/** a soft round glow (white; tint it with the material's colour) */
export const glowTex = () => ctex("glowS", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
/** a ripple ring lying on the water */
export const ringTex = () => ctex("ripple", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 108, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 84, 0, Math.PI * 2); g.stroke();
}, false);
/** a bubble: a thin ring with a highlight */
export const bubbleTex = () => ctex("bubble", 96, 96, (g) => {
  g.clearRect(0, 0, 96, 96);
  g.fillStyle = "rgba(210,245,255,0.28)"; g.beginPath(); g.arc(48, 48, 38, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(240,252,255,0.95)"; g.lineWidth = 7; g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.arc(48, 48, 24, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
}, false);
/** a four-point sparkle */
export const sparkTex = () => ctex("spark", 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128); g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = "round";
  g.beginPath(); g.moveTo(64, 8); g.quadraticCurveTo(70, 58, 120, 64); g.quadraticCurveTo(70, 70, 64, 120); g.quadraticCurveTo(58, 70, 8, 64); g.quadraticCurveTo(58, 58, 64, 8); g.closePath(); g.fill(); g.stroke();
}, false);
/** network arcs on a round white badge (a generic "online" sign) */
export const netTex = () => ctex("net", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#2f9ee8"; g.lineCap = "round"; g.lineWidth = 18;
  for (const r of [34, 64, 94]) { g.beginPath(); g.arc(128, 178, r, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); }
  g.fillStyle = "#2f9ee8"; g.beginPath(); g.arc(128, 178, 13, 0, Math.PI * 2); g.fill();
}, false);
/** a green tick on a round badge */
export const tickTex = () => ctex("tickS", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#2fbf6b"; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#ffffff"; g.lineWidth = 30; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(74, 132); g.lineTo(114, 170); g.lineTo(186, 92); g.stroke();
}, false);
/** the tag that hangs under the cloud */
export const tagTex = (text: string) => ctex("tag" + text, 640, 220, (g) => {
  g.clearRect(0, 0, 640, 220);
  g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 12; rrect(g, 8, 8, 624, 204, 60); g.fill(); g.stroke();
  g.fillStyle = "#1c6fc4"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(800, 118, "baloo"); g.fillText(text, 320, 118);
}, false);
/** a bird far off: two wing strokes */
export const birdTex = () => ctex("bird", 128, 64, (g) => {
  g.clearRect(0, 0, 128, 64); g.strokeStyle = "#3a2f3a"; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(10, 30); g.quadraticCurveTo(38, 4, 64, 36); g.quadraticCurveTo(90, 4, 118, 30); g.stroke();
}, false);

// ---------------- the lake ----------------
/** the water's surface: a flat tint with soft lighter streaks (tiles) */
export const waterTex = () => ctex("water", 512, 512, (g, r) => {
  mottle(g, r, 512, 512, "#ffffff", 0.05, 50);
  g.lineCap = "round";
  for (let i = 0; i < 120; i++) {
    const x = r() * 512, y = r() * 512, w = 30 + r() * 90;
    g.strokeStyle = r() < 0.55 ? "rgba(255,255,255,0.6)" : "rgba(30,70,120,0.24)"; g.lineWidth = 3 + r() * 4;
    for (const dx of [-512, 0, 512]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + w / 2, y - 4, x + dx + w, y); g.stroke(); }
  }
});
/** a lotus leaf from above: a disc with a notch and veins */
export const leafTex = () => ctex("lotusLeaf", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#4f9f62"; g.strokeStyle = "#2c5a3a"; g.lineWidth = 8; g.lineJoin = "round";
  g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 116, 0.18, Math.PI * 2 - 0.18); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(30,80,50,0.45)"; g.lineWidth = 4;
  for (let i = 1; i < 9; i++) { const a = 0.18 + (i / 9) * (Math.PI * 2 - 0.36); g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.stroke(); }
}, false);

// ---------------- under the water ----------------
/** the water all around, from the bright surface down to the deep (inside of a sphere) */
export const deepTex = () => ctex("deep", 2048, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#bff3ee"); gr.addColorStop(0.2, "#7fdcdc"); gr.addColorStop(0.42, "#3fb2c2"); gr.addColorStop(0.62, "#238aa6"); gr.addColorStop(1, "#14607f");
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  // slanting bands of light from the surface
  for (let i = 0; i < 26; i++) {
    const x = r() * 2048, w = 22 + r() * 46;
    const lg = g.createLinearGradient(0, 0, 0, 330); lg.addColorStop(0, "rgba(235,255,250,0.34)"); lg.addColorStop(1, "rgba(235,255,250,0)");
    g.fillStyle = lg;
    for (const dx of [-2048, 0, 2048]) { g.beginPath(); g.moveTo(x + dx, 0); g.lineTo(x + dx + w, 0); g.lineTo(x + dx + w - 70, 330); g.lineTo(x + dx - 70, 330); g.closePath(); g.fill(); }
  }
  // far weed beds and rocks, two rows fading with distance
  for (const [n, y0, hh, col] of [[70, 296, 34, "rgba(22,104,132,0.5)"], [50, 304, 56, "rgba(16,88,116,0.7)"]] as [number, number, number, string][]) {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const x = r() * 2048, h = hh * (0.35 + 0.65 * r()), w = 10 + r() * 16, lean = (r() - 0.5) * 26;
      for (const dx of [-2048, 0, 2048]) {
        g.beginPath(); g.moveTo(x + dx - w, y0 + 30); g.quadraticCurveTo(x + dx - w * 0.6 + lean * 0.4, y0 - h * 0.5, x + dx + lean, y0 - h); g.quadraticCurveTo(x + dx + w * 0.6 + lean * 0.4, y0 - h * 0.5, x + dx + w, y0 + 30); g.closePath(); g.fill();
        if (i % 5 === 0) { g.beginPath(); g.ellipse(x + dx + 40, y0 + 8, 46 + 30 * r(), 20 + 12 * r(), 0, 0, Math.PI * 2); g.fill(); }
      }
    }
    g.fillRect(0, y0 + 26, 2048, 512 - y0);
  }
}, false);
/** the lake bed: pale sand in the middle fading into the deep water colour, with ripple marks and pebbles */
export const bedTex = () => ctex("bed", 1024, 1024, (g, r) => {
  g.fillStyle = "#1f7f9c"; g.fillRect(0, 0, 1024, 1024);
  const gr = g.createRadialGradient(512, 512, 30, 512, 512, 500);
  gr.addColorStop(0, "#bfd9b4"); gr.addColorStop(0.3, "#8fc4b0"); gr.addColorStop(0.62, "#4aa3ae"); gr.addColorStop(1, "rgba(31,127,156,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  g.lineCap = "round";
  for (let i = 0; i < 160; i++) {
    const a = r() * Math.PI * 2, d = r() * 330, x = 512 + Math.cos(a) * d, y = 512 + Math.sin(a) * d, w = 14 + r() * 40;
    g.strokeStyle = r() < 0.5 ? "rgba(255,255,255,0.22)" : "rgba(20,80,90,0.2)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke();
  }
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = r() * 300; g.fillStyle = r() < 0.5 ? "rgba(60,120,120,0.5)" : "rgba(230,240,220,0.5)"; g.beginPath(); g.ellipse(512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 3 + r() * 5, 2 + r() * 3, 0, 0, Math.PI * 2); g.fill(); }
}, false);
/** a shaft of light coming down through the water */
export const shaftTex = () => ctex("shaft", 64, 256, (g) => {
  g.clearRect(0, 0, 64, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(22, 0); g.lineTo(42, 0); g.lineTo(64, 256); g.lineTo(0, 256); g.closePath(); g.fill();
}, false);
/** a little lake fish, facing right (tail flick f = -1..1) */
export const drawFish = (g: CanvasRenderingContext2D, col: string, f: number) => {
  g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 7;
  g.fillStyle = col; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-118, -34 + 16 * f); g.lineTo(-108, 0); g.lineTo(-118, 34 + 16 * f); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 78, 42, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(6, 16, 56, 16, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-14, -40); g.quadraticCurveTo(6, -70, 26, -38); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(44, -8, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(47, -8, 5.5, 0, Math.PI * 2); g.fill();
};
/** a shoal of small fish, heads to the right; f flips their tails */
export const drawShoal = (g: CanvasRenderingContext2D, f: number) => {
  const cols = ["#ffd166", "#f7b267", "#ffe29a"];
  [[-250, -40], [-150, 50], [-90, -70], [0, 10], [70, 80], [110, -50], [200, 30], [260, -30], [-10, -110], [-200, 100], [160, 110]].forEach(([x, y], i) => {
    g.save(); g.translate(x, y + 5 * Math.sin(i * 2.1 + f)); g.scale(0.36, 0.36); drawFish(g, cols[i % 3], i % 2 ? f : -f); g.restore();
  });
};
export const tint = (m: THREE.Material, r: number, gg: number, b: number) => (m as THREE.MeshBasicMaterial).color.setRGB(r, gg, b);
