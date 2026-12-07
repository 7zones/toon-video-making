// The 3D look: flat 2D cartoon characters in a toon-shaded 3D world with ink outlines, lens blur and one gliding camera
// (engine from the MIT claude-animated-shorts bridge template; characters from the MIT stickstyle kit). Reel3D builds
// the reel's own place (story.Set) and plays its story (word-keyed moments, framings and poses) with the hook headline,
// the end card, the captions and the mix. Post chain: ink (own pass) -> lens blur pre + main -> bloom (emissive only) ->
// NEUTRAL tone map -> grade (the story's two moods), MSAA 4.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, Story, DUSK, DAY } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect } from "./grade";
import { ramp, smooth, easeOut } from "./t";
import { ReelData } from "../lib/timeline";
import { F } from "../lib/fonts";
import { Captions } from "../components/Captions";
import { profileFor } from "./profile";
import { viewFor, toOut, View } from "./view";

const INK = "#1d1420";

/** what a reel gives the 3D look (src/reel/config.ts builds it from reel.json and the story) */
export type Reel3DConfig = {
  D: ReelData;
  story: Story<any>;
  /** frame 0's two-line headline (the thumbnail): the stake, then the threat in the accent colour */
  head: [string, string];
  /** the hook's headline leaves at this time (once its words have been said) */
  headOut: number;
  /** the captions rest while the same words stand large on screen */
  quiet: (t: number) => boolean;
  /** the end card: the brand's logo (public/), its site, and the closing line in two parts */
  logo: string; site: string; close: [string, string];
  /** the card comes in at `outro`, its line at `closeAt` */
  outro: number; closeAt: number;
  /** the mixed sound track (public/) */
  mix: string;
};

/** Bloom for emissive sources only; its MIP chain always starts at the frame's size in 9:16 px (vh tall), so the glow
 *  keeps its size at any render scale and frame shape */
const makeBloom = (vh: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((vh * w) / Math.max(h, 1)), Math.round(vh));
  return b;
};

/** every glyph the world's signs and screens draw, so the canvases never fall back to a font without them */
const SAMPLE = "ẢảẠạÀàÁáÂâẤấẦầẨẩẪẫẬậĂăẮắẰằẲẳẴẵẶặĐđÊêẾếỀềỂểỄễỆệÔôỐốỒồỔổỖỗỘộƠơỚớỜờỞởỠỡỢợƯưỨứỪừỬửỮữỰựÍíÌìỈỉĨĩỊịÚúÙùỦủŨũỤụÝýỲỳỶỷỸỹỴỵÓóÒòỎỏÕõỌọÉéÈèẺẻẼẽẸẹ“”…!&0123456789 abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts for the 3D world"));
  useEffect(() => {
    const want = [...[500, 600, 700, 800].map((w) => `${w} 40px "${F.be}"`), `800 40px "${F.baloo}"`];
    Promise.all(want.map((f) => document.fonts.load(f, SAMPLE))).then(() => document.fonts.ready).then(() => setOk(true));
  }, [h]);
  // released only after the 3D canvas has mounted (child effects run first), so it holds the frame with its own handle
  useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const Inner: React.FC<{ view: View; story: Story<any> }> = ({ view, story }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w: World = new story.Set(story); w.build(); return w; }, [story]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera, { vh: view.VH }),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2, vh: view.VH }),
    bloom: makeBloom(view.VH),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect((story.moods ?? [DUSK, DAY])[0].grade, 1),
  }), [camera, scene, view.VH]);
  // one composer driven by R3F's frame (priority 1 replaces R3F's own render): ink in its own pass, the two lens blur
  // gathers each in their own pass (convolutions), then bloom + tone map + grade merged
  const { gl, size } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.pre));
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size.width, size.height]);
  useEffect(() => () => { fx.ink.dispose(); composer.dispose(); }, [fx, composer]);
  useFrame(() => composer.render(), 1);
  const cam = camera as THREE.PerspectiveCamera;
  const t = f / 30;
  const r = world.update(t, cam, scene);
  // another frame shape renders its window of the 9:16 view (the lens is still the 9:16 one)
  if (!view.tall) { cam.aspect = 1080 / 1920; cam.setViewOffset(1080, 1920, view.ox, view.oy, view.VW, view.VH); }
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, fpt.copy(r.focus).sub(cam.position).dot(fwd));
  fx.lens.cInf = r.cInf;
  const [A, B] = story.moods ?? [DUSK, DAY];
  fx.grade.set(A.grade, B.grade, ramp(t, story.day - 0.2, 1.6, smooth));
  return (
    <>
      <primitive object={world.root} dispose={null} />
    </>
  );
};

/** the largest size up to `px` at which every line fits `maxW` (one size for both lines; the fonts load before frame 0) */
const fitPx = (lines: string[], px: number, maxW: number) => {
  const g = document.createElement("canvas").getContext("2d")!;
  g.font = `800 ${px}px "${F.baloo}"`;
  const w = Math.max(...lines.map((s) => g.measureText(s).width));
  return w > maxW ? Math.floor((px * maxW) / w) : px;
};

/** frame 0 is the thumbnail: the stake in two bold lines over the picture, inside Facebook's 6% side margins */
const Headline: React.FC<{ t: number; view: View; W: number; top: number; out: number; head: [string, string] }> = ({ t, view, W, top, out, head }) => {
  const o = 1 - ramp(t, out - 0.3, 0.3);
  if (o <= 0) return null;
  // where 9:16 puts it, at the 9:16 size; never above the frame's top margin
  const k = Math.min(1, view.k), y = view.tall ? 262 : Math.max(top, toOut(view, 0, 262).y);
  const px = fitPx(head, 92 * k, 0.88 * W - 16 * k);
  const st = (c: string): React.CSSProperties => ({ fontFamily: F.baloo, fontWeight: 800, fontSize: px, lineHeight: 1.02, color: c, WebkitTextStroke: `${16 * k}px ${INK}`, paintOrder: "stroke fill", whiteSpace: "nowrap", textShadow: `0 ${8 * k}px 0 rgba(29,20,32,0.35)` });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>
      <div style={st("#ffffff")}>{head[0]}</div>
      <div style={st("#ff5a45")}>{head[1]}</div>
    </div>
  );
};

/** the closing card: the brand's logo and site, then the closing line in two parts */
const EndCard: React.FC<{ t: number; view: View; H: number; outro: number; closeAt: number; logo: string; site: string; close: [string, string] }> = ({ t, view, H, outro, closeAt, logo, site, close }) => {
  const a = ramp(t, outro + 0.15, 0.6, easeOut);
  if (a <= 0) return null;
  const l1 = ramp(t, closeAt, 0.45, easeOut), l2 = ramp(t, closeAt + 0.55, 0.45, easeOut);
  const px = fitPx(close, 84, 820);   // the card's inner width
  const line = (p: number, s: string, c: string): React.CSSProperties => ({ opacity: p, transform: `translateY(${(1 - p) * 14}px)`, fontFamily: F.baloo, fontWeight: 800, fontSize: px, lineHeight: 1.1, color: c, whiteSpace: "nowrap" });
  // 9:16 places it at y 560; another shape centres it, at the 9:16 size scaled to fit the frame's height
  const k = view.tall ? 1 : Math.min(view.k, (0.8 * H) / 720);
  const card: React.CSSProperties = view.tall ? { position: "absolute", left: 90, right: 90, top: 560 } : { position: "relative", width: 900, transformOrigin: "50% 50%" };
  return (
    <AbsoluteFill style={{ background: `rgba(255,247,232,${0.28 * a})`, ...(view.tall ? {} : { alignItems: "center", justifyContent: "center" }) }}>
      <div style={{ ...card, opacity: a, transform: `translateY(${(1 - a) * 24}px) scale(${k})`, background: "rgba(255,250,240,0.97)", borderRadius: 48, border: `6px solid ${INK}`, boxShadow: `10px 12px 0 rgba(29,20,32,0.85)`, padding: "54px 40px 50px", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Img src={staticFile(logo)} style={{ width: 600 }} />
          <div style={{ fontFamily: F.baloo, fontWeight: 800, fontSize: 58, lineHeight: 1, color: INK, letterSpacing: "0.01em" }}>{site}</div>
        </div>
        <div style={{ height: 6, width: 180, borderRadius: 3, background: "#23b26d", opacity: l1 }} />
        <div style={line(l1, close[0], INK)}>{close[0]}</div>
        <div style={line(l2, close[1], "#1f8a55")}>{close[1]}</div>
      </div>
    </AbsoluteFill>
  );
};

/** the reel in the 3D look; `children` are laid over the world, under the captions and the card (real iPhone screens) */
export const Reel3D: React.FC<{ reel: Reel3DConfig; children?: React.ReactNode }> = ({ reel, children }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = f / 30;
  const prof = profileFor(width, height);
  const view = viewFor(width, height);
  const ready = useFonts();
  return (
    <AbsoluteFill style={{ background: "#e9b98f" }}>
      {ready && (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 46, near: 0.1, far: 1200 }}>
          <Inner view={view} story={reel.story} />
        </ThreeCanvas>
      )}
      <Headline t={t} view={view} W={width} top={prof.top} out={reel.headOut} head={reel.head} />
      <EndCard t={t} view={view} H={height} outro={reel.outro} closeAt={reel.closeAt} logo={reel.logo} site={reel.site} close={reel.close} />
      {children}
      <Captions caps={reel.D.captions} y={prof.cap.y} size={prof.cap.size} hide={reel.quiet} />
      <Audio src={staticFile(reel.mix)} />
    </AbsoluteFill>
  );
};
