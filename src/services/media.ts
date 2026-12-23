import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import exifr from "exifr";
import sharp from "sharp";
import { supabaseSession, type Admin } from "./auth";
const KEEP: Record<string, (v: unknown) => string | null> = { Model: (v) => String(v).slice(0, 60), LensModel: (v) => String(v).slice(0, 60), FNumber: (v) => `ƒ/${Number(v).toFixed(1).replace(/\.0$/, "")}`, ExposureTime: (v) => (Number(v) >= 1 ? `${Number(v)} s` : `1/${Math.round(1 / Number(v))} s`), ISO: (v) => `ISO ${Number(v)}`, FocalLength: (v) => `${Math.round(Number(v))} mm` };
/** Re-encodes an upload. The original file, with its GPS position, serial numbers and thumbnails, is never stored. Only a few camera settings are kept, by name. */
export async function processImage(b: Buffer) {
  const img = sharp(b, { limitInputPixels: 80e6, failOn: "error" }), m = await img.metadata(); if (!m.format || !["jpeg", "png", "webp", "heif", "avif", "tiff"].includes(m.format)) throw new Error("Use a JPEG, PNG, WebP or AVIF image.");
  const tags = await exifr.parse(b, { pick: Object.keys(KEEP), gps: false }).catch(() => null), exif: Record<string, string> = {}; if (tags) for (const k of Object.keys(KEEP)) if (tags[k] !== undefined) { const v = KEEP[k](tags[k]); if (v && !v.includes("NaN")) exif[k] = v; }
  const { data, info } = await img.rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true }); return { data, width: info.width, height: info.height, exif: Object.keys(exif).length ? exif : null };
}
export async function store(a: Admin, file: File) {
  const b = Buffer.from(await file.arrayBuffer()), pdf = b.subarray(0, 5).toString() === "%PDF-", out = pdf ? { data: b, width: null, height: null, exif: null } : await processImage(b), name = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${pdf ? "pdf" : "webp"}`; let url: string;
  if (a.local) { const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data/media"); await mkdir(path.join(/*turbopackIgnore: true*/ dir, path.dirname(name)), { recursive: true }); await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), out.data); url = `/api/media/${name}`; }
  else { const sb = await supabaseSession(), { error } = await sb.storage.from("media").upload(name, out.data, { contentType: pdf ? "application/pdf" : "image/webp", cacheControl: "31536000" }); if (error) throw new Error("The file store refused the upload."); url = sb.storage.from("media").getPublicUrl(name).data.publicUrl; }
  await a.db.save("media_assets", { id: crypto.randomUUID(), path: name, url, kind: pdf ? "pdf" : "image", bytes: out.data.length, width: out.width, height: out.height, exif: out.exif }); return { url, kind: pdf ? "pdf" : "image", width: out.width, height: out.height, exif: out.exif };
}
