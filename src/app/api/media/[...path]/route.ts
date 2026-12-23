import { readFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/lib/env";
/** Serves uploads for the local database only. With Supabase, files come from Storage. */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) { const p = (await params).path.join("/"); if (!env.localDb || !/^\d{4}-\d{2}\/[\w-]{36}\.(webp|pdf)$/.test(p)) return new Response("Not found", { status: 404 }); try { return new Response(new Uint8Array(await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), ".data/media", p))), { headers: { "Content-Type": p.endsWith("pdf") ? "application/pdf" : "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } }); } catch { return new Response("Not found", { status: 404 }); } }
