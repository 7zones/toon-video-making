// This reel's real iPhone screens (line e): where the switch is. They grow out of the second phone in his hand and
// shrink back into it: the home screen, Cài đặt, his name, iCloud, Ảnh, and the switch "Đồng bộ hóa iPhone này" turning
// on, one tap of his thumb on each word. The screens are simplified on purpose (docs/facts.md): only the labels Apple's support
// pages give are written; every other row is a blank bar, and the name row says "Tên của bạn".
// Everything that matters sits in the screen's top 430 pt (the other shapes show only that part).
import React from "react";
import { StatusBar, Toggle, GLYPHS } from "../ios/IOS";
import { ramp, smoother, clamp, lerp } from "../engine/t";
import { INKC } from "../engine/paint";
import { Phone, Zoom, useFull, At, screenRect, sf, BG, BLUE, APPS, DOCK, iconAt, FromIcon, Push, push, lit, Chevron } from "../engine/screens";
import { T } from "./t";
import { Z, camAt } from "./story";
import { PH2 } from "./set";

const onHand = (t: number): At => screenRect(camAt, [PH2.screenPt(0, 0, 0), PH2.screenPt(1, 0, 0), PH2.screenPt(0, 1, 0)], t);
const BAR = "#DEDEE3", NAME = "Tên của bạn";

// ---------------------------------------------------------------- small parts
/** this reel's home screen: the engine's icons, with a white ring on Cài đặt until it is pressed (the engine's `Home`
 *  is the plain one). It is its own layer (zIndex 0), so its white status bar stays under the app that opens over it */
const HomeScreen: React.FC<{ press: number }> = ({ press }) => (
  <div style={{ position: "absolute", inset: 0, zIndex: 0, background: "linear-gradient(170deg,#2F5FD0 0%,#7B4FD6 48%,#E0679A 100%)" }}>
    <StatusBar dark />
    {APPS.map((a) => {
      const c = iconAt(a.label), set = a.label === "Cài đặt";
      return (
        <div key={a.label} style={{ position: "absolute", left: c.x - 38, top: c.y - 32, width: 76, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 15, overflow: "hidden", background: a.bg, boxShadow: set ? `0 0 0 ${3 * (1 - press)}px rgba(255,255,255,0.85), 0 2px 6px rgba(0,0,0,0.18)` : "0 2px 6px rgba(0,0,0,0.18)", filter: set && press > 0 ? `brightness(${1 - 0.35 * press})` : undefined }}>
            {set ? <svg width="64" height="64" viewBox="0 0 20 20" style={{ transform: "scale(0.86)" }}>{GLYPHS.gear}</svg> : <svg width="64" height="64" viewBox="0 0 64 64">{a.glyph}</svg>}
          </div>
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
/** a plain person picture */
const Avatar: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 60 60" style={{ flex: "0 0 auto" }}>
    <defs><clipPath id="av"><circle cx="30" cy="30" r="30" /></clipPath></defs>
    <circle cx="30" cy="30" r="30" fill="#B9C2D0" />
    <g clipPath="url(#av)" fill="#fff"><circle cx="30" cy="23" r="11" /><ellipse cx="30" cy="54" rx="21" ry="17" /></g>
  </svg>
);
type R = { label?: string; icon?: React.ReactNode; tile?: string; w?: number; sw?: number; hl?: number };
/** a group of rows: a row with a label is a real one; a row without is a blank bar (not shown in detail) */
const Group: React.FC<{ top: number; rows: R[] }> = ({ top, rows }) => (
  <div style={{ position: "absolute", left: 16, top, width: 361, background: "#fff", borderRadius: 26, overflow: "hidden" }}>
    {rows.map((r, i) => (
      <div key={i} style={{ position: "relative", height: 52, display: "flex", alignItems: "center", padding: "0 16px", gap: 14, background: r.hl ? `rgba(0,122,255,${0.16 * r.hl})` : "transparent" }}>
        {(r.icon || r.tile) && <div style={{ width: 30, height: 30, borderRadius: 8, background: r.tile ?? "#fff", boxShadow: r.icon && !r.tile ? "inset 0 0 0 0.6px #D1D1D6" : undefined, display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto", overflow: "hidden" }}>{r.icon}</div>}
        {r.label ? <div style={{ flex: 1, fontSize: 17, color: "#000", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{r.label}</div>
          : <div style={{ flex: 1 }}><div style={{ width: r.w ?? 120, height: 11, borderRadius: 6, background: BAR }} /></div>}
        {r.sw !== undefined ? <Toggle on={r.sw} /> : <Chevron />}
        {i < rows.length - 1 && <div style={{ position: "absolute", left: r.icon || r.tile ? 60 : 16, right: 0, bottom: 0, height: 0.6, background: "#C6C6C8" }} />}
      </div>
    ))}
  </div>
);
const Back: React.FC = () => (
  <svg style={{ position: "absolute", left: 16, top: 62 }} width="13" height="21" viewBox="0 0 13 21"><path d="M11 2L2.5 10.5 11 19" stroke={BLUE} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Title: React.FC<{ children: string }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, width: 393, top: 63, textAlign: "center", fontSize: 17, fontWeight: 600, color: "#000" }}>{children}</div>
);
const cloudIcon = <svg width="24" height="24" viewBox="0 0 24 24"><path d="M6.6 18.5a4.3 4.3 0 0 1-.5-8.57 5.6 5.6 0 0 1 10.82-1.2A4.9 4.9 0 0 1 17.4 18.5z" fill="#3B9BF5" /></svg>;
const photosIcon = <svg width="26" height="26" viewBox="0 0 64 64">{APPS.find((a) => a.label === "Ảnh")!.glyph}</svg>;
const page: React.CSSProperties = { position: "absolute", inset: 0, background: BG };

// ---------------------------------------------------------------- the four pages
/** Cài đặt: the name row at the top */
const Root: React.FC<{ hl: number }> = ({ hl }) => (
  <div style={page}>
    <StatusBar />
    <div style={{ position: "absolute", left: 20, top: 88, fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em", color: "#000" }}>Cài đặt</div>
    <div style={{ position: "absolute", left: 16, top: 146, width: 361, height: 84, borderRadius: 26, background: "#fff", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,122,255,${0.16 * hl})` }} />
      <div style={{ position: "relative", height: 84, display: "flex", alignItems: "center", padding: "0 16px", gap: 14 }}>
        <Avatar s={58} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 21, fontWeight: 600, color: "#000", letterSpacing: "-0.01em" }}>{NAME}</div>
          <div style={{ width: 168, height: 10, borderRadius: 5, background: BAR, marginTop: 9 }} />
        </div>
        <Chevron />
      </div>
    </div>
    <Group top={250} rows={[{ tile: "#FF9500", w: 132 }, { tile: BLUE, w: 64 }, { tile: BLUE, w: 96 }]} />
    <Group top={426} rows={[{ tile: "#8E8E93", w: 118 }, { tile: BLUE, w: 84 }, { tile: "#FF3B30", w: 104 }, { tile: "#34C759", w: 70 }]} />
  </div>
);
/** his account: the iCloud row */
const Account: React.FC<{ hl: number }> = ({ hl }) => (
  <div style={page}>
    <StatusBar />
    <Back />
    <div style={{ position: "absolute", left: 0, width: 393, top: 92, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Avatar s={84} />
      <div style={{ fontSize: 24, fontWeight: 700, color: "#000", marginTop: 8, letterSpacing: "-0.01em" }}>{NAME}</div>
      <div style={{ width: 150, height: 10, borderRadius: 5, background: BAR, marginTop: 8 }} />
    </div>
    <Group top={250} rows={[{ tile: "#8E8E93", w: 140 }]} />
    <Group top={322} rows={[{ label: "iCloud", icon: cloudIcon, hl }, { tile: "#5AC8FA", w: 92 }, { tile: "#34C759", w: 56 }]} />
    <Group top={498} rows={[{ tile: "#C7C7CC", w: 150 }, { tile: "#C7C7CC", w: 110 }]} />
  </div>
);
/** iCloud: the Ảnh row */
const ICloud: React.FC<{ hl: number }> = ({ hl }) => (
  <div style={page}>
    <StatusBar />
    <Back />
    <Title>iCloud</Title>
    <Group top={112} rows={[{ label: "Ảnh", icon: photosIcon, hl }, { tile: "#5AC8FA", w: 74 }, { tile: "#FFCC00", w: 96 }, { tile: "#34C759", w: 84 }]} />
    <Group top={340} rows={[{ tile: "#C7C7CC", w: 128 }, { tile: "#C7C7CC", w: 90 }]} />
  </div>
);
/** Ảnh: the switch, turning on (a ring marks it once it is on) */
const Photos: React.FC<{ on: number; hl: number; ring: number; t: number }> = ({ on, hl, ring, t }) => (
  <div style={page}>
    <StatusBar />
    <Back />
    <Title>Ảnh</Title>
    <Group top={112} rows={[{ label: "Đồng bộ hóa iPhone này", sw: on, hl }]} />
    {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 32, top: 178 + i * 18, width: i ? 210 : 300, height: 9, borderRadius: 5, background: "#D4D4DA" }} />)}
    <Group top={232} rows={[{ w: 150, sw: 0 }, { w: 108 }]} />
    <Group top={360} rows={[{ w: 132 }]} />
    {ring > 0 && (
      <svg style={{ position: "absolute", left: 280, top: 112, overflow: "visible", transform: `scale(${ring >= 1 ? 1 + 0.05 * Math.sin((t - T.dong) * 8) : 1})`, transformOrigin: "49px 26px" }} width="98" height="52" viewBox="0 0 98 52">
        <ellipse cx="49" cy="26" rx="45" ry="22" fill="none" stroke="#34C759" strokeWidth="3.5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ring} transform="rotate(-3 49 26)" />
      </svg>
    )}
  </div>
);

// ---------------------------------------------------------------- the sequence
/** where each tap lands (pt), when, and the thumb's angle there (deg from upright; it comes in from the lower right):
 *  on the right part of each row, so the words stay readable */
const ICON = iconAt("Cài đặt");
type Tap = { at: number; x: number; y: number; A: number };
const TAPS: Tap[] = [
  { at: T.cai + 0.07, x: ICON.x + 6, y: ICON.y - 8, A: 80 },
  { at: T.ten + 0.07, x: 272, y: 190, A: 62 },
  { at: T.eCloud + 0.07, x: 272, y: 341, A: 82 },
  { at: T.eAnh + 0.07, x: 272, y: 138, A: 60 },
  { at: T.dong + 0.07, x: 340, y: 144, A: 54 },
];
/** the thumb's path: [time, tip x, tip y, angle]. It waits a little back from each spot, presses, and pulls back out
 *  of the way at once, so the row it pressed and the switch stay in view; after the last tap it stays under the switch */
const axis = (A: number) => [Math.sin((A * Math.PI) / 180), Math.cos((A * Math.PI) / 180)];
const PATH: number[][] = [[Z.zin + 0.36, 500, 236, 84]];
TAPS.forEach((p, i) => {
  const [dx, dy] = axis(p.A), last = i === TAPS.length - 1;
  PATH.push([p.at - 0.4, p.x + dx * 46, p.y + dy * 46, p.A], [p.at - 0.07, p.x, p.y, p.A], [p.at + 0.07, p.x, p.y, p.A]);
  PATH.push(last ? [p.at + 0.36, 318, 226, 63] : [p.at + 0.3, p.x + dx * 58, p.y + dy * 58, p.A + 3]);
});
PATH.push([Z.zout - 0.12, 318, 226, 63], [Z.zout + 0.3, 500, 300, 70]);
/** his right thumb: between taps it circles a little over the spot it is about to press */
const Thumb: React.FC<{ t: number }> = ({ t }) => {
  if (t <= PATH[0][0] || t >= PATH[PATH.length - 1][0]) return null;
  let j = 0;
  while (j < PATH.length - 2 && t > PATH[j + 1][0]) j++;
  const a = PATH[j], b = PATH[j + 1], u = smoother(clamp((t - a[0]) / (b[0] - a[0])));
  const A = lerp(a[3], b[3], u), [dx, dy] = axis(A);
  const down = TAPS.reduce((m, p) => Math.max(m, Math.min(ramp(t, p.at - 0.16, 0.12), 1 - ramp(t, p.at + 0.07, 0.14))), 0);
  const live = (1 - down) * ramp(t, PATH[0][0], 0.4) * (1 - ramp(t, Z.zout - 0.12, 0.3));
  const ph = (t - Z.zin) * 6.6, al = 13 * Math.sin(ph) * live, pe = 9 * Math.cos(ph) * live;   // a small loop
  const x = lerp(a[1], b[1], u) + dx * al + dy * pe, y = lerp(a[2], b[2], u) + dy * al - dx * pe;
  return (
    <svg style={{ position: "absolute", left: x - 34, top: y - 34, overflow: "visible", transform: `rotate(${-A - 1.5 * Math.cos(ph) * live}deg) scale(${1 - 0.05 * down})`, transformOrigin: "34px 34px" }} width="68" height="700" viewBox="0 0 68 700">
      <path d="M4 700 L4 34 A30 30 0 0 1 64 34 L64 700" fill="#f0d2b4" stroke={INKC} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M17 31 A17 17 0 0 1 51 31 L51 60 Q34 67 17 60 Z" fill="#fbeadb" stroke={INKC} strokeWidth="3" strokeLinejoin="round" />
      <path d="M17 132 Q34 142 51 132 M22 147 Q34 153 46 147" fill="none" stroke={INKC} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
};
/** the mark a tap leaves: a ring opening out from the spot */
const Ring: React.FC<{ t: number; p: Tap }> = ({ t, p }) => {
  const k = clamp((t - p.at) / 0.45);
  if (k <= 0 || k >= 1) return null;
  const r = 22 + 30 * k;
  return <div style={{ position: "absolute", left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `3px solid rgba(0,122,255,${0.6 * (1 - k)})` }} />;
};

export const Screens: React.FC<{ t: number }> = ({ t }) => {
  const { full, place } = useFull();
  const zin = ramp(t, Z.zin, 0.5, smoother), oin = ramp(t, Z.zin, 0.15);
  const zout = ramp(t, Z.zout, 0.4, smoother), gone = ramp(t, Z.zout + 0.36, 0.14);
  if (oin <= 0 || gone >= 1) return null;
  const z = zout > 0 ? 1 - zout : zin;
  const open = ramp(t, T.cai + 0.16, 0.36, smoother);                       // Cài đặt opens out of its icon
  const p1 = push(t, T.ten + 0.07), p2 = push(t, T.eCloud + 0.07), p3 = push(t, T.eAnh + 0.07);
  const on = ramp(t, T.dong + 0.09, 0.3, smoother), ring = ramp(t, T.dong + 0.45, 0.4, smoother);
  // a slow push toward the rows keeps each page alive while it is read
  const creep = 1 + 0.045 * ramp(t, Z.zin + 0.5, Z.zout - Z.zin - 0.5, (u) => u);
  return (
    <Zoom z={z} at={place(onHand(t))} full={full} o={oin * (1 - gone)}>
      <Phone>
        <div style={{ position: "absolute", inset: 0, ...sf, transform: `scale(${creep})`, transformOrigin: "196px 150px" }}>
          <HomeScreen press={Math.min(ramp(t, T.cai + 0.01, 0.1), 1 - open)} />
          <FromIcon open={open} at={ICON}>
            <Push p={p1} from={<Root hl={lit(t, T.ten + 0.07, T.ten + 0.6)} />} to={
              <Push p={p2} from={<Account hl={lit(t, T.eCloud + 0.07, T.eCloud + 0.6)} />} to={
                <Push p={p3} from={<ICloud hl={lit(t, T.eAnh + 0.07, T.eAnh + 0.6)} />} to={<Photos on={on} hl={lit(t, T.dong + 0.07, T.dong + 0.5)} ring={ring} t={t} />} />} />} />
          </FromIcon>
          {TAPS.map((p, i) => <Ring key={i} t={t} p={p} />)}
          <Thumb t={t} />
        </div>
      </Phone>
    </Zoom>
  );
};
