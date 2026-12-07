// Sound cues from the same timing code the picture uses: bundles src/reel/cues.ts and writes docs/cues.json.
// usage: node tools/cues.mjs   (run after any voice or timing change; then the mix)
import { build } from "esbuild";
import { writeFileSync, readFileSync, mkdtempSync, rmSync, existsSync } from "fs";
import { tmpdir } from "os";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "cues-"));
const out = join(dir, "cues.mjs");
await build({ entryPoints: [join(root, "src/reel/cues.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { cues } = await import(pathToFileURL(out).href);
const list = cues().sort((a, b) => a.t - b.t);
rmSync(dir, { recursive: true, force: true });
// a cue keyed to a T key that does not exist has no time: stop here rather than mix it at 0 s or drop it
const noTime = list.filter((c) => !Number.isFinite(c.t));
if (noTime.length) console.error("cues with no time (a missing T key?):\n" + noTime.map((c) => `  ${c.sfx} t=${c.t}`).join("\n"));
// a cue whose sound file is not in assets/sfx: name it with the page it comes from (assets/sfx/SOURCES.md)
const has = (n) => ["mp3", "wav"].some((x) => existsSync(join(root, `assets/sfx/${n}.${x}`)));
const noFile = [...new Set(list.map((c) => c.sfx))].filter((n) => !has(n));
if (noFile.length) {
  const src = existsSync(join(root, "assets/sfx/SOURCES.md")) ? readFileSync(join(root, "assets/sfx/SOURCES.md"), "utf8") : "";
  const page = (n) => (src.match(new RegExp("`" + n + "\\.mp3`[^\\n]*?\\]\\((https?://[^)]+)\\)")) || [])[1] || "not in assets/sfx/SOURCES.md";
  console.error("sound files missing from assets/sfx (download each from its page and save it under this name):\n" + noFile.map((n) => `  ${n}.mp3  ${page(n)}`).join("\n"));
}
if (noTime.length || noFile.length) process.exit(1);
writeFileSync(join(root, "docs/cues.json"), JSON.stringify(list, null, 1) + "\n");
console.log(list.length, "cues");
