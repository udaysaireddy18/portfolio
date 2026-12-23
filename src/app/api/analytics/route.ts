import { z } from "zod";
import { readJson, sameOrigin, visitor } from "@/lib/request";
import { getDb } from "@/services/db";
import { bumpRate } from "@/services/rate";
const none = () => new Response(null, { status: 204 });
/** Counts page views without cookies, addresses or identifiers that outlast a day. */
export async function POST(req: Request) {
  const db = await getDb().catch(() => null); if (!db || !sameOrigin(req) || req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") return none();
  const b = z.object({ path: z.string().regex(/^\/[\w\-/]{0,199}$/) }).safeParse(await readJson(req, 1000)), ua = req.headers.get("user-agent") ?? ""; if (!b.success || /bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return none();
  const v = visitor(req), ref = req.headers.get("referer"); let host: string | null = null; try { const h = ref ? new URL(ref).host : null; host = h && h !== req.headers.get("host") ? h : null; } catch { /* no referrer */ }
  try { if (await bumpRate(`view:${v}`, 120, 3600)) await db.track({ path: b.data.path, visitor: v, referrer: host, device: /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop" }); } catch { /* counting must never break a page */ } return none();
}
