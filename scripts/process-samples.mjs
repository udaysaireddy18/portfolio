// Turns the source plates in ./raw into web files. Metadata (including any GPS) is dropped because sharp only keeps it when asked.
import sharp from "sharp"; import { mkdirSync, readdirSync } from "node:fs";
const from = process.argv[2] ?? "raw", to = "public/photography/samples"; mkdirSync(to, { recursive: true });
for (const f of readdirSync(from)) { const n = f.replace(/\.\w+$/, ""), s = sharp(`${from}/${f}`).resize(1600, 1067, { fit: "cover" }); await (n === "bw" ? s.greyscale() : s).webp({ quality: 80 }).toFile(`${to}/${n}.webp`); }
// A flat, slightly underexposed version, standing in for an unedited frame in the comparison slider.
await sharp(`${to}/cinematic.webp`).modulate({ saturation: 0.45, brightness: 0.86 }).linear(0.62, 44).webp({ quality: 78 }).toFile(`${to}/cinematic-flat.webp`);
