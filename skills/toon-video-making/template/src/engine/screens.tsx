// Real iPhone screens laid over the 3D world where the viewer has to act or recognise their own phone (the engine's
// overlay kit; the reel uses it in src/reel/screens.tsx). A screen grows out of the 3D phone's measured screen
// rectangle (an `At`, in 9:16 px) into a full-screen iPhone and shrinks back into it. Building blocks only: Phone,
// screenRect, useFull, Zoom, Dim, Rows, Home (the home screen and its icons), Root, General, Update, Auto (Cài đặt pages),
// Finger, Push, FromIcon. Whole screen sequences are the reel's own (src/reel/screens.tsx; the skill's examples/sample-reel has one, a Settings path). In 4:5, 1:1 and 16:9 the
// same screens open as a phone panel in the middle of the picture
// (its top 430 pt, where everything happens) over the dimmed room, since a full-width iPhone screen only makes sense in 9:16.
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { F } from "../lib/fonts";
import { StatusBar, NavTitle, Toggle, GLYPHS, Icon } from "../ios/IOS";
import * as THREE from "three";
import { ramp, smoother, easeOut, clamp, lerp, pop } from "./t";
import { CamAt, V3 } from "./camera";
import { viewFor } from "./view";
import { profileFor } from "./profile";

export const K = 1080 / 393; // iPhone points -> video px
export const sf = { fontFamily: F.inter } as const;
export const BLUE = "#007AFF", BG = "#F2F2F7", GREY = "#8E8E93", RED = "#E5322D";

/** a whole iPhone screen at full video width (393 x 852 pt); the frame shows its top 699 pt, the 3D phone all of it */
export const Phone: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = BG }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 393, height: 852, transform: `scale(${K})`, transformOrigin: "0 0", overflow: "hidden", background: bg, ...sf }}>{children}</div>
);
/** the full screen placed over the 3D phone's screen: z = 0 sits exactly on that screen (`at`: its top-left in 9:16 px
 *  and its scale), z = 1 is the open state (`Full`); the corners round like the phone's as it shrinks */
export type At = { x: number; y: number; s: number };
const _cam = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.1, 1200), _v = new THREE.Vector3();
/** where a 3D phone's screen is at time t, as an At in 9:16 px: its corners (top-left, top-right, bottom-left, in metres)
 *  projected through the story's camera; the overlay is centred on it and as wide as it */
export const screenRect = (camAt: CamAt, corners: V3[], t: number): At => {
  const c = camAt(t);
  _cam.fov = c.fov; _cam.position.set(...c.pos); _cam.up.set(0, 1, 0); _cam.lookAt(...c.look); if (c.roll) _cam.rotateZ(c.roll);
  _cam.updateProjectionMatrix(); _cam.updateMatrixWorld();
  const [tl, tr, bl] = corners.map((q) => { _v.set(q[0], q[1], q[2]).project(_cam); return [(_v.x + 1) * 540, (1 - _v.y) * 960]; });
  const s = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]) / 1080, cx = (tr[0] + bl[0]) / 2, cy = (tr[1] + bl[1]) / 2;
  return { x: cx - 540 * s, y: cy - (852 * K / 2) * s, s };
};
/** the open state: 9:16 fills the frame with the screen; another shape shows its top `crop` pt as a centred panel with
 *  rounded corners (r, in screen px before scaling) */
export type Full = At & { crop: number; r: number; tall: boolean };
const CROP = 430;
export const useFull = (): { full: Full; place: (a: At) => At } => {
  const { width: W, height: H } = useVideoConfig();
  const v = viewFor(W, H);
  const place = (a: At): At => ({ x: v.k * (a.x - v.ox), y: v.k * (a.y - v.oy), s: a.s * v.k });
  if (v.tall) return { full: { x: 0, y: 0, s: 1, crop: 852, r: 0, tall: true }, place };
  const [x0, y0, x1, y1] = profileFor(W, H).R;
  const ppt = Math.min((x1 - x0) / 393, (y1 - y0) / CROP);
  return { full: { x: (x0 + x1 - 393 * ppt) / 2, y: (y0 + y1 - CROP * ppt) / 2, s: ppt / K, crop: CROP, r: 44, tall: false }, place };
};
/** another shape: the room behind the panel blurs and darkens, so the 3D phone's own screen and signs read as background */
export const Dim: React.FC<{ o: number }> = ({ o }) => (o > 0 ? <AbsoluteFill style={{ background: "rgba(20,12,24,0.5)", backdropFilter: "blur(18px)", opacity: o }} /> : null);
export const Zoom: React.FC<{ z: number; at: At; full: Full; o?: number; dim?: number; clip?: string; children: React.ReactNode }> = ({ z, at, full, o = 1, dim = z, clip, children }) => (
  <>
    {!full.tall && <Dim o={dim * o} />}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 852 * K, opacity: o, transformOrigin: "0 0", transform: `translate(${lerp(at.x, full.x, z)}px, ${lerp(at.y, full.y, z)}px) scale(${lerp(at.s, full.s, z)})`, overflow: "hidden",
      clipPath: clip ?? `inset(0 0 ${(852 - lerp(852, full.crop, z)) * K}px 0 round ${lerp(55, full.r, z)}px)` }}>{children}</div>
  </>
);

// ---------------------------------------------------------------- settings rows
export type Row = { label: string; icon?: keyof typeof GLYPHS; bg?: string; value?: string; badge?: boolean; sw?: number; hl?: number };
export const Badge: React.FC = () => (
  <div style={{ width: 22, height: 22, borderRadius: 11, background: "#FF3B30", color: "#fff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", marginRight: 6 }}>1</div>
);
export const Chevron: React.FC = () => (
  <svg width="8" height="14" viewBox="0 0 8 14"><path d="M1.5 1.5L6.5 7l-5 5.5" stroke="#C4C4C7" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Rows: React.FC<{ top: number; rows: Row[] }> = ({ top, rows }) => (
  <div style={{ position: "absolute", left: 16, top, width: 361, background: "#fff", borderRadius: 26, overflow: "hidden" }}>
    {rows.map((r, i) => (
      <div key={r.label} style={{ position: "relative", height: 52, display: "flex", alignItems: "center", padding: "0 16px", gap: 14, background: r.hl ? `rgba(0,122,255,${0.16 * r.hl})` : "transparent" }}>
        {r.icon && <Icon bg={r.bg ?? GREY} glyph={GLYPHS[r.icon]} />}
        <div style={{ flex: 1, fontSize: 17, color: "#000", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{r.label}</div>
        {r.value && <div style={{ fontSize: 17, color: GREY, marginRight: 4 }}>{r.value}</div>}
        {r.badge && <Badge />}
        {r.sw !== undefined ? <Toggle on={r.sw} /> : <Chevron />}
        {i < rows.length - 1 && <div style={{ position: "absolute", left: r.icon ? 60 : 16, right: 0, bottom: 0, height: 0.6, background: "#C6C6C8" }} />}
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------- the home screen
export type App = { label: string; bg: string; glyph: React.ReactNode };
export const app = (bg: string, glyph: React.ReactNode) => ({ bg, glyph });
export const APPS: App[] = [
  { label: "Lịch", ...app("#fff", <><text x="32" y="20" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FF3B30" fontFamily={F.inter}>Thứ Ba</text><text x="32" y="52" textAnchor="middle" fontSize="32" fontWeight="300" fill="#000" fontFamily={F.inter}>1</text></>) },
  { label: "Ảnh", ...app("#fff", <>{["#FF9500", "#FFCC00", "#34C759", "#5AC8FA", "#AF52DE", "#FF2D55"].map((c, i) => <ellipse key={c} cx="32" cy="19" rx="6.5" ry="12" fill={c} opacity="0.85" transform={`rotate(${i * 60} 32 32)`} />)}</>) },
  { label: "Camera", ...app("#D1D1D6", <><rect x="13" y="22" width="38" height="25" rx="5" fill="#3A3A3C" /><rect x="25" y="17" width="14" height="7" rx="2" fill="#3A3A3C" /><circle cx="32" cy="34.5" r="8" fill="#8E8E93" stroke="#D1D1D6" strokeWidth="2.5" /></>) },
  { label: "Đồng hồ", ...app("#000", <><circle cx="32" cy="32" r="24" fill="#fff" /><path d="M32 17v15l9 6" stroke="#000" strokeWidth="2.6" fill="none" strokeLinecap="round" /><circle cx="32" cy="32" r="2.2" fill="#FF9500" /></>) },
  { label: "Thời tiết", ...app("#3A8DEB", <><circle cx="26" cy="26" r="9" fill="#FFD60A" /><path d="M22 46h22a8 8 0 0 0 0-16 11 11 0 0 0-21 3 6.5 6.5 0 0 0-1 13z" fill="#fff" /></>) },
  { label: "Cài đặt", ...app("linear-gradient(160deg,#B8B8BD,#77777C)", null) },
  { label: "Ghi chú", ...app("#fff", <><rect x="0" y="0" width="64" height="17" fill="#FFCC00" />{[28, 37, 46].map((y) => <rect key={y} x="10" y={y} width="44" height="2.4" rx="1.2" fill="#D1D1D6" />)}</>) },
  { label: "Lời nhắc", ...app("#fff", <>{[20, 32, 44].map((y, i) => <React.Fragment key={y}><circle cx="16" cy={y} r="4.5" fill={["#007AFF", "#FF3B30", "#FF9500"][i]} /><rect x="25" y={y - 1.2} width="27" height="2.4" rx="1.2" fill="#D1D1D6" /></React.Fragment>)}</>) },
  { label: "Bản đồ", ...app("#C9EBC2", <><path d="M-2 40L66 22" stroke="#fff" strokeWidth="9" /><path d="M24 -2L40 66" stroke="#FFD60A" strokeWidth="6" /><circle cx="44" cy="20" r="6" fill="#007AFF" stroke="#fff" strokeWidth="2.5" /></>) },
  { label: "Máy tính", ...app("#1C1C1E", <>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={17 + c * 15} cy={17 + r * 15} r="5.5" fill={c === 2 ? "#FF9F0A" : "#636366"} />))}</>) },
  { label: "Tệp", ...app("#fff", <path d="M12 21h14l4 5h22v22H12z" fill="#1E90FF" />) },
  { label: "Sức khỏe", ...app("#fff", <path d="M32 50S14 39 14 26a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z" fill="#FF2D55" />) },
];
export const DOCK = [
  app("linear-gradient(180deg,#5CF777,#0CBD2A)", <path d="M23 15c2-1 4 0 5 2l3 6c1 2 0 4-1 5l-3 2c2 5 6 9 11 11l2-3c1-1 3-2 5-1l6 3c2 1 3 3 2 5-2 5-6 7-11 6-12-3-21-12-24-24-1-5 1-9 5-12z" fill="#fff" />),
  app("#fff", <><circle cx="32" cy="32" r="23" fill="#1E90FF" /><path d="M41 23L35 35 23 41 29 29z" fill="#fff" /><path d="M41 23L35 35 29 29z" fill="#FF3B30" /></>),
  app("linear-gradient(180deg,#5CF777,#0CBD2A)", <path d="M32 14c-11 0-20 7-20 16 0 5 3 9 7 12-1 3-2 5-5 7 5 0 8-2 10-4 3 1 5 1 8 1 11 0 20-7 20-16S43 14 32 14z" fill="#fff" />),
  app("linear-gradient(180deg,#FF5E7A,#FA233B)", <path d="M27 18l16-4v24a5 5 0 1 1-3-4.6V22l-10 2.6V42a5 5 0 1 1-3-4.6z" fill="#fff" />),
];
/** the top-left of home-screen icon i (pt), four to a row */
export const cell = (i: number) => ({ x: 24 + (i % 4) * 92, y: 74 + Math.floor(i / 4) * 102 });
/** the centre of an app's icon on the home screen (pt) */
export const iconAt = (label: string, apps: App[] = APPS) => { const i = apps.findIndex((a) => a.label === label); return { x: cell(i).x + 32, y: cell(i).y + 32 }; };
/** the home screen; the app named `pressed` darkens while it is pressed, the app named `badge` carries a red "1".
 *  It is its own layer (zIndex 0), so its white status bar stays under an app that opens over it. */
export const Home: React.FC<{ press: number; apps?: App[]; pressed?: string; badge?: string }> = ({ press, apps = APPS, pressed = "Cài đặt", badge }) => (
  <div style={{ position: "absolute", inset: 0, zIndex: 0, background: "linear-gradient(170deg,#2F5FD0 0%,#7B4FD6 48%,#E0679A 100%)" }}>
    <StatusBar dark />
    {apps.map((a, i) => {
      const { x, y } = cell(i), set = a.label === "Cài đặt";
      return (
        <div key={a.label} style={{ position: "absolute", left: x - 6, top: y, width: 76, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative", width: 64, height: 64, borderRadius: 15, overflow: "hidden", background: a.bg, boxShadow: "0 2px 6px rgba(0,0,0,0.18)", filter: a.label === pressed && press > 0 ? `brightness(${1 - 0.35 * press})` : undefined }}>
            {set ? (
              <svg width="64" height="64" viewBox="0 0 20 20" style={{ transform: "scale(0.86)" }}>{GLYPHS.gear}</svg>
            ) : (
              <svg width="64" height="64" viewBox="0 0 64 64">{a.glyph}</svg>
            )}
          </div>
          {a.label === badge && <div style={{ position: "absolute", left: 58, top: -7, width: 24, height: 24, borderRadius: 12, background: "#FF3B30", color: "#fff", fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>}
          <div style={{ marginTop: 6, fontSize: 12.5, fontWeight: set ? 600 : 500, color: "#fff", whiteSpace: "nowrap", textShadow: "0 1px 3px rgba(0,0,0,0.35)" }}>{a.label}</div>
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 16, top: 732, width: 361, height: 90, borderRadius: 34, background: "rgba(255,255,255,0.28)" }} />
    {DOCK.map((d, i) => (
      <div key={i} style={{ position: "absolute", left: 30 + i * 88, top: 745, width: 64, height: 64, borderRadius: 15, overflow: "hidden", background: d.bg }}>
        <svg width="64" height="64" viewBox="0 0 64 64">{d.glyph}</svg>
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------- the Settings pages
export const Root: React.FC<{ hl: number }> = ({ hl }) => (
  <div style={{ position: "absolute", inset: 0, background: BG }}>
    <StatusBar />
    <NavTitle title="Cài đặt" />
    <Rows top={150} rows={[{ label: "Chế độ máy bay", icon: "plane", bg: "#FF9500", sw: 0 }, { label: "Wi-Fi", icon: "wifi", bg: BLUE, value: "Nhà" }]} />
    <Rows top={272} rows={[{ label: "Cài đặt chung", icon: "gear", badge: true, hl }, { label: "Trợ năng", icon: "hand", bg: BLUE }]} />
  </div>
);
export const General: React.FC<{ hl: number }> = ({ hl }) => (
  <div style={{ position: "absolute", inset: 0, background: BG }}>
    <StatusBar />
    <NavTitle title="Cài đặt chung" back="Cài đặt" />
    <Rows top={156} rows={[{ label: "Giới thiệu", icon: "info" }, { label: "Cập nhật phần mềm", icon: "update", badge: true, hl }]} />
    <Rows top={282} rows={[{ label: "Dung lượng iPhone", icon: "disk" }]} />
  </div>
);
export const Update: React.FC<{ hlNow: number; hlAuto: number; progress?: number }> = ({ hlNow, hlAuto, progress }) => (
  <div style={{ position: "absolute", inset: 0, background: BG }}>
    <StatusBar />
    <NavTitle title="Cập nhật phần mềm" back="Chung" large={false} />
    <Rows top={110} rows={[{ label: "Tự động cập nhật", value: "Tắt", hl: hlAuto }]} />
    <div style={{ position: "absolute", left: 16, top: 186, width: 361, background: "#fff", borderRadius: 26, padding: "22px 20px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 58, height: 58, borderRadius: 14, background: "linear-gradient(135deg,#5AC8FA,#007AFF 55%,#5856D6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="40" height="40" viewBox="0 0 20 20">{GLYPHS.gear}</svg>
        </div>
        <div>
          <div style={{ fontSize: 17, fontWeight: 600, color: "#000" }}>Bản cập nhật iOS</div>
          <div style={{ fontSize: 14, color: GREY, marginTop: 2 }}>Apple Inc.</div>
        </div>
      </div>
      <div style={{ fontSize: 15, color: "#3C3C43", lineHeight: 1.4, marginTop: 14 }}>Bản cập nhật này có các bản sửa lỗi bảo mật quan trọng.</div>
      {progress === undefined ? (
        <div style={{ marginTop: 18, height: 50, borderRadius: 25, background: hlNow > 0 ? "#0064DC" : BLUE, color: "#fff", fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.04 * hlNow})` }}>Cập nhật ngay</div>
      ) : (
        <div style={{ marginTop: 22, height: 46 }}>
          <div style={{ height: 6, borderRadius: 3, background: "#E5E5EA", overflow: "hidden" }}><div style={{ width: `${Math.round(progress * 100)}%`, height: "100%", background: BLUE }} /></div>
          <div style={{ fontSize: 14, color: GREY, marginTop: 10 }}>Đang tải về… {Math.round(progress * 100)}%</div>
        </div>
      )}
    </div>
  </div>
);
export const Auto: React.FC<{ a: number; b: number; ha: number; hb: number }> = ({ a, b, ha, hb }) => (
  <div style={{ position: "absolute", inset: 0, background: BG }}>
    <StatusBar />
    <NavTitle title="Tự động cập nhật" back="Quay lại" large={false} />
    <Rows top={120} rows={[{ label: "Tự động tải về", sw: a, hl: ha }, { label: "Tự động cài đặt", sw: b, hl: hb }]} />
    <div style={{ position: "absolute", left: 32, top: 236, width: 329, fontSize: 13, lineHeight: 1.35, color: "#6D6D72" }}>iPhone sẽ tự cài bản cập nhật qua đêm khi đang sạc và có kết nối Wi-Fi.</div>
  </div>
);

// ---------------------------------------------------------------- taps
/** a soft fingertip that settles just before the tap, presses on the word, then lifts; a ring spreads from the press */
export const Finger: React.FC<{ t: number; at: number; x: number; y: number; lead?: number }> = ({ t, at, x, y, lead = 0.4 }) => {
  const inn = ramp(t, at - lead, Math.min(0.3, 0.75 * lead), easeOut), out = ramp(t, at + 0.18, 0.25, smoother);
  const o = inn * (1 - out);
  const ring = clamp((t - at) / 0.45);
  return (
    <>
      {o > 0 && (() => {
        const down = Math.min(ramp(t, at - 0.06, 0.08), 1 - ramp(t, at + 0.1, 0.12));
        const r = 22 * (1 - 0.12 * down);
        return <div style={{ position: "absolute", left: x - r, top: y - r + (1 - inn) * 16, width: 2 * r, height: 2 * r, borderRadius: r, background: "rgba(255,255,255,0.5)", border: "2.5px solid rgba(0,0,0,0.22)", boxShadow: "0 6px 14px rgba(0,0,0,0.22)", opacity: o, zIndex: 40 }} />;
      })()}
      {ring > 0 && ring < 1 && (() => {
        const r = 22 + 30 * ring;
        return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `3px solid rgba(0,122,255,${0.6 * (1 - ring)})`, zIndex: 39 }} />;
      })()}
    </>
  );
};
/** the iOS push: the next page slides in from the right over the dimmed one */
export const Push: React.FC<{ p: number; from: React.ReactNode; to: React.ReactNode }> = ({ p, from, to }) => (
  <>
    {p < 1 && <div style={{ position: "absolute", inset: 0, transform: `translateX(${-110 * p}px)` }}>{from}{p > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.12 * p})` }} />}</div>}
    {p > 0 && <div style={{ position: "absolute", inset: 0, transform: `translateX(${393 * (1 - p)}px)`, boxShadow: "-8px 0 20px rgba(0,0,0,0.12)" }}>{to}</div>}
  </>
);

export const TAPS = { s2: { x: 268, y: 298 }, s3: { x: 268, y: 234 }, now: { x: 196, y: 361 }, auto: { x: 250, y: 136 }, bat: { x: 329, y: 146 }, hai: { x: 329, y: 198 } };
export const push = (t: number, at: number) => ramp(t, at + 0.15, 0.42, smoother);
export const lit = (t: number, at: number, until: number) => Math.min(ramp(t, at - 0.1, 0.12), 1 - ramp(t, until, 0.2));

/** an app opening out of its home-screen icon (open 0 -> 1); run backwards it closes into the icon */
export const FromIcon: React.FC<{ open: number; at: { x: number; y: number }; children: React.ReactNode }> = ({ open, at, children }) => {
  if (open <= 0) return null;
  const sc = lerp(64 / 393, 1, open);
  const ox = lerp(at.x, 196.5, open), oy = lerp(at.y, 426, open);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 393, height: 852, transform: `translate(${ox - 196.5}px, ${oy - 426}px) scale(${sc})`, borderRadius: lerp(15 / sc, 0, open), overflow: "hidden", opacity: clamp(open * 3) }}>
      {children}
    </div>
  );
};
