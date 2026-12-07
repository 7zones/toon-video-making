// Prints every moment of src/reel/t.ts next to the word being spoken at that instant, and every key whose word was not
// found (it fell back to a fraction of its line, so it may be off its word). Read it after any script or voice change.
// usage: node tools/keys.mjs
import { build } from "esbuild";
import { mkdtempSync, readFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join, dirname } from "path";
import { fileURLToPath, pathToFileURL } from "url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = mkdtempSync(join(tmpdir(), "keys-"));
const out = join(dir, "t.mjs");
await build({ stdin: { contents: 'export * from "./src/reel/t"; export { MISSES } from "./src/engine/t";', resolveDir: root, loader: "ts" }, bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
const { T, MISSES } = await import(pathToFileURL(out).href);
rmSync(dir, { recursive: true, force: true });
const d = JSON.parse(readFileSync(join(root, "src/data/reel.json"), "utf8"));
const words = d.lines.flatMap((l) => l.words.map((w) => ({ ...w, line: l.id })));
const at = (t) => { const w = words.find((x) => t >= x.s - 0.001 && t < x.e) ?? words.filter((x) => x.s <= t).pop(); return w ? `${w.line}: "${w.w}" (${w.s.toFixed(2)})` : "before the first word"; };
for (const [k, v] of Object.entries(T).sort((a, b) => a[1] - b[1])) if (typeof v === "number") console.log(`${v.toFixed(2).padStart(7)}  ${k.padEnd(12)} ${at(v + 2 / 30)}`);
console.log(MISSES.length ? `\nNOT FOUND (fell back to a fraction of the line): ${MISSES.join(", ")}` : "\nevery key found its word");
