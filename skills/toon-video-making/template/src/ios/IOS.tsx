import React from "react";
import { F } from "../lib/fonts";

const sf = { fontFamily: F.inter } as const;
export const StatusBar: React.FC<{ dark?: boolean; time?: string }> = ({ dark, time = "9:41" }) => {
  const c = dark ? "#fff" : "#000";
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 393, height: 54, ...sf, zIndex: 40 }}>
      <div style={{ position: "absolute", left: 50, top: 17, fontSize: 17, fontWeight: 600, color: c, letterSpacing: "-0.02em" }}>{time}</div>
      <svg style={{ position: "absolute", right: 30, top: 21 }} width="78" height="13" viewBox="0 0 78 13">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 5} y={9 - i * 2.6} width="3.2" height={3.6 + i * 2.6} rx="0.8" fill={c} />)}
        <path d="M30 4.2a8.6 8.6 0 0 1 11.6 0l-1.3 1.3a6.8 6.8 0 0 0-9 0zM32.4 6.6a5.2 5.2 0 0 1 6.8 0l-1.3 1.3a3.4 3.4 0 0 0-4.2 0zM34.8 9a1.8 1.8 0 0 1 2 0L35.8 10z" fill={c} />
        <rect x="50" y="1.5" width="23" height="10.5" rx="3" fill="none" stroke={c} strokeOpacity="0.4" />
        <rect x="52" y="3.5" width="19" height="6.5" rx="1.6" fill={c} />
        <rect x="74.3" y="5" width="1.6" height="3.6" rx="0.8" fill={c} fillOpacity="0.45" />
      </svg>
    </div>
  );
};

const Icon: React.FC<{ bg: string; glyph: React.ReactNode }> = ({ bg, glyph }) => (
  <div style={{ width: 30, height: 30, borderRadius: 8, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>
    <svg width="20" height="20" viewBox="0 0 20 20">{glyph}</svg>
  </div>
);
const g = {
  plane: <path d="M10 2.2c.7 0 1.2.6 1.2 1.3v4.2l5.6 3.3v1.6l-5.6-1.8v3.3l1.7 1.3v1.2L10 16l-2.9.6v-1.2l1.7-1.3v-3.3l-5.6 1.8V11l5.6-3.3V3.5c0-.7.5-1.3 1.2-1.3z" fill="#fff" />,
  wifi: <path d="M10 15.6l-1.8-2a2.6 2.6 0 0 1 3.6 0zM5.6 11a6.4 6.4 0 0 1 8.8 0l-1.3 1.4a4.6 4.6 0 0 0-6.2 0zM3 8.3a10 10 0 0 1 14 0l-1.3 1.4a8.2 8.2 0 0 0-11.4 0z" fill="#fff" />,
  bt: <path d="M9.2 2.5l4.6 4.1-3.4 3 3.4 3.1-4.6 4.1V11l-2.9 2.6-1-1.1 3.6-3-3.6-3 1-1.1 2.9 2.6zm1.4 3v3.1l1.7-1.5zm0 6.3v3.1l1.7-1.6z" fill="#fff" />,
  bell: <path d="M10 3a4.4 4.4 0 0 1 4.4 4.4v3.3l1.5 2.4H4.1l1.5-2.4V7.4A4.4 4.4 0 0 1 10 3zm-1.8 11.3h3.6a1.8 1.8 0 0 1-3.6 0z" fill="#fff" />,
  gear: <path d="M10 6.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm7 4.6l-1.8.3a5.6 5.6 0 0 1-.6 1.5l1 1.5-1.6 1.6-1.5-1a5.6 5.6 0 0 1-1.5.6l-.3 1.8H8.5l-.3-1.8a5.6 5.6 0 0 1-1.5-.6l-1.5 1-1.6-1.6 1-1.5a5.6 5.6 0 0 1-.6-1.5L2 11.2V8.8l1.8-.3c.1-.5.3-1 .6-1.5l-1-1.5L5 3.9l1.5 1c.5-.3 1-.5 1.5-.6L8.5 2.5h3l.3 1.8c.5.1 1 .3 1.5.6l1.5-1 1.6 1.6-1 1.5c.3.5.5 1 .6 1.5l1.8.3z" fill="#fff" fillRule="evenodd" />,
  hand: <path d="M7 9V4.5a1.1 1.1 0 0 1 2.2 0V9h.4V3.6a1.1 1.1 0 0 1 2.2 0V9h.4V4.6a1.1 1.1 0 0 1 2.2 0v6.6c0 3-2 5.3-4.8 5.3-2.2 0-3.4-1.3-4.4-3l-1.6-2.8a1 1 0 0 1 1.7-1z" fill="#fff" />,
  lock: <path d="M6 9V7a4 4 0 0 1 8 0v2h.8c.6 0 1 .4 1 1v6c0 .6-.4 1-1 1H5.2c-.6 0-1-.4-1-1v-6c0-.6.4-1 1-1zm1.8 0h4.4V7a2.2 2.2 0 0 0-4.4 0z" fill="#fff" />,
  info: <path d="M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-.9 6v5h1.8V9zM10 5.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" fill="#fff" />,
  update: <path d="M10 3.2a6.8 6.8 0 0 1 6.5 4.8h-2a5 5 0 0 0-9.3 1H3.4A6.8 6.8 0 0 1 10 3.2zm6.6 7.8A6.8 6.8 0 0 1 3.5 12h2a5 5 0 0 0 9.3-1z" fill="#fff" />,
  disk: <path d="M4 5h12v10H4zm1.8 1.8v6.4h8.4V6.8z" fill="#fff" />,
};

export const NavTitle: React.FC<{ title: string; back?: string; large?: boolean }> = ({ title, back, large = true }) => (
  <div style={{ position: "absolute", left: 0, top: 54, width: 393, ...sf }}>
    {back && (
      <div style={{ position: "absolute", left: 14, top: 8, display: "flex", alignItems: "center", gap: 2, color: "#007AFF", fontSize: 17 }}>
        <svg width="13" height="21" viewBox="0 0 13 21"><path d="M11 2L2.5 10.5 11 19" stroke="#007AFF" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span>{back}</span>
      </div>
    )}
    {large ? (
      <div style={{ position: "absolute", left: 20, top: back ? 44 : 34, fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em", color: "#000" }}>{title}</div>
    ) : (
      <div style={{ position: "absolute", left: 0, width: 393, top: 9, textAlign: "center", fontSize: 17, fontWeight: 600, color: "#000" }}>{title}</div>
    )}
  </div>
);

type Row = { key: string; label: string; icon?: keyof typeof g; iconBg?: string; value?: string; badge?: number; toggle?: boolean; chevron?: boolean };
export const Group: React.FC<{ rows: Row[]; top: number; hl?: string; hlAmt?: number }> = ({ rows, top, hl, hlAmt = 1 }) => (
  <div style={{ position: "absolute", left: 16, top, width: 361, background: "#fff", borderRadius: 26, overflow: "hidden", ...sf }}>
    {rows.map((r, i) => (
      <div key={r.key} style={{ position: "relative", height: 52, display: "flex", alignItems: "center", paddingLeft: 16, paddingRight: 16, gap: 14, background: hl === r.key ? `rgba(0,122,255,${0.14 * hlAmt})` : "transparent" }}>
        {r.icon && <Icon bg={r.iconBg ?? "#8E8E93"} glyph={g[r.icon]} />}
        <div style={{ flex: 1, fontSize: 17, color: "#000", letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{r.label}</div>
        {r.value && <div style={{ fontSize: 17, color: "#8E8E93" }}>{r.value}</div>}
        {r.badge ? <div style={{ minWidth: 22, height: 22, borderRadius: 11, background: "#FF3B30", color: "#fff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 6px" }}>{r.badge}</div> : null}
        {r.toggle !== undefined && <Toggle on={r.toggle} />}
        {r.chevron !== false && r.toggle === undefined && (
          <svg width="8" height="14" viewBox="0 0 8 14"><path d="M1.5 1.5L6.5 7l-5 5.5" stroke="#C4C4C7" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
        {i < rows.length - 1 && <div style={{ position: "absolute", left: r.icon ? 60 : 16, right: 0, bottom: 0, height: 0.6, background: "#C6C6C8" }} />}
      </div>
    ))}
  </div>
);

export const Toggle: React.FC<{ on: boolean | number }> = ({ on }) => {
  const p = typeof on === "number" ? on : on ? 1 : 0;
  return (
    <div style={{ width: 64, height: 28, borderRadius: 14, background: `rgb(${Math.round(233 - 181 * p)},${Math.round(233 - 34 * p)},${Math.round(235 - 146 * p)})`, position: "relative", flex: "0 0 auto" }}>
      <div style={{ position: "absolute", top: 2, left: 2 + 22 * p, width: 38, height: 24, borderRadius: 12, background: "#fff", boxShadow: "0 2px 6px rgba(0,0,0,0.18)" }} />
    </div>
  );
};

export const SettingsRoot: React.FC<{ hl?: string; hlAmt?: number }> = ({ hl, hlAmt }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F2F2F7" }}>
    <StatusBar />
    <NavTitle title="Cài đặt" />
    <div style={{ position: "absolute", left: 16, top: 146, width: 361, height: 38, borderRadius: 12, background: "rgba(118,118,128,0.12)", ...sf, display: "flex", alignItems: "center", paddingLeft: 12, color: "#8E8E93", fontSize: 17, gap: 8 }}>
      <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" stroke="#8E8E93" strokeWidth="2" fill="none" /><path d="M11 11l3.5 3.5" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round" /></svg>Tìm kiếm
    </div>
    <Group top={204} rows={[
      { key: "plane", label: "Chế độ máy bay", icon: "plane", iconBg: "#FF9500", toggle: false },
      { key: "wifi", label: "Wi-Fi", icon: "wifi", iconBg: "#007AFF", value: "Nhà" },
      { key: "bt", label: "Bluetooth", icon: "bt", iconBg: "#007AFF", value: "Bật" },
    ]} />
    <Group top={384} hl={hl} hlAmt={hlAmt} rows={[
      { key: "general", label: "Cài đặt chung", icon: "gear", iconBg: "#8E8E93", badge: 1 },
      { key: "access", label: "Trợ năng", icon: "hand", iconBg: "#007AFF" },
      { key: "notif", label: "Thông báo", icon: "bell", iconBg: "#FF3B30" },
      { key: "privacy", label: "Quyền riêng tư & Bảo mật", icon: "lock", iconBg: "#007AFF" },
    ]} />
  </div>
);

export const GeneralScreen: React.FC<{ hl?: string; hlAmt?: number }> = ({ hl, hlAmt }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F2F2F7" }}>
    <StatusBar />
    <NavTitle title="Cài đặt chung" back="Cài đặt" />
    <Group top={156} hl={hl} hlAmt={hlAmt} rows={[
      { key: "about", label: "Giới thiệu", icon: "info", iconBg: "#8E8E93" },
      { key: "update", label: "Cập nhật phần mềm", icon: "update", iconBg: "#8E8E93", badge: 1 },
    ]} />
    <Group top={282} rows={[
      { key: "storage", label: "Dung lượng iPhone", icon: "disk", iconBg: "#8E8E93" },
      { key: "date", label: "Ngày & Giờ", icon: "info", iconBg: "#8E8E93" },
    ]} />
  </div>
);

export const UpdateScreen: React.FC<{ hl?: string; hlAmt?: number; version?: string; progress?: number; done?: boolean; autoOn?: boolean }> = ({ hl, hlAmt = 1, version = "iOS 27.2.1", progress, done, autoOn = false }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F2F2F7", ...sf }}>
    <StatusBar />
    <NavTitle title="Cập nhật phần mềm" back="Chung" large={false} />
    <Group top={110} hl={hl} hlAmt={hlAmt} rows={[{ key: "auto", label: "Tự động cập nhật", value: autoOn ? "Bật" : "Tắt" }]} />
    <div style={{ position: "absolute", left: 16, top: 186, width: 361, background: "#fff", borderRadius: 26, padding: "22px 20px 24px" }}>
      {done ? (
        <div style={{ textAlign: "center", paddingTop: 30, paddingBottom: 26 }}>
          <div style={{ fontSize: 20, fontWeight: 600, color: "#000" }}>{version}</div>
          <div style={{ fontSize: 16, color: "#8E8E93", marginTop: 6 }}>iOS đã được cập nhật</div>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 58, height: 58, borderRadius: 14, background: "linear-gradient(135deg,#5AC8FA,#007AFF 55%,#5856D6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 22, fontWeight: 700 }}>27</div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 600, color: "#000" }}>{version}</div>
              <div style={{ fontSize: 14, color: "#8E8E93", marginTop: 2 }}>Apple Inc.</div>
            </div>
          </div>
          <div style={{ fontSize: 15, color: "#3C3C43", lineHeight: 1.4, marginTop: 16 }}>Bản cập nhật này cung cấp các bản sửa lỗi bảo mật quan trọng và được khuyên dùng cho tất cả người dùng.</div>
          {progress === undefined ? (
            <div style={{ marginTop: 22, height: 50, borderRadius: 25, background: hl === "now" ? `rgba(0,100,220,${1})` : "#007AFF", color: "#fff", fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${hl === "now" ? 1 - 0.04 * hlAmt : 1})` }}>Cập nhật ngay</div>
          ) : (
            <div style={{ marginTop: 26 }}>
              <div style={{ height: 6, borderRadius: 3, background: "#E5E5EA", overflow: "hidden" }}><div style={{ width: `${Math.round(progress * 100)}%`, height: "100%", background: "#007AFF" }} /></div>
              <div style={{ fontSize: 14, color: "#8E8E93", marginTop: 10 }}>Đang tải về… {Math.round(progress * 100)}%</div>
            </div>
          )}
        </>
      )}
    </div>
  </div>
);

/** the three switches, each row lit while its switch turns on */
export const AutoUpdateScreen: React.FC<{ a: number; b: number; c: number; ha?: number; hb?: number; hc?: number }> = ({ a, b, c, ha = 0, hb = 0, hc = 0 }) => {
  const lit = (h: number) => (h > 0 ? `rgba(0,122,255,${0.16 * h})` : "transparent");
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F2F2F7", ...sf }}>
      <StatusBar />
      <NavTitle title="Tự động cập nhật" back="Quay lại" large={false} />
      <div style={{ position: "absolute", left: 36, top: 112, fontSize: 13, color: "#6D6D72", letterSpacing: "0.02em" }}>TỰ ĐỘNG TẢI VỀ</div>
      <div style={{ position: "absolute", left: 16, top: 134, width: 361, height: 52, background: "#fff", borderRadius: 26, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: lit(ha) }} />
        <div style={{ position: "relative", height: 52, display: "flex", alignItems: "center", padding: "0 16px", justifyContent: "space-between" }}>
          <span style={{ fontSize: 17 }}>Bản cập nhật iOS</span><Toggle on={a} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 36, top: 214, fontSize: 13, color: "#6D6D72", letterSpacing: "0.02em" }}>TỰ ĐỘNG CÀI ĐẶT</div>
      <div style={{ position: "absolute", left: 16, top: 236, width: 361, background: "#fff", borderRadius: 26, overflow: "hidden" }}>
        <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 16px", justifyContent: "space-between", position: "relative", background: lit(hb) }}>
          <span style={{ fontSize: 17 }}>Bản cập nhật iOS</span><Toggle on={b} />
          <div style={{ position: "absolute", left: 16, right: 0, bottom: 0, height: 0.6, background: "#C6C6C8" }} />
        </div>
        <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 16px", justifyContent: "space-between", background: lit(hc) }}>
          <span style={{ fontSize: 16 }}>Phản hồi bảo mật & Tệp hệ thống</span><Toggle on={c} />
        </div>
      </div>
    </div>
  );
};

/** soft finger tap marker in screen pt coords */
export const Tap: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0 || p >= 1) return null;
  const r = 22 + 26 * p;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: `rgba(120,120,128,${0.35 * (1 - p)})`, border: `2px solid rgba(255,255,255,${0.7 * (1 - p)})`, zIndex: 45 }} />;
};

export { g as GLYPHS, Icon };
