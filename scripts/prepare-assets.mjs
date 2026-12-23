// Copies third-party runtime files out of node_modules and exposes demo source code for the "view source" panels.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
const cp = (from, to) => { if (existsSync(from)) cpSync(from, to); else console.warn("missing", from); };
mkdirSync("public/vendor", { recursive: true });
cp("node_modules/sql.js/dist/sql-wasm-browser.wasm", "public/vendor/sql-wasm-browser.wasm");
cp("node_modules/sql.js/dist/sql-wasm.wasm", "public/vendor/sql-wasm.wasm");
mkdirSync("public/mediapipe", { recursive: true });
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm", "vision_wasm_module_internal.js", "vision_wasm_module_internal.wasm"]) cp(`node_modules/@mediapipe/tasks-vision/wasm/${f}`, `public/mediapipe/${f}`);
const models = {
  "hand_landmarker.task": "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
  "efficientdet_lite0.tflite": "https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite",
};
for (const [name, url] of Object.entries(models)) {
  const to = `public/mediapipe/${name}`;
  if (existsSync(to)) continue;
  try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); writeFileSync(to, Buffer.from(await r.arrayBuffer())); }
  catch (e) { console.warn(`Could not download ${name} (${e.message}). The computer vision lab will report that its model is missing.`); }
}
const dir = "src/lib/graphics/demos";
if (existsSync(dir)) { mkdirSync("public/source", { recursive: true }); for (const f of readdirSync(dir)) writeFileSync(`public/source/${f.replace(/\.ts$/, "")}.txt`, readFileSync(`${dir}/${f}`)); }
