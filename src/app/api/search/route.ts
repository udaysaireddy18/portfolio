import { z } from "zod";
import { json, limited, readJson, sameOrigin } from "@/lib/request";
import { retrieve } from "@/services/retrieval";
export async function POST(req: Request) { if (!sameOrigin(req)) return json({ error: "This request came from another site." }, 403); const over = await limited(req, "search", 40, 300); if (over) return over; const b = z.object({ q: z.string().trim().min(2).max(300) }).safeParse(await readJson(req, 2000)); if (!b.success) return json({ error: "Write between 2 and 300 characters." }, 400); const { hits, mode } = await retrieve(b.data.q, 7); return json({ mode, hits: hits.map((h) => ({ title: h.chunk.title, href: h.chunk.href, section: h.chunk.section, text: h.chunk.text.slice(0, 260), score: Math.round(h.score * 1000) / 1000, why: h.why })) }); }
