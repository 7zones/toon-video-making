// node tools/still.mjs <composition> <outDir> <sec...>  → <outDir>/t<sec>.jpg, one bundle + one browser per batch
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [id, outDir, ...args] = process.argv.slice(2);
// times may also come as one string ("0.5 2 4", a zsh variable does not split); anything that is not a number stops here
const secs = args.flatMap((a) => a.trim().split(/\s+/));
const bad = secs.filter((x) => !Number.isFinite(Number(x)));
if (bad.length) { console.error(`not a time in seconds: ${bad.join(", ")}`); process.exit(1); }
// clear copies left by a crashed batch (a batch never takes an hour)
for (const d of fs.readdirSync(os.tmpdir())) {
  const p = path.join(os.tmpdir(), d);
  if (d.startsWith("remotion-webpack-bundle-") && Date.now() - fs.statSync(p).mtimeMs > 3600e3) fs.rmSync(p, { recursive: true, force: true });
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const clean = () => fs.rmSync(serveUrl, { recursive: true, force: true });
process.on("SIGINT", () => { clean(); process.exit(130); });
process.on("SIGTERM", () => { clean(); process.exit(143); });
let browser;
try {
  browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } }); // the same GPU renderer as tools/draft.sh (3D scenes need it)
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser, logLevel: "error" });
  for (const s of secs) {
    await renderStill({ composition, serveUrl, output: path.join(outDir, `t${s}.jpg`), frame: Math.round(Number(s) * 30), scale: Number(process.env.STILL_SCALE || 0.5), imageFormat: "jpeg", jpegQuality: 85, puppeteerInstance: browser, logLevel: "error" });
  }
} finally {
  await browser?.close({ silent: true });
  clean();
}
