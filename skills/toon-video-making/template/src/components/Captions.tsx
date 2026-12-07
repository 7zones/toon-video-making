import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Caption } from "../lib/timeline";
import { F } from "../lib/fonts";

/** keep commas between words of a chunk; drop end punctuation of the chunk, colons and dashes everywhere */
const clean = (w: string, last: boolean) => (last ? w.replace(/[,.:;—–-]+$/g, "") : w.replace(/[:;—–]+$/g, "")).replace(/^[—–-]+/, "");

/** one-line captions in cartoon lettering (white Baloo, thick ink line, the spoken word in yellow), one chunk at a time */
export const Captions: React.FC<{ caps: Caption[]; y: number; size: number; hide?: (t: number) => boolean }> = ({ caps, y, size, hide }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = frame / fps;
  const i = caps.findIndex((c, k) => t >= c.s - 0.02 && t < (caps[k + 1] ? Math.min(caps[k + 1].s, c.e + 0.35) : c.e + 0.35));
  if (i < 0 || (hide && hide(t))) return null;
  const c = caps[i];
  const appear = Math.min(1, (t - c.s + 0.02) / 0.12);
  const words = c.words.map((w, k) => ({ ...w, w: clean(w.w, k === c.words.length - 1) })).filter((w) => w.w.length);
  const active = words.findIndex((w, k) => t >= w.s - 0.03 && (k === words.length - 1 || t < words[k + 1].s - 0.03));
  // each chunk on its own compositor layer, rebuilt per chunk: over 3D scenes Chrome can leave the edges of a wider
  // previous chunk behind a narrower one in continuous renders (stills never show it)
  return (
    <div key={i} style={{ position: "absolute", inset: 0, willChange: "transform", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, width, top: y, display: "flex", justifyContent: "center" }}>
        <div style={{ opacity: appear, transform: `translateY(${(1 - appear) * 10}px)`, fontFamily: F.baloo, fontWeight: 800, fontSize: size * 1.02, lineHeight: 1.15, whiteSpace: "nowrap", WebkitTextStroke: "13px #1d1420", paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(29,20,32,0.45)" }}>
          {words.map((w, k) => (
            <span key={k} style={{ color: k === active ? "#FFD23F" : "#FFFFFF", display: "inline-block", marginRight: k < words.length - 1 ? "0.26em" : 0 }}>{w.w}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
