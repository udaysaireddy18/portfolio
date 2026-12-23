import "server-only";
import { createHash } from "node:crypto";
import { env } from "./env";
import { bumpRate } from "@/services/rate";
export const clientIp = (r: Request) => r.headers.get("x-vercel-forwarded-for") ?? r.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
/** A daily-changing one-way hash, so visits can be counted without keeping an address. */
export const visitor = (r: Request, scope = "") => createHash("sha256").update(`${env.salt}|${scope}|${new Date().toISOString().slice(0, 10)}|${clientIp(r)}|${r.headers.get("user-agent") ?? ""}`).digest("hex").slice(0, 32);
/** Same-origin check for state-changing requests made with cookies or from forms. */
export function sameOrigin(r: Request) { const o = r.headers.get("origin"); if (!o) return r.headers.get("sec-fetch-site") !== "cross-site"; try { return new URL(o).host === (r.headers.get("x-forwarded-host") ?? r.headers.get("host")); } catch { return false; } }
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
export async function limited(r: Request, scope: string, max: number, seconds: number) { const key = createHash("sha256").update(`${env.salt}|${scope}|${clientIp(r)}`).digest("hex").slice(0, 40); const ok = await bumpRate(`${scope}:${key}`, max, seconds); return ok ? null : json({ error: "Too many requests. Please wait a little and try again." }, 429, { "Retry-After": String(seconds) }); }
/** Reads JSON with a hard size limit, whatever the content-length header claims. */
export async function readJson(r: Request, max = 20000): Promise<unknown> { const reader = r.body?.getReader(); if (!reader) return null; const parts: Uint8Array[] = []; let n = 0; for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; if (n > max) { await reader.cancel(); return undefined; } parts.push(value); } try { return JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { return undefined; } }
